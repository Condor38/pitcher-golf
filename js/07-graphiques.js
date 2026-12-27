/* ----- Match play : statistiques du duel ----- */
function matchplayStats(rounds) {
  var st = { played: 0, won: 0, lost: 0, halved: 0, biggestWin: null, biggestWinRound: null, lastHole: 0, afterBehind: 0, afterLevel: 0, dormie: 0, comeback: 0, mostHoles: 0, mostHolesRound: null };
  rounds.forEach(function (r) {
    if (r.type !== "matchplay" || !r.oppScores) return;
    var course = courseById(r.courseId);
    var mp = matchPlayHoles({ team: r.team || "solo", scores: r.scores, partnerScores: r.partnerScores, oppScores: r.oppScores, opp2Scores: r.opp2Scores, crs: roundCrsArr(r, course), pct: r.netPct, net: !!r.net, course: course });
    var n = mp.a.length, run = 0, minRun = 0, wonHoles = 0, wasLevel = false, dormieSeen = false, decided = false;
    for (var h = 0; h < n; h++) {
      if (mp.a[h] < mp.b[h]) { run++; wonHoles++; }
      else if (mp.a[h] > mp.b[h]) run--;
      if (run < minRun) minRun = run;
      var rem = n - 1 - h;
      if (h >= 1 && run === 0) wasLevel = true;
      if (run !== 0 && Math.abs(run) === rem) dormieSeen = true;
      if (Math.abs(run) > rem) decided = true;
    }
    st.played++;
    var m = matchScoreLabel(mp.a, mp.b);
    if (m.lead > 0) {
      st.won++;
      if (!st.biggestWinRound || m.lead > st.biggestWinRound.lead) { st.biggestWin = m.txt; st.biggestWinRound = { lead: m.lead, txt: m.txt, r: r }; }
      if (!decided) st.lastHole++;
      if (minRun < 0) st.afterBehind++;
      if (wasLevel) st.afterLevel++;
      if (dormieSeen) st.dormie++;
      if (0 - minRun > st.comeback) st.comeback = 0 - minRun;
      if (wonHoles > st.mostHoles) { st.mostHoles = wonHoles; st.mostHolesRound = r; }
    } else if (m.lead < 0) st.lost++;
    else st.halved++;
  });
  return st;
}

function statsMatch(rounds) {
  var st = matchplayStats(rounds);
  var html = '<div class="stat-grid">' +
    statCard(st.played, "Matchs joués") +
    statCard(st.won, "Gagnés") +
    statCard(st.lost, "Perdus") +
    statCard(st.halved, "Nuls") +
    "</div>";
  if (!st.played) {
    html += '<div class="card empty"><div class="e-ico">⚔️</div><div class="e-title">Pas encore de match</div><div class="e-sub">Enregistre une partie en match-play (avec adversaire) pour suivre tes duels.</div></div>';
    return html;
  }
  html += '<div class="stat-card wide"><div class="card-title">Résultat du match</div>' +
    '<div class="rank-row"><div class="rank-num">' + (st.biggestWin || "–") + '</div><div class="player-who"><div class="player-name">Plus grande victoire</div><div class="player-sub">' + (st.biggestWinRound && st.biggestWinRound.r ? esc(courseById(st.biggestWinRound.r.courseId).name) + " · " + roundTypeLabel(st.biggestWinRound.r) : "") + "</div></div></div>" +
    '<div class="rank-row"><div class="rank-num">' + st.lastHole + '</div><div class="player-who"><div class="player-name">Victoire au 18e trou</div><div class="player-sub">Match décidé sur le dernier trou joué</div></div></div>' +
    '<div class="rank-row"><div class="rank-num">–</div><div class="player-who"><div class="player-name">Victoire en prolongation</div><div class="player-sub">Trous d’appoint pas encore saisissables</div></div></div>' +
    '<div class="rank-row"><div class="rank-num">' + st.afterBehind + '</div><div class="player-who"><div class="player-name">Match gagné après avoir été mené</div><div class="player-sub">Remontée depuis un score inférieur</div></div></div>' +
    '<div class="rank-row"><div class="rank-num">' + st.afterLevel + '</div><div class="player-who"><div class="player-name">Match gagné après avoir été à égalité</div><div class="player-sub">Match revenu à égalité puis remporté</div></div></div>' +
    "</div>";
  html += '<div class="stat-card wide"><div class="card-title">Performances décisives</div>' +
    '<div class="rank-row"><div class="rank-num">' + st.lastHole + '</div><div class="player-who"><div class="player-name">Match gagné au dernier trou</div><div class="player-sub">Trou décisif joué jusqu’au bout</div></div></div>' +
    '<div class="rank-row"><div class="rank-num">' + st.dormie + '</div><div class="player-who"><div class="player-name">Match gagné en étant Dormie</div><div class="player-sub">Autant de trous d’avance que de trous restants</div></div></div>' +
    '<div class="rank-row"><div class="rank-num">' + (st.comeback > 0 ? st.comeback : "–") + '</div><div class="player-who"><div class="player-name">Plus grande remontée</div><div class="player-sub">Écart comblé dans un match gagné</div></div></div>' +
    '<div class="rank-row"><div class="rank-num">' + (st.mostHoles || "–") + '</div><div class="player-who"><div class="player-name">Plus grand nombre de trous gagnés</div><div class="player-sub">Sur un seul match' + (st.mostHolesRound ? " · " + esc(courseById(st.mostHolesRound.courseId).name) : "") + "</div></div></div>" +
    "</div>";
  return html;
}

