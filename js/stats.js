/* ============================================================
   Pitcher Golf — Module statistiques (couche calcul, sans DOM)
   Toutes les fonctions sont pures et testables.
   Conventions : une donnée manquante = null, jamais comptée
   comme une performance négative. 0 = une vraie valeur.
   ============================================================ */

/* ---------- Classification d'un écart au par ---------- */
function scoreLabel(diff) {
  if (diff === null || diff === undefined) return "";
  if (diff <= -3) return "albatros";
  if (diff === -2) return "eagle";
  if (diff === -1) return "birdie";
  if (diff === 0) return "par";
  if (diff === 1) return "bogey";
  if (diff === 2) return "double";
  return "triple";
}
var SCORE_ORDER = ["albatros", "eagle", "birdie", "par", "bogey", "double", "triple"];
var SCORE_LABELS = { albatros: "Albatros", eagle: "Eagle", birdie: "Birdie", par: "Par", bogey: "Bogey", double: "Double bogey", triple: "Triple et +" };

/* Détails d'un trou : putts / fairway / GIR / pénalités / bunkers */
function holeFacts(round, course, h) {
  var d = (round.details && round.details[h]) ? round.details[h] : {};
  var strokes = (round.scores && round.scores[h] !== undefined && round.scores[h] !== null) ? round.scores[h] : null;   /* partie planifiée ou sans carte : aucune donnée */
  var par = course.pars[h];
  var putts = (d.p === undefined || d.p === null || d.p === "") ? null : Number(d.p);
  var gir = null;
  if (d.g === true || d.g === false) gir = d.g;   /* saisie manuelle prioritaire */
  else if (putts !== null && putts !== undefined) gir = (strokes - putts) <= (par - 2);
  var isX = !strokes || strokes < 1;   /* croix (X) : trou non terminé */
  if (gir === null && isX) gir = false;
  return {
    par: par,
    strokes: strokes,
    isX: isX,
    diff: isX ? null : strokes - par,
    label: isX ? "" : scoreLabel(strokes - par),
    putts: putts,
    gir: gir,
    fairway: par >= 4 ? (d.f || null) : null,   /* FIR : par 4 et 5 uniquement */
    girMiss: d.gm || null,   /* direction du GIR manqué : short / long / left / right */
    penalties: (d.pen === undefined || d.pen === null) ? null : Number(d.pen),
    bunkers: (d.b === undefined || d.b === null) ? null : Number(d.b),
  };
}

/* ---------- Résumé détaillé d'une partie ---------- */
function roundDetail(round) {
  var course = courseById(round.courseId);
  var n = course.pars.length;
  if (!round.scores) {
    return {
      round: round, course: course, holes: n,
      gross: 0, parTotal: 0, vsPar: 0, points: 0,
      dist: { albatros: 0, eagle: 0, birdie: 0, par: 0, bogey: 0, double: 0, triple: 0 },
      par3: { n: 0, strokes: 0 }, par4: { n: 0, strokes: 0 }, par5: { n: 0, strokes: 0 },
      front: null, back: null,
      putts: 0, puttsHoles: 0, putts0: 0, putts1: 0, putts2: 0, putts3: 0, putts4: 0, threePutts: 0,
      gir: 0, girHoles: 0, girByPar: { 3: { n: 0, hit: 0 }, 4: { n: 0, hit: 0 }, 5: { n: 0, hit: 0 } },
      girMiss: { short: 0, long: 0, left: 0, right: 0 },
      firEligible: 0, firHit: 0, firLeft: 0, firRight: 0, firUnknown: 0,
      scrambles: 0, missedGir: 0, scrOcc: 0, scrDone: 0, scrBunkOcc: 0, scrBunkDone: 0,
      penalties: 0, penaltiesHoles: 0, bunkers: 0, bunkersHoles: 0, bunkerHoles: 0,
      sba: 0, sbaHoles: 0,
      index: round.index !== undefined ? round.index : null,
      noCard: true,
    };
  }
  var det = {
    round: round, course: course, holes: n,
    gross: 0, parTotal: 0, vsPar: 0, points: roundPoints ? roundPoints(round) : 0,
    dist: { albatros: 0, eagle: 0, birdie: 0, par: 0, bogey: 0, double: 0, triple: 0 },
    par3: { n: 0, strokes: 0 }, par4: { n: 0, strokes: 0 }, par5: { n: 0, strokes: 0 },
    front: null, back: null,
    putts: 0, puttsHoles: 0, putts0: 0, putts1: 0, putts2: 0, putts3: 0, putts4: 0, threePutts: 0,
    gir: 0, girHoles: 0, girByPar: { 3: { n: 0, hit: 0 }, 4: { n: 0, hit: 0 }, 5: { n: 0, hit: 0 } },
    girMiss: { short: 0, long: 0, left: 0, right: 0 },
    firEligible: 0, firHit: 0, firLeft: 0, firRight: 0, firUnknown: 0,
    scrambles: 0, missedGir: 0, scrOcc: 0, scrDone: 0, scrBunkOcc: 0, scrBunkDone: 0,
    penalties: 0, penaltiesHoles: 0, bunkers: 0, bunkersHoles: 0, bunkerHoles: 0,
    sba: 0, sbaHoles: 0,
    index: round.index !== undefined ? round.index : null,
  };
  var frontDiff = 0, frontN = 0, backDiff = 0, backN = 0;
  for (var h = 0; h < n; h++) {
    var f = holeFacts(round, course, h);
    det.gross += f.strokes;
    det.parTotal += f.par;
    if (f.label) det.dist[f.label]++;
    if (!f.isX) {
      if (f.par === 3) { det.par3.n++; det.par3.strokes += f.strokes; }
      if (f.par === 4) { det.par4.n++; det.par4.strokes += f.strokes; }
      if (f.par === 5) { det.par5.n++; det.par5.strokes += f.strokes; }
    }
    if (f.diff === null) { /* croix : trou exclu des moyennes d'écart */ }
    else if (n >= 18 && h < 9) { frontDiff += f.diff; frontN++; } else if (n >= 18) { backDiff += f.diff; backN++; }
    if (f.putts !== null) {
      det.putts += f.putts; det.puttsHoles++;
      if (f.putts === 0) det.putts0++;          /* trou explicitement enregistré à 0 putt */
      else if (f.putts === 1) det.putts1++;
      else if (f.putts === 2) det.putts2++;
      else if (f.putts >= 3) { det.putts3 += f.putts; det.threePutts++; }
      if (f.putts >= 4) det.putts4++;
    }
    if (f.gir !== null) {
      det.girHoles++;
      if (f.gir) det.gir++;
      else {
        if (f.girMiss) det.girMiss[f.girMiss] = (det.girMiss[f.girMiss] || 0) + 1;
        if (!f.isX) {   /* scrambling : uniquement les greens manqués avec résultat connu */
          det.scrOcc++;
          if (f.strokes <= f.par) det.scrDone++;
          if (f.bunkers !== null && f.bunkers > 0) { det.scrBunkOcc++; if (f.strokes <= f.par) det.scrBunkDone++; }
        }
      }
      det.girByPar[f.par].n++;
      if (f.gir) det.girByPar[f.par].hit++;
    }
    if (f.par >= 4) {
      det.firEligible++;
      if (f.fairway === "hit") det.firHit++;
      else if (f.fairway === "left") det.firLeft++;
      else if (f.fairway === "right") det.firRight++;
      else det.firUnknown++;
    }
    if (f.gir === false) {
      det.missedGir++;
      if (f.strokes <= f.par) det.scrambles++;   /* par sauvé après green manqué */
    }
    if (f.penalties !== null) { det.penalties += f.penalties; det.penaltiesHoles++; }
    if (f.bunkers !== null) { det.bunkers += f.bunkers; det.bunkersHoles++; }
    if (f.bunkers !== null && f.bunkers > 0) det.bunkerHoles++;
    if (!f.isX) {   /* Score Brut Ajusté (SBA) : chaque trou plafonné au double bogey net */
      var recH = typeof strokesReceived === "function" ? strokesReceived(round.index || 0, course, h) : 0;
      det.sba += Math.min(f.strokes, f.par + recH + 2);
      det.sbaHoles++;
    }
  }
  det.vsPar = det.gross - det.parTotal;
  if (frontN) det.front = frontDiff / frontN;
  if (backN) det.back = backDiff / backN;
  return det;
}

/* GIR d'un trou : green atteint avec au moins deux coups de moins que le par.
   Sans putts renseignés, on déduit depuis le score brut (borne haute). */
function girForRound(round, course, h) {
  var f = holeFacts(round, course, h);
  return f.gir;
}

/* ---------- Filtres ---------- */
function filterRounds(rounds, f) {
  var out = rounds.slice().sort(function (a, b) { return b.date - a.date; });
  if (f) {
    if (f.courseId && f.courseId !== "all") out = out.filter(function (r) { return r.courseId === f.courseId; });
    else if (f.courseExcl && f.courseExcl.length) out = out.filter(function (r) { return f.courseExcl.indexOf(r.courseId) === -1; });
    if (f.format === "9") out = out.filter(function (r) { return courseById(r.courseId).pars.length === 9; });
    if (f.format === "18") out = out.filter(function (r) { return courseById(r.courseId).pars.length === 18; });
    if (f.type && f.type !== "all") out = out.filter(function (r) { return r.type === f.type; });
    if (f.champ && f.champ !== "all") out = out.filter(function (r) { return f.champ === "none" ? !r.champId : r.champId === f.champ; });
    if (f.ids) out = out.filter(function (r) { return f.ids.indexOf(r.id) !== -1; });   /* sélection manuelle : remplace le filtre 5/10/20 */
    else if (f.period === "5" || f.period === "10" || f.period === "20") out = out.slice(0, Number(f.period));
    else if (f.period === "season") {
      var y = new Date().getFullYear();
      out = out.filter(function (r) { return new Date(r.date).getFullYear() === y; });
    }
  }
  return out;
}

/* ---------- Agrégat sur un ensemble de parties ---------- */
/* ---------- Strokes gained (simplifié) ----------
   Le strokes gained compare chaque trou aux coups « attendus » d'un joueur de
   référence (scratch) : par 3 = 3,05 coups, par 4 = 3,95, par 5 = 4,75.
   SG trou = coups attendus − coups réels (positif = coups gagnés).
   SG putting : putts attendus 1,85 sur un GIR, 2,45 sinon. */
var SG_BASELINE = { 3: 3.05, 4: 3.95, 5: 4.75 };
function strokesGained(round) {
  var course = courseById(round.courseId);
  var tot = 0, put = 0, n = 0;
  for (var h = 0; h < course.pars.length; h++) {
    var sc = round.scores[h];
    if (!sc || sc < 1) continue;   /* croix : trou exclu */
    var par = course.pars[h];
    var exp = SG_BASELINE[par] || par;
    tot += exp - sc;
    n++;
    var d = round.details && round.details[h] ? round.details[h] : null;
    var p = d && d.p !== null && d.p !== undefined && d.p !== "" ? Number(d.p) : null;
    if (p !== null && !isNaN(p)) {
      var gir = d.g === true ? true : d.g === false ? false : (sc - p) <= (par - 2);
      put += (gir ? 1.85 : 2.45) - p;
    }
  }
  return { total: tot, putting: put, ttg: tot - put, holes: n };
}

function aggregateStats(rounds) {
  var ag = {
    count: rounds.length,
    rounds: rounds.slice().sort(function (a, b) { return a.date - b.date; }),
    holesPlayed: 0, gross: 0, parTotal: 0,
    dist: { albatros: 0, eagle: 0, birdie: 0, par: 0, bogey: 0, double: 0, triple: 0 },
    par3: { n: 0, strokes: 0 }, par4: { n: 0, strokes: 0 }, par5: { n: 0, strokes: 0 },
    frontSum: 0, frontN: 0, backSum: 0, backN: 0,
    putts: 0, puttsHoles: 0, putts0: 0, putts1: 0, putts2: 0, putts3: 0, putts4: 0, threePutts: 0,
    puttsRoundSum: 0, puttsRoundN: 0,
    gir: 0, girHoles: 0,
    girByPar: { 3: { n: 0, hit: 0 }, 4: { n: 0, hit: 0 }, 5: { n: 0, hit: 0 } },
    girMiss: { short: 0, long: 0, left: 0, right: 0 },
    firEligible: 0, firHit: 0, firLeft: 0, firRight: 0,
    scrambles: 0, missedGir: 0, scrOcc: 0, scrDone: 0, scrBunkOcc: 0, scrBunkDone: 0,
    penalties: 0, bunkers: 0, bunkerHoles: 0, sbaSum: 0, sbaN: 0, brutSum: 0, brutN: 0,
    best: null, worst: null,
    sg: { total: 0, putting: 0, ttg: 0 },
    sgRounds: 0,
  };
  var holeSum = [], holeN = [];
  ag.series = [];
  rounds.slice().sort(function (a, b) { return a.date - b.date; }).forEach(function (r) {
    if (!r.scores) return;   /* parties sans carte (amicale sans carte, match rapide) */
    var d = roundDetail(r);
    ag.holesPlayed += d.holes; ag.gross += d.gross; ag.parTotal += d.parTotal;
    var sg = strokesGained(r);
    if (sg.holes) { ag.sg.total += sg.total; ag.sg.putting += sg.putting; ag.sg.ttg += sg.ttg; ag.sgRounds++; }
    SCORE_ORDER.forEach(function (k) { ag.dist[k] += d.dist[k]; });
    [ag.par3, ag.par4, ag.par5].forEach(function (tgt, i) {
      var src = [d.par3, d.par4, d.par5][i];
      tgt.n += src.n; tgt.strokes += src.strokes;
    });
    if (d.front !== null) { ag.frontSum += d.front * 9; ag.frontN += 9; }
    if (d.back !== null) { ag.backSum += d.back * 9; ag.backN += 9; }
    ag.putts += d.putts; ag.puttsHoles += d.puttsHoles;
    ag.putts0 += d.putts0; ag.putts1 += d.putts1; ag.putts2 += d.putts2; ag.putts3 += d.putts3; ag.putts4 += d.putts4; ag.threePutts += d.threePutts;
    if (d.puttsHoles === d.holes && d.holes >= 9) { ag.puttsRoundSum += d.putts; ag.puttsRoundN++; }
    ag.gir += d.gir; ag.girHoles += d.girHoles;
    [3, 4, 5].forEach(function (p) { ag.girByPar[p].n += d.girByPar[p].n; ag.girByPar[p].hit += d.girByPar[p].hit; });
    ["short", "long", "left", "right"].forEach(function (k) { ag.girMiss[k] += d.girMiss[k] || 0; });
    ag.firEligible += d.firEligible; ag.firHit += d.firHit;
    ag.firLeft += d.firLeft; ag.firRight += d.firRight;
    ag.scrambles += d.scrambles; ag.missedGir += d.missedGir;
    ag.scrOcc += d.scrOcc; ag.scrDone += d.scrDone;
    ag.scrBunkOcc += d.scrBunkOcc; ag.scrBunkDone += d.scrBunkDone;
    ag.penalties += d.penalties; ag.bunkers += d.bunkers; ag.bunkerHoles += d.bunkerHoles;
    if (d.sbaHoles) { ag.sbaSum += d.sba; ag.sbaN++; }
    if (d.holes) { ag.brutSum += d.gross; ag.brutN++; }
    if (!ag.best || d.vsPar < ag.best.vsPar || (d.vsPar === ag.best.vsPar && d.points > ag.best.points)) ag.best = d;
    if (!ag.worst || d.vsPar > ag.worst.vsPar) ag.worst = d;
    d.facts = [];
    var course = d.course;
    for (var h = 0; h < d.holes; h++) {
      var f = holeFacts(r, course, h);
      if (f.diff !== null) { holeSum[h] = (holeSum[h] || 0) + f.diff; holeN[h] = (holeN[h] || 0) + 1; }
    }
    ag.series.push({
      date: r.date, label: fmtDayMonth ? fmtDayMonth(r.date) : null,
      vsPar: d.vsPar, points: d.points, gross: d.gross,
      putts: d.puttsHoles ? d.putts : null,
      gir: d.girHoles ? Math.round(100 * d.gir / d.girHoles) : null,
      fir: d.firEligible && d.firHit + d.firLeft + d.firRight ? Math.round(100 * d.firHit / (d.firHit + d.firLeft + d.firRight)) : null,
      birdies: d.dist.birdie + d.dist.eagle + d.dist.albatros,
      doubles: d.dist.double + d.dist.triple,
      index: r.index !== undefined ? r.index : null,
      courseId: r.courseId,
      brut: d.gross,
      sba: d.sbaHoles ? d.sba : null,
      roundId: r.id,
      type: r.type || "amical",
      name: r.name || null,
      round: r,
    });
  });
  ag.holeAvg = holeSum.map(function (s, i) { return holeN[i] ? s / holeN[i] : null; });
  ag.bestHole = null; ag.hardHole = null;
  ag.holeAvg.forEach(function (v, i) {
    if (v === null) return;
    if (ag.bestHole === null || v < ag.holeAvg[ag.bestHole]) ag.bestHole = i;
    if (ag.hardHole === null || v > ag.holeAvg[ag.hardHole]) ag.hardHole = i;
  });
  ag.avgVsPar = ag.count ? (ag.gross - ag.parTotal) / ag.count : 0;
  ag.avgVsParPerHole = ag.holesPlayed ? (ag.gross - ag.parTotal) / ag.holesPlayed : 0;
  ag.avgPoints = ag.count ? ag.series.reduce(function (a, s) { return a + s.points; }, 0) / ag.count : 0;
  ag.parOrBetter = ag.holesPlayed ? Math.round(100 * (ag.dist.par + ag.dist.birdie + ag.dist.eagle + ag.dist.albatros) / ag.holesPlayed) : 0;
  ag.girPct = ag.girHoles ? Math.round(100 * ag.gir / ag.girHoles) : null;
  ag.firRecorded = ag.firHit + ag.firLeft + ag.firRight;
  ag.firPct = ag.firRecorded ? Math.round(100 * ag.firHit / ag.firRecorded) : null;
  ag.puttsPerHole = ag.puttsHoles ? ag.putts / ag.puttsHoles : null;
  ag.puttsPerRound = ag.puttsRoundN ? ag.puttsRoundSum / ag.puttsRoundN : null;
  ag.scramblePct = ag.missedGir ? Math.round(100 * ag.scrambles / ag.missedGir) : null;
  ag.scrPct = ag.scrOcc ? Math.round(100 * ag.scrDone / ag.scrOcc) : null;
  ag.scrBunkPct = ag.scrBunkOcc ? Math.round(100 * ag.scrBunkDone / ag.scrBunkOcc) : null;
  ag.girMissRec = ag.girMiss.short + ag.girMiss.long + ag.girMiss.left + ag.girMiss.right;
  ag.avgSba = ag.sbaN ? ag.sbaSum / ag.sbaN : null;
  ag.avgBrut = ag.brutN ? ag.brutSum / ag.brutN : null;
  ag.sgAvg = ag.sgRounds ? { total: ag.sg.total / ag.sgRounds, putting: ag.sg.putting / ag.sgRounds, ttg: ag.sg.ttg / ag.sgRounds } : null;
  return ag;
}

