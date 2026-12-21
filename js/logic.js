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
  if (!strokes || strokes < 1) return 0;   /* croix (X) : trou non terminé = 0 point */
  var diff = strokes - received - par;
  if (diff <= -3) return 5;
  return Math.max(0, 2 - diff);
}

/* Résumé complet d'une partie */
function roundSummary(round) {
  var course = courseById(round.courseId);
  var player = playerById(round.userId);
  if (!round.scores) {
    var parT0 = 0;
    for (var h0 = 0; h0 < course.pars.length; h0++) parT0 += course.pars[h0];
    return { course: course, gross: 0, adj: 0, pickups: 0, points: 0, vsPar: 0, vsParAdj: 0, holes: course.pars.length, parTotal: parT0, noCard: true };
  }
  var gross = 0, adj = 0, pickups = 0, pts = 0, parTotal = 0;
  for (var h = 0; h < course.pars.length; h++) {
    var par = course.pars[h];
    var rec = strokesReceived(player.index, course, h);
    var sc = round.scores[h];
    var isX = !sc || sc < 1;
    gross += sc || 0;
    if (isX) { pickups++; adj += par + rec + 2; }   /* brut ajusté : double bogey net */
    else adj += sc;
    pts += stablefordHole(sc, par, rec);
    parTotal += par;
  }
  return {
    course: course,
    gross: gross,
    adj: adj,
    pickups: pickups,
    points: pts,
    vsPar: gross - parTotal,
    vsParAdj: adj - parTotal,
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
/* Score effectif pour un comparatif de match : une croix (X) = trou concédé */
function matchEff(sc, rec) { return (!sc || sc < 1) ? 99 : sc - (rec || 0); }

/* Libellé du score de match, notation golf : « 5&4 » (écart & trous restants
   quand le match est décidé avant la fin), « 2 up » (décidé au dernier trou)
   ou « Égalité ». */
function matchScoreLabel(a, b) {
  var n = a.length, run = 0;
  for (var h = 0; h < n; h++) {
    var va = matchEff(a[h], 0), vb = matchEff(b[h], 0);
    if (va < vb) run++;
    else if (va > vb) run--;
    var rem = n - 1 - h;
    if (rem > 0 && Math.abs(run) > rem) return { lead: run, txt: Math.abs(run) + "&" + rem, decidedHole: h + 1 };
  }
  if (run > 0) return { lead: run, txt: run + " up", decidedHole: n };
  if (run < 0) return { lead: run, txt: (-run) + " up", decidedHole: n };
  return { lead: 0, txt: "Égalité", decidedHole: n };
}

/* Chouette : le renard (a) contre la meilleure balle du duo (b), scores effectifs trou par trou */
function chouetteArrays(scoresMe, s1, s2, renardKey) {
  var ren = renardKey === "p1" ? s1 : renardKey === "p2" ? s2 : scoresMe;
  var o1 = renardKey === "p1" ? scoresMe : s1;
  var o2 = renardKey === "p2" ? scoresMe : s2;
  var A = [], B = [];
  for (var h = 0; h < scoresMe.length; h++) {
    A.push(matchEff(ren[h], 0));
    B.push(Math.min(matchEff(o1[h], 0), matchEff(o2[h], 0)));
  }
  return { a: A, b: B };
}

/* Chouette : 3 joueurs, 6 points par trou.
   Scores differents : 4-2-0 · deux ex aequo : 3-3-0 (aux meilleurs) ou 4-1-1 (aux pires)
   · triple egalite : 2-2-2. Croix (X) = pire score. Renvoie {pts:[[a,b,c]...], tot:[..]} */
function chouettePoints(sA, sB, sC) {
  var pts = [], tot = [0, 0, 0];
  for (var h = 0; h < sA.length; h++) {
    var v = [matchEff(sA[h], 0), matchEff(sB[h], 0), matchEff(sC[h], 0)];
    var p;
    if (v[0] === v[1] && v[1] === v[2]) p = [2, 2, 2];
    else if (v[0] === v[1]) p = v[0] < v[2] ? [3, 3, 0] : [1, 1, 4];
    else if (v[0] === v[2]) p = v[0] < v[1] ? [3, 0, 3] : [1, 4, 1];
    else if (v[1] === v[2]) p = v[1] < v[0] ? [0, 3, 3] : [4, 1, 1];
    else {
      var o = [0, 1, 2].sort(function (x, y) { return v[x] - v[y]; });
      p = [0, 0, 0]; p[o[0]] = 4; p[o[1]] = 2; p[o[2]] = 0;
    }
    pts.push(p);
    for (var k = 0; k < 3; k++) tot[k] += p[k];
  }
  return { pts: pts, tot: tot };
}

/* Le Loup : 4 joueurs, le loup tourne a chaque trou (h % 4 sur [moi, j1, j2, j3]).
   Meilleure balle de chaque camp :
   - loup + allie (2 c. 2) : 2 pts pour chaque joueur du camp gagnant, 1 pt a chacun des 2 adversaires ;
   - loup solitaire : 3 pts s'il gagne, sinon 1 pt pour chacun des 3 ;
   - loup aveugle (annonce avant les departs) : 4 pts s'il gagne, sinon 1 pt a chacun des 3 ;
   - egalite : personne ne marque.
   teams[h] = { mode: "pair"|"solo"|"double", partner: slot|"me"|"p1"|"p2"|"p3"|null } */
function wolfPoints(sc, teams, rec) {
  var slots = ["me", "p1", "p2", "p3"];
  var rv = function (s, h) { var r = rec ? rec[s] : null; return r && r[h] ? r[h] : 0; };
  var pts = [], tot = [0, 0, 0, 0];
  for (var h = 0; h < sc.me.length; h++) {
    var t = (teams && teams[h]) ? teams[h] : { mode: "solo", partner: null };
    var v = { me: matchEff(sc.me[h], rv("me", h)), p1: matchEff(sc.p1[h], rv("p1", h)), p2: matchEff(sc.p2[h], rv("p2", h)), p3: matchEff(sc.p3[h], rv("p3", h)) };
    var wolf = h % 4;
    var campA = t.mode === "pair" ? [wolf, slots.indexOf(t.partner || "p1")] : [wolf];
    var campB = [0, 1, 2, 3].filter(function (i) { return campA.indexOf(i) === -1; });
    var bestA = Math.min.apply(null, campA.map(function (i) { return v[slots[i]]; }));
    var bestB = Math.min.apply(null, campB.map(function (i) { return v[slots[i]]; }));
    var p = [0, 0, 0, 0];
    if (bestA < bestB) campA.forEach(function (i) { p[i] = t.mode === "double" ? 4 : t.mode === "solo" ? 3 : 2; });
    else if (bestB < bestA) campB.forEach(function (i) { p[i] = 1; });
    pts.push(p);
    for (var k = 0; k < 4; k++) tot[k] += p[k];
  }
  return { pts: pts, tot: tot };
}

/* ---------- Formules de jeu supplémentaires ----------
   Lapin, Skin Game, Shamble, Double Bogey Net, Banquier.
   Toutes les comparaisons utilisent le score effectif (croix X = pire score). */

/* Comparateurs effectifs d'un groupe de joueurs (0 = coups reçus nuls si recs absent).
   sArrs : tableau des cartes (une par joueur) ; recs : { me, p1, p2, p3 } ou null. */
function grpEffHole(sArrs, recs, h) {
  var rk = ["me", "p1", "p2", "p3"];
  return sArrs.map(function (s, i) {
    var r = recs && recs[rk[i]] ? recs[rk[i]][h] : 0;
    return matchEff(s[h], r);
  });
}

/* Le Lapin : chaque trou, 1 pt par adversaire strictement battu (remis en jeu
   à chaque trou). sArrs = 2 à 4 cartes. Renvoie { pts, tot }. */
function lapinPoints(sArrs, recs) {
  var n = sArrs.length, holes = sArrs[0].length;
  var pts = [], tot = [];
  for (var p = 0; p < n; p++) tot.push(0);
  for (var h = 0; h < holes; h++) {
    var eff = grpEffHole(sArrs, recs, h);
    var ph = [];
    for (var i = 0; i < n; i++) {
      var c = 0;
      for (var j = 0; j < n; j++) if (j !== i && eff[j] > eff[i]) c++;
      ph.push(c);
      tot[i] += c;
    }
    pts.push(ph);
  }
  return { pts: pts, tot: tot };
}

/* Skin Game : 1 skin par trou, remporté uniquement seul meilleur score ;
   égalité = report au trou suivant. Clôture des skins non remportés fixée
   avant le départ : "none" (non attribués) ou "share" (partage équitable). */
function skinsPoints(sArrs, recs, closeRule) {
  var n = sArrs.length, holes = sArrs[0].length;
  var tot = [], perHole = [], carried = 0, shared = 0;
  for (var p = 0; p < n; p++) tot.push(0);
  for (var h = 0; h < holes; h++) {
    var eff = grpEffHole(sArrs, recs, h);
    var best = Math.min.apply(null, eff);
    var winners = [];
    for (var i = 0; i < n; i++) if (eff[i] === best) winners.push(i);
    if (winners.length === 1) {
      var val = carried + 1;
      tot[winners[0]] += val;
      perHole.push({ winner: winners[0], value: val, carryAfter: 0 });
      carried = 0;
    } else {
      carried++;
      perHole.push({ winner: null, value: 0, carryAfter: carried });
    }
  }
  if (carried > 0 && closeRule === "share") {
    shared = carried / n;
    for (var p2 = 0; p2 < n; p2++) tot[p2] += carried / n;
  }
  return { tot: tot, perHole: perHole, carried: carried, shared: shared };
}

/* Double Bogey Net : score retenu plafonné à par + 2 + coups reçus du trou.
   Un trou non terminé (X) est compté au plafond. Le brut reste conservé. */
function dblBogeyAdj(scores, pars, recs) {
  var adj = [], grossTotal = 0, total = 0, capped = 0;
  for (var h = 0; h < pars.length; h++) {
    var cap = pars[h] + 2 + (recs ? (recs[h] || 0) : 0);
    var sc = scores[h];
    var isX = !sc || sc < 1;
    grossTotal += sc || 0;
    var a = isX ? cap : Math.min(sc, cap);
    if (isX || a !== sc) capped++;
    adj.push(a);
    total += a;
  }
  return { adj: adj, total: total, grossTotal: grossTotal, capped: capped };
}

/* Shamble : score d'équipe d'un trou = somme des N meilleurs scores (net si
   coups reçus fournis). Un trou non terminé (X) compte par + 2 + reçus. */
function shambleHole(scoresArr, recArr, retain, par) {
  var eff = scoresArr.map(function (s, i) {
    var r = recArr && recArr[i] ? recArr[i] : 0;
    if (!s || s < 1) return (par ? par + 2 + r : 99);
    return s - r;
  });
  eff.sort(function (a, b) { return a - b; });
  var t = 0;
  for (var i = 0; i < Math.min(retain, eff.length); i++) t += eff[i];
  return t;
}

/* Banquier / Blackjack : un joueur tient la banque, les autres l'affrontent.
   opts : { reserve (100 par défaut), stake (1), banker0 ("me"|"p1"...),
   doubles : { holeIdx: { p1: true... } }, firstPutt : { holeIdx: slot } }.
   Renvoie { bankers par trou, balances finales, balanceLog, transfers }.
   Solde jamais négatif : le transfert est plafonné par les deux soldes. */
function banquierSimulate(sArrs, recs, opts) {
  var slots = ["me", "p1", "p2", "p3"].slice(0, sArrs.length);
  var o = opts || {};
  var stake = o.stake || 1;
  var balances = {};
  slots.forEach(function (s) { balances[s] = o.reserve === undefined ? 100 : o.reserve; });
  var banker = o.banker0 || slots[0];
  var bankers = [], transfers = [], balanceLog = [];
  for (var h = 0; h < sArrs[0].length; h++) {
    var eff = grpEffHole(sArrs, recs, h);
    var dbl = (o.doubles && o.doubles[h]) || {};
    var bEff = eff[slots.indexOf(banker)];
    var winners = [];
    slots.forEach(function (s, i) {
      if (s === banker) return;
      var stakeHere = stake * (dbl[s] ? 2 : 1);
      if (eff[i] === bEff) { transfers.push({ hole: h, from: s, to: null, amount: 0 }); return; }
      var attWins = eff[i] < bEff;
      var amount = Math.min(stakeHere, balances[s], balances[banker]);
      if (amount > 0) {
        if (attWins) { balances[s] += amount; balances[banker] -= amount; }
        else { balances[s] -= amount; balances[banker] += amount; }
      }
      transfers.push({ hole: h, from: attWins ? banker : s, to: attWins ? s : banker, amount: amount });
      if (attWins) winners.push(s);
    });
    bankers.push(banker);
    balanceLog.push({});
    slots.forEach(function (s) { balanceLog[h][s] = balances[s]; });
    /* Changement de banquier : le meilleur attaquant vainqueur prend la banque.
       Égalité entre attaquants : celui qui a rentré son putt en premier (saisi). */
    if (winners.length) {
      var bestEff = Math.min.apply(null, winners.map(function (s) { return eff[slots.indexOf(s)]; }));
      var tied = winners.filter(function (s) { return eff[slots.indexOf(s)] === bestEff; });
      banker = (tied.length > 1 && o.firstPutt && o.firstPutt[h] && tied.indexOf(o.firstPutt[h]) !== -1)
        ? o.firstPutt[h] : tied[0];
    }
  }
  return { bankers: bankers, balances: balances, balanceLog: balanceLog, transfers: transfers };
}

function matchResult(scoresA, scoresB, course, recA, recB) {
  var holes = course.pars.length, adjA = [], adjB = [];
  for (var h = 0; h < holes; h++) {
    adjA.push(matchEff(scoresA[h], recA ? recA[h] : 0));
    adjB.push(matchEff(scoresB[h], recB ? recB[h] : 0));
  }
  var m = matchScoreLabel(adjA, adjB);
  if (m.lead > 0) return { lead: m.lead, text: "+" + m.lead, label: "Victoire " + m.txt, win: true, score: m.txt, decidedHole: m.decidedHole };
  if (m.lead < 0) return { lead: m.lead, text: String(m.lead), label: "Défaite " + m.txt, win: false, score: m.txt, decidedHole: m.decidedHole };
  return { lead: 0, text: "É", label: "Égalité", win: null, score: "Égalité", decidedHole: holes };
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
      a[h] = Math.min(matchEff(cfg.scores[h], recs[0][h]), matchEff(cfg.partnerScores[h], recs[1][h]));
      b[h] = Math.min(matchEff(cfg.oppScores[h], recs[2][h]), matchEff(cfg.opp2Scores[h], recs[3][h]));
    }
  } else {
    var rec2 = crs && crs.length >= 2 ? netReceiversTotals(crs[0], crs[2], course, cfg.pct) : { a: null, b: null };
    for (h = 0; h < n; h++) {
      a[h] = matchEff(cfg.scores[h], rec2.a ? rec2.a[h] : 0);
      b[h] = matchEff(cfg.oppScores[h], rec2.b ? rec2.b[h] : 0);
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
  /* Préférences distinctes par type + limite anti-spam (événements regroupés) */
  var prefs = state.settings.notifPrefs || {};
  if (prefs[type] === false && type !== "invite" && type !== "defi") return;
  var recentSame = state.notifications.filter(function (n) { return n.type === (type || "info") && Date.now() - n.date < 30000; }).length;
  if (recentSame >= 3 && type !== "invite" && type !== "defi") return;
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

/* Tous les scores finaux possibles d'un match-play (notation golf) :
   « X&Y » (gagné par X avec Y trous à jouer) puis « 2 up » / « 1 up » (décidé au 18e trou). */
function matchScoreOptions() {
  var out = [];
  for (var rem = 8; rem >= 1; rem--) {
    for (var l = Math.min(10, 18 - rem); l > rem; l--) out.push(l + "&" + rem);
  }
  out.push("2 up");
  out.push("1 up");
  return out;
}
