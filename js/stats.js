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
  { cat: "cine", key: "gandalf", film: "Gandalf — Le Magicien", name: "Vous ne passerez pas !", emoji: "🧙", cond: "Un eagle et au moins 3 birdies dans une même partie", test: function (f) { return f.gandalf; } },
  { cat: "cine", key: "starwars", film: "Star Wars", name: "Que la Force du Par soit avec toi", emoji: "🌌", cond: "Au moins 5 pars dans une partie de 18 trous", test: function (f) { return f.pars5; } },
  { cat: "cine", key: "indiana", film: "Indiana Jones", name: "L'Aventurier du Green", emoji: "🗺️", cond: "Jouer sur 20 parcours différents", test: function (f) { return f.courses.length >= 20; } },
  { cat: "cine", key: "harrypotter", film: "Harry Potter", name: "Le Sorcier du Golf", emoji: "⚡", cond: "Au moins 3 birdies dans une même partie", test: function (f) { return f.birdie3; } },
  { cat: "cine", key: "jurassic", film: "Jurassic Park", name: "Le T-Rex du Green", emoji: "🦖", cond: "Réaliser un eagle", test: function (f) { return f.eagles >= 1; } },
  { cat: "cine", key: "pirates", film: "Pirates des Caraïbes", name: "Jack Sparrow", emoji: "🏴‍☠️", cond: "Par ou mieux sur un trou avec une pénalité enregistrée", test: function (f) { return f.sparrow; } },
  { cat: "cine", key: "retromodo", film: "Retour vers le futur", name: "Retour vers le passé", emoji: "🕰️", cond: "Rejouer un parcours que tu n'avais pas joué depuis au moins 5 ans", test: function (f) { return f.gap5y; } },
  { cat: "cine", key: "bond", film: "James Bond", name: "Agent 007", emoji: "🍸", cond: "Au moins 7 pars dans une partie de 18 trous", test: function (f) { return f.pars7; } },
  { cat: "cine", key: "rocky", film: "Rocky Balboa", name: "Rocky Balbogey", emoji: "🥊", cond: "Améliorer ton score sur 3 parties consécutives", test: function (f) { return f.rocky; } },
  { cat: "cine", key: "matrix", film: "Matrix", name: "The One", emoji: "🕶️", cond: "3 pars consécutifs", test: function (f) { return f.pars3cons; } },
  { cat: "cine", key: "batman", film: "Batman", name: "La Double Vie", emoji: "🦇", cond: "20 parties sur une même saison (année civile)", test: function (f) { return f.maxYear >= 20; } },
  { cat: "cine", key: "gump", film: "Forrest Gump", name: "Cours Forrest !", emoji: "🏃", cond: "Jouer 10 parties", test: function (f) { return f.count >= 10; } },
  { cat: "cine", key: "terminator", film: "Terminator", name: "I'll Be Back", emoji: "🤖", cond: "Rejouer après 3 parties consécutives au-dessus de ta moyenne personnelle", test: function (f) { return f.terminator; } },
  { cat: "cine", key: "toy", film: "Toy Story", name: "Vers l'infini et le Green", emoji: "🚀", cond: "Jouer 20 parties au total", test: function (f) { return f.count >= 20; } },
  { cat: "cine", key: "spider", film: "Spider-Man", name: "L'Homme-araignée", emoji: "🕷️", cond: "Un birdie sans fairway ni green en régulation sur le trou", test: function (f) { return f.spider; } },
  { cat: "cine", key: "ironman", film: "Iron Man", name: "L'Armure de Fer", emoji: "🦾", cond: "Terminer une partie de 18 trous sans double bogey ni pire", test: function (f) { return f.ironMan; } },
  { cat: "cine", key: "lionking", film: "Le Roi Lion", name: "Le Roi du Fairway", emoji: "🦁", cond: "Au moins 9 pars dans une partie de 18 trous", test: function (f) { return f.pars9; } },
  { cat: "cine", key: "shrek", film: "Shrek", name: "L'Ogre qui fait peur", emoji: "🧌", cond: "Voir 10 de tes invitations (parties ou défis) refusées", test: function (f) { return f.refusals >= 10; } },
  { cat: "cine", key: "ghosts", film: "SOS Fantômes", name: "Chasseur de Bogeys", emoji: "👻", cond: "Terminer une partie sans triple bogey ni pire", test: function (f) { return f.noTriple; } },
  { cat: "cine", key: "homealone", film: "Maman, j'ai raté l'avion", name: "Seul au Parcours", emoji: "🏠", cond: "100 parties jouées seul", test: function (f) { return f.soloCount >= 100; } },
  { cat: "cine", key: "mask", film: "The Mask", name: "Le Masque du Par", emoji: "🎭", cond: "3 pars consécutifs après avoir commencé par un double bogey ou pire", test: function (f) { return f.mask; } },
  { cat: "cine", key: "vendredi13", film: "Vendredi 13", name: "Le Cauchemar du Green", emoji: "🔪", cond: "Une partie avec au moins 3 doubles bogeys (condition proposée — dis-moi si tu veux l'ajuster)", test: function (f) { return f.dbl3; } },
  /* ----- Cinéma français ----- */
  { cat: "cinefr", key: "tontons", film: "Les Tontons flingueurs", name: "Les Tontons du Fairway", emoji: "🥂", cond: "Gagner des matchs en match-play contre 10 adversaires différents", test: function (f) { return f.beaten >= 10; } },
  { cat: "cinefr", key: "visiteurs", film: "Les Visiteurs", name: "Jacquouille le Fairway", emoji: "🏰", cond: "Jouer sur un parcours pour la première fois", test: function (f) { return f.count >= 1; } },
  { cat: "cinefr", key: "pignon", film: "Le Dîner de cons", name: "François Pignon", emoji: "🍽️", cond: "Une partie avec au moins 5 doubles bogeys", test: function (f) { return f.dbl5; } },
  { cat: "cinefr", key: "bronzes", film: "Les Bronzés", name: "Sur un malentendu…", emoji: "☀️", cond: "Perdre 3 matchs en match-play après avoir mené", test: function (f) { return f.lostAfterLead >= 3; } },
  { cat: "cinefr", key: "papanoel", film: "Le Père Noël est une ordure", name: "Le Dîner est servi", emoji: "🎅", cond: "Réaliser un eagle ou mieux", test: function (f) { return f.eagles >= 1; } },
  { cat: "cinefr", key: "gendarme", film: "Le Gendarme de Saint-Tropez", name: "Le Gendarme du Green", emoji: "👮", cond: "5 parties dans une même semaine", test: function (f) { return f.maxWeek >= 5; } },
  { cat: "cinefr", key: "oss", film: "OSS 117", name: "Comment est votre swing ?", emoji: "🕴️", cond: "Au moins 70 % de fairways touchés sur une partie", test: function (f) { return f.fir70; } },
  /* ----- Jeux vidéo ----- */
  { cat: "jeux", key: "zelda", film: "Zelda", name: "La Triforce du Par", emoji: "🗡️", cond: "3 birdies dans une partie de 18 trous", test: function (f) { return f.zelda; } },
  { cat: "jeux", key: "mario", film: "Super Mario", name: "La Super Étoile", emoji: "⭐", cond: "3 birdies consécutifs", test: function (f) { return f.birdie3cons; } },
  { cat: "jeux", key: "champignon", film: "Super Mario", name: "Le Champignon Vert", emoji: "🍄", cond: "Être 5 Up à n'importe quel moment d'un match-play (même si tu ne gagnes pas le match)", test: function (f) { return f.up5; } },
  { cat: "jeux", key: "gta", film: "GTA", name: "Los Santos Golf Club", emoji: "🌴", cond: "Jouer sur 5 parcours différents", test: function (f) { return f.courses.length >= 5; } },
  { cat: "jeux", key: "minecraft", film: "Minecraft", name: "Diamant du Green", emoji: "💎", cond: "10 birdies cumulés", test: function (f) { return f.birdies >= 10; } },
  { cat: "jeux", key: "tomb", film: "Tomb Raider", name: "Explorateur du Green", emoji: "🔦", cond: "Jouer sur 10 parcours différents", test: function (f) { return f.courses.length >= 10; } },
  { cat: "jeux", key: "resi", film: "Resident Evil", name: "Dernier Survivant", emoji: "🧟", cond: "Terminer une partie de 18 trous (aucun trou abandonné) avec au moins un triple bogey", test: function (f) { return f.resi; } },
  { cat: "jeux", key: "cod", film: "Call of Duty", name: "Mission accomplie", emoji: "🪖", cond: "Terminer 5 parties de 18 trous", test: function (f) { return f.count18 >= 5; } },
  { cat: "jeux", key: "streetfighter", film: "Street Fighter", name: "Hadouken du Green", emoji: "🥋", cond: "Jouer 50 matchs de match-play", test: function (f) { return f.mpCount >= 50; } },
  { cat: "jeux", key: "mariokart", film: "Mario Kart", name: "Champignon Turbo", emoji: "🏎️", cond: "3 birdies sur les 3 derniers trous", test: function (f) { return f.champTurbo; } },
  { cat: "jeux", key: "granTurismo", film: "Gran Turismo", name: "Pole Position", emoji: "🏁", cond: "Être n°1 d'un classement de l'application (classement entre amis ou l'une de ses 7 catégories)", test: function (f) { return f.pole; } },
  { cat: "jeux", key: "tetris", film: "Tetris", name: "Tetris du Green", emoji: "🧱", cond: "4 pars consécutifs", test: function (f) { return f.pars4cons; } },
  { cat: "jeux", key: "aoe", film: "Age of Empires", name: "Maître Stratège", emoji: "🛡️", cond: "Au moins 70 % de GIR sur une partie de 18 trous", test: function (f) { return f.gir70; } },
  { cat: "jeux", key: "pokemon", film: "Pokémon", name: "Maître Pokémon", emoji: "🧢", cond: "Jouer avec au moins 30 personnes différentes", test: function (f) { return f.partners.length >= 30; } },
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
    dbl5: false, dbl3: false, fir70: false, gir70: false, rocky: false, terminator: false,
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
  return f;
}

/* Badges Cinéma & Jeux vidéo acquis */
function popEarnedKeys(allRounds) {
  var f = popContext(allRounds);
  var keys = [];
  POP_BADGES.forEach(function (b) { var ok = false; try { ok = !!b.test(f); } catch (e) { ok = false; } if (ok) keys.push(b.key); });
  return keys;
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
  if (p[0] === "legende") { var lg = LEGENDS.filter(function (x) { return x.key === k.slice(8); })[0]; return lg ? { emoji: lg.emoji, name: lg.name, sub: lg.player + " (" + lg.years + ") \u00b7 " + lg.country + " \u00b7 " + lg.majors + " majeurs \u2014 " + lg.cond } : { emoji: "", name: k, sub: "" }; }
  if (p[0] === "pop") { var pb2 = POP_BADGES.filter(function (x) { return x.key === k.slice(4); })[0]; return pb2 ? { emoji: pb2.emoji, name: pb2.name, sub: pb2.film + " \u00b7 " + pb2.cond } : { emoji: "🎬", name: k, sub: "" }; }
  return { emoji: "🏅", name: k, sub: "" };
}