/* ---------- Évolution : comparaison fenêtre récente vs précédente ---------- */
function windowCompare(ag, size) {
  var s = ag.series;
  var recent = s.slice(-size), prev = s.slice(Math.max(0, s.length - 2 * size), s.length - size);
  function avg(arr, key) {
    var vals = arr.map(function (x) { return x[key]; }).filter(function (v) { return v !== null && v !== undefined; });
    return vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null;
  }
  return {
    recentN: recent.length, prevN: prev.length,
    vsPar: { recent: avg(recent, "vsPar"), prev: avg(prev, "vsPar") },
    putts: { recent: avg(recent, "putts"), prev: avg(prev, "putts") },
    gir: { recent: avg(recent, "gir"), prev: avg(prev, "gir") },
    fir: { recent: avg(recent, "fir"), prev: avg(prev, "fir") },
    birdies: { recent: avg(recent, "birdies"), prev: avg(prev, "birdies") },
    doubles: { recent: avg(recent, "doubles"), prev: avg(prev, "doubles") },
  };
}

/* Analyse automatique (uniquement à partir des données réelles) */
function computeInsights(ag, size) {
  var w = windowCompare(ag, size || 5);
  var out = [];
  function delta(cur, prev, invert) {   /* invert : plus bas = mieux */
    if (cur === null || prev === null) return null;
    var d = cur - prev;
    return invert ? -d : d;
  }
  var areas = [
    { key: "putts", perf: true, label: "putting", emoji: "🏌️", w: w.putts, invert: true, unit: " putt/parcours" },
    { key: "gir", label: "greens en régulation", emoji: "🎯", w: w.gir, unit: " pts de GIR" },
    { key: "fir", label: "fairways en régulation", emoji: "🛣️", w: w.fir, unit: " pts de FIR" },
    { key: "birdies", label: "birdies", emoji: "🐦", w: w.birdies, unit: " birdie/partie" },
    { key: "doubles", label: "gros scores évités", emoji: "🛡️", w: w.doubles, invert: true, unit: " double+/partie" },
    { key: "vsPar", label: "score moyen", emoji: "📊", w: w.vsPar, invert: true, unit: " coup/partie" },
  ];
  var gains = [], losses = [];
  areas.forEach(function (a) {
    var d = delta(a.w.recent, a.w.prev, a.invert);
    if (d === null || Math.abs(d) < 0.15) return;
    var txt = {
      putts: "Ton putting progresse : tu as gagné " + Math.abs(d).toFixed(1) + " putt par parcours sur tes dernières parties.",
      gir: "Tes greens en régulation progressent : +" + Math.abs(d).toFixed(0) + " pts sur la période.",
      fir: "Tes départs sont plus précis : +" + Math.abs(d).toFixed(0) + " pts de fairways touchés.",
      birdies: "Tu fais plus de birdies : +" + Math.abs(d).toFixed(1) + " par partie.",
      doubles: "Tu limites mieux les dégâts : " + Math.abs(d).toFixed(1) + " double bogey ou + en moins par partie.",
      vsPar: "Ton score moyen progresse : " + Math.abs(d).toFixed(1) + " coup de mieux par partie.",
    }[a.key];
    gains.push({ d: d, text: txt, emoji: a.emoji });
    var loseTxt = {
      putts: "Ton putting est en retrait : " + Math.abs(d).toFixed(1) + " putt de plus par parcours qu'avant.",
      gir: "Tes greens en régulation reculent : -" + Math.abs(d).toFixed(0) + " pts.",
      fir: "Ta précision au départ baisse : -" + Math.abs(d).toFixed(0) + " pts de fairways.",
      birdies: "Moins de birdies qu'avant : -" + Math.abs(d).toFixed(1) + " par partie.",
      doubles: "Plus de gros scores : +" + Math.abs(d).toFixed(1) + " double bogey ou + par partie.",
      vsPar: "Ton score moyen recule : " + Math.abs(d).toFixed(1) + " coup de plus par partie.",
    }[a.key];
    losses.push({ d: d, text: loseTxt, emoji: a.emoji });
  });
  gains.sort(function (a, b) { return b.d - a.d; });
  losses.sort(function (a, b) { return b.d - a.d; });
  if (gains[0]) out.push({ type: "plus", emoji: gains[0].emoji, text: gains[0].text });
  if (losses[0]) out.push({ type: "moins", emoji: losses[0].emoji, text: losses[0].text });
  /* Axes absolus (niveau, pas tendance) */
  if (ag.girPct !== null && ag.girPct < 35) out.push({ type: "axe", emoji: "🎯", text: "Ton pourcentage de greens en régulation (" + ag.girPct + " %) reste ton principal axe de progression : vise d'abord le centre des greens." });
  if (ag.firPct !== null && ag.firPct < 40) out.push({ type: "axe", emoji: "🛣️", text: "Seulement " + ag.firPct + " % de fairways touchés : travaille ta routine de départ avant la puissance." });
  if (ag.puttsPerHole !== null && ag.puttsPerHole > 2.0) out.push({ type: "axe", emoji: "🏌️", text: "À " + ag.puttsPerHole.toFixed(2) + " putt par trou, chaque trou gagné au putting vaut presque un coup par partie." });
  if (ag.threePutts === 0 && ag.puttsHoles >= 27) out.push({ type: "plus", emoji: "🎯", text: "Zéro three-putt sur " + ag.puttsHoles + " trous renseignés : ton contrôle de distance au putting est solide." });
  return out;
}

/* ---------- Records (détection au moment de la sauvegarde) ---------- */
function detectRecords(newDetail, prevRounds) {
  var recs = [];
  var prev = prevRounds.map(roundDetail);
  var sameHoles = prev.filter(function (d) { return d.holes === newDetail.holes; });
  function better(val, ref, lower) { return ref === null || (lower ? val < ref : val > ref); }
  /* Meilleure partie Stableford (même nombre de trous) */
  if (better(newDetail.points, sameHoles.length ? Math.max.apply(null, sameHoles.map(function (d) { return d.points; })) : null, false))
    recs.push({ key: "points", emoji: "🏆", title: "Record de points", text: newDetail.points + " points en Stableford — ta meilleure carte !" });
  /* Meilleur score brut vs par */
  if (better(newDetail.vsPar, sameHoles.length ? Math.min.apply(null, sameHoles.map(function (d) { return d.vsPar; })) : null, true))
    recs.push({ key: "vspar", emoji: "🎯", title: "Meilleur score", text: vsParLabel ? vsParLabel(newDetail.vsPar) + " — ton meilleur score brut !" : "Meilleur score brut !" });
  /* Birdies / eagles */
  if (newDetail.dist.birdie > 0 && better(newDetail.dist.birdie, sameHoles.length ? Math.max.apply(null, sameHoles.map(function (d) { return d.dist.birdie; })) : null, false))
    recs.push({ key: "birdies", emoji: "🐦", title: "Record de birdies", text: newDetail.dist.birdie + " birdies dans la même partie !" });
  if (newDetail.dist.eagle > 0 && !prev.some(function (d) { return d.dist.eagle > 0; }))
    recs.push({ key: "eagle", emoji: "🦅", title: "Premier eagle", text: "Premier eagle enregistré sur Pitcher Golf !" });
  if (newDetail.dist.albatros > 0)
    recs.push({ key: "albatros", perf: true, emoji: "💎", title: "Albatros", text: "Un albatros ! Performance d'exception." });
  /* Hole-in-one */
  if (newDetail.course.pars.some(function (p, i) { return newDetail.round.scores[i] === 1; }))
    recs.push({ key: "ace", emoji: "🕳️", title: "Trou en un", text: "TROU EN UN ! 🎉" });
  /* GIR / FIR avec minimum de données */
  if (newDetail.girHoles >= 9 && better(newDetail.girHoles ? Math.round(100 * newDetail.gir / newDetail.girHoles) : null,
      prev.filter(function (d) { return d.girHoles >= 9; }).map(function (d) { return Math.round(100 * d.gir / d.girHoles); }).reduce(function (a, b, i, arr) { return i === 0 ? b : Math.max(a, b); }, null), false))
    recs.push({ key: "gir", emoji: "🎯", title: "Record de GIR", text: Math.round(100 * newDetail.gir / newDetail.girHoles) + " % de greens en régulation — nouveau record." });
  var nf = newDetail.firHit + newDetail.firLeft + newDetail.firRight;
  if (nf >= 6) {
    var pct = Math.round(100 * newDetail.firHit / nf);
    var prevFir = prev.map(function (d) { var t = d.firHit + d.firLeft + d.firRight; return t >= 6 ? Math.round(100 * d.firHit / t) : null; }).filter(function (v) { return v !== null; });
    if (better(pct, prevFir.length ? Math.max.apply(null, prevFir) : null, false))
      recs.push({ key: "fir", emoji: "🛣️", title: "Record de FIR", text: pct + " % de fairways touchés — nouveau record." });
  }
  /* Scramble : au moins 3 par sauvés */
  if (newDetail.scrambles >= 3 && !prev.some(function (d) { return d.scrambles >= 3; }))
    recs.push({ key: "scramble", emoji: "🪄", title: "Jeu court d'élite", text: newDetail.scrambles + " pars sauvés après un green manqué !" });
  return recs;
}

/* ---------- Badges (mérites du profil) ---------- */
/* Ancienneté dans l'application (pour les badges fidélité / anniversaire) */
function seniorityDays() {
  var p = playerById(state.me);
  if (!p || !p.createdAt) return 0;
  return Math.floor((Date.now() - p.createdAt) / 86400000);
}

var BADGES = [
  { key: "first-round", name: "Baptême", emoji: "⛳", desc: "Première partie enregistrée", test: function (ag) { return ag.count >= 1; } },
  { key: "regular", name: "Régulier", emoji: "📅", desc: "5 parties jouées", test: function (ag) { return ag.count >= 5; } },
  { key: "veteran", name: "Vétéran", emoji: "🛡️", desc: "20 parties jouées", test: function (ag) { return ag.count >= 20; } },
  { key: "first-birdie", name: "Premier birdie", emoji: "🐦", desc: "Un birdie en partie", test: function (ag) { return ag.dist.birdie >= 1; } },
  { key: "first-eagle", name: "Chasseur d'aigles", emoji: "🦅", desc: "Un eagle en partie", test: function (ag) { return ag.dist.eagle >= 1; } },
  { key: "albatros", name: "Albatros", emoji: "💎", desc: "Un albatros (rareté !)", test: function (ag) { return ag.dist.albatros >= 1; } },
  { key: "birdie-party", name: "Rafale", emoji: "🔥", desc: "4 birdies ou + dans une partie", test: function (ag) { return ag.series.some(function (s) { return s.birdies >= 4; }); } },
  { key: "par-round", name: "Carte au par", emoji: "🎯", desc: "Une partie au par ou mieux", test: function (ag) { return ag.best && ag.best.vsPar <= 0; } },
  { key: "gir50", name: "Sniper du green", emoji: "🏹", desc: "GIR moyen ≥ 50 %", test: function (ag) { return ag.girPct !== null && ag.girPct >= 50; } },
  { key: "fir60", name: "Départ net", emoji: "🛣️", desc: "FIR moyen ≥ 60 %", test: function (ag) { return ag.firPct !== null && ag.firPct >= 60; } },
  { key: "putts", name: "Main de velours", emoji: "🏌️", desc: "Moyenne ≤ 1,9 putt par trou", test: function (ag) { return ag.puttsPerHole !== null && ag.puttsPerHole <= 1.9; } },
  { key: "no3putt", name: "Anti three-putt", emoji: "🚫", desc: "≥ 27 trous sans three-putt", test: function (ag) { return ag.puttsHoles >= 27 && ag.threePutts === 0; } },
  { key: "scrambler", name: "Magicien du bunk", emoji: "🪄", desc: "Scramble ≥ 30 %", test: function (ag) { return ag.scramblePct !== null && ag.scramblePct >= 30; } },
  { key: "loyal10", name: "Fidèle", emoji: "🎽", desc: "10 parties jouées", test: function (ag) { return ag.count >= 10; } },
  { key: "loyal25", name: "Pilier du club", emoji: "🏛️", desc: "25 parties jouées", test: function (ag) { return ag.count >= 25; } },
  { key: "loyal50", name: "Pilier confirmé", emoji: "🎖️", desc: "50 parties jouées", test: function (ag) { return ag.count >= 50; } },
  { key: "loyal100", name: "Centurion", emoji: "💯", desc: "100 parties jouées", test: function (ag) { return ag.count >= 100; } },
  { key: "anniv1", name: "1 an de golf ensemble", emoji: "🎂", desc: "Un an d'inscription sur Pitcher Golf", test: function () { return seniorityDays() >= 365; } },
  { key: "old2", name: "Old timer", emoji: "🕰️", desc: "Deux ans d'ancienneté dans l'app", test: function () { return seniorityDays() >= 730; } },
];
function evaluateBadges(ag) {
  return BADGES.map(function (b) {
    var earned = false;
    try { earned = !!b.test(ag); } catch (e) { earned = false; }
    return { key: b.key, name: b.name, emoji: b.emoji, desc: b.desc, earned: earned };
  });
}

/* ---------- Comparaisons (architecture pour version future) ----------
   Benchmarks de référence (moyennes du circuit pro, indicatifs). */