/* ----- Vue d'ensemble ----- */
function statsBoard(ag, rounds) {
  var html = '<div class="stat-grid">' +
    statCard(ag.count, "Parties") +
    statCard(ag.holesPlayed, "Trous joués") +
    statCard(signed(ag.avgVsPar), "Score moyen vs par") +
    statCard(signed(ag.avgVsParPerHole), "vs par / trou") +
    statCard(ag.best ? ag.best.points + " <small>pts</small>" : "–", "Meilleure carte") +
    statCard(fmtNum(ag.avgPoints) + " <small>pts</small>", "Moyenne Stableford") +
    "</div>";

  html += '<div class="gauge-row">' +
    gaugeHtml(ag.girPct, "GIR", "#0e8a63") +
    gaugeHtml(ag.firPct, "FIR", "#3d51b5") +
    gaugeHtml(ag.parOrBetter, "Par ou mieux", "#d9a441") +
    "</div>";

  if (ag.sgAvg) {
    html += '<div class="stat-card wide"><div class="card-title">Strokes gagnés <small>(vs joueur scratch)</small></div>' +
      '<div class="sg-gain-row">' +
      sgVal(ag.sgAvg.total, "Total / partie") +
      sgVal(ag.sgAvg.putting, "Putting") +
      sgVal(ag.sgAvg.ttg, "Tee-to-green") +
      "</div>" +
      '<div class="net-hint">Le strokes gained compare chaque trou aux coups attendus d\u2019un joueur de référence (scratch) : positif = coups gagnés sur le champ, négatif = coups perdus. Putting et tee-to-green sont séparés.</div></div>';
  }

  html += cardWide("Répartition des scores", distBarsHtml(ag.dist, ag.holesPlayed));

  var byCourse = {};
  rounds.forEach(function (r) { (byCourse[r.courseId] = byCourse[r.courseId] || []).push(r); });
  html += '<div class="stat-card wide"><div class="card-title">Par parcours</div>';
  Object.keys(byCourse).forEach(function (cid) {
    var rs = byCourse[cid];
    var c = courseById(cid);
    var pts = 0;
    rs.forEach(function (r) { pts += roundSummary(r).points; });
    html += '<div class="rank-row"><div class="rank-num">' + rs.length + "</div>" +
      '<div class="player-who"><div class="player-name">' + esc(c.name) + '</div><div class="player-sub">Par ' + coursePar(c) + " · " + c.pars.length + " trous</div></div>" +
      '<div class="rank-pts">' + fmtNum(pts / rs.length) + " <small>pts moy.</small></div></div>";
  });
  html += "</div>";

  html += '<div class="stat-card wide"><div class="card-title">Faits marquants</div>';
  if (ag.best) {
    var d = fmtDayMonth(ag.best.round.date);
    html += '<div class="rank-row"><div class="rank-num">🏆</div>' +
      '<div class="player-who"><div class="player-name">Meilleure partie</div><div class="player-sub">' + esc(ag.best.course.name) + " · " + d.day + " " + d.month + " · " + ag.best.points + " pts</div></div>" +
      '<div class="rank-pts">' + vsParLabel(ag.best.vsPar) + " <small>vs par</small></div></div>";
  }
  var maxBirdies = null, bestPutts = null;
  ag.series.forEach(function (s) {
    if (maxBirdies === null || s.birdies > maxBirdies) maxBirdies = s.birdies;
    if (s.putts !== null && (bestPutts === null || s.putts < bestPutts)) bestPutts = s.putts;
  });
  if (maxBirdies) html += '<div class="rank-row"><div class="rank-num">🐦</div><div class="player-who"><div class="player-name">Record de birdies</div><div class="player-sub">Dans une seule partie</div></div><div class="rank-pts">' + maxBirdies + "</div></div>";
  if (bestPutts !== null) html += '<div class="rank-row"><div class="rank-num">⛳</div><div class="player-who"><div class="player-name">Meilleur putting</div><div class="player-sub">Putts sur une partie complète</div></div><div class="rank-pts">' + bestPutts + " <small>putts</small></div></div>";
  if (ag.penalties) html += '<div class="rank-row"><div class="rank-num">⚠️</div><div class="player-who"><div class="player-name">Coups de pénalité</div><div class="player-sub">Sur la période sélectionnée</div></div><div class="rank-pts">' + ag.penalties + "</div></div>";
  html += "</div>";
  return html;
}

