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
    { key: "putts", label: "putting", emoji: "🏌️", w: w.putts, invert: true, unit: " putt/parcours" },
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
    recs.push({ key: "albatros", emoji: "💎", title: "Albatros", text: "Un albatros ! Performance d'exception." });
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