var PRO_BENCHMARKS = {
  tourAvg:  { gir: 65, fir: 60, puttsPerRound: 29.0, birdiesPerRound: 3.5, doublesPerRound: 0.8 },
  top50:    { gir: 68, fir: 63, puttsPerRound: 28.6, birdiesPerRound: 3.8, doublesPerRound: 0.7 },
  top10:    { gir: 71, fir: 66, puttsPerRound: 28.2, birdiesPerRound: 4.2, doublesPerRound: 0.6 },
};
function compareWithPros(ag, level) {
  var b = PRO_BENCHMARKS[level || "tourAvg"] || PRO_BENCHMARKS.tourAvg;
  return {
    gir: { player: ag.girPct, pro: b.gir, gap: ag.girPct === null ? null : ag.girPct - b.gir },
    fir: { player: ag.firPct, pro: b.fir, gap: ag.firPct === null ? null : ag.firPct - b.fir },
    putts: { player: ag.puttsPerRound, pro: b.puttsPerRound, gap: ag.puttsPerRound === null ? null : ag.puttsPerRound - b.puttsPerRound },
    birdies: { player: ag.count ? (ag.dist.birdie + ag.dist.eagle + ag.dist.albatros) / ag.count : null, pro: b.birdiesPerRound,
      gap: ag.count ? (ag.dist.birdie + ag.dist.eagle + ag.dist.albatros) / ag.count - b.birdiesPerRound : null },
  };
}

/* ==================== GAMIFICATION : collections, saisons, progression ==================== */

var TIERS = [
  { key: "bois", name: "Bois", emoji: "蝹" },
  { key: "fer", name: "Fer", emoji: "\u2699\ufe0f" },
  { key: "bronze", name: "Bronze", emoji: "雷" },
  { key: "argent", name: "Argent", emoji: "賂" },
  { key: "or", name: "Or", emoji: "磊" },
  { key: "platine", name: "Platine", emoji: "" },
];

var FAIRWAY_LADDER = [
  { pct: 20, name: "Le Poussin" },
  { pct: 30, name: "Le Moineau" },
  { pct: 40, name: "Le Faucon" },
  { pct: 50, name: "Le Sniper" },
  { pct: 60, name: "Le Laser" },
  { pct: 70, name: "Le GPS Humain" },
];
var GIR_LADDER = [
  { pct: 15, name: "Le Jardinier" },
  { pct: 25, name: "Le Paysagiste" },
  { pct: 35, name: "Le Chirurgien" },
  { pct: 45, name: "Le Professeur" },
  { pct: 55, name: "Le Ma\u00eetre Jedi" },
  { pct: 65, name: "Le Green Master" },
];
var SEASON_FAIRWAY_LADDER = [25, 35, 45, 55, 65, 75];
var SEASON_GIR_LADDER = [15, 25, 35, 45, 55, 65];
var MACHINE_LADDER = [
  { fir: 50, gir: 40, name: "Le Golfeur Complet" },
  { fir: 60, gir: 50, name: "Le Professionnel" },
  { fir: 70, gir: 60, name: "Le Robot" },
  { fir: 75, gir: 65, name: "Le Monstre" },
  { fir: 80, gir: 70, name: "Le Dieu du Golf" },
];

var SEASONS = {
  printemps: { name: "Printemps", emoji: "", fairway: "Le R\u00e9veil du Golfeur", gir: "Le Jardinier des Greens" },
  \u00e9t\u00e9: { name: "\u00c9t\u00e9", emoji: "\u2600\ufe0f", fairway: "Le Roi des Fairways", gir: "Le Soleil des Greens" },
  automne: { name: "Automne", emoji: "", fairway: "Le Chasseur de Greens", gir: "La Moisson des Greens" },
  hiver: { name: "Hiver", emoji: "\u2744\ufe0f", fairway: "Le Survivant du Golf", gir: "Le Gladiateur du Froid" },
};
function seasonOfDate(ts) {
  var m = new Date(ts).getMonth();
  if (m >= 2 && m <= 4) return "printemps";
  if (m >= 5 && m <= 7) return "\u00e9t\u00e9";
  if (m >= 8 && m <= 10) return "automne";
  return "hiver";
}
function seasonKeyOf(ts) {
  var d = new Date(ts), y = d.getFullYear(), m = d.getMonth();
  if (m === 11) y += 1;          /* d\u00e9cembre ouvre l'hiver de l'ann\u00e9e suivante */
  if (m <= 1) y -= 1;            /* janvier/f\u00e9vrier rattach\u00e9s \u00e0 l'hiver commenc\u00e9 en d\u00e9cembre */
  return y + "-" + seasonOfDate(ts);
}

/* Étendues de mesure : partie (18 trous), 5 derni\u00e8res, mois, saison, ann\u00e9e, historique */
var PROG_SCOPES = [
  { key: "round", label: "Partie", desc: "une partie de 18 trous" },
  { key: "last5", label: "5 parties", desc: "les 5 derni\u00e8res parties" },
  { key: "month", label: "Mois", desc: "le mois calendaire en cours" },
  { key: "season", label: "Saison", desc: "la saison en cours" },
  { key: "all", label: "Historique", desc: "tout l'historique" },
];
var DASH_SCOPES = [
  { key: "round", label: "Partie" },
  { key: "month", label: "Mois" },
  { key: "season", label: "Saison" },
  { key: "year", label: "Ann\u00e9e" },
];