/* ----- Scoring ----- */
function statsScoring(ag) {
  var total = ag.holesPlayed;
  var html = '<div class="stat-grid">' +
    statCard(ag.dist.birdie + ag.dist.eagle + ag.dist.albatros, "Birdies ou mieux") +
    statCard(ag.dist.par, "Pars") +
    statCard(ag.dist.bogey, "Bogeys") +
    statCard(ag.dist.double + ag.dist.triple, "Doubles et +") +
    "</div>";

  html += cardWide("Répartition des scores", distBarsHtml(ag.dist, total));

  html += '<div class="stat-card wide"><div class="card-title">Moyennes par type de trou</div>';
  [["Par 3", ag.par3, 3], ["Par 4", ag.par4, 4], ["Par 5", ag.par5, 5]].forEach(function (row) {
    if (!row[1].n) return;
    var avg = row[1].strokes / row[1].n;
    html += '<div class="rank-row"><div class="rank-num txt">' + row[0] + "</div>" +
      '<div class="player-who"><div class="player-name">Moyenne sur les ' + row[0].toLowerCase() + 's</div><div class="player-sub">' + row[1].n + " trous joués</div></div>" +
      '<div class="rank-pts">' + fmtNum(avg) + " <small>(" + signed(avg - row[2]) + ")</small></div></div>";
  });
  html += "</div>";

  if (ag.frontN && ag.backN) {
    html += '<div class="stat-card wide"><div class="card-title">Aller / retour (écart moyen par trou)</div>' +
      '<div class="rank-row"><div class="rank-num">↗</div><div class="player-who"><div class="player-name">Aller (trous 1 à 9)</div></div><div class="rank-pts">' + signed(ag.frontSum / ag.frontN) + "</div></div>" +
      '<div class="rank-row"><div class="rank-num">↘</div><div class="player-who"><div class="player-name">Retour (trous 10 à 18)</div></div><div class="rank-pts">' + signed(ag.backSum / ag.backN) + "</div></div></div>";
  }

  html += '<div class="stat-grid">' +
    statCard(ag.parOrBetter + "<small>%</small>", "Trous au par ou mieux") +
    statCard(ag.bestHole !== null ? "N°" + (ag.bestHole + 1) : "–", "Trou le plus favorable") +
    statCard(ag.hardHole !== null ? "N°" + (ag.hardHole + 1) : "–", "Trou le plus difficile") +
    "</div>";

  if (ag.bestHole !== null) {
    html += '<div class="stat-card wide"><div class="card-title">Écart moyen au par, trou par trou</div><div class="hole-avg-grid">';
    ag.holeAvg.forEach(function (v, i) {
      if (v === null) { html += '<div class="ha-cell na"><span>H' + (i + 1) + "</span>–</div>"; return; }
      var cls = v < 0 ? "good" : v > 0.5 ? "bad" : "";
      html += '<div class="ha-cell ' + cls + '"><span>H' + (i + 1) + "</span>" + signed(v) + "</div>";
    });
    html += "</div></div>";
  }
  return html;
}

/* ----- Putting ----- */
/* ----- Évolution des scores : Stroke Play / SBA / Stableford ----- */
function statsEvolution(ag) {
  var srs = ag.series;
  var ids = srs.map(function (x) { return x.roundId; });
  var brutVals = srs.map(function (x) { return x.gross ? x.gross : null; });
  var sbaVals = srs.map(function (x) { return x.sba === null || x.sba === undefined ? null : x.sba; });
  var items = [
    { label: "Score brut Stroke Play", color: "#0b6e4f", values: brutVals, ids: ids },
    { label: "Score Brut Ajusté (SBA)", color: "#d9a441", values: sbaVals, ids: ids },
  ];
  var html = cardWide("📈 Évolution des scores — Score brut Stroke Play & Score Brut Ajusté (SBA)",
    evoChartHtml(items, { area: true, axisX: "parties (ordre chronologique)", axisY: "nombre de coups (Stroke Play & SBA)" }) + evoLegendHtml(items) +
    '<div class="note">Touche (ou survole) un point pour afficher la fiche de la partie. Chaque trou du SBA est plafonné au double bogey net : par + coups reçus + 2.</div>');
  var ptColors = srs.map(function (x) { return x.type === "competition" ? "#d9a441" : x.type === "matchplay" ? "#3d51b5" : "#12a877"; });
  var ptsItems = [{ label: "Points Stableford", color: "#12a877", values: srs.map(function (x) { return x.points; }), ids: ids, colors: ptColors }];
  var bestPts = null;
  srs.forEach(function (x) { if (bestPts === null || x.points > bestPts) bestPts = x.points; });
  var lastPts = srs.length ? srs[srs.length - 1].points : null;
  html += cardWide("🏅 Évolution — Points Stableford (graphique indépendant du Stroke Play)",
    evoChartHtml(ptsItems, { axisX: "parties (ordre chronologique)", axisY: "points Stableford" }) +
    '<div class="evo-legend"><span><span class="dot" style="background:#12a877"></span> Amical</span><span><span class="dot" style="background:#d9a441"></span> Compétition</span><span><span class="dot" style="background:#3d51b5"></span> Match-play</span></div>' +
    '<div class="stat-grid" style="margin-top:10px">' +
    statCard(fmtNum(ag.avgPoints) + " <small>pts</small>", "Moyenne des points") +
    statCard(bestPts === null ? "–" : bestPts + " <small>pts</small>", "Meilleur résultat") +
    statCard(lastPts === null ? "–" : lastPts + " <small>pts</small>", "Dernier résultat") +
    "</div>");
  html += evoInfoCardHtml(srs);
  html += statsScoring(ag);
  return html;
}

