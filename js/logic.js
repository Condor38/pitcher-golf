/* ============================================================
   Pitcher Golf — Logique de jeu
   Stableford, match-play, statistiques, classement
   ============================================================ */

/* Coups reçus sur un trou selon l'index.
   Règle EGA : répartition par handicap de trou (SI) quand il est connu. */
function strokesReceived(index, course, holeIdx) {
  var n = course.pars.length;
  var idx = Math.max(0, Math.round(index));
  if (course.hcp && course.hcp[holeIdx]) {
    var base = Math.floor(idx / n);
    var rem = idx % n;
    return base + (course.hcp[holeIdx] <= rem ? 1 : 0);
  }
  var base2 = Math.floor(idx / n);
  var extra = idx % n;
  return base2 + (holeIdx < extra ? 1 : 0);
}

/* Points Stableford d'un trou : net = coups - reçus ; net par = 2 pts */
function stablefordHole(strokes, par, received) {
  var diff = strokes - received - par;
  if (diff <= -3) return 5;
  return Math.max(0, 2 - diff);
}

/* Résumé complet d'une partie */
function roundSummary(round) {
  var course = courseById(round.courseId);
  var player = playerById(round.userId);
  var gross = 0, pts = 0, parTotal = 0;
  for (var h = 0; h < course.pars.length; h++) {
    var par = course.pars[h];
    var rec = strokesReceived(player.index, course, h);
    gross += round.scores[h];
    pts += stablefordHole(round.scores[h], par, rec);
    parTotal += par;
  }
  return {
    course: course,
    gross: gross,
    points: pts,
    vsPar: gross - parTotal,
    holes: course.pars.length,
    parTotal: parTotal,
  };
}

function vsParLabel(vsPar) {
  if (vsPar > 0) return "+" + vsPar;
  if (vsPar === 0) return "E";
  return String(vsPar);
}

/* Résultat d'un match-play (comparaison brut trou par trou) */
function matchResult(scoresA, scoresB, course, recA, recB) {
  var up = 0, holes = course.pars.length;
  for (var h = 0; h < holes; h++) {
    var a = scoresA[h] - (recA ? recA[h] : 0);
    var b = scoresB[h] - (recB ? recB[h] : 0);
    if (a < b) up++;
    else if (a > b) up--;
  }
  if (up > 0) return { lead: up, text: "+" + up, label: "Victoire " + up + " up", win: true };
  if (up < 0) return { lead: up, text: String(up), label: "Défaite " + Math.abs(up) + " down", win: false };
  return { lead: 0, text: "É", label: "Égalité", win: null };
}

/* Répartition d'un total de coups reçus sur les trous par ordre de difficulté (SI 1 → n) */
function distStrokes(total, course) {
  var n = course.pars.length;
  var t = Math.max(0, Math.round(total || 0));
  var base = Math.floor(t / n), rem = t % n, out = [];
  for (var h = 0; h < n; h++) {
    var si = course.hcp && course.hcp[h] ? course.hcp[h] : h + 1;
    out.push(base + (si <= rem ? 1 : 0));
  }
  return out;
}

function sumArr(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }

/* Coups reçus effectifs : totaux saisis manuellement pour chaque joueur
   (selon ses boules de départ), le plus indexé reçoit un pourcentage de la
   différence, réparti sur les trous par ordre de SI. */
function netReceiversTotals(totA, totB, course, pct) {
  var n = course.pars.length;
  var zeros = distStrokes(0, course);
  var tA = totA || 0, tB = totB || 0;
  var diff = tA - tB;
  var p = pct === undefined || isNaN(pct) ? 100 : pct;
  var eff = Math.round(Math.abs(diff) * p / 100);
  var rec = distStrokes(eff, course);
  if (diff > 0) return { a: rec, b: zeros, diff: diff, eff: eff, totA: tA, totB: tB };
  if (diff < 0) return { a: zeros, b: rec, diff: diff, eff: eff, totA: tA, totB: tB };
  return { a: zeros, b: zeros, diff: 0, eff: 0, totA: tA, totB: tB };
}

/* Coups reçus calculés depuis les index (conservé pour l'historique) */
function netReceivers(idxA, idxB, course, pct) {
  var n = course.pars.length;
  var totA = 0, totB = 0;
  for (var h = 0; h < n; h++) {
    totA += strokesReceived(idxA, course, h);
    totB += strokesReceived(idxB, course, h);
  }
  return netReceiversTotals(totA, totB, course, pct);
}

/* Coups reçus pour un groupe (2 à 4 joueurs) : chacun reçoit un pourcentage
   de son écart avec le joueur le moins indexé, réparti par SI. */
function groupReceivers(crs, course, pct) {
  var min = Math.min.apply(null, crs);
  var p = pct === undefined || isNaN(pct) ? 100 : pct;
  return crs.map(function (cr) { return distStrokes(Math.round(((cr || 0) - min) * p / 100), course); });
}

/* Scores d'équipe net par trou pour toutes les formules de match-play.
   cfg : { team, scores, partnerScores, oppScores, opp2Scores, crs, pct, net, course }
   - solo / foursome : balle contre balle (crs[0] vs crs[2])
   - fourball : meilleure balle nette de chaque équipe (4 joueurs) */