function scoredRounds(allRounds) {
  /* Badges et progression : TOUTES les parties comptent (amical comme compétition).
     Conditions de fiabilité : carte réelle avec scores saisis, partie non planifiée.
     FIR/GIR : seuls les trous renseignés entrent dans les pourcentages (ag.firPct/ag.girPct null sinon). */
  return allRounds.filter(function (r) { return r.scores && !r.planned; }).sort(function (a, b) { return b.date - a.date; });
}
function scopeRounds(allRounds, scope) {
  var sr = scoredRounds(allRounds);
  var now = new Date();
  if (scope === "round") return sr.filter(function (r) { return r.scores.length === 18; }).slice(0, 1);
  if (scope === "last5") return sr.slice(0, 5);
  if (scope === "month") return sr.filter(function (r) { var d = new Date(r.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
  if (scope === "season") { var sk = seasonKeyOf(now.getTime()); return sr.filter(function (r) { return seasonKeyOf(r.date) === sk; }); }
  if (scope === "year") return sr.filter(function (r) { return new Date(r.date).getFullYear() === now.getFullYear(); });
  return sr;
}
function ladderTier(ladder, pct) {
  if (pct === null || pct === undefined || isNaN(pct)) return -1;
  var idx = -1;
  for (var i = 0; i < ladder.length; i++) { if (pct >= (ladder[i].pct !== undefined ? ladder[i].pct : 0)) idx = i; }
  return idx;
}
function scopeFacts(allRounds, scope) {
  var rs = scopeRounds(allRounds, scope);
  var ag = aggregateStats(rs);
  return {
    scope: scope, rounds: rs, ag: ag, count: rs.length,
    firPct: ag.firPct, girPct: ag.girPct,
    firTxt: ag.firRecorded ? ag.firHit + " fairways touch\u00e9s sur " + ag.firRecorded + " d\u00e9parts \u00e9ligibles" : null,
    girTxt: ag.girHoles ? ag.gir + " greens touch\u00e9s sur " + ag.girHoles + " trous" : null,
    ok: rs.length > 0 && (ag.firRecorded > 0 || ag.girHoles > 0),
  };
}
/* Tier atteint sur une collection \u00e0 une \u00e9tendue donn\u00e9e, avec la meilleure \u00e9tendue qui l'a d\u00e9bloqu\u00e9 */
function collectionEarned(allRounds, ladder, domain) {
  var best = -1, via = null, viaTxt = "";
  PROG_SCOPES.forEach(function (sc) {
    var f = scopeFacts(allRounds, sc.key);
    if (!f.ok) return;
    var pct = domain === "gir" ? f.girPct : f.firPct;
    var t = ladderTier(ladder, pct);
    if (t > best) { best = t; via = sc.key; viaTxt = sc.desc; }
  });
  return { tier: best, via: via, viaTxt: viaTxt };
}

/* ---------- Rapport mensuel (régularité) ---------- */
function monthReport(allRounds) {
  var f = scopeFacts(allRounds, "month");
  var now = new Date();
  var label = now.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  var cap = label.charAt(0).toUpperCase() + label.slice(1);
  var fTier = ladderTier(FAIRWAY_LADDER, f.firPct);
  var gTier = ladderTier(GIR_LADDER, f.girPct);
  /* évolution vs mois précédent */
  var prev = [], nowD = new Date();
  scoredRounds(allRounds).forEach(function (r) {
    var d = new Date(r.date);
    var pm = new Date(nowD.getFullYear(), nowD.getMonth() - 1, 1);
    if (d.getMonth() === pm.getMonth() && d.getFullYear() === pm.getFullYear()) prev.push(r);
  });
  var pAg = aggregateStats(prev);
  return {
    label: cap, f: f, prevCount: prev.length,
    fTier: fTier, gTier: gTier,
    firDelta: (f.firPct !== null && pAg.firPct !== null) ? f.firPct - pAg.firPct : null,
    girDelta: (f.girPct !== null && pAg.girPct !== null) ? f.girPct - pAg.girPct : null,
    monthKey: now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0"),
  };
}

/* ---------- Badges saisonniers (fairways + GIR à chaque saison) ---------- */
function seasonReports(allRounds) {
  var bySeason = {};
  scoredRounds(allRounds).forEach(function (r) {
    var k = seasonKeyOf(r.date);
    (bySeason[k] = bySeason[k] || []).push(r);
  });
  var out = [];
  Object.keys(bySeason).sort().reverse().forEach(function (k) {
    var rs = bySeason[k];
    var ag = aggregateStats(rs);
    var sk = k.split("-");
    var season = SEASONS[sk[1]] || SEASONS.printemps;
    var fT = ladderTier(SEASON_FAIRWAY_LADDER.map(function (p) { return { pct: p }; }), ag.firPct);
    var gT = ladderTier(SEASON_GIR_LADDER.map(function (p) { return { pct: p }; }), ag.girPct);
    out.push({
      key: k, season: season, year: sk[0], rounds: rs, count: rs.length,
      firPct: ag.firPct, girPct: ag.girPct,
      fairwayTier: fT, girTier: gT,
      isCurrent: k === seasonKeyOf(Date.now()),
    });
  });
  return out;
}

/* ---------- Badges de progression personnelle (comparé à soi-même) ---------- */
var PROG_PERSONAL = [
  { key: "declic", name: "Le Déclic", emoji: "💡", desc: "Fairways : +5 points sur tes 5 dernières parties (vs les 5 d'avant)" },
  { key: "reveil", name: "Le Réveil", emoji: "⏰", desc: "Greens en régulation : +5 points sur tes 5 dernières parties" },
  { key: "phenix", name: "Le Phénix", emoji: "🔥", desc: "Fairways et GIR améliorés de 10 points chacun" },
  { key: "diesel", name: "Le Diesel", emoji: "🚂", desc: "Fairways en hausse sur 5 parties consécutives" },
  { key: "cameleon", name: "Le Caméléon", emoji: "🦎", desc: "Progression sur 3 statistiques différentes (fairways, GIR, putts, score)" },
  { key: "metamorphose", name: "La Métamorphose", emoji: "🦋", desc: "Score moyen et GIR améliorés d'une saison sur l'autre" },
];
function progressionBadges(allRounds) {
  var sr = scoredRounds(allRounds);
  var rec = sr.slice(0, 5), prev = sr.slice(5, 10);
  var agR = aggregateStats(rec), agP = aggregateStats(prev);
  var d = function (a, b) { return (a === null || b === null) ? null : a - b; };
  var firPts = d(agR.firPct, agP.firPct);
  var girPts = d(agR.girPct, agP.girPct);
  var puttsPts = (agR.puttsPerHole !== null && agP.puttsPerHole !== null) ? agP.puttsPerHole - agR.puttsPerHole : null;
  var scorePts = (rec.length && prev.length) ? (agP.gross / Math.max(1, prev.length)) - (agR.gross / Math.max(1, rec.length)) : null;
  /* score moyen : mieux = vs par plus bas */
  var scoreVpPts = d(agP.avgVsPar, agR.avgVsPar);
  var earned = [];
  if (firPts !== null && firPts >= 5) earned.push("declic");
  if (girPts !== null && girPts >= 5) earned.push("reveil");
  if (firPts !== null && girPts !== null && firPts >= 10 && girPts >= 10) earned.push("phenix");
  /* 5 parties consécutives en hausse de fairways (séries de 5 cartes avec données FIR) */
  var firSeries = [];
  sr.forEach(function (r) {
    if (!r.scores) return;
    var a = aggregateStats([r]);
    if (a.firPct !== null) firSeries.push({ date: r.date, pct: a.firPct });
  });
  firSeries.sort(function (a, b) { return a.date - b.date; });
  var tail = firSeries.slice(-5);
  if (tail.length === 5) {
    var mono = true;
    for (var i = 1; i < 5; i++) if (tail[i].pct <= tail[i - 1].pct) mono = false;
    if (mono) earned.push("diesel");
  }
  var improvements = 0;
  if (firPts !== null && firPts >= 3) improvements++;
  if (girPts !== null && girPts >= 3) improvements++;
  if (puttsPts !== null && puttsPts >= 0.3) improvements++;
  if (scoreVpPts !== null && scoreVpPts >= 1) improvements++;
  if (improvements >= 3) earned.push("cameleon");
  /* métamorphose : saison courante vs saison précédente */
  var seasons = seasonReports(allRounds);
  var cur = null, prevSe = null;
  for (var j = 0; j < seasons.length; j++) {
    if (seasons[j].isCurrent && seasons[j].count >= 3) cur = seasons[j];
    else if (!seasons[j].isCurrent && seasons[j].count >= 3) { if (!prevSe) prevSe = seasons[j]; }
  }
  if (cur && prevSe) {
    var curAg = aggregateStats(cur.rounds), prevAg = aggregateStats(prevSe.rounds);
    var vpGain = prevAg.avgVsPar - curAg.avgVsPar;
    var girGain = (curAg.girPct !== null && prevAg.girPct !== null) ? curAg.girPct - prevAg.girPct : null;
    if (vpGain >= 2 && girGain !== null && girGain >= 3) earned.push("metamorphose");
  }
  return { earned: earned, firPts: firPts, girPts: girPts, puttsPts: puttsPts, scorePts: scoreVpPts };
}

/* ---------- Les Machines du Golf (combinés, saison avec 10 parties minimum) ---------- */
function machineReport(allRounds) {
  var seasons = seasonReports(allRounds);
  var best = -1, viaSeason = null;
  seasons.forEach(function (s) {
    if (s.count < 10) return;
    for (var i = MACHINE_LADDER.length - 1; i >= 0; i--) {
      if (s.firPct !== null && s.girPct !== null && s.firPct >= MACHINE_LADDER[i].fir && s.girPct >= MACHINE_LADDER[i].gir) {
        if (i > best) { best = i; viaSeason = s; }
        break;
      }
    }
  });
  var cur = scopeFacts(allRounds, "season");
  return { tier: best, viaSeason: viaSeason, cur: cur };
}

/* ---------- Collections Compétiteur (compétition) et Ambiance Club (amical) ---------- */
var COMPETITEUR_LADDER = [
  { n: 1, name: "Le Promu" },
  { n: 5, name: "Le Prétendant" },
  { n: 10, name: "Le Compétiteur" },
  { n: 25, name: "Le Grimpeur" },
  { n: 50, name: "Le Vétéran des épreuves" },
  { n: 100, name: "Le Gladiateur" },
];
function competiteurCount(allRounds) {
  return allRounds.filter(function (r) { return r.scores && !r.planned && r.type === "competition"; }).length;
}
function competiteurTier(allRounds) {
  var n = competiteurCount(allRounds), tier = -1;
  COMPETITEUR_LADDER.forEach(function (l, i) { if (n >= l.n) tier = i; });
  return tier;
}
var CLUB_BADGES = [
  { key: "sociable", name: "Le Sociable", emoji: "🤝", desc: "Jouer avec 5 partenaires différents", n: 5 },
  { key: "convivial", name: "Le Convivial", emoji: "🥂", desc: "Jouer avec 10 partenaires différents", n: 10 },
  { key: "explorateur", name: "L'Explorateur", emoji: "🧭", desc: "Découvrir 5 parcours différents", n: 5 },
  { key: "globetrotter", name: "Le Globe-trotter", emoji: "🌍", desc: "Découvrir 10 parcours différents", n: 10 },
  { key: "organisateur", name: "L'Organisateur", emoji: "📣", desc: "Organiser 10 parties entre amis", n: 10 },
  { key: "ambiance", name: "L'Ambiance Club", emoji: "🎉", desc: "Jouer 20 parties amicales", n: 20 },
];
function clubRounds(allRounds) {
  return allRounds.filter(function (r) { return r.scores && !r.planned && r.type !== "competition"; });
}
function clubPartners(rs) {
  var ids = [];
  rs.forEach(function (r) {
    [r.oppId, r.partnerId, r.opp2Id, r.p3Id].forEach(function (id) {
      if (id && ids.indexOf(id) === -1) ids.push(id);
    });
  });
  return ids.length;
}
function clubCourses(rs) {
  var ids = [];
  rs.forEach(function (r) { if (r.courseId && ids.indexOf(r.courseId) === -1) ids.push(r.courseId); });
  return ids.length;
}
function clubOrganized(rs) {
  return rs.filter(function (r) { return r.oppId || r.partnerId || r.opp2Id || r.p3Id; }).length;
}
function clubEarnedKeys(allRounds) {
  var rs = clubRounds(allRounds), keys = [];
  var partners = clubPartners(rs), courses = clubCourses(rs), organized = clubOrganized(rs);
  if (partners >= 5) keys.push("sociable");
  if (partners >= 10) keys.push("convivial");
  if (courses >= 5) keys.push("explorateur");
  if (courses >= 10) keys.push("globetrotter");
  if (organized >= 10) keys.push("organisateur");
  if (rs.length >= 20) keys.push("ambiance");
  return keys;
}


/* ---------- Clés de badges acquis définitivement ---------- */
/* ==================== COLLECTION LÉGENDES DU GOLF ====================
   30 badges, un par champion de l'histoire : chaque badge est attribué selon la
   caractéristique qui a marqué le joueur (précision, créativité, puissance,
   régularité, putting, longévité...). L'infobulle de chaque badge raconte le champion. */
var LEGENDS = [
  { key: "nicklaus", name: "L'Ours d'Or", player: "Jack Nicklaus", emoji: "", country: "\u00c9tats-Unis", years: "1940", majors: 18, bio: "Recordman de majeurs (18). Sang-froid, strat\u00e9gie et patience d'orf\u00e8vre.", cond: "Jouer 18 parties avec carte de score", test: function (f) { return f.count >= 18; } },
  { key: "woods", name: "Le Tigre", player: "Tiger Woods", emoji: "", country: "\u00c9tats-Unis", years: "1975", majors: 15, bio: "82 victoires sur le PGA Tour, domination totale \u00e0 son apog\u00e9e.", cond: "Cumuler 15 birdies ou mieux", test: function (f) { return f.birdies >= 15; } },
  { key: "hogan", name: "The Hawk", player: "Ben Hogan", emoji: "礪", country: "\u00c9tats-Unis", years: "1912\u20131997", majors: 9, bio: "Pr\u00e9cision mythique ; 6 de ses 9 majeurs gagn\u00e9s apr\u00e8s son grave accident.", cond: "9 cartes avec 50 % de fairways ou plus", test: function (f) { return f.fir50 >= 9; } },
  { key: "snead", name: "Slammin' Sammy", player: "Sam Snead", emoji: "廉", country: "\u00c9tats-Unis", years: "1912\u20132002", majors: 7, bio: "82 victoires sur le PGA Tour (record cod\u00e9tenu) et le swing le plus fluide de l'histoire.", cond: "Jouer sur 6 mois diff\u00e9rents", test: function (f) { return f.months.length >= 6; } },
  { key: "jones", name: "L'Amateur \u00c9l\u00e9gant", player: "Bobby Jones", emoji: "", country: "\u00c9tats-Unis", years: "1902\u20131971", majors: 13, bio: "Grand Chelem calendaire 1930 (\u00e8re amateur), cofondateur d'Augusta et du Masters.", cond: "Une carte avec birdie, par, bogey et double bogey : le chelem des scores", test: function (f) { return f.chelem; } },
  { key: "palmer", name: "The King", player: "Arnold Palmer", emoji: "", country: "\u00c9tats-Unis", years: "1929\u20132016", majors: 7, bio: "L'ic\u00f4ne populaire qui a fait aimer le golf, audacieux et charismatique (Arnie's Army).", cond: "5 birdies ou mieux dans une m\u00eame partie", test: function (f) { return f.maxBirdies >= 5; } },
  { key: "player", name: "Le Ma\u00eetre du Bunker", player: "Gary Player", emoji: "画", country: "Afrique du Sud", years: "1935", majors: 9, bio: "Le Black Knight : discipline, forme physique et sorties de bunker l\u00e9gendaires.", cond: "5 pars ou mieux apr\u00e8s un bunker", test: function (f) { return f.bunkerSaves >= 5; } },
  { key: "hagen", name: "Sir Walter", player: "Walter Hagen", emoji: "", country: "\u00c9tats-Unis", years: "1892\u20131969", majors: 11, bio: "5 PGA Championship, showman qui a impos\u00e9 le statut du golfeur professionnel.", cond: "Jouer 11 matchs en match-play", test: function (f) { return f.matchCount >= 11; } },
  { key: "watson", name: "Le Marin des Links", player: "Tom Watson", emoji: "\u2693", country: "\u00c9tats-Unis", years: "1949", majors: 8, bio: "5 Open britannique, t\u00e9nacit\u00e9 et ma\u00eetrise sur les links balay\u00e9s par le vent.", cond: "8 cartes avec 33 putts ou moins", test: function (f) { return f.putts33 >= 8; } },
  { key: "sarazen", name: "L'Albatros d'Augusta", player: "Gene Sarazen", emoji: "\u26f3", country: "\u00c9tats-Unis", years: "1902\u20131999", majors: 7, bio: "Grand Chelem de carri\u00e8re ; inventeur du sand wedge moderne.", cond: "Un eagle ou albatros sur un par 5", test: function (f) { return f.eagleP5; } },
  { key: "vardon", name: "La Prise Vardon", player: "Harry Vardon", emoji: "\u270d\ufe0f", country: "Jersey", years: "1870\u20131937", majors: 7, bio: "6 Open britannique (record) ; sa prise de club porte encore son nom.", cond: "6 cartes sans triple bogey ni pire", test: function (f) { return f.noTriple >= 6; } },
  { key: "mcilroy", name: "Rors", player: "Rory McIlroy", emoji: "", country: "Irlande du Nord", years: "1989", majors: 6, bio: "Grand Chelem de carri\u00e8re, puissance au d\u00e9part et jeu offensif.", cond: "Cumuler 4 eagles ou mieux", test: function (f) { return f.eagles >= 4; } },
  { key: "mickelson", name: "Lefty", player: "Phil Mickelson", emoji: "\ufe0f", country: "\u00c9tats-Unis", years: "1970", majors: 6, bio: "3 Masters, imagination et wedges spectaculaires autour des greens.", cond: "3 pars sauv\u00e9s (scrambling) dans une m\u00eame partie", test: function (f) { return f.scr3; } },
  { key: "ballesteros", name: "Seve", player: "Seve Ballesteros", emoji: "", country: "Espagne", years: "1957\u20132011", majors: 5, bio: "L'inventif champion espagnol, h\u00e9ros du renouveau de la Ryder Cup europ\u00e9enne.", cond: "5 pars ou mieux apr\u00e8s une p\u00e9nalit\u00e9", test: function (f) { return f.penSaves >= 5; } },
  { key: "braid", name: "L'Architecte", player: "James Braid", emoji: "", country: "\u00c9cosse", years: "1870\u20131950", majors: 5, bio: "5 Open britannique, puis grand architecte de parcours.", cond: "Cr\u00e9er 3 parcours personnalis\u00e9s", test: function (f) { return f.customCourses >= 3; } },
  { key: "koepka", name: "Le Sp\u00e9cialiste", player: "Brooks Koepka", emoji: "", country: "\u00c9tats-Unis", years: "1990", majors: 5, bio: "Monte en puissance sur les grands tournois : sp\u00e9cialiste des majeurs.", cond: "5 comp\u00e9titions avec 30 points Stableford ou plus", test: function (f) { return f.comp30 >= 5; } },
  { key: "nelson", name: "Lord Byron", player: "Byron Nelson", emoji: "", country: "\u00c9tats-Unis", years: "1912\u20132006", majors: 5, bio: "Saison 1945 : 18 victoires, un record de r\u00e9gularit\u00e9 in\u00e9gal\u00e9.", cond: "18 parties dans une m\u00eame ann\u00e9e", test: function (f) { return f.maxYear >= 18; } },
  { key: "trevino", name: "The Merry Mex", player: "Lee Trevino", emoji: "", country: "\u00c9tats-Unis", years: "1939", majors: 6, bio: "Autodidacte plein d'humour, ma\u00eetre absolu du coup en fade.", cond: "6 cartes avec 60 % de fairways ou plus", test: function (f) { return f.fir60 >= 6; } },
  { key: "faldo", name: "Le M\u00e9tronome", player: "Nick Faldo", emoji: "\u23f1\ufe0f", country: "Angleterre", years: "1957", majors: 6, bio: "3 Masters, 3 Open britannique : rigueur, m\u00e9thode et calme analytique.", cond: "Une carte avec 14 trous au par ou mieux", test: function (f) { return f.par14 >= 1; } },
  { key: "casper", name: "Le Discret", player: "Billy Casper", emoji: "狼", country: "\u00c9tats-Unis", years: "1931\u20132015", majors: 3, bio: "51 victoires sur le PGA Tour et un putting d'\u00e9lite, sans jamais faire de bruit.", cond: "Une carte avec 30 putts ou moins", test: function (f) { return f.putts30 >= 1; } },
  { key: "singh", name: "Le B\u00fbcheron", player: "Vijay Singh", emoji: "望", country: "Fidji", years: "1963", majors: 3, bio: "Travail acharn\u00e9, n\u00b01 mondial et carri\u00e8re qui a travers\u00e9 les g\u00e9n\u00e9rations.", cond: "Jouer sur 3 ann\u00e9es diff\u00e9rentes", test: function (f) { return f.years.length >= 3; } },
  { key: "els", name: "The Big Easy", player: "Ernie Els", emoji: "", country: "Afrique du Sud", years: "1969", majors: 4, bio: "Le swing le plus souple du circuit, calme et puissance naturelle.", cond: "4 cartes \u00e0 36 points Stableford ou plus", test: function (f) { return f.pts36 >= 4; } },
  { key: "norman", name: "Le Requin Blanc", player: "Greg Norman", emoji: "麗", country: "Australie", years: "1955", majors: 2, bio: "N\u00b01 mondial 331 semaines, ambitieux et agressif.", cond: "Atteindre la 1re place du classement entre amis", test: function (f) { return f.top1; } },
  { key: "price", name: "L'Artilleur", player: "Nick Price", emoji: "\ufe0f", country: "Zimbabwe", years: "1957", majors: 3, bio: "Approches d'\u00e9lite et jeu complet au sommet des ann\u00e9es 1990.", cond: "Une carte avec 66 % de GIR ou plus", test: function (f) { return f.gir66 >= 1; } },
  { key: "thomson", name: "Monsieur Open", player: "Peter Thomson", emoji: "\ufe0f", country: "Australie", years: "1929\u20132018", majors: 5, bio: "5 Open britannique, sp\u00e9cialiste du vent et des links c\u00f4tiers.", cond: "5 parties sur ton parcours de pr\u00e9dilection", test: function (f) { return f.maxCourse >= 5; } },
  { key: "locke", name: "Les Mains d'Or", player: "Bobby Locke", emoji: "亂", country: "Afrique du Sud", years: "1917\u20131987", majors: 4, bio: "Le meilleur putter de son \u00e9poque : \u00ab tu drives for show, I putt for dough \u00bb.", cond: "Une carte compl\u00e8te sans three-putt", test: function (f) { return f.no3putt; } },
  { key: "middlecoff", name: "Le Dentiste", player: "Cary Middlecoff", emoji: "醴", country: "\u00c9tats-Unis", years: "1921\u20131998", majors: 3, bio: "Dentiste devenu champion, plus de 40 victoires sur le PGA Tour.", cond: "Organiser 3 parties entre amis", test: function (f) { return f.organized >= 3; } },
  { key: "langer", name: "La Long\u00e9vit\u00e9", player: "Bernhard Langer", emoji: "\u23f3", country: "Allemagne", years: "1957", majors: 2, bio: "2 Masters, discipline de fer et carri\u00e8re exceptionnelle sur la dur\u00e9e.", cond: "Jouer sur 5 ann\u00e9es diff\u00e9rentes", test: function (f) { return f.years.length >= 5; } },
  { key: "johnson", name: "La D\u00e9contraction", player: "Dustin Johnson", emoji: "", country: "\u00c9tats-Unis", years: "1984", majors: 2, bio: "Longueur d\u00e9concertante et coups impossibles sans effort apparent.", cond: "Tous les par 5 jou\u00e9s au par ou mieux dans une partie", test: function (f) { return f.par5all; } },
  { key: "scheffler", name: "Le N\u00b01", player: "Scottie Scheffler", emoji: "1\ufe0f\u20e3", country: "\u00c9tats-Unis", years: "1996", majors: 4, bio: "N\u00b01 mondial actuel, r\u00e9gularit\u00e9 et approches d'une pr\u00e9cision redoutable.", cond: "Une carte avec 72 % de GIR ou plus", test: function (f) { return f.gir72 >= 1; } },
];

/* Badges L\u00e9gendes acquis : calcul sur toutes les cartes (amical comme comp\u00e9tition) */
function legendsEarnedKeys(allRounds) {
  var rs = allRounds.filter(function (r) { return r.scores && !r.planned; });
  var ag = aggregateStats(rs);
  var f = {
    count: rs.length, matchCount: 0, comp30: 0, pts36: 0, noTriple: 0, par14: 0,
    birdies: ag.dist.birdie + ag.dist.eagle + ag.dist.albatros,
    eagles: ag.dist.eagle + ag.dist.albatros,
    fir50: 0, fir60: 0, putts33: 0, putts30: 0, gir66: 0, gir72: 0,
    months: [], years: {}, courseRuns: {},
    bunkerSaves: 0, penSaves: 0, organized: 0,
    scr3: false, par5all: false, chelem: false, eagleP5: false, no3putt: false,
    top1: false, customCourses: 0,
  };
  rs.forEach(function (r) {
    if (r.type === "matchplay") f.matchCount++;
    if (r.oppId || r.partnerId || r.opp2Id || r.p3Id || (r.players && r.players.length)) f.organized++;
    var d = roundDetail(r);
    if (r.type === "competition" && d.points >= 30) f.comp30++;
    if (d.points >= 36) f.pts36++;
    if (d.dist.triple === 0) f.noTriple++;
    if (d.dist.par + d.dist.birdie + d.dist.eagle + d.dist.albatros >= 14) f.par14++;
    if (d.firEligible && d.firHit + d.firLeft + d.firRight) {
      var fp = 100 * d.firHit / (d.firHit + d.firLeft + d.firRight);
      if (fp >= 50) f.fir50++;
      if (fp >= 60) f.fir60++;
    }
    if (d.puttsHoles === d.holes && d.holes >= 9) {
      if (d.putts <= 33) f.putts33++;
      if (d.putts <= 30) f.putts30++;
      var ok3 = true;
      for (var h0 = 0; h0 < d.holes; h0++) { var f0 = holeFacts(r, d.course, h0); if (f0.putts !== null && f0.putts >= 3) ok3 = false; }
      if (ok3) f.no3putt = true;
    }
    if (d.girHoles >= 9) {
      var gp = 100 * d.gir / d.girHoles;
      if (gp >= 66) f.gir66++;
      if (gp >= 72) f.gir72++;
    }
    if (d.scrambles >= 3) f.scr3 = true;
    var dt = new Date(r.date);
    var mkey = dt.getMonth() + "-" + dt.getFullYear();
    if (f.months.indexOf(mkey) === -1) f.months.push(mkey);
    var ykey = String(dt.getFullYear());
    f.years[ykey] = (f.years[ykey] || 0) + 1;
    f.courseRuns[r.courseId] = (f.courseRuns[r.courseId] || 0) + 1;
    var hasBird = false, hasPar = false, hasBogey = false, hasDbl = false, allP5 = true, anyP5 = false;
    for (var h = 0; h < d.holes; h++) {
      var ft = holeFacts(r, d.course, h);
      if (ft.par === 5 && ft.diff !== null) { anyP5 = true; if (ft.diff > 0) allP5 = false; }
      if (ft.par === 5 && ft.diff !== null && ft.diff <= -2) f.eagleP5 = true;
      if (ft.bunkers !== null && ft.bunkers > 0 && ft.diff !== null && ft.diff <= 0) f.bunkerSaves++;
      if (ft.penalties !== null && ft.penalties > 0 && ft.diff !== null && ft.diff <= 0) f.penSaves++;
      if (ft.diff === null) continue;
      if (ft.diff <= -1) hasBird = true;
      else if (ft.diff === 0) hasPar = true;
      else if (ft.diff === 1) hasBogey = true;
      else if (ft.diff >= 2) hasDbl = true;
    }
    if (anyP5 && allP5) f.par5all = true;
    if (hasBird && hasPar && hasBogey && hasDbl) f.chelem = true;
  });
  f.maxYear = 0; Object.keys(f.years).forEach(function (y) { if (f.years[y] > f.maxYear) f.maxYear = f.years[y]; });
  f.maxCourse = 0; Object.keys(f.courseRuns).forEach(function (c) { if (f.courseRuns[c] > f.maxCourse) f.maxCourse = f.courseRuns[c]; });
  try { var lb = leaderboard(); f.top1 = lb.length > 0 && lb[0].player && lb[0].player.id === state.me; } catch (e) { f.top1 = false; }
  try { f.customCourses = (state.courses || []).filter(function (c) { return c.custom; }).length; } catch (e) { f.customCourses = 0; }
  var keys = [];
  LEGENDS.forEach(function (l) { var ok = false; try { ok = !!l.test(f); } catch (e) { ok = false; } if (ok) keys.push(l.key); });
  return keys;
}

/* ==================== COLLECTION CINÉMA & JEUX VIDÉO ====================
   43 badges pop culture : chaque condition reprend l'esprit du film ou du jeu. */
var POP_BADGES = [
  /* ----- Cinéma international ----- */
  { cat: "cine", key: "gandalf", film: "Le Sage au Grand Chapeau", name: "Vous ne passerez pas !", emoji: "🧙", cond: "Un eagle et au moins 3 birdies dans une même partie", test: function (f) { return f.gandalf; } },
  { cat: "cine", key: "ace", film: "Le Coup Impossible", name: "Le Trou en Un", emoji: "🎯", cond: "Saisir un score de 1 sur un trou (une confirmation est demandée à l'enregistrement pour limiter les erreurs de saisie)", test: function (f) { return f.ace; } },
  { cat: "cine", key: "starwars", film: "La Galaxie Lointaine", name: "Que la Force du Par soit avec toi", emoji: "🌌", cond: "Au moins 5 pars dans une partie de 18 trous", test: function (f) { return f.pars5; } },
  { cat: "cine", key: "indiana", film: "L\u2019Arch\u00e9ologue au Fouet", name: "L'Aventurier", emoji: "🗺️", cond: "Jouer sur 20 parcours différents", test: function (f) { return f.courses.length >= 20; } },
  { cat: "cine", key: "harrypotter", film: "L\u2019\u00c9cole des Sorciers", name: "Le Sorcier du Golf", emoji: "⚡", cond: "Au moins 3 birdies dans une même partie", test: function (f) { return f.birdie3; } },
  { cat: "cine", key: "jurassic", film: "Le Parc aux G\u00e9ants", name: "Le T-Rex", emoji: "🦖", cond: "Réaliser un eagle", test: function (f) { return f.eagles >= 1; } },
  { cat: "cine", key: "pirates", film: "Les Pirates des Sept Mers", name: "Le Capitaine", emoji: "🏴‍☠️", cond: "Par ou mieux sur un trou avec une pénalité enregistrée", test: function (f) { return f.sparrow; } },
  { cat: "cine", key: "retromodo", film: "La Machine \u00e0 Remonter le Temps", name: "Retour vers le passé", emoji: "🕰️", cond: "Rejouer un parcours que tu n'avais pas joué depuis au moins 5 ans", test: function (f) { return f.gap5y; } },
  { cat: "cine", key: "bond", film: "L\u2019Agent Secret au Martini", name: "Agent 00Par", emoji: "🍸", cond: "Au moins 7 pars dans une partie de 18 trous", test: function (f) { return f.pars7; } },
  { cat: "cine", key: "rocky", film: "Le Boxeur qui Monte les Marches", name: "Menton d'acier", emoji: "🥊", cond: "Améliorer ton score sur 3 parties consécutives", test: function (f) { return f.rocky; } },
  { cat: "cine", key: "matrix", film: "La R\u00e9alit\u00e9 Simul\u00e9e", name: "L'Élu", emoji: "🕶️", cond: "Atteindre un handicap officiel (index) strictement inférieur à 10", test: function (f) { return f.elu; } },
  { cat: "cine", key: "batman", film: "Le Justicier Masqu\u00e9", name: "La Double Vie", emoji: "🦇", cond: "20 parties sur une même saison (année civile)", test: function (f) { return f.maxYear >= 20; } },
  { cat: "cine", key: "gump", film: "Le Coureur au Chocolat", name: "Cours, Golfeur, cours !", emoji: "🏃", cond: "Jouer 100 parties (terminées et enregistrées, amicales comme compétitions)", test: function (f) { return f.count >= 100; } },
  { cat: "cine", key: "terminator", film: "Le Cyborg du Futur", name: "I Will Be Back", emoji: "🤖", cond: "Après 3 parties consécutives à moins de 30 points Stableford, réaliser une partie à plus de 36 points", test: function (f) { return f.iwill; } },
  { cat: "cine", key: "toy", film: "Les Jouets qui Prennent Vie", name: "Vers l'infini et au-delà", emoji: "🚀", cond: "Jouer 1 000 parties au total (une carte complète compte pour une partie, 9 comme 18 trous)", test: function (f) { return f.count >= 1000; } },
  { cat: "cine", key: "spider", film: "L\u2019Araign\u00e9e du Quartier", name: "Le Tisseur de Toiles", emoji: "🕷️", cond: "Un birdie sans fairway ni green en régulation sur le trou", test: function (f) { return f.spider; } },
  { cat: "cine", key: "ironman", film: "Le G\u00e9nie en Armure", name: "L'Armure de Fer", emoji: "🦾", cond: "Terminer une partie de 18 trous sans double bogey ni pire", test: function (f) { return f.ironMan; } },
  { cat: "cine", key: "lionking", film: "La Savane Royale", name: "Le Roi du Fairway", emoji: "🦁", cond: "Au moins 9 pars dans une partie de 18 trous", test: function (f) { return f.pars9; } },
  { cat: "cine", key: "shrek", film: "L\u2019Ogre des Marais", name: "L'Ogre qui fait peur", emoji: "🧌", cond: "Voir 10 de tes invitations (parties ou défis) refusées", test: function (f) { return f.refusals >= 10; } },
  { cat: "cine", key: "ghosts", film: "Les Chasseurs de Fant\u00f4mes", name: "Chasseur de Bogeys", emoji: "👻", cond: "Terminer une partie sans triple bogey ni pire", test: function (f) { return f.noTriple; } },
  { cat: "cine", key: "homealone", film: "Le Gar\u00e7on Oubli\u00e9 \u00e0 la Maison", name: "Seul au Parcours", emoji: "🏠", cond: "100 parties jouées seul", test: function (f) { return f.soloCount >= 100; } },
  { cat: "cine", key: "mask", film: "Le Masque Vert", name: "Le Masque du Par", emoji: "🎭", cond: "3 pars consécutifs après avoir commencé par un double bogey ou pire", test: function (f) { return f.mask; } },
  { cat: "cine", key: "vendredi13", film: "Le Vendredi des Superstitions", name: "Le Cauchemar du Green", emoji: "🔪", cond: "Une partie avec au moins 6 doubles bogeys ou pires", test: function (f) { return f.dbl6; } },
  /* ----- Cinéma français ----- */
  { cat: "cinefr", key: "tontons", film: "Les Copains du Vendredi Soir", name: "Les Tontons du Fairway", emoji: "🔫", cond: "Gagner des matchs en match-play contre 10 adversaires différents", test: function (f) { return f.beaten >= 10; } },
  { cat: "cinefr", key: "pignon", film: "Le Convive Maladroit", name: "Le Roi du Quiproquo", emoji: "🍽️", cond: "Une partie avec au moins 5 doubles bogeys", test: function (f) { return f.dbl5; } },
  { cat: "cinefr", key: "bronzes", film: "Les Copains des Vacances", name: "Sur un malentendu…", emoji: "🎿️", cond: "Perdre 3 matchs en match-play après avoir mené", test: function (f) { return f.lostAfterLead >= 3; } },
  { cat: "cinefr", key: "papanoel", film: "La Soir\u00e9e de No\u00ebl Chaotique", name: "J'ai un dîner mercredi soir, T'es dispo ?", emoji: "🍽️", cond: "Réaliser un eagle ou mieux", test: function (f) { return f.eagles >= 1; } },
  { cat: "cinefr", key: "gendarme", film: "La Brigade de la Plage", name: "Le Gendarme du Green", emoji: "👮", cond: "5 parties dans une même semaine", test: function (f) { return f.maxWeek >= 5; } },
  { cat: "cinefr", key: "oss", film: "L\u2019Agent Tr\u00e8s Secret", name: "Comment est votre swing ?", emoji: "🕴️", cond: "Au moins 70 % de fairways touchés sur une partie", test: function (f) { return f.fir70; } },
  /* ----- Jeux vidéo ----- */
  { cat: "jeux", key: "zelda", film: "Le H\u00e9ros en Tunique Verte", name: "La Relique du Par", emoji: "🗡️", cond: "3 birdies dans une partie de 18 trous", test: function (f) { return f.zelda; } },
  { cat: "jeux", key: "mario", film: "Le Plombier Moustachu", name: "La Super Étoile", emoji: "⭐", cond: "3 birdies consécutifs", test: function (f) { return f.birdie3cons; } },
  { cat: "jeux", key: "champignon", film: "Le Plombier Moustachu", name: "Le Champignon Vert", emoji: "🍄", cond: "Être 5 Up à n'importe quel moment d'un match-play (même si tu ne gagnes pas le match)", test: function (f) { return f.up5; } },
  { cat: "jeux", key: "gta", film: "La Grande Ville Sans Loi", name: "Le Golf de la Grande Ville", emoji: "🌴", cond: "Jouer sur 5 parcours différents", test: function (f) { return f.courses.length >= 5; } },
  { cat: "jeux", key: "minecraft", film: "Le Monde en Cubes", name: "Diamant du Green", emoji: "💎", cond: "10 birdies cumulés", test: function (f) { return f.birdies >= 10; } },
  { cat: "jeux", key: "tomb", film: "L\u2019Aventuri\u00e8re des Tombeaux", name: "Explorateur du Green", emoji: "🔦", cond: "Jouer sur 10 parcours différents", test: function (f) { return f.courses.length >= 10; } },
  { cat: "jeux", key: "resi", film: "Le Manoir aux Zombies", name: "Dernier Survivant", emoji: "🧟", cond: "Terminer une partie de 18 trous (aucun trou abandonné) avec au moins un triple bogey", test: function (f) { return f.resi; } },
  { cat: "jeux", key: "cod", film: "La Mission du Sergent", name: "Mission accomplie", emoji: "🪖", cond: "Terminer un objectif personnel créé dans « Mes objectifs » du Vestiaire", test: function (f) { return f.mission; } },
  { cat: "jeux", key: "streetfighter", film: "Le Tournoi des Combattants", name: "Hadouken du Green", emoji: "🥋", cond: "Jouer 50 matchs de match-play", test: function (f) { return f.mpCount >= 50; } },
  { cat: "jeux", key: "mariokart", film: "Le Circuit des Plombiers", name: "Champignon Turbo", emoji: "🏎️", cond: "3 birdies sur les 3 derniers trous", test: function (f) { return f.champTurbo; } },
  { cat: "jeux", key: "granTurismo", film: "La Simulation de Course", name: "Pole Position", emoji: "🏁", cond: "Être n°1 d'un classement de l'application (classement entre amis ou l'une de ses 7 catégories)", test: function (f) { return f.pole; } },
  { cat: "jeux", key: "tetris", film: "Les Briques qui Tombent", name: "L\u2019Empilement Parfait", emoji: "🧱", cond: "4 pars consécutifs", test: function (f) { return f.pars4cons; } },
  { cat: "jeux", key: "aoe", film: "La Strat\u00e9gie \u00e0 Travers les \u00c2ges", name: "Maître Stratège", emoji: "🛡️", cond: "Au moins 70 % de GIR sur une partie de 18 trous", test: function (f) { return f.gir70; } },
  { cat: "jeux", key: "pokemon", film: "Les Cr\u00e9atures de Poche", name: "Le Dresseur du Green", emoji: "🧢", cond: "Jouer avec au moins 30 personnes différentes", test: function (f) { return f.partners.length >= 30; } },
];

/* Semaine ISO (clé année-semaine) pour le badge du Gendarme */
function isoWeekKey(dt) {
  var d = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()));
  var dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  var wk = Math.ceil((((d - yearStart) / 864e5) + 1) / 7);
  return d.getUTCFullYear() + "-w" + wk;
}

/* Contexte pour les badges pop : calculé sur toutes les cartes (amical comme compétition) */
function popContext(allRounds) {
  var rs = allRounds.filter(function (r) { return r.scores && !r.planned; });
  var ag = aggregateStats(rs);
  var f = {
    rs: rs, ag: ag, count: rs.length,
    birdies: ag.dist.birdie + ag.dist.eagle + ag.dist.albatros,
    eagles: ag.dist.eagle + ag.dist.albatros,
    courses: [], partners: [], byYear: {}, byWeek: {},
    maxYear: 0, maxWeek: 0, soloCount: 0, count18: 0, mpCount: 0,
    gandalf: false, pars5: false, pars7: false, pars9: false, birdie3: false, zelda: false,
    birdie3cons: false, pars3cons: false, pars4cons: false, mask: false, champTurbo: false,
    ironMan: false, noTriple: false, resi: false, spider: false, sparrow: false,
    dbl5: false, dbl3: false, dbl6: false, fir70: false, gir70: false, rocky: false, terminator: false,
    ace: false, elu: false, iwill: false, mission: false,
    gap5y: false, up5: false, pole: false, beaten: 0, lostAfterLead: 0, refusals: 0,
  };
  /* gaps de 5 ans sur un même parcours */
  var byCourseDates = {};
  rs.slice().sort(function (a, b) { return a.date - b.date; }).forEach(function (r) {
    (byCourseDates[r.courseId] = byCourseDates[r.courseId] || []).push(r.date);
  });
  Object.keys(byCourseDates).forEach(function (cid) {
    var ds = byCourseDates[cid];
    for (var i = 1; i < ds.length; i++) if (ds[i] - ds[i - 1] >= 5 * 365.25 * 864e5) f.gap5y = true;
  });
  /* parties seul + matchs (même sans carte) */
  allRounds.filter(function (r) { return !r.planned; }).forEach(function (r) {
    var multi = r.oppId || r.partnerId || r.opp2Id || r.p3Id || (r.players && r.players.length);
    if (!multi && (r.type === "amical" || r.type === "competition")) f.soloCount++;
    if (r.type === "matchplay") f.mpCount++;
  });
  /* séquences par carte */
  var cons = function (arr, n, pred) {
    var run = 0;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] !== null && arr[i] !== undefined && pred(arr[i])) { run++; if (run >= n) return true; }
      else run = 0;
    }
    return false;
  };
  var vsParSeq = [];
  rs.slice().sort(function (a, b) { return a.date - b.date; }).forEach(function (r) {
    var d = roundDetail(r);
    var course = d.course;
    var dt = new Date(r.date);
    var y = String(dt.getFullYear());
    f.byYear[y] = (f.byYear[y] || 0) + 1;
    var wk = isoWeekKey(dt);
    f.byWeek[wk] = (f.byWeek[wk] || 0) + 1;
    if (f.courses.indexOf(r.courseId) === -1) f.courses.push(r.courseId);
    [r.oppId, r.partnerId, r.opp2Id, r.p3Id].forEach(function (id) { if (id && f.partners.indexOf(id) === -1) f.partners.push(id); });
    (r.players || []).forEach(function (id) { if (id && f.partners.indexOf(id) === -1) f.partners.push(id); });
    vsParSeq.push(d.vsPar);
    var complete = true, diffs = [];
    for (var h = 0; h < d.holes; h++) {
      var ft = holeFacts(r, course, h);
      diffs.push(ft.diff);
      if (ft.diff === null) complete = false;
      if (ft.penalties !== null && ft.penalties > 0 && ft.diff !== null && ft.diff <= 0) f.sparrow = true;
      if (ft.fairway !== "hit" && ft.gir === false && ft.diff !== null && ft.diff <= -1) f.spider = true;
    }
    if (d.holes === 18 && complete) f.count18++;
    if (d.holes === 18 && d.dist.par >= 5) f.pars5 = true;
    if (d.holes === 18 && d.dist.par >= 7) f.pars7 = true;
    if (d.holes === 18 && d.dist.par >= 9) f.pars9 = true;
    var bR = d.dist.birdie + d.dist.eagle + d.dist.albatros;
    if (bR >= 3) f.birdie3 = true;
    if (d.holes === 18 && bR >= 3) f.zelda = true;
    if ((d.dist.eagle + d.dist.albatros) >= 1 && bR >= 3) f.gandalf = true;
    if (d.dist.double >= 5) f.dbl5 = true;
    if (d.dist.double >= 3) f.dbl3 = true;
    if (d.dist.double + d.dist.triple >= 6) f.dbl6 = true;
    if (r.scores.indexOf(1) !== -1) f.ace = true;
    if (d.dist.triple === 0 && complete) f.noTriple = true;
    if (d.holes === 18 && complete && d.dist.triple >= 1) f.resi = true;
    if (d.holes === 18 && complete && d.dist.double + d.dist.triple === 0) f.ironMan = true;
    if (d.holes === 18 && d.girHoles >= 14 && 100 * d.gir / d.girHoles >= 70) f.gir70 = true;
    if (d.firEligible >= 6 && d.firHit + d.firLeft + d.firRight >= 6 && 100 * d.firHit / (d.firHit + d.firLeft + d.firRight) >= 70) f.fir70 = true;
    if (cons(diffs, 3, function (x) { return x === 0; })) f.pars3cons = true;
    if (cons(diffs, 4, function (x) { return x === 0; })) f.pars4cons = true;
    if (cons(diffs, 3, function (x) { return x <= -1; })) f.birdie3cons = true;
    if (diffs.length && diffs[0] !== null && diffs[0] >= 2 && cons(diffs.slice(1), 3, function (x) { return x === 0; })) f.mask = true;
    var nD = diffs.length;
    if (nD >= 3 && diffs[nD - 1] !== null && diffs[nD - 1] <= -1 && diffs[nD - 2] !== null && diffs[nD - 2] <= -1 && diffs[nD - 3] !== null && diffs[nD - 3] <= -1) f.champTurbo = true;
  });
  Object.keys(f.byYear).forEach(function (y) { if (f.byYear[y] > f.maxYear) f.maxYear = f.byYear[y]; });
  Object.keys(f.byWeek).forEach(function (w) { if (f.byWeek[w] > f.maxWeek) f.maxWeek = f.byWeek[w]; });
  /* Rocky & Terminator : séquences chronologiques */
  if (vsParSeq.length >= 3) {
    for (var i = 2; i < vsParSeq.length; i++) if (vsParSeq[i] < vsParSeq[i - 1] && vsParSeq[i - 1] < vsParSeq[i - 2]) f.rocky = true;
  }
  if (vsParSeq.length >= 4 && ag.count) {
    var avg = ag.avgVsPar;
    for (var j = 3; j < vsParSeq.length; j++) {
      if (vsParSeq[j - 1] > avg && vsParSeq[j - 2] > avg && vsParSeq[j - 3] > avg) f.terminator = true;
    }
  }
  /* Match-play : victoires, adversaires battus, 5 Up, défaites après avoir mené */
  var beaten = [];
  rs.filter(function (r) { return r.type === "matchplay" && r.oppScores; }).forEach(function (r) {
    var course = courseById(r.courseId);
    if (!course) return;
    var res = matchResult(r.scores, r.oppScores, course);
    var w = 0, l = 0, maxLead = 0;
    for (var h = 0; h < r.scores.length; h++) {
      var a = r.scores[h], b = r.oppScores[h];
      if (!a || !b) continue;
      if (a < b) w++; else if (b < a) l++;
      if (w - l >= 5) f.up5 = true;
      if (w - l > maxLead) maxLead = w - l;
    }
    if (res.win === true) { if (r.oppId && beaten.indexOf(r.oppId) === -1) beaten.push(r.oppId); }
    else if (res.win === false && maxLead > 0) f.lostAfterLead++;
  });
  f.beaten = beaten.length;
  /* Pole Position : n°1 du classement entre amis ou d'une de ses catégories */
  try {
    if (typeof rankRowsFor === "function") {
      ["points", "fir-month", "gir-season", "progress", "regular", "putts1", "penalties"].forEach(function (cat) {
        var rows = rankRowsFor(cat);
        if (rows.length > 1 && rows[0].player && rows[0].player.id === state.me) f.pole = true;
      });
    }
  } catch (e) {}
  try { var meP = playerById(state.me); f.refusals = (meP && meP.refusals) || 0; } catch (e) {}
  /* L'Élu : index strictement inférieur à 10 (badge définitif, même si l'index remonte) */
  try { var meP2 = playerById(state.me); f.elu = !!meP2 && Number(meP2.index) < 10; } catch (e) { f.elu = false; }
  /* I Will Be Back : 3 parties consécutives < 30 points Stableford, puis une partie > 36 points */
  var ptsSeq = [];
  rs.slice().sort(function (a, b) { return a.date - b.date; }).forEach(function (r2) {
    try { ptsSeq.push(roundSummary(r2).points); } catch (e2) { ptsSeq.push(null); }
  });
  var runLow = 0;
  for (var iw = 0; iw < ptsSeq.length; iw++) {
    var pv = ptsSeq[iw];
    if (pv === null) { runLow = 0; continue; }
    if (pv < 30) runLow++;
    else { if (runLow >= 3 && pv > 36) f.iwill = true; runLow = 0; }
  }
  /* Mission accomplie : au moins un objectif personnel créé avant sa réalisation puis terminé */
  try { f.mission = (state.objectives || []).some(function (o2) { return !!o2.done && o2.start && o2.start <= o2.done; }); } catch (e3) { f.mission = false; }
  return f;
}