function statsPutt(ag) {
  var html = '<div class="stat-grid">' +
    statCard(ag.puttsPerHole === null ? "–" : fmtNum(ag.puttsPerHole), "Putts / trou") +
    statCard(ag.puttsPerRound === null ? "–" : fmtNum(ag.puttsPerRound), "Putts / partie") +
    statCard(ag.puttsHoles ? Math.round((100 * ag.putts1) / ag.puttsHoles) + "<small>%</small>" : "–", "Trous à 1 putt") +
    statCard(ag.puttsHoles ? Math.round((100 * ag.putts2) / ag.puttsHoles) + "<small>%</small>" : "–", "Trous à 2 putts") +
    statCard(ag.puttsHoles ? Math.round((100 * ag.threePutts) / ag.puttsHoles) + "<small>%</small>" : "–", "Trous à 3 putts +") +
    statCard(ag.threePutts, "Three-putts") +
    statCard(ag.putts0, "Trous à 0 putt") +
    "</div>";

  var puttItems = [
    { label: "1 putt", value: ag.putts1, color: "#12a877" },
    { label: "2 putts", value: ag.putts2, color: "#0e8a63" },
    { label: "3 putts", value: Math.max(0, ag.threePutts - ag.putts4), color: "#e8a13c" },
    { label: "4 putts et +", value: ag.putts4, color: "#d9534f" },
  ];
  html += cardWide("🏌️ Répartition des putts (par trou renseigné)", donutChartHtml(puttItems, "trous") + '<div class="chart-axes"><span>Camembert : part de chaque catégorie (1, 2, 3, 4 putts et +) parmi les ' + ag.puttsHoles + ' trous renseignés — un 0 putt enregistré reste compté dans le total</span></div>');
  html += cardWide("⛳ Indicateurs putting",
    '<div class="stat-grid" style="margin-top:4px">' +
    statCard(ag.putts, "Putts total") +
    statCard(ag.puttsHoles, "Trous analysés") +
    statCard(ag.puttsPerHole === null ? "–" : fmtNum(ag.puttsPerHole), "Putts / trou") +
    statCard(ag.puttsPerRound === null ? "–" : fmtNum(ag.puttsPerRound), "Putts / partie") +
    "</div>");
  if (ag.putts0) html += '<div class="note">' + ag.putts0 + " trou" + (ag.putts0 > 1 ? "s" : "") + " enregistré" + (ag.putts0 > 1 ? "s" : "") + " explicitement à 0 putt (trou terminé sans putter) : pris en compte dans les statistiques, sans jamais être confondu avec une donnée manquante.</div>";

  var gp = 0, gpn = 0;
  ag.rounds.forEach(function (r) {
    var course = courseById(r.courseId);
    for (var h = 0; h < course.pars.length; h++) {
      var f = holeFacts(r, course, h);
      if (f.gir && f.putts !== null) { gp += f.putts; gpn++; }
    }
  });
  html += cardWide("Putting sur les greens en régulation",
    gpn ? '<div class="rank-row"><div class="rank-num">⛳</div><div class="player-who"><div class="player-name">Putts sur GIR</div><div class="player-sub">' + gpn + " greens en régulation renseignés</div></div>" +
      '<div class="rank-pts">' + fmtNum(gp / gpn) + " <small>putts</small></div></div>"
      : '<div class="chart-empty">Renseigne les putts dans la carte de score pour suivre cette statistique.</div>');

  html += chartCard("Évolution des putts par partie", ag.series.map(function (s) { return s.putts; }), { color: "#3d51b5", axisX: "parties (ordre chronologique)", axisY: "nombre de putts" }, ag.series.map(function (s) { return s.date; }));
  html += '<p class="note">Astuce : active « Détails par trou » dans la carte de score pour alimenter automatiquement ces statistiques.</p>';
  return html;
}

/* ===== Composants graphiques avancés (tableau de bord) ===== */

