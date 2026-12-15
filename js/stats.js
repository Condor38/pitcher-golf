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
  var strokes = round.scores[h];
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
      putts: 0, puttsHoles: 0, putts1: 0, putts2: 0, putts3: 0, threePutts: 0,
      gir: 0, girHoles: 0, girByPar: { 3: { n: 0, hit: 0 }, 4: { n: 0, hit: 0 }, 5: { n: 0, hit: 0 } },
      firEligible: 0, firHit: 0, firLeft: 0, firRight: 0, firUnknown: 0,
      scrambles: 0, missedGir: 0,
      penalties: 0, penaltiesHoles: 0, bunkers: 0, bunkersHoles: 0,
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
    putts: 0, puttsHoles: 0, putts1: 0, putts2: 0, putts3: 0, threePutts: 0,
    gir: 0, girHoles: 0, girByPar: { 3: { n: 0, hit: 0 }, 4: { n: 0, hit: 0 }, 5: { n: 0, hit: 0 } },
    firEligible: 0, firHit: 0, firLeft: 0, firRight: 0, firUnknown: 0,
    scrambles: 0, missedGir: 0,
    penalties: 0, penaltiesHoles: 0, bunkers: 0, bunkersHoles: 0,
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
      if (f.putts === 1) det.putts1++;
      else if (f.putts === 2) det.putts2++;
      else if (f.putts >= 3) { det.putts3 += f.putts; det.threePutts++; }
    }
    if (f.gir !== null) {
      det.girHoles++;
      if (f.gir) det.gir++;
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
    if (f.format === "9") out = out.filter(function (r) { return courseById(r.courseId).pars.length === 9; });
    if (f.format === "18") out = out.filter(function (r) { return courseById(r.courseId).pars.length === 18; });
    if (f.type && f.type !== "all") out = out.filter(function (r) { return r.type === f.type; });
    if (f.period === "5" || f.period === "10" || f.period === "20") out = out.slice(0, Number(f.period));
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
    putts: 0, puttsHoles: 0, putts1: 0, putts2: 0, putts3: 0, threePutts: 0,
    puttsRoundSum: 0, puttsRoundN: 0,
    gir: 0, girHoles: 0,
    girByPar: { 3: { n: 0, hit: 0 }, 4: { n: 0, hit: 0 }, 5: { n: 0, hit: 0 } },
    firEligible: 0, firHit: 0, firLeft: 0, firRight: 0,
    scrambles: 0, missedGir: 0,
    penalties: 0, bunkers: 0,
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
    ag.putts1 += d.putts1; ag.putts2 += d.putts2; ag.putts3 += d.putts3; ag.threePutts += d.threePutts;
    if (d.puttsHoles === d.holes && d.holes >= 9) { ag.puttsRoundSum += d.putts; ag.puttsRoundN++; }
    ag.gir += d.gir; ag.girHoles += d.girHoles;
    [3, 4, 5].forEach(function (p) { ag.girByPar[p].n += d.girByPar[p].n; ag.girByPar[p].hit += d.girByPar[p].hit; });
    ag.firEligible += d.firEligible; ag.firHit += d.firHit;
    ag.firLeft += d.firLeft; ag.firRight += d.firRight;
    ag.scrambles += d.scrambles; ag.missedGir += d.missedGir;
    ag.penalties += d.penalties; ag.bunkers += d.bunkers;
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
  { key: "bois", name: "Bois", emoji: "\U0001fab5" },
  { key: "fer", name: "Fer", emoji: "\u2699\ufe0f" },
  { key: "bronze", name: "Bronze", emoji: "\U0001f949" },
  { key: "argent", name: "Argent", emoji: "\U0001f948" },
  { key: "or", name: "Or", emoji: "\U0001f947" },
  { key: "platine", name: "Platine", emoji: "\U0001f48e" },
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
  printemps: { name: "Printemps", emoji: "\U0001f338", fairway: "Le R\u00e9veil du Golfeur", gir: "Le Jardinier des Greens" },
  \u00e9t\u00e9: { name: "\u00c9t\u00e9", emoji: "\u2600\ufe0f", fairway: "Le Roi des Fairways", gir: "Le Soleil des Greens" },
  automne: { name: "Automne", emoji: "\U0001f342", fairway: "Le Chasseur de Greens", gir: "La Moisson des Greens" },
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
  return keys;
}
/* Nom lisible d'un badge de progression (clé) */
function progressBadgeInfo(k) {
  var p = k.split("-");
  if (p[0] === "fairway") return { emoji: TIERS[p[1]].emoji, name: FAIRWAY_LADDER[Number(p[1])].name, sub: "Fairways \u00b7 " + TIERS[p[1]].name + " (" + FAIRWAY_LADDER[p[1]].pct + " %)" };
  if (p[0] === "gir") return { emoji: TIERS[p[1]].emoji, name: GIR_LADDER[Number(p[1])].name, sub: "Greens \u00b7 " + TIERS[p[1]].name + " (" + GIR_LADDER[p[1]].pct + " %)" };
  if (p[0] === "month") { var isF = p[p.length - 1] === "f"; var lv = Number(p[3]); return { emoji: TIERS[lv].emoji, name: isF ? FAIRWAY_LADDER[lv].name : GIR_LADDER[lv].name, sub: "Régularité du mois \u00b7 " + TIERS[lv].name }; }
  if (p[0] === "season") { var lvS = Number(p[3]); var isFS = p[4] === "f"; var se = SEASONS[p[2]] || SEASONS.printemps; return { emoji: se.emoji + " " + TIERS[lvS].emoji, name: isFS ? se.fairway : se.gir, sub: se.name + " " + p[1] + " \u00b7 " + TIERS[lvS].name }; }
  if (p[0] === "prog") { var pb = PROG_PERSONAL.filter(function (x) { return x.key === p[1]; })[0]; return pb ? { emoji: pb.emoji, name: pb.name, sub: pb.desc } : { emoji: "🏅", name: k, sub: "" }; }
  if (p[0] === "machine") { var lvM = Number(p[1]); return { emoji: "🤖", name: MACHINE_LADDER[lvM].name, sub: "Les Machines du Golf \u00b7 " + MACHINE_LADDER[lvM].fir + " % fairways et " + MACHINE_LADDER[lvM].gir + " % GIR" }; }
  if (p[0] === "competiteur") { var lvC = Number(p[1]); return { emoji: TIERS[lvC].emoji, name: COMPETITEUR_LADDER[lvC].name, sub: "Collection Compétiteur · " + COMPETITEUR_LADDER[lvC].n + " compétition" + (COMPETITEUR_LADDER[lvC].n > 1 ? "s" : "") + " jouée" + (COMPETITEUR_LADDER[lvC].n > 1 ? "s" : "") }; }
  if (p[0] === "club") { var cb = CLUB_BADGES.filter(function (x) { return x.key === p[1]; })[0]; return cb ? { emoji: cb.emoji, name: cb.name, sub: "Collection Ambiance Club · " + cb.desc } : { emoji: "🎉", name: k, sub: "" }; }
  return { emoji: "🏅", name: k, sub: "" };
}