/* Badges Cinéma & Jeux vidéo acquis */
function popEarnedKeys(allRounds) {
  var f = popContext(allRounds);
  var keys = [];
  POP_BADGES.forEach(function (b) { var ok = false; try { ok = !!b.test(f); } catch (e) { ok = false; } if (ok) keys.push(b.key); });
  return keys;
}

/* ==================== COLLECTION GRANDES L\u00c9GENDES DU GOLF ====================
   Prestige comp\u00e9titif : uniquement les championnats de groupes r\u00e9unissant
   au moins 15 joueurs. Quatre raret\u00e9s : rare, \u00e9pique, l\u00e9gendaire, mythique. */
var RARITY = {
  rare: { label: "Rare", emoji: "\ud83d\udd37" },
  epique: { label: "\u00c9pique", emoji: "\ud83d\udd34" },
  legendaire: { label: "L\u00e9gendaire", emoji: "\ud83d\udc8e" },
  mythique: { label: "Mythique", emoji: "\ud83d\udd31" },
};
var GREATS = [
  { tier: "mythique", key: "nicklaus", name: "L'Ours d'Or", player: "Jack Nicklaus", emoji: "\ud83d\udc3b", bio: "Recordman de majeurs (18). Sang-froid et strat\u00e9gie d'orf\u00e8vre.", cond: "Gagner 3 championnats r\u00e9unissant au moins 15 joueurs", test: function (f) { return f.wins >= 3; } },
  { tier: "mythique", key: "woods", name: "Le Tigre", player: "Tiger Woods", emoji: "\ud83d\udc2f", bio: "82 victoires PGA Tour, domination totale \u00e0 son apog\u00e9e.", cond: "Gagner 2 championnats (15+), dont un en \u00e9tant aussi 1er en brut", test: function (f) { return f.wins >= 2 && f.winsBrut >= 1; } },
  { tier: "mythique", key: "jones", name: "Le Grand Chelem", player: "Bobby Jones", emoji: "\ud83c\udfc6", bio: "Grand Chelem calendaire 1930, cofondateur du Masters.", cond: "Finir 1er en brut ET en net du m\u00eame championnat (15+)", test: function (f) { return f.dblWin; } },
  { tier: "legendaire", key: "palmer", name: "The King", player: "Arnold Palmer", emoji: "\ud83d\udc51", bio: "L'ic\u00f4ne populaire qui a fait aimer le golf (Arnie's Army).", cond: "Gagner un championnat r\u00e9unissant au moins 15 joueurs", test: function (f) { return f.wins >= 1; } },
  { tier: "legendaire", key: "ballesteros", name: "Seve", player: "Seve Ballesteros", emoji: "\ud83d\udc02", bio: "L'inventif champion espagnol, h\u00e9ros de la Ryder Cup europ\u00e9enne.", cond: "3 podiums dans des championnats d'au moins 15 joueurs", test: function (f) { return f.podiums >= 3; } },
  { tier: "legendaire", key: "mcilroy", name: "Rors", player: "Rory McIlroy", emoji: "\ud83d\ude80", bio: "Grand Chelem de carri\u00e8re, puissance et jeu offensif.", cond: "1 podium et 4 participations \u00e0 des championnats (15+)", test: function (f) { return f.podiums >= 1 && f.champs.length >= 4; } },
  { tier: "legendaire", key: "player", name: "Le Chevalier Noir", player: "Gary Player", emoji: "\u26ab\ufe0f", bio: "Discipline, forme physique et sorties de bunker l\u00e9gendaires.", cond: "Disputer des championnats (15+) dans 2 groupes diff\u00e9rents", test: function (f) { return f.groups.length >= 2; } },
  { tier: "legendaire", key: "watson", name: "Le Marin des Links", player: "Tom Watson", emoji: "\u2693", bio: "5 Open britannique, t\u00e9nacit\u00e9 sur les links balay\u00e9s par le vent.", cond: "Participer \u00e0 5 championnats d'au moins 15 joueurs", test: function (f) { return f.champs.length >= 5; } },
  { tier: "legendaire", key: "oldtom", name: "Le Pionnier", player: "Old Tom Morris", emoji: "\ud83c\udfa9", bio: "Pionnier du golf victorien, 4 Open britannique et grand architecte.", cond: "Disputer un championnat (15+) apr\u00e8s 50 parties au compteur", test: function (f) { return f.champs.length >= 1 && f.totalRounds >= 50; } },
  { tier: "legendaire", key: "youngtom", name: "Le Prodige", player: "Tom Morris Jr.", emoji: "\ud83c\udf1f", bio: "Plus jeune vainqueur de l'Open (1868), victoire \u00e9crasante en 1870.", cond: "Gagner un championnat (15+) avec au moins 6 birdies cumul\u00e9s", test: function (f) { return f.winsBirdies >= 6; } },
  { tier: "epique", key: "faldo", name: "Le M\u00e9tronome", player: "Nick Faldo", emoji: "\u23f1\ufe0f", bio: "3 Masters, 3 Open britannique : m\u00e9thode et calme.", cond: "2 top 5 dans des championnats d'au moins 15 joueurs", test: function (f) { return f.top5s >= 2; } },
  { tier: "epique", key: "norman", name: "Le Dauphin", player: "Greg Norman", emoji: "\ud83e\udd88", bio: "N\u00b01 mondial 331 semaines, ambitieux et agressif.", cond: "Finir 2e d'un championnat d'au moins 15 joueurs", test: function (f) { return f.seconds >= 1; } },
  { tier: "epique", key: "koepka", name: "Le Sp\u00e9cialiste", player: "Brooks Koepka", emoji: "\ud83c\udfaf", bio: "Monte en puissance sur les grands tournois.", cond: "Podium dans 2 championnats (15+) diff\u00e9rents", test: function (f) { return f.podiumChamps >= 2; } },
  { tier: "epique", key: "hogan", name: "The Hawk", player: "Ben Hogan", emoji: "\ud83e\udd85", bio: "Pr\u00e9cision mythique, meilleur technicien de l'histoire.", cond: "Une carte en championnat (15+) avec 60 % de fairways", test: function (f) { return f.fir60Champ; } },
  { tier: "rare", key: "sarazen", name: "Le Premier Grand R\u00f4le", player: "Gene Sarazen", emoji: "\u26f3", bio: "Grand Chelem de carri\u00e8re, inventeur du sand wedge.", cond: "Participer \u00e0 un championnat r\u00e9unissant au moins 15 joueurs", test: function (f) { return f.champs.length >= 1; } },
  { tier: "rare", key: "vardon", name: "Le V\u00e9t\u00e9ran", player: "Harry Vardon", emoji: "\ud83e\udd34", bio: "6 Open britannique (record), pionnier de la prise moderne.", cond: "Participer \u00e0 2 championnats d'au moins 15 joueurs", test: function (f) { return f.champs.length >= 2; } },
  { tier: "rare", key: "middlecoff", name: "Le Top 5", player: "Cary Middlecoff", emoji: "\ud83d\udcc8", bio: "Dentiste devenu champion, plus de 40 victoires PGA Tour.", cond: "Finir dans le top 5 d'un championnat d'au moins 15 joueurs", test: function (f) { return f.top5s >= 1; } },
];