/* Courbe multi-séries avec points cliquables (fiche de partie) */
function evoChartHtml(items, opts) {
  opts = opts || {};
  var all = [];
  items.forEach(function (it) {
    it.values.forEach(function (v) { if (v !== null && v !== undefined && !isNaN(v)) all.push(v); });
  });
  if (all.length < 2) return '<div class="chart-empty">Données insuffisantes : sélectionne plus de parties pour tracer cette courbe.</div>';
  var W = 340, H = 150, padX = 12, padY = 16;
  var min = Math.min.apply(null, all), max = Math.max.apply(null, all);
  if (min === max) { min -= 1; max += 1; }
  var span = max - min;
  var n = items[0].values.length;
  var out = "";
  items.forEach(function (it, si) {
    var pts = [];
    it.values.forEach(function (v, i) {
      if (v === null || v === undefined || isNaN(v)) { pts.push(null); return; }
      var x = padX + ((W - 2 * padX) * i) / (n - 1);
      var y = padY + (H - 2 * padY) * (1 - (v - min) / span);
      pts.push([x, y]);
    });
    var real = pts.filter(function (p) { return p; });
    if (real.length >= 2) {
      var poly = real.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
      if (opts.area && si === 0) {
        out += '<polygon class="ac-fill" fill="' + it.color + '" points="' + real[0][0].toFixed(1) + "," + (H - padY) + " " + poly + " " + real[real.length - 1][0].toFixed(1) + "," + (H - padY) + '"/>';
      }
      out += '<polyline fill="none" stroke="' + it.color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + poly + '"/>';
    }
    pts.forEach(function (p, k) {
      if (!p) return;
      var rid = it.ids ? it.ids[k] : null;
      var col = it.colors && it.colors[k] ? it.colors[k] : it.color;
      out += '<circle class="evo-dot' + (rid && uiState.evoInfo === rid ? " evo-dot-on" : "") + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="' + col + '"' +
        (rid ? ' data-action="evo-point" data-id="' + rid + '" style="cursor:pointer"' : "") + "/>";
    });
  });
  return '<div class="line-chart evo-chart"><svg viewBox="0 0 ' + W + " " + H + '">' + out + "</svg>" +
    '<div class="lc-max">' + fmtNum(max) + '</div><div class="lc-min">' + fmtNum(min) + "</div>" + axesCaption(opts) + "</div>";
}

function evoLegendHtml(items) {
  return '<div class="evo-legend">' + items.map(function (it) {
    return '<span><span class="dot" style="background:' + it.color + '"></span> ' + it.label + "</span>";
  }).join("") + "</div>";
}

/* Fiche d'information d'une partie (touche / survol d'un point) */
function evoInfoCardHtml(srs) {
  if (!uiState.evoInfo) return "";
  var x = null;
  srs.forEach(function (p) { if (p.roundId === uiState.evoInfo) x = p; });
  if (!x) return "";
  var c = courseById(x.courseId);
  var r = x.round;
  var isGrpR = ["chouette", "leloup", "lapin", "skins", "banquier", "shamble"].indexOf(r.team) !== -1;
  var typeTxt = r.type === "competition" ? "🏆 Compétition" : r.type === "matchplay" || isGrpR ? "⚔️ Match-play / formule" : "⛳ Amical";
  var comp = "";
  if (r.champId) {
    var ch = (state.champs || []).filter(function (q) { return q.id === r.champId; })[0];
    comp = ch ? ch.name : "";
  } else if (x.name) comp = x.name;
  var d = fmtDayMonth(x.date);
  function row(l, v) { return '<div class="fi-row"><span class="fi-l">' + l + '</span><span class="fi-v">' + v + "</span></div>"; }
  return '<div class="stat-card wide evo-fiche"><div class="card-title">🎯 Fiche de la partie</div>' +
    row("Date", d.day + " " + d.month) +
    row("Parcours", esc(c ? c.name : "–")) +
    row("Type de partie", typeTxt) +
    row("Compétition / groupe", comp ? esc(comp) : "–") +
    row("Format de jeu", roundTypeLabel(r)) +
    row("Score brut Stroke Play", x.gross ? x.gross + " coups" : "–") +
    row("Score Brut Ajusté (SBA)", x.sba !== null && x.sba !== undefined ? x.sba + " coups" : "non calculé (détails manquants)") +
    row("Points Stableford", x.points + " pts") +
    '<div class="actions-row" style="margin-top:10px"><button class="btn btn-primary btn-sm" data-action="round-open" data-id="' + r.id + '">Ouvrir la carte</button>' +
    '<button class="btn btn-sm" data-action="evo-point" data-id="' + r.id + '">Fermer</button></div></div>';
}