function matchPlayHoles(cfg) {
  var course = cfg.course, n = course.pars.length;
  var crs = cfg.net ? cfg.crs : null;
  var a = [], b = [], h;
  for (h = 0; h < n; h++) { a.push(0); b.push(0); }
  if (cfg.team === "fourball" && cfg.partnerScores && cfg.opp2Scores && crs && crs.length >= 4) {
    var recs = groupReceivers(crs, course, cfg.pct);
    for (h = 0; h < n; h++) {
      a[h] = Math.min(cfg.scores[h] - recs[0][h], cfg.partnerScores[h] - recs[1][h]);
      b[h] = Math.min(cfg.oppScores[h] - recs[2][h], cfg.opp2Scores[h] - recs[3][h]);
    }
  } else {
    var rec2 = crs && crs.length >= 2 ? netReceiversTotals(crs[0], crs[2], course, cfg.pct) : { a: null, b: null };
    for (h = 0; h < n; h++) {
      a[h] = cfg.scores[h] - (rec2.a ? rec2.a[h] : 0);
      b[h] = cfg.oppScores[h] - (rec2.b ? rec2.b[h] : 0);
    }
  }
  return { a: a, b: b };
}

/* ---------- Statistiques d'un joueur ---------- */
function statsFor(userId) {
  var rounds = state.rounds
    .filter(function (r) { return r.userId === userId; })
    .sort(function (a, b) { return b.date - a.date; });
  if (!rounds.length) {
    return { count: 0, avgVsPar: 0, avgPoints: 0, best: null, last: null, rounds: [] };
  }
  var sumVsPar = 0, sumPts = 0, best = null;
  rounds.forEach(function (r) {
    var s = roundSummary(r);
    sumVsPar += s.vsPar;
    sumPts += s.points;
    if (!best || s.points > best.summary.points) best = { round: r, summary: s };
  });
  return {
    count: rounds.length,
    avgVsPar: sumVsPar / rounds.length,
    avgPoints: sumPts / rounds.length,
    best: best,
    rounds: rounds,
  };
}

/* Détail trou par trou (moyenne vs par par trou) */
function holeAverages(rounds) {
  var sums = [], counts = [];
  rounds.forEach(function (r) {
    var course = courseById(r.courseId);
    r.scores.forEach(function (strokes, h) {
      if (!course.pars[h]) return;
      sums[h] = (sums[h] || 0) + (strokes - course.pars[h]);
      counts[h] = (counts[h] || 0) + 1;
    });
  });
  return sums.map(function (s, h) { return s / counts[h]; });
}

/* ---------- Classement (système de points Pitcher) ---------- */
/* Compétition = points Stableford ; amical = 1 pt ; match-play gagné = 3 pts, égalité = 1 pt */
function roundPoints(round) {
  if (round.type === "competition") return roundSummary(round).points;
  if (round.type === "matchplay") {
    if (!round.oppScores) return 1;
    var res = matchResult(round.scores, round.oppScores, courseById(round.courseId));
    return res.win === null ? 1 : res.win ? 3 : 0;
  }
  return 1;
}

function leaderboard() {
  var ids = [state.me].concat(state.friendIds);
  var rows = ids.map(function (id) {
    var rounds = state.rounds.filter(function (r) { return r.userId === id; });
    var pts = 0;
    rounds.forEach(function (r) { pts += roundPoints(r); });
    return { player: playerById(id), points: pts, rounds: rounds.length };
  });
  rows.sort(function (a, b) { return b.points - a.points || b.rounds - a.rounds; });
  return rows;
}

/* ---------- Amis ---------- */
function isFriend(id) {
  return state.friendIds.indexOf(id) !== -1;
}
function addFriend(id) {
  if (isFriend(id)) return;
  state.friendIds.push(id);
  state.suggestionIds = state.suggestionIds.filter(function (s) { return s !== id; });
  saveState();
}

/* ---------- Défis & demandes de partie ---------- */
function pendingChallengesFor(userId) {
  return state.challenges.filter(function (c) {
    return c.status === "pending" && (c.toId === userId || c.fromId === userId);
  });
}
function findChallenge(meId, otherId) {
  for (var i = 0; i < state.challenges.length; i++) {
    var c = state.challenges[i];
    if (c.status !== "completed" && ((c.fromId === meId && c.toId === otherId) || (c.fromId === otherId && c.toId === meId))) {
      return c;
    }
  }
  return null;
}

/* ---------- Notifications ---------- */
function notify(emoji, text, type) {
  if (!state.settings.notifsEnabled && type !== "invite" && type !== "defi") return;
  state.notifications.unshift({
    id: uid("n"),
    type: type || "info",
    emoji: emoji,
    text: text,
    date: Date.now(),
    read: false,
  });
  if (state.notifications.length > 40) state.notifications.length = 40;
}

function unreadCount() {
  return state.notifications.filter(function (n) { return !n.read; }).length;
}

/* ---------- Formatage dates ---------- */
var MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
var DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

function fmtDate(ts) {
  var d = new Date(ts);
  return d.getDate() + " " + MONTHS[d.getMonth()];
}
function fmtDayMonth(ts) {
  var d = new Date(ts);
  return { day: String(d.getDate()), month: MONTHS[d.getMonth()].replace(".", "") };
}
function fmtWhen(ts) {
  var diff = Date.now() - ts;
  var min = Math.round(diff / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return "il y a " + min + " min";
  var h = Math.round(min / 60);
  if (h < 24) return "il y a " + h + " h";
  var j = Math.round(h / 24);
  if (j === 1) return "hier";
  if (j < 7) return "il y a " + j + " jours";
  return fmtDate(ts);
}
function fmtFuture(ts) {
  var d = new Date(ts);
  var day = DAYS[d.getDay()];
  return day.charAt(0).toUpperCase() + day.slice(1) + " " + d.getDate() + " " + MONTHS[d.getMonth()] +
    " · " + String(d.getHours()).padStart(2, "0") + "h" + String(d.getMinutes()).padStart(2, "0");
}