function greatsEarnedKeys(allRounds) {
  var f = { champs: [], wins: 0, winsBrut: 0, podiums: 0, podiumChamps: 0, top5s: 0, seconds: 0, dblWin: false, groups: [], winsBirdies: 0, fir60Champ: false, totalRounds: 0 };
  var mine = allRounds.filter(function (r) { return r.userId === state.me && r.champId && r.scores && !r.planned && r.type === "competition"; });
  f.totalRounds = allRounds.filter(function (r) { return r.userId === state.me && r.scores && !r.planned; }).length;
  var byChamp = {};
  mine.forEach(function (r) { byChamp[r.champId] = (byChamp[r.champId] || []).concat([r]); });
  Object.keys(byChamp).forEach(function (cid) {
    var champ = (state.champs || []).filter(function (c) { return c.id === cid; })[0];
    var g = champ ? (state.groups || []).filter(function (x) { return x.id === champ.groupId; })[0] : null;
    var all = (state.rounds || []).filter(function (r) { return r.champId === cid && r.scores && !r.planned && r.type === "competition"; });
    var parts = {};
    all.forEach(function (r) { parts[r.userId] = 1; });
    var nParts = Object.keys(parts).length;
    if (nParts < 15) return; /* palier de prestige : 15 joueurs minimum */
    var myNet = 0, myBrut = 0, myBirdies = 0, firE = 0, firH = 0;
    byChamp[cid].forEach(function (r) {
      var v = cardChampVals(r);
      if (!v) return;
      myNet += v.net; myBrut += v.brut;
      var d = roundDetail(r);
      myBirdies += d.dist.birdie;
      if (d.firEligible) { firE += d.firHit + d.firLeft + d.firRight; firH += d.firHit; }
    });
    var byUser = {};
    all.forEach(function (r) {
      var v = cardChampVals(r);
      if (!v) return;
      var u = byUser[r.userId] = byUser[r.userId] || { net: 0, brut: 0 };
      u.net += v.net; u.brut += v.brut;
    });
    var rkNet = 1, rkBrut = 1;
    Object.keys(byUser).forEach(function (u) {
      if (u === state.me) return;
      if (byUser[u].net < myNet) rkNet++;
      if (byUser[u].brut < myBrut) rkBrut++;
    });
    if (rkNet === 1) { f.wins++; if (myBirdies > f.winsBirdies) f.winsBirdies = myBirdies; }
    if (rkBrut === 1) f.winsBrut++;
    if (rkNet <= 3 || rkBrut <= 3) { f.podiums++; f.podiumChamps++; }
    if (rkNet <= 5) f.top5s++;
    if (rkNet === 2) f.seconds++;
    if (rkNet === 1 && rkBrut === 1) f.dblWin = true;
    if (firE >= 9 && 100 * firH / firE >= 60) f.fir60Champ = true;
    var gid = g ? g.id : cid;
    if (f.groups.indexOf(gid) === -1) f.groups.push(gid);
    f.champs.push({ id: cid, name: champ ? champ.name : cid, parts: nParts, rkNet: rkNet, rkBrut: rkBrut });
  });
  var keys = [];
  GREATS.forEach(function (b) { var ok = false; try { ok = !!b.test(f); } catch (e) { ok = false; } if (ok) keys.push(b.key); });
  return keys;
}