/* Jauge semi-circulaire de précision au départ (FIR) */
function firSemiGaugeHtml(ag) {
  var rec = ag.firRecorded, hit = ag.firHit, left = ag.firLeft, right = ag.firRight;
  if (!rec) return '<div class="chart-empty">Données insuffisantes : aucun départ renseigné (par 4 et par 5) sur la sélection.</div>';
  var unrec = Math.max(0, ag.firEligible - rec);
  var cx = 110, cy = 100, R = 82;
  var segs = [
    { n: left, color: "#e0525a" },
    { n: hit, color: "#12a877" },
    { n: right, color: "#c0392b" },
    { n: unrec, color: "#d7ded9" },
  ];
  var total = rec + unrec, a1 = Math.PI, paths = "";
  segs.forEach(function (sg) {
    if (!sg.n) return;
    var a2 = a1 - (sg.n / total) * Math.PI;
    var x1 = cx + R * Math.cos(a1), y1 = cy - R * Math.sin(a1);
    var x2 = cx + R * Math.cos(a2), y2 = cy - R * Math.sin(a2);
    paths += '<path d="M ' + x1.toFixed(1) + " " + y1.toFixed(1) + " A " + R + " " + R + ' 0 0 1 ' + x2.toFixed(1) + " " + y2.toFixed(1) + '" fill="none" stroke="' + sg.color + '" stroke-width="26"/>';
    a1 = a2;
  });
  function lrow(l, n, base, color) {
    var pct = base ? Math.round(100 * n / base) : 0;
    return '<div class="fg-row"><span class="dot" style="background:' + color + '"></span> ' + l +
      '<span class="fg-n">' + pct + "% <small>\u00b7 " + n + " d\u00e9part" + (n > 1 ? "s" : "") + "</small></span></div>";
  }
  return '<div class="fir-gauge"><svg viewBox="0 0 220 120">' + paths +
    '<text x="110" y="84" text-anchor="middle" class="fg-pct">' + Math.round(100 * hit / rec) + "%</text>" +
    '<text x="110" y="102" text-anchor="middle" class="fg-lbl">Fairways touchés</text></svg>' +
    '<div class="fg-legend">' +
    lrow("Ratés à gauche", left, rec, "#e0525a") +
    lrow("Fairways touchés", hit, rec, "#12a877") +
    lrow("Ratés à droite", right, rec, "#c0392b") +
    (unrec ? lrow("Départs non renseignés", unrec, ag.firEligible, "#b9c4bd") : "") +
    "</div>" +
    '<div class="chart-axes"><span>Catégories : ratés à gauche / fairways touchés / ratés à droite</span><span>Pourcentages calculés sur les ' + rec + " départs renseignés (par 4 et par 5)</span></div>" +
    '<div class="note">' + rec + " départ" + (rec > 1 ? "s" : "") + " renseigné" + (rec > 1 ? "s" : "") + " sur " + ag.firEligible + " éligibles (par 4 et par 5). Les départs non renseignés ne comptent jamais comme des fairways ratés.</div></div>";
}

/* Diagramme en bâtons des approches (GIR + directions des ratés) */
function girBarsHtml(ag) {
  var tot = ag.girHoles;
  if (!tot) return '<div class="chart-empty">Données insuffisantes : renseigne les GIR dans la carte de score pour analyser tes approches.</div>';
  var cats = [
    { l: "GIR", n: ag.gir, c: "#12a877" },
    { l: "Courts", n: ag.girMiss.short, c: "#d9a441" },
    { l: "Longs", n: ag.girMiss.long, c: "#e8a13c" },
    { l: "Gauche", n: ag.girMiss.left, c: "#e0525a" },
    { l: "Droite", n: ag.girMiss.right, c: "#c0392b" },
  ];
  var max = 0;
  cats.forEach(function (x) { max = Math.max(max, x.n); });
  var html = '<div class="bars gir-bars">';
  cats.forEach(function (x) {
    var hPct = x.n && max ? Math.max(6, Math.round(100 * x.n / max)) : 0;
    html += '<div class="bar-col"><span class="bar-val">' + x.n + "</span>" +
      '<div class="bar" style="height:' + hPct + "%;background:" + x.c + '"></div>' +
      '<span class="bar-label">' + x.l + " <small>" + Math.round(100 * x.n / tot) + "%</small></span></div>";
  });
  return html + "</div>" +
    '<div class="chart-axes"><span>Axe vertical : nombre de situations renseignées</span><span>Le % est calculé sur les ' + tot + " greens effectivement renseignés</span></div>";
}

/* Représentation schématique du green (zones de ratés) */
function greenZonesHtml(ag) {
  if (!ag.girHoles) return '<div class="chart-empty">Renseigne les GIR (et la direction du raté) pour visualiser tes approches.</div>';
  var svg = '<svg viewBox="0 0 320 230">';
  svg += '<rect x="10" y="76" width="66" height="80" rx="12" class="gz-zone"/>';
  svg += '<rect x="244" y="76" width="66" height="80" rx="12" class="gz-zone"/>';
  svg += '<rect x="112" y="6" width="96" height="52" rx="12" class="gz-zone"/>';
  svg += '<rect x="112" y="174" width="96" height="52" rx="12" class="gz-zone"/>';
  svg += '<ellipse cx="160" cy="128" rx="56" ry="38" class="gz-green"/>';
  svg += '<line x1="160" y1="128" x2="160" y2="96" class="gz-pole"/><path d="M160 96 l17 6 -17 6 z" class="gz-flag"/>';
  svg += '<text x="160" y="150" text-anchor="middle" class="gz-lbl">GIR ' + ag.gir + " (" + ag.girPct + "%)</text>";
  svg += '<text x="160" y="28" text-anchor="middle" class="gz-lbl">Long</text><text x="160" y="46" text-anchor="middle" class="gz-val">' + ag.girMiss.long + "</text>";
  svg += '<text x="160" y="196" text-anchor="middle" class="gz-lbl">Court</text><text x="160" y="214" text-anchor="middle" class="gz-val">' + ag.girMiss.short + "</text>";
  svg += '<text x="43" y="112" text-anchor="middle" class="gz-lbl">Gauche</text><text x="43" y="130" text-anchor="middle" class="gz-val">' + ag.girMiss.left + "</text>";
  svg += '<text x="277" y="112" text-anchor="middle" class="gz-lbl">Droite</text><text x="277" y="130" text-anchor="middle" class="gz-val">' + ag.girMiss.right + "</text>";
  svg += "</svg>";
  return '<div class="green-zones">' + svg +
    '<div class="note">' + ag.girHoles + " situation" + (ag.girHoles > 1 ? "s" : "") + " analysée" + (ag.girHoles > 1 ? "s" : "") + " (greens effectivement renseignés). Les données manquantes ne sont jamais comptées comme des greens ratés.</div></div>";
}