/* ==================== COLLECTION SOCIALE ====================
   R\u00e9compense les joueurs qui font vivre la communaut\u00e9. */
var SOCIAL_BADGES = [
  { key: "potes10", name: "Le Copain Universel", emoji: "\ud83e\udd1d", desc: "Jouer avec 10 partenaires diff\u00e9rents", test: function (f) { return f.partners.length >= 10; } },
  { key: "potes30", name: "L'Annuaire du Green", emoji: "\ud83d\udcd2", desc: "Jouer avec 30 partenaires diff\u00e9rents", test: function (f) { return f.partners.length >= 30; } },
  { key: "potes50", name: "Le Charmeur de Foule", emoji: "\ud83c\udfaa", desc: "Jouer avec 50 partenaires diff\u00e9rents", test: function (f) { return f.partners.length >= 50; } },
  { key: "gentleman", name: "Le Gentilhomme", emoji: "\ud83c\udfa9", desc: "Jouer avec 10 partenaires f\u00e9minines diff\u00e9rentes", test: function (f) { return f.sexe === "H" && f.fem >= 10; } },
  { key: "ambassadrice", name: "L'Ambassadrice", emoji: "\ud83c\udf1a", desc: "Jouer avec 10 partenaires masculins diff\u00e9rents", test: function (f) { return f.sexe === "F" && f.masc >= 10; } },
  { key: "pont", name: "Le Pont entre les Clubs", emoji: "\ud83c\udf09", desc: "Jouer avec des membres d'au moins 2 groupes diff\u00e9rents", test: function (f) { return f.groupMates.length >= 2; } },
  { key: "orga10", name: "L'Organisateur en Chef", emoji: "\ud83d\udce3", desc: "R\u00e9unir les amis sur 10 parties multijoueur", test: function (f) { return f.organized >= 10; } },
  { key: "gang", name: "Le Rassembleur", emoji: "\ud83d\udc65", desc: "Une partie avec au moins 3 partenaires d'un coup", test: function (f) { return f.maxGang >= 3; } },
  { key: "nouveaux", name: "Les Nouveaux Visages", emoji: "\ud83d\udcab", desc: "Jouer avec 5 nouveaux partenaires dans un m\u00eame mois", test: function (f) { return f.maxNewMonth >= 5; } },
  { key: "tablee", name: "La Grande Tabl\u00e9e", emoji: "\ud83c\udf7d\ufe0f", desc: "Avoir 25 amis dans l'application", test: function (f) { return f.friends >= 25; } },
];

function socialEarnedKeys(allRounds) {
  var me = playerById(state.me);
  var f = { sexe: me ? me.sexe : "", partners: [], fem: 0, masc: 0, groupMates: [], organized: 0, maxGang: 0, maxNewMonth: 0, friends: (state.friendIds || []).length };
  allRounds.filter(function (r) { return r.userId === state.me && !r.planned; }).forEach(function (r) {
    var ids = [];
    if (r.oppId) ids.push(r.oppId);
    if (r.partnerId) ids.push(r.partnerId);
    if (r.opp2Id) ids.push(r.opp2Id);
    if (r.p3Id) ids.push(r.p3Id);
    if (r.players && r.players.length) r.players.forEach(function (p) { ids.push(p); });
    ids = ids.filter(function (p, i) { return p && p !== state.me && ids.indexOf(p) === i; });
    if (!ids.length) return;
    f.organized++;
    if (ids.length > f.maxGang) f.maxGang = ids.length;
    var isNew = false;
    ids.forEach(function (p) {
      if (f.partners.indexOf(p) === -1) { f.partners.push(p); isNew = true; }
    });
    if (isNew) {
      var mk = new Date(r.date).getFullYear() + "-" + new Date(r.date).getMonth();
      f["new_" + mk] = (f["new_" + mk] || 0) + ids.filter(function (p) { return f.partners.indexOf(p) !== -1; }).length;
      if (f["new_" + mk] > f.maxNewMonth) f.maxNewMonth = f["new_" + mk];
    }
  });
  f.partners.forEach(function (p) {
    var pp = playerById(p);
    if (!pp) return;
    if (pp.sexe === "F") f.fem++;
    if (pp.sexe === "H") f.masc++;
  });
  (state.groups || []).forEach(function (g) {
    var has = g.members.some(function (m) { return m === state.me ? false : f.partners.indexOf(m) !== -1; });
    if (has) f.groupMates.push(g.id);
  });
  var keys = [];
  SOCIAL_BADGES.forEach(function (b) { var ok = false; try { ok = !!b.test(f); } catch (e) { ok = false; } if (ok) keys.push(b.key); });
  return keys;
}

/* ==================== COLLECTION DATES SP\u00c9CIALES ==================== */
function mothersDay(y) { var d = new Date(y, 4, 31); return new Date(y, 4, 31 - d.getDay()); }
function fathersDay(y) { var d = new Date(y, 5, 1); return new Date(y, 5, 1 + ((7 - d.getDay()) % 7) + 14); }
var DATE_BADGES = [
  { key: "noel", name: "Le Golf sous le Sapin", emoji: "\ud83c\udf84", desc: "Jouer une partie le 25 d\u00e9cembre", test: function (d) { return d.getMonth() === 11 && d.getDate() === 25; } },
  { key: "nouvelan", name: "La R\u00e9solution du 1er", emoji: "\ud83c\udf89", desc: "Jouer le 1er janvier", test: function (d) { return d.getMonth() === 0 && d.getDate() === 1; } },
  { key: "anniv", name: "Birdie d'Anniversaire", emoji: "\ud83c\udf82", desc: "Jouer le jour de ton anniversaire", test: function (d, me) { if (!me || !me.birth) return false; var b = new Date(me.birth); return b.getMonth() === d.getMonth() && b.getDate() === d.getDate(); } },
  { key: "valentin", name: "L'Amour du Green", emoji: "\ud83d\udc9d", desc: "Jouer le 14 f\u00e9vrier", test: function (d) { return d.getMonth() === 1 && d.getDate() === 14; } },
  { key: "meres", name: "Le Bouquet de Fairways", emoji: "\ud83d\udc90", desc: "Jouer le jour de la f\u00eate des M\u00e8res (dernier dimanche de mai)", test: function (d) { var m = mothersDay(d.getFullYear()); return d.getMonth() === m.getMonth() && d.getDate() === m.getDate(); } },
  { key: "peres", name: "Le Swing de Papa", emoji: "\ud83d\udc55", desc: "Jouer le jour de la f\u00eate des P\u00e8res (3e dimanche de juin)", test: function (d) { var p = fathersDay(d.getFullYear()); return d.getMonth() === p.getMonth() && d.getDate() === p.getDate(); } },
  { key: "vendredi13", name: "Vendredi 13", emoji: "\ud83d\udd6f\ufe0f", desc: "Jouer un vendredi 13", test: function (d) { return d.getDay() === 5 && d.getDate() === 13; } },
  { key: "poisson", name: "Poisson d'Avril", emoji: "\ud83d\udc1f", desc: "Jouer le 1er avril", test: function (d) { return d.getMonth() === 3 && d.getDate() === 1; } },
];

function datesEarnedKeys(allRounds) {
  var me = playerById(state.me);
  var rs = allRounds.filter(function (r) { return r.userId === state.me && !r.planned; });
  var keys = [];
  DATE_BADGES.forEach(function (b) {
    var ok = false;
    for (var i = 0; i < rs.length; i++) {
      try { if (b.test(new Date(rs[i].date), me)) { ok = true; break; } } catch (e) {}
    }
    if (ok) keys.push(b.key);
  });
  return keys;
}

/* ==================== COLLECTION GRANDS VOLUMES (trous) ==================== */
var VOLUME_BADGES = [
  { key: "trous180", name: "Le Semi-Marathon", emoji: "\ud83c\udfc3", desc: "180 trous jou\u00e9s dans un m\u00eame mois", test: function (f) { return f.maxMonthHoles >= 180; } },
  { key: "trous250", name: "Le Marathonien", emoji: "\ud83e\udd47", desc: "250 trous jou\u00e9s dans un m\u00eame mois", test: function (f) { return f.maxMonthHoles >= 250; } },
  { key: "trous500", name: "La Saison Sans Fin", emoji: "\u267e\ufe0f", desc: "500 trous jou\u00e9s sur une m\u00eame saison", test: function (f) { return f.maxSeasonHoles >= 500; } },
  { key: "trous1000", name: "Le Centurion", emoji: "\ud83d\udcaf", desc: "1 000 trous jou\u00e9s dans une m\u00eame ann\u00e9e", test: function (f) { return f.maxYearHoles >= 1000; } },
  { key: "trous2000", name: "Le Grand Traverse", emoji: "\ud83d\udea4", desc: "2 000 trous jou\u00e9s dans une m\u00eame ann\u00e9e", test: function (f) { return f.maxYearHoles >= 2000; } },
];

function volumeEarnedKeys(allRounds) {
  var rs = allRounds.filter(function (r) { return r.userId === state.me && r.scores && !r.planned; });
  var f = { byMonth: {}, byYear: {}, bySeason: {} };
  rs.forEach(function (r) {
    var d = new Date(r.date);
    var holes = r.scores.length;
    f.byMonth[d.getFullYear() + "-" + d.getMonth()] = (f.byMonth[d.getFullYear() + "-" + d.getMonth()] || 0) + holes;
    f.byYear[d.getFullYear()] = (f.byYear[d.getFullYear()] || 0) + holes;
    var sk = seasonKeyOf(r.date);
    f.bySeason[sk] = (f.bySeason[sk] || 0) + holes;
  });
  f.maxMonthHoles = 0; Object.keys(f.byMonth).forEach(function (k) { if (f.byMonth[k] > f.maxMonthHoles) f.maxMonthHoles = f.byMonth[k]; });
  f.maxYearHoles = 0; Object.keys(f.byYear).forEach(function (k) { if (f.byYear[k] > f.maxYearHoles) f.maxYearHoles = f.byYear[k]; });
  f.maxSeasonHoles = 0; Object.keys(f.bySeason).forEach(function (k) { if (f.bySeason[k] > f.maxSeasonHoles) f.maxSeasonHoles = f.bySeason[k]; });
  var keys = [];
  VOLUME_BADGES.forEach(function (b) { var ok = false; try { ok = !!b.test(f); } catch (e) { ok = false; } if (ok) keys.push(b.key); });
  return keys;
}

/* ==================== COLLECTION FORMULAS AMICALES ==================== */
var FORMAT_BADGES = [
  { key: "chouette1", name: "Premi\u00e8re Chouette", emoji: "\ud83e\udd89", desc: "Disputer ta premi\u00e8re chouette", test: function (f) { return f.played.chouette; } },
  { key: "chouetteW", name: "La Chouette Royale", emoji: "\ud83d\udc51", desc: "Gagner une chouette", test: function (f) { return f.won.chouette; } },
  { key: "loup1", name: "Premier Pas du Loup", emoji: "\ud83d\udc3a", desc: "Disputer ta premi\u00e8re partie au Loup", test: function (f) { return f.played.leloup; } },
  { key: "loupW", name: "Le Loup Alpha", emoji: "\ud83e\udd8a", desc: "Gagner une partie au Loup", test: function (f) { return f.won.leloup; } },
  { key: "foursome1", name: "L'Initiation Foursome", emoji: "\u26f3", desc: "Disputer ton premier foursome (coups altern\u00e9s)", test: function (f) { return f.played.foursome; } },
  { key: "foursomeW", name: "Le Duo d'Or", emoji: "\ud83e\udd47", desc: "Gagner un foursome", test: function (f) { return f.won.foursome; } },
  { key: "fourball1", name: "Quatre Balles D\u00e9couvertes", emoji: "\u26bd", desc: "Disputer ta premi\u00e8re partie \u00e0 quatre balles", test: function (f) { return f.played.fourball; } },
  { key: "fourballW", name: "La Meilleure Balle", emoji: "\ud83d\udcab", desc: "Gagner une partie \u00e0 quatre balles", test: function (f) { return f.won.fourball; } },
];

function formatsEarnedKeys(allRounds) {
  var f = { played: {}, won: {} };
  allRounds.filter(function (r) { return r.userId === state.me && !r.planned; }).forEach(function (r) {
    var tm = r.team;
    if (!tm || tm === "solo") return;
    f.played[tm] = true;
    var win = false;
    try {
      if (tm === "chouette" || tm === "leloup") {
        if (r.scores && r.partnerScores && r.opp2Scores) {
          var res = chouettePoints(r.scores, r.partnerScores, r.opp2Scores);
          if (res && res.tot) {
            var best = 0, bestI = 0, tie = false;
            res.tot.forEach(function (v, i) { if (v > best) { best = v; bestI = i; tie = false; } else if (v === best && v > 0) tie = true; });
            win = !tie && bestI === 0 && best > 0;
          }
        }
      } else if (tm === "foursome" || tm === "fourball") {
        var course = courseById(r.courseId);
        var mp = matchPlayHoles({ team: tm, scores: r.scores, partnerScores: r.partnerScores, oppScores: r.oppScores, opp2Scores: r.opp2Scores, crs: roundCrsArr(r, course), pct: r.netPct, net: !!r.net, course: course });
        if (mp && mp.win === true) win = true;
      }
    } catch (e) { win = false; }
    if (win) f.won[tm] = true;
  });
  var keys = [];
  FORMAT_BADGES.forEach(function (b) { var ok = false; try { ok = !!b.test(f); } catch (e) { ok = false; } if (ok) keys.push(b.key); });
  return keys;
}

/* ==================== COLLECTION GRAND VOYAGEUR ==================== */
function courseCountry(c) {
  if (!c) return null;
  if (c.country) return c.country;
  var city = c.city || "";
  if (city.indexOf("\ud83c\udde8\ud83c\udded") !== -1) return "Suisse";
  if (city.indexOf("\ud83c\uddeb\ud83c\uddf7") !== -1) return "France";
  return null;
}
var VOYAGE_BADGES = [
  { key: "pays3", name: "Le Globe-Trotteur", emoji: "\ud83e\uddf3", desc: "Jouer sur des parcours dans 3 pays diff\u00e9rents", test: function (f) { return f.countries.length >= 3; } },
  { key: "pays5", name: "Le Passeport Vert", emoji: "\ud83d\udec2", desc: "Jouer sur des parcours dans 5 pays diff\u00e9rents", test: function (f) { return f.countries.length >= 5; } },
  { key: "pays10", name: "Le Grand Voyageur", emoji: "\u2708\ufe0f", desc: "Jouer sur des parcours dans 10 pays diff\u00e9rents", test: function (f) { return f.countries.length >= 10; } },
  { key: "pays20", name: "Le Tour du Monde en 18 Trous", emoji: "\ud83c\udf0d", desc: "Jouer sur des parcours dans 20 pays diff\u00e9rents", test: function (f) { return f.countries.length >= 20; } },
];

function voyageEarnedKeys(allRounds) {
  var f = { countries: [] };
  allRounds.filter(function (r) { return r.userId === state.me && r.scores && !r.planned; }).forEach(function (r) {
    var co = courseCountry(courseById(r.courseId));
    if (co && f.countries.indexOf(co) === -1) f.countries.push(co);
  });
  var keys = [];
  VOYAGE_BADGES.forEach(function (b) { var ok = false; try { ok = !!b.test(f); } catch (e) { ok = false; } if (ok) keys.push(b.key); });
  return keys;
}

/* ==================== MES OBJECTIFS ==================== */
var OBJ_METRICS = {
  rounds: { label: "Parties jou\u00e9es", unit: "partie" },
  holes: { label: "Trous jou\u00e9s", unit: "trou" },
  comps: { label: "Comp\u00e9titions jou\u00e9es", unit: "comp\u00e9tition" },
  birdies: { label: "Birdies r\u00e9alis\u00e9s", unit: "birdie" },
  partners: { label: "Partenaires diff\u00e9rents", unit: "partenaire" },
  newcourses: { label: "Nouveaux parcours d\u00e9couverts", unit: "parcours" },
  countries: { label: "Pays visit\u00e9s", unit: "pays" },
  matchs: { label: "Parties multijoueur", unit: "partie" },
  manual: { label: "Comptage manuel (+1)", unit: "s\u00e9ance" },
};
var OBJ_FREQ = { week: "Hebdomadaire", month: "Mensuel", year: "Annuel" };

function objectivePeriod(freq, now) {
  var d = new Date(now.getTime());
  var start, end;
  if (freq === "week") {
    var day = (d.getDay() + 6) % 7;
    start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day).getTime();
    end = start + 7 * 864e5;
  } else if (freq === "month") {
    start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    end = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
  } else {
    start = new Date(d.getFullYear(), 0, 1).getTime();
    end = new Date(d.getFullYear() + 1, 0, 1).getTime();
  }
  return { start: start, end: end };
}

function objectiveProgress(obj, allRounds, now) {
  var per = objectivePeriod(obj.freq, now || new Date());
  var start = obj.start ? Math.max(per.start, obj.start) : per.start;
  var end = obj.end ? Math.min(per.end, obj.end) : per.end;
  var expired = (now || new Date()).getTime() >= end;
  var cur = 0;
  if (obj.metric === "manual") {
    cur = obj.manual || 0;
  } else {
    var rs = allRounds.filter(function (r) { return r.userId === state.me && !r.planned && r.date >= start && r.date < end; });
    var scored = rs.filter(function (r) { return r.scores; });
    if (obj.metric === "rounds") cur = scored.length;
    else if (obj.metric === "holes") { scored.forEach(function (r) { cur += r.scores.length; }); }
    else if (obj.metric === "comps") cur = scored.filter(function (r) { return r.type === "competition"; }).length;
    else if (obj.metric === "matchs") cur = rs.filter(function (r) { return r.oppId || r.partnerId || r.opp2Id || r.p3Id || (r.players && r.players.length); }).length;
    else if (obj.metric === "birdies") { scored.forEach(function (r) { cur += roundDetail(r).dist.birdie; }); }
    else if (obj.metric === "partners") {
      var ps = [];
      rs.forEach(function (r) {
        [r.oppId, r.partnerId, r.opp2Id, r.p3Id].concat(r.players || []).forEach(function (p) {
          if (p && p !== state.me && ps.indexOf(p) === -1) ps.push(p);
        });
      });
      cur = ps.length;
    } else if (obj.metric === "newcourses") {
      var seen = {};
      allRounds.filter(function (r) { return r.userId === state.me && r.scores && !r.planned && r.date < start; }).forEach(function (r) { seen[r.courseId] = 1; });
      var nc = [];
      scored.forEach(function (r) { if (!seen[r.courseId] && nc.indexOf(r.courseId) === -1) nc.push(r.courseId); });
      cur = nc.length;
    } else if (obj.metric === "countries") {
      var co = [];
      scored.forEach(function (r) { var x = courseCountry(courseById(r.courseId)); if (x && co.indexOf(x) === -1) co.push(x); });
      cur = co.length;
    }
  }
  var target = Math.max(1, obj.target || 1);
  return {
    cur: cur, target: target,
    pct: Math.min(100, Math.round(100 * cur / target)),
    done: cur >= target,
    expired: expired && cur < target,
    start: start, end: end,
  };
}

/* ==================== COLLECTION GÉNÉRATIONS (inclusion & intergénérationnel) ==================== */
/* La catégorie d'âge est calculée en interne à partir de la date de naissance : elle n'est
   jamais affichée publiquement (ni l'âge exact, ni la date). On valorise la transmission,
   le jeu entre générations et la progression de chacun, sans comparaison entre catégories. */
function ageCatOf(p) {
  if (!p || !p.birth) return null;
  var b = new Date(p.birth);
  if (isNaN(b.getTime())) return null;
  var age = (Date.now() - b.getTime()) / (365.25 * 864e5);
  if (age < 18) return "junior";
  if (age >= 50) return "senior";
  return "adulte";
}
var GEN_BADGES = [
  { key: "mix", name: "Le Lien des générations", emoji: "🤝", desc: "Jouer une partie avec un golfeur d'une autre génération que la tienne" },
  { key: "troisg", name: "Trois générations", emoji: "👨‍👩‍👧", desc: "Jouer une partie où trois générations sont représentées" },
  { key: "trans", name: "La Transmission", emoji: "🎓", desc: "Parrainer un nouveau golfeur jusqu'à sa première partie enregistrée" },
  { key: "fidele", name: "Fidélité au parcours", emoji: "⛳", desc: "Jouer 5 parties sur le même parcours" },
  { key: "pratique", name: "Années de pratique", emoji: "📅", desc: "Trois années de pratique dans l'application" },
];
function genEarnedKeys(allRounds) {
  var out = [];
  var me = (typeof playerById === "function" && typeof state !== "undefined") ? playerById(state.me) : null;
  var myCat = ageCatOf(me);
  var cats = {}, courses = {};
  allRounds.forEach(function (r) {
    if (!r.scores || r.planned) return;
    var seen = {};
    [r.oppId, r.partnerId, r.opp2Id, r.p3Id].concat(r.players || []).forEach(function (id) {
      if (!id || seen[id]) return;
      seen[id] = true;
      var c = ageCatOf(playerById(id));
      if (c) cats[c] = true;
    });
    if (r.courseId) courses[r.courseId] = (courses[r.courseId] || 0) + 1;
  });
  var partnerCats = Object.keys(cats);
  if (myCat && partnerCats.some(function (c) { return c !== myCat; })) out.push("mix");
  var allCats = {};
  if (myCat) allCats[myCat] = true;
  partnerCats.forEach(function (c) { allCats[c] = true; });
  if (Object.keys(allCats).length >= 3) out.push("troisg");
  if (typeof state !== "undefined" && (state.sponsorships || []).some(function (sp) { return sp.sponsorId === state.me && sp.status === "validated"; })) out.push("trans");
  Object.keys(courses).forEach(function (cid) { if (courses[cid] >= 5) out.push("fidele"); });
  if (me && me.createdAt && Date.now() - me.createdAt >= 3 * 365.25 * 864e5) out.push("pratique");
  return out;
}
/* Badges « Progression d'index » : l'index est saisi manuellement, par rapport au
   handicap officiel, sur la confiance — la progression se mesure sur les cartes
   réellement enregistrées (écart entre l'index de la première carte et le meilleur). */
var IDXP_BADGES = [
  { key: "idx3", name: "Premier cran", emoji: "🔧", desc: "Baisser ton index de 3 points depuis ta premi\u00e8re carte" },
  { key: "idx5", name: "La Pente douce", emoji: "🦂", desc: "Baisser ton index de 5 points depuis ta premi\u00e8re carte" },
  { key: "idx8", name: "La Fus\u00e9e", emoji: "🚀", desc: "Baisser ton index de 8 points depuis ta premi\u00e8re carte" },
  { key: "idx10", name: "La Com\u00e8te", emoji: "\u2604\ufe0f", desc: "Baisser ton index de 10 points depuis ta premi\u00e8re carte" },
];
function idxEarnedKeys(allRounds) {
  var cards = (allRounds || []).filter(function (r) { return r.scores && !r.planned && typeof r.index === "number"; })
    .sort(function (a, b) { return a.date - b.date; });
  var out = [];
  if (cards.length >= 2) {
    var first = cards[0].index;
    var best = Math.min.apply(null, cards.map(function (r) { return r.index; }));
    var drop = Math.round((first - best) * 10) / 10;
    IDXP_BADGES.forEach(function (b) { if (drop >= Number(b.key.slice(3))) out.push(b.key); });
  }
  return out;
}
function progressEarnedKeys(allRounds) {
  var keys = [];
  var fw = collectionEarned(allRounds, FAIRWAY_LADDER, "fir");
  var gr = collectionEarned(allRounds, GIR_LADDER, "gir");
  for (var i = 0; i <= fw.tier; i++) keys.push({ key: "fairway-" + i, tier: i, collection: "fairway" });
  for (var j = 0; j <= gr.tier; j++) keys.push({ key: "gir-" + j, tier: j, collection: "gir" });
  var mr = monthReport(allRounds);
  if (mr.f.ok && mr.f.firPct !== null && mr.fTier >= 0) keys.push({ key: "month-" + mr.monthKey + "-" + mr.fTier + "-f", tier: mr.fTier, collection: "month-f" });
  if (mr.f.ok && mr.f.girPct !== null && mr.gTier >= 0) keys.push({ key: "month-" + mr.monthKey + "-" + mr.gTier + "-g", tier: mr.gTier, collection: "month-g" });
  seasonReports(allRounds).forEach(function (s) {
    if (s.fairwayTier >= 0) keys.push({ key: "season-" + s.key + "-" + s.fairwayTier + "-f", tier: s.fairwayTier, collection: "season-f" });
    if (s.girTier >= 0) keys.push({ key: "season-" + s.key + "-" + s.girTier + "-g", tier: s.girTier, collection: "season-g" });
  });
  progressionBadges(allRounds).earned.forEach(function (k) { keys.push({ key: "prog-" + k, collection: "prog" }); });
  var mach = machineReport(allRounds);
  for (var m = 0; m <= mach.tier; m++) keys.push({ key: "machine-" + m, tier: m, collection: "machine" });
  var compT = competiteurTier(allRounds);
  for (var c = 0; c <= compT; c++) keys.push({ key: "competiteur-" + c, tier: c, collection: "competiteur" });
  clubEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "club-" + k, collection: "club" }); });
  legendsEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "legende-" + k, collection: "legende" }); });
  popEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "pop-" + k, collection: "pop" }); });
  greatsEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "greats-" + k, collection: "greats" }); });
  socialEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "social-" + k, collection: "social" }); });
  datesEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "dates-" + k, collection: "dates" }); });
  volumeEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "volume-" + k, collection: "volume" }); });
  formatsEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "formats-" + k, collection: "formats" }); });
  voyageEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "voyage-" + k, collection: "voyage" }); });
  genEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "gen-" + k, collection: "gen" }); });
  idxEarnedKeys(allRounds).forEach(function (k) { keys.push({ key: "idx-" + k, collection: "idx" }); });
  return keys;
}
/* Nom lisible d'un badge de progression (clé) */
function progressBadgeInfo(k) {
  var p = k.split("-");
  if (p[0] === "gen") {
    var gb = GEN_BADGES.filter(function (b) { return b.key === k.slice(4); })[0];
    if (gb) return { emoji: gb.emoji, name: gb.name, sub: gb.desc };
  }
  if (p[0] === "idx") {
    var ib = IDXP_BADGES.filter(function (b) { return b.key === k.slice(4); })[0];
    if (ib) return { emoji: ib.emoji, name: ib.name, sub: ib.desc };
  }
  if (p[0] === "fairway") return { emoji: TIERS[p[1]].emoji, name: FAIRWAY_LADDER[Number(p[1])].name, sub: "Fairways \u00b7 " + TIERS[p[1]].name + " (" + FAIRWAY_LADDER[p[1]].pct + " %)" };
  if (p[0] === "gir") return { emoji: TIERS[p[1]].emoji, name: GIR_LADDER[Number(p[1])].name, sub: "Greens \u00b7 " + TIERS[p[1]].name + " (" + GIR_LADDER[p[1]].pct + " %)" };
  if (p[0] === "month") { var isF = p[p.length - 1] === "f"; var lv = Number(p[3]); return { emoji: TIERS[lv].emoji, name: isF ? FAIRWAY_LADDER[lv].name : GIR_LADDER[lv].name, sub: "Régularité du mois \u00b7 " + TIERS[lv].name }; }
  if (p[0] === "season") { var lvS = Number(p[3]); var isFS = p[4] === "f"; var se = SEASONS[p[2]] || SEASONS.printemps; return { emoji: se.emoji + " " + TIERS[lvS].emoji, name: isFS ? se.fairway : se.gir, sub: se.name + " " + p[1] + " \u00b7 " + TIERS[lvS].name }; }
  if (p[0] === "prog") { var pb = PROG_PERSONAL.filter(function (x) { return x.key === p[1]; })[0]; return pb ? { emoji: pb.emoji, name: pb.name, sub: pb.desc } : { emoji: "🏅", name: k, sub: "" }; }
  if (p[0] === "machine") { var lvM = Number(p[1]); return { emoji: "🤖", name: MACHINE_LADDER[lvM].name, sub: "Les Machines du Golf \u00b7 " + MACHINE_LADDER[lvM].fir + " % fairways et " + MACHINE_LADDER[lvM].gir + " % GIR" }; }
  if (p[0] === "competiteur") { var lvC = Number(p[1]); return { emoji: TIERS[lvC].emoji, name: COMPETITEUR_LADDER[lvC].name, sub: "Collection Compétiteur · " + COMPETITEUR_LADDER[lvC].n + " compétition" + (COMPETITEUR_LADDER[lvC].n > 1 ? "s" : "") + " jouée" + (COMPETITEUR_LADDER[lvC].n > 1 ? "s" : "") }; }
  if (p[0] === "club") { var cb = CLUB_BADGES.filter(function (x) { return x.key === p[1]; })[0]; return cb ? { emoji: cb.emoji, name: cb.name, sub: "Collection Ambiance Club · " + cb.desc } : { emoji: "🎉", name: k, sub: "" }; }
  if (p[0] === "legende") { var lg = LEGENDS.filter(function (x) { return x.key === k.slice(8); })[0]; return lg ? { emoji: lg.emoji, name: lg.name, sub: lg.player + " (" + lg.years + ") \u00b7 " + lg.country + " \u00b7 " + lg.majors + " majeurs \u2014 " + lg.cond } : { emoji: "", name: k, sub: "" }; }
  if (p[0] === "pop") { var pb2 = POP_BADGES.filter(function (x) { return x.key === k.slice(4); })[0]; return pb2 ? { emoji: pb2.emoji, name: pb2.name, sub: pb2.film + " \u00b7 " + pb2.cond } : { emoji: "🎬", name: k, sub: "" }; }
  if (p[0] === "greats") { var gb = GREATS.filter(function (x) { return x.key === k.slice(7); })[0]; return gb ? { emoji: gb.emoji, name: gb.name, sub: gb.player + " \u00b7 " + RARITY[gb.tier].label + " \u2014 " + gb.cond } : { emoji: "\ud83c\udfc6", name: k, sub: "" }; }
  if (p[0] === "social") { var sb = SOCIAL_BADGES.filter(function (x) { return x.key === k.slice(7); })[0]; return sb ? { emoji: sb.emoji, name: sb.name, sub: "Collection sociale \u00b7 " + sb.desc } : { emoji: "\ud83e\udd1d", name: k, sub: "" }; }
  if (p[0] === "dates") { var db = DATE_BADGES.filter(function (x) { return x.key === k.slice(6); })[0]; return db ? { emoji: db.emoji, name: db.name, sub: "Dates sp\u00e9ciales \u00b7 " + db.desc } : { emoji: "\ud83d\udcc5", name: k, sub: "" }; }
  if (p[0] === "volume") { var vb = VOLUME_BADGES.filter(function (x) { return x.key === k.slice(7); })[0]; return vb ? { emoji: vb.emoji, name: vb.name, sub: "Grands volumes \u00b7 " + vb.desc } : { emoji: "\ud83c\udfc1", name: k, sub: "" }; }
  if (p[0] === "formats") { var fb = FORMAT_BADGES.filter(function (x) { return x.key === k.slice(8); })[0]; return fb ? { emoji: fb.emoji, name: fb.name, sub: "Formules amicales \u00b7 " + fb.desc } : { emoji: "\u26f3", name: k, sub: "" }; }
  if (p[0] === "voyage") { var vy = VOYAGE_BADGES.filter(function (x) { return x.key === k.slice(7); })[0]; return vy ? { emoji: vy.emoji, name: vy.name, sub: "Grand voyageur \u00b7 " + vy.desc } : { emoji: "\u2708\ufe0f", name: k, sub: "" }; }
  return { emoji: "🏅", name: k, sub: "" };
}