/* ----- Départ (FIR) ----- */
function statsDepart(ag) {
  var dates = ag.series.map(function (x) { return x.date; });
  var html = '<div class="stat-grid">' +
    statCard(ag.firPct === null ? "–" : ag.firPct + "<small>%</small>", "Fairways touchés") +
    statCard(ag.firRecorded + "/" + ag.firEligible, "Départs renseignés") +
    statCard(ag.firLeft + ag.firRight, "Fairways ratés") +
    "</div>";
  html += cardWide("🚩 Précision au départ — jauge FIR par direction", firSemiGaugeHtml(ag));
  html += chartCard("Évolution du FIR (%)", ag.series.map(function (x) { return x.fir; }), { color: "#0b6e4f", unit: " %", axisX: "parties (ordre chronologique)", axisY: "% de fairways touch\u00e9s" }, dates);
  html += '<p class="note">Règles : les par 3 sont exclus · seuls les départs effectivement renseignés entrent dans les pourcentages · une donnée manquante n’est jamais un fairway raté.</p>';
  return html;
}

/* ----- Approches (GIR) ----- */
function statsApproches(ag) {
  var dates = ag.series.map(function (x) { return x.date; });
  var html = '<div class="stat-grid">' +
    statCard(ag.girPct === null ? "–" : ag.girPct + "<small>%</small>", "Greens en régulation") +
    statCard(ag.gir + "/" + ag.girHoles, "GIR renseignés") +
    statCard(ag.girMissRec, "Ratés localisés") +
    "</div>";
  html += cardWide("📊 Approches — GIR et directions des ratés (bâtons)", girBarsHtml(ag));
  html += cardWide("🟩 Où manques-tu le green ?", greenZonesHtml(ag));
  html += '<div class="stat-card wide"><div class="card-title">GIR par type de trou</div>';
  [[3, "Par 3"], [4, "Par 4"], [5, "Par 5"]].forEach(function (row) {
    var g = ag.girByPar[row[0]];
    if (!g.n) return;
    html += '<div class="rank-row"><div class="rank-num txt">' + row[1] + "</div>" +
      '<div class="player-who"><div class="player-name">Greens en régulation</div><div class="player-sub">' + g.hit + "/" + g.n + " trous</div></div>" +
      '<div class="rank-pts">' + Math.round(100 * g.hit / g.n) + "<small>%</small></div></div>";
  });
  html += "</div>";
  html += chartCard("Évolution du GIR (%)", ag.series.map(function (x) { return x.gir; }), { color: "#0e8a63", unit: " %", axisX: "parties (ordre chronologique)", axisY: "% de greens touch\u00e9s" }, dates);
  html += '<p class="note">GIR = green atteint avec au moins deux coups de moins que le par · les situations non renseignées sont exclues des calculs.</p>';
  return html;
}

/* ----- Scrambling : sauvertes de par ----- */
function statsScrambling(ag) {
  var html = '<div class="stat-grid">' +
    statCard(ag.scrPct === null ? "–" : ag.scrPct + "<small>%</small>", "Scrambling global") +
    statCard(ag.scrDone + "/" + ag.scrOcc, "Pars sauvés / occasions") +
    statCard(ag.scrBunkPct === null ? "–" : ag.scrBunkPct + "<small>%</small>", "Scrambling après bunker") +
    statCard(ag.scrBunkDone + "/" + ag.scrBunkOcc, "Sauvetes après bunker") +
    "</div>";
  html += cardWide("🛟 Scrambling global",
    ag.scrOcc
      ? '<div class="rank-row"><div class="rank-num txt">' + ag.scrPct + '%</div><div class="player-who"><div class="player-name">Pars ou mieux après un green manqué</div><div class="player-sub">' + ag.scrDone + " réussites sur " + ag.scrOcc + " occasions analysées (greens manqués avec résultat connu)</div></div></div>"
      : '<div class="chart-empty">Données insuffisantes : aucun green manqué avec résultat connu sur la sélection.</div>');
  html += cardWide("🌴 Scrambling après bunker",
    ag.scrBunkOcc
      ? '<div class="rank-row"><div class="rank-num txt">' + ag.scrBunkPct + '%</div><div class="player-who"><div class="player-name">Pars ou mieux après un green manqué avec bunker joué</div><div class="player-sub">' + ag.scrBunkDone + " réussites sur " + ag.scrBunkOcc + " occasions analysées</div></div></div>"
      : '<div class="chart-empty">Données insuffisantes : aucune situation « green manqué + bunker joué » renseignée sur la sélection.</div>');
  html += '<p class="note">Le scrambling mesure la capacité à sauver le par après avoir manqué le green en régulation. Une donnée manquante n’est jamais comptée comme un échec : seules les situations complètes alimentent le dénominateur. Le scrambling après bunker est indépendant du global.</p>';
  return html;
}

/* ----- Maîtrise du parcours : pénalités & bunkers ----- */
function statsMaitrise(ag) {
  var html = '<div class="stat-grid">' +
    statCard(ag.penalties, "Pénalités") +
    statCard(ag.count ? fmtNum(ag.penalties / ag.count) : "–", "Pénalités / partie") +
    statCard(ag.holesPlayed ? fmtNum(ag.penalties / (ag.holesPlayed / 18)) : "–", "Pénalités / 18 trous") +
    statCard(ag.bunkerHoles, "Trous avec bunker") +
    statCard(ag.bunkers, "Sorties de bunker") +
    statCard(ag.count ? fmtNum(ag.bunkers / ag.count) : "–", "Sorties / partie") +
    "</div>";
  html += cardWide("⛳ Putting — rappel",
    '<div class="stat-grid" style="margin-top:4px">' +
    statCard(ag.putts, "Putts") +
    statCard(ag.puttsPerHole === null ? "–" : fmtNum(ag.puttsPerHole), "Putts / trou") +
    "</div>");
  html += '<p class="note">Une situation peut nécessiter plusieurs coups pour sortir du bunker : les sorties comptabilisent chaque coup joué depuis un bunker, le nombre de trous avec bunker est distinct. Toutes ces statistiques suivent les filtres actifs (parcours, compétition, période, type, sélection manuelle).</p>';
  return html;
}

/* ----- Ma progression ----- */
function statsProgression(ag) {
  var s = ag.series;
  var dates = s.map(function (x) { return x.date; });
  var html = chartCard("Score vs par, partie après partie", s.map(function (x) { return x.vsPar; }), { color: "#0e8a63", axisX: "parties (ordre chronologique)", axisY: "\u00b1 coups par rapport au par" }, dates);
  html += chartCard("Putts par partie", s.map(function (x) { return x.putts; }), { color: "#3d51b5", axisX: "parties (ordre chronologique)", axisY: "nombre de putts" }, dates);
  html += chartCard("Greens en régulation (%)", s.map(function (x) { return x.gir; }), { color: "#12a877", unit: " %", axisX: "parties (ordre chronologique)", axisY: "% de greens touch\u00e9s" }, dates);
  html += chartCard("Fairways en régulation (%)", s.map(function (x) { return x.fir; }), { color: "#d9a441", unit: " %", axisX: "parties (ordre chronologique)", axisY: "% de fairways touch\u00e9s" }, dates);
  html += chartCard("Birdies par partie", s.map(function (x) { return x.birdies; }), { color: "#12a877", axisX: "parties (ordre chronologique)", axisY: "nombre de birdies" }, dates);
  html += chartCard("Doubles bogey et +", s.map(function (x) { return x.doubles; }), { color: "#d9534f", axisX: "parties (ordre chronologique)", axisY: "nombre de doubles bogeys ou +" }, dates);

  var idx = s.map(function (x) { return x.index; });
  if (idx.some(function (v) { return v !== null; })) html += chartCard("Index au départ des parties", idx, { color: "#0b6e4f", axisX: "parties (ordre chronologique)", axisY: "valeur de l\u2019index" }, dates);

  var insights = computeInsights(ag, 5);
  if (insights.length) {
    html += '<div class="stat-card wide"><div class="card-title">Analyse automatique</div>';
    insights.forEach(function (i) {
      html += '<div class="insight ' + i.type + '"><span class="i-emoji">' + i.emoji + "</span><span>" + esc(i.text) + "</span></div>";
    });
    html += "</div>";
  }

  var cmp = compareWithPros(ag, "tourAvg");
  html += '<div class="stat-card wide"><div class="card-title">Toi vs le circuit pro <span class="pill">aperçu</span></div>';
  [["GIR (%)", cmp.gir, "%", false], ["FIR (%)", cmp.fir, "%", false], ["Putts / partie", cmp.putts, "", true], ["Birdies / partie", cmp.birdies, "", false]].forEach(function (row) {
    if (row[1].player === null) return;
    var better = row[3] ? row[1].gap <= 0 : row[1].gap >= 0;
    html += '<div class="rank-row"><div class="player-who"><div class="player-name">' + row[0] + "</div></div>" +
      '<div class="rank-pts">' + fmtNum(row[1].player) + row[2] + " <small>toi</small> · " + fmtNum(row[1].pro) + row[2] + ' <small>pro</small> <span class="' + (better ? "gap-good" : "gap-bad") + '">(' + signed(row[1].gap) + ")</span></div></div>";
  });
  html += '<p class="note">Comparaison complète à venir : avec tes amis, top 50, top 10 et un mode stroke play trou par trou. L\'architecture est déjà en place.</p></div>';
  return html;
}

