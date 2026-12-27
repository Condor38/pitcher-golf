/* ---------- JOUER ---------- */
function viewPlay() {
  var html = '<div class="hello"><h1>Jouer</h1><p>Organise tes parties et enregistre tes scores</p></div>' + playNav();

  /* Prochaines parties */
  var upcoming = state.invites.filter(function (inv) {
    return inv.status === "accepted" && (inv.fromId === state.me || inv.toIds.indexOf(state.me) !== -1) && inv.date > Date.now() - 3600e3;
  });
  if (upcoming.length) {
    html += sectionTitle("Prochaines parties");
    upcoming.forEach(function (inv) {
      var others = inv.toIds.filter(function (id) { return id !== state.me; }).map(playerById);
      var host = inv.fromId === state.me ? "Tu organises" : "Avec " + playerById(inv.fromId).name.split(" ")[0];
      html += '<div class="card"><div class="pending">' +
        '<div class="course-ico">' + ico("calendar") + "</div>" +
        '<div class="ptext"><div class="ptitle">' + esc(courseById(inv.courseId).name) + "</div>" +
        '<div class="psub">' + fmtFuture(inv.date) + " · " + host +
        (others.length ? " · avec " + others.map(function (o) { return esc(o.name.split(" ")[0]); }).join(", ") : "") + "</div></div></div></div>";
    });
  }

  /* Défis acceptés en cours */
  var live = state.challenges.filter(function (c) { return c.status === "accepted" && (c.fromId === state.me || c.toId === state.me); });
  if (live.length) {
    html += sectionTitle("Défis en cours");
    live.forEach(function (c) {
      var other = playerById(c.fromId === state.me ? c.toId : c.fromId);
      html += '<div class="card"><div class="pending">' +
        '<span class="chip-tag tag-defi">⚔️ Match</span>' +
        '<div class="ptext"><div class="ptitle">vs ' + esc(other.name) + "</div>" +
        '<div class="psub">' + esc(courseById(c.courseId).name) + " · enregistre ton score en match-play pour clore le défi</div></div></div></div>";
    });
  }

  /* Demandes envoyées */
  var sent = state.invites.filter(function (inv) { return inv.fromId === state.me && inv.status === "pending"; });
  if (sent.length) {
    html += sectionTitle("Demandes envoyées");
    sent.forEach(function (inv) {
      var names = inv.toIds.map(function (id) { return playerById(id).name.split(" ")[0]; }).join(", ");
      html += '<div class="card"><div class="pending">' +
        '<div class="course-ico">' + ico("calendar") + "</div>" +
        '<div class="ptext"><div class="ptitle">' + esc(courseById(inv.courseId).name) + "</div>" +
        '<div class="psub">' + fmtFuture(inv.date) + " · invitation pour " + esc(names) + ' · <span class="pill">en attente</span></div></div></div></div>';
    });
  }

  html += '<div style="margin-top:18px">' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="wiz-start">' + ico("flag") + " Nouvelle partie</button></div>";

  if (!upcoming.length && !live.length && !sent.length) {
    html += '<div class="card empty"><div class="e-ico">📅</div><div class="e-title">Rien de prévu</div><div class="e-sub">Lance une nouvelle partie ou invite un ami depuis l\u2019onglet Amis.</div></div>';
  }
  return html;
}

/* ---------- STATS / CLASSEMENT ---------- */

/* Composants graphiques SVG réutilisables (sans dépendance) */
var DIST_COLORS = { albatros: "#0b6e4f", eagle: "#0e8a63", birdie: "#12a877", par: "#9db8ab", bogey: "#e8a13c", double: "#d9534f", triple: "#a83232" };

function fmtNum(v) {
  if (v === null || v === undefined || isNaN(v)) return "–";
  return (Math.round(v * 10) / 10).toString().replace(".", ",");
}
function signed(v) {
  if (v === null || v === undefined || isNaN(v)) return "–";
  return v > 0 ? "+" + fmtNum(v) : fmtNum(v);
}
function statCard(v, label) {
  return '<div class="stat-card"><div class="s-v">' + v + '</div><div class="s-l">' + label + "</div></div>";
}
function cardWide(title, inner) {
  return '<div class="stat-card wide"><div class="card-title">' + title + "</div>" + inner + "</div>";
}

function gaugeHtml(pct, label, color) {
  var v = pct === null || pct === undefined || isNaN(pct) ? null : Math.max(0, Math.min(100, pct));
  var r = 42, c = 2 * Math.PI * r;
  var filled = v === null ? 0 : (v / 100) * c;
  return '<div class="gauge"><svg viewBox="0 0 110 110">' +
    '<circle class="gauge-bg" cx="55" cy="55" r="' + r + '"/>' +
    '<circle class="gauge-fg" cx="55" cy="55" r="' + r + '" style="stroke:' + color + ";stroke-dasharray:" + filled.toFixed(1) + "," + c.toFixed(1) + '"/>' +
    '</svg><div class="gauge-center"><div class="g-v">' + (v === null ? "–" : Math.round(v) + "<small>%</small>") + '</div><div class="g-l">' + label + "</div></div></div>";
}

function distBarsHtml(dist, total) {
  var max = 0;
  SCORE_ORDER.forEach(function (k) { max = Math.max(max, dist[k]); });
  var html = '<div class="bars dist-bars">';
  SCORE_ORDER.forEach(function (k) {
    var n = dist[k];
    var hPct = n && max ? Math.max(6, Math.round((n / max) * 100)) : 0;
    var pct = total ? Math.round((100 * n) / total) : 0;
    html += '<div class="bar-col"><span class="bar-val">' + n + "</span>" +
      '<div class="bar" style="height:' + hPct + "%;background:" + DIST_COLORS[k] + '"></div>' +
      "<span class=\"bar-label\">" + SCORE_LABELS[k].split(" ")[0] + " <small>" + pct + "%</small></span></div>";
  });
  return html + "</div>";
}

function lineChartHtml(values, opts) {
  opts = opts || {};
  var color = opts.color || "#0e8a63";
  var unit = opts.unit || "";
  var vals = values.filter(function (v) { return v !== null && v !== undefined && !isNaN(v); });
  if (vals.length < 2) return '<div class="chart-empty">Pas encore assez de parties pour tracer cette courbe.</div>';
  var W = 320, H = 110, padX = 10, padY = 14;
  var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  if (min === max) { min -= 1; max += 1; }
  var span = max - min;
  var n = values.length;
  var pts = [];
  values.forEach(function (v, i) {
    if (v === null || v === undefined || isNaN(v)) return;
    var x = padX + ((W - 2 * padX) * i) / (n - 1);
    var y = padY + (H - 2 * padY) * (1 - (v - min) / span);
    pts.push(x.toFixed(1) + "," + y.toFixed(1));
  });
  var dots = "";
  pts.forEach(function (p) {
    var xy = p.split(",");
    dots += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="3" fill="' + color + '"/>';
  });
  return '<div class="line-chart"><svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">' +
    '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + pts.join(" ") + '"/>' +
    dots + "</svg>" +
    '<div class="lc-max">' + fmtNum(max) + unit + '</div><div class="lc-min">' + fmtNum(min) + unit + "</div>" + axesCaption(opts) + "</div>";
}

function chartCard(title, values, opts, dates) {
  var datesHtml = "";
  if (dates && dates.length >= 2) {
    var d1 = fmtDayMonth(dates[0]), d2 = fmtDayMonth(dates[dates.length - 1]);
    datesHtml = '<div class="lc-dates"><span>' + d1.day + " " + d1.month + "</span><span>" + d2.day + " " + d2.month + "</span></div>";
  }
  return cardWide(title, lineChartHtml(values, opts) + datesHtml);
}

/* ===== Onglet Tableau : filtres année/recherche + graphiques compilables ===== */

function areaChartHtml(values, opts) {
  opts = opts || {};
  var color = opts.color || "#0e8a63";
  var zero = opts.zero === undefined ? null : opts.zero;
  var unit = opts.unit || "";
  var vals = values.filter(function (v) { return v !== null && v !== undefined && !isNaN(v); });
  if (vals.length < 2) return '<div class="chart-empty">Pas encore assez de parties pour tracer cette courbe.</div>';
  var W = 320, H = 120, padX = 10, padY = 14;
  var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  if (zero !== null) { min = Math.min(min, zero); max = Math.max(max, zero); }
  if (min === max) { min -= 1; max += 1; }
  var span = max - min;
  var n = values.length;
  var pts = [];
  values.forEach(function (v, i) {
    if (v === null || v === undefined || isNaN(v)) return;
    var x = padX + ((W - 2 * padX) * i) / (n - 1);
    var y = padY + (H - 2 * padY) * (1 - (v - min) / span);
    pts.push([x, y]);
  });
  var yBase = zero !== null ? padY + (H - 2 * padY) * (1 - (zero - min) / span) : H - padY;
  var zeroLine = zero !== null ? '<line class="ac-zero" x1="' + padX + '" y1="' + yBase.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + yBase.toFixed(1) + '"/>' : "";
  var poly = pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
  var area = "";
  if (pts.length >= 2) {
    area = '<polygon class="ac-fill" fill="' + color + '" points="' + pts[0][0].toFixed(1) + "," + yBase.toFixed(1) + " " + poly + " " + pts[pts.length - 1][0].toFixed(1) + "," + yBase.toFixed(1) + '"/>';
  }
  var dots = "";
  pts.forEach(function (p) { dots += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="' + color + '"/>'; });
  return '<div class="line-chart area-chart"><svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">' +
    area + zeroLine +
    '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + poly + '"/>' +
    dots + "</svg>" +
    '<div class="lc-max">' + fmtNum(max) + unit + '</div><div class="lc-min">' + fmtNum(min) + unit + "</div>" + axesCaption(opts) + "</div>";
}

function areaCard(title, values, opts, dates) {
  var datesHtml = "";
  if (dates && dates.length >= 2) {
    var d1 = fmtDayMonth(dates[0]), d2 = fmtDayMonth(dates[dates.length - 1]);
    datesHtml = '<div class="lc-dates"><span>' + d1.day + " " + d1.month + "</span><span>" + d2.day + " " + d2.month + "</span></div>";
  }
  return cardWide(title, areaChartHtml(values, opts) + datesHtml);
}

var TAB_COLORS = ["#0e8a63", "#12a877", "#d9a441", "#e0b872", "#d9534f", "#3d51b5"];

function donutChartHtml(items, centerLabel) {
  var total = 0;
  items.forEach(function (it) { total += it.value; });
  if (!total) return '<div class="chart-empty">Pas encore de données pour ce graphique.</div>';
  var r = 44, c = 2 * Math.PI * r, off = 0;
  var segs = "";
  items.forEach(function (it) {
    if (!it.value) return;
    var dash = Math.max(0.5, (it.value / total) * c - 1.5);
    segs += '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + it.color + '" stroke-width="15" stroke-dasharray="' + dash.toFixed(1) + " " + (c - dash).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '"/>';
    off += (it.value / total) * c;
  });
  var legend = "";
  items.forEach(function (it) {
    if (!it.value) return;
    legend += '<div class="dl-row"><span class="dl-dot" style="background:' + it.color + '"></span><span class="dl-lbl">' + it.label + '</span><span class="dl-val">' + it.value + " <small>· " + Math.round((100 * it.value) / total) + "%</small></span></div>";
  });
  return '<div class="donut-wrap"><svg viewBox="0 0 120 120">' + segs +
    '<text x="60" y="58" text-anchor="middle" class="donut-center">' + total + '</text>' +
    '<text x="60" y="73" text-anchor="middle" class="donut-sub">' + (centerLabel || "") + "</text></svg>" +
    '<div class="donut-legend">' + legend + "</div></div>";
}

function mindMapHtml(ag) {
  var cx = 160, cy = 118;
  var nodes = [
    { x: 160, y: 34, e: "🛫", l: "Long jeu", v: ag.firPct === null ? "–" : ag.firPct + "%", c: "#0e8a63" },
    { x: 258, y: 92, e: "🎯", l: "Approches", v: ag.girPct === null ? "–" : ag.girPct + "%", c: "#12a877" },
    { x: 232, y: 196, e: "🏌️", l: "Putting", v: ag.puttsPerHole === null ? "–" : fmtNum(ag.puttsPerHole), c: "#3d51b5" },
    { x: 88, y: 196, e: "📈", l: "Scoring", v: fmtNum(ag.avgPoints) + " pts", c: "#d9a441" },
    { x: 62, y: 92, e: "🛡️", l: "Scrambling", v: ag.scramblePct === null ? "–" : ag.scramblePct + "%", c: "#d9534f" },
  ];
  var svg = '<svg viewBox="0 0 320 236">';
  nodes.forEach(function (nd) {
    svg += '<line class="mm-line" x1="' + cx + '" y1="' + cy + '" x2="' + nd.x + '" y2="' + nd.y + '"/>';
  });
  svg += '<rect class="mm-center" x="' + (cx - 54) + '" y="' + (cy - 24) + '" width="108" height="48" rx="14"/>' +
    '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" style="font-size:14px;font-weight:800;fill:#fff">⛳ Mon jeu</text>';
  nodes.forEach(function (nd) {
    svg += '<g><rect class="mm-box" x="' + (nd.x - 48) + '" y="' + (nd.y - 21) + '" width="96" height="42" rx="11"/>' +
      '<text x="' + nd.x + '" y="' + (nd.y - 3) + '" text-anchor="middle" class="mm-lbl">' + nd.e + " " + nd.l + '</text>' +
      '<text x="' + nd.x + '" y="' + (nd.y + 14) + '" text-anchor="middle" class="mm-val" style="fill:' + nd.c + '">' + nd.v + "</text></g>";
  });
  return '<div class="mind-map">' + svg + "</svg></div>";
}

var TAB_METRICS = [
  { key: "vpar", label: "± Par (aire)" },
  { key: "pts", label: "Points (aire)" },
  { key: "putts", label: "Putts (courbe)" },
  { key: "gir", label: "GIR % (aire)" },
  { key: "fir", label: "FIR % (aire)" },
  { key: "dist", label: "Trous (donut)" },
  { key: "firDir", label: "Départs (donut)" },
  { key: "mind", label: "Mind map" },
];

function statsTableauFiltersHtml(myRounds) {
  var years = {};
  myRounds.forEach(function (r) { years[new Date(r.date).getFullYear()] = true; });
  var yearList = Object.keys(years).sort().reverse();
  var html = '<div class="chips">';
  html += '<button class="chip ' + (uiState.tabYear === "all" ? "active" : "") + '" data-action="tab-year" data-y="all">Toutes années</button>';
  yearList.forEach(function (y) {
    html += '<button class="chip ' + (uiState.tabYear === y ? "active" : "") + '" data-action="tab-year" data-y="' + y + '">' + y + "</button>";
  });
  html += "</div>";
  html += '<div class="searchbar">' + ico("search") + '<input id="tabSearch" type="text" placeholder="Rechercher une compétition, un parcours…" value="' + esc(uiState.tabQuery || "") + '" data-action-input="tab-search"></div>';
  return html;
}

function statsTableauHtml(rounds, myRounds) {
  var html = statsTableauFiltersHtml(myRounds);
  var q = (uiState.tabQuery || "").trim().toLowerCase();
  var sel = rounds.filter(function (r) {
    if (uiState.tabYear !== "all" && String(new Date(r.date).getFullYear()) !== String(uiState.tabYear)) return false;
    if (q) {
      var c = courseById(r.courseId);
      var hay = ((r.name || "") + " " + (c ? c.name + " " + (c.city || "") : "")).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
  if (!sel.length) {
    return html + '<div class="card empty"><div class="e-ico">🔍</div><div class="e-title">Aucune partie</div><div class="e-sub">Aucune partie ne correspond à ces filtres.</div></div>';
  }
  var ag = aggregateStats(sel);
  var srs = ag.series;
  var dates = srs.map(function (x) { return x.date; });
  var met = uiState.compileMetrics || [];

  html += sectionTitle("📊 Mes graphiques");
  html += '<div class="card"><div class="player-sub" style="margin-bottom:8px">Coche les graphiques à compiler : chaque statistique est montrée sous la forme la plus lisible (aire, courbe, camembert ou mind map).</div><div class="chips" style="margin-bottom:6px">';
  TAB_METRICS.forEach(function (m) {
    var on = met.indexOf(m.key) !== -1;
    html += '<button class="chip ' + (on ? "active" : "") + '" data-action="compile-metric" data-m="' + m.key + '">' + (on ? "✓ " : "") + m.label + "</button>";
  });
  html += '</div><div class="compile-note">' + sel.length + " partie" + (sel.length > 1 ? "s" : "") + " compilée" + (sel.length > 1 ? "s" : "") + " avec ces filtres.</div></div>";

  if (met.indexOf("vpar") !== -1) html += areaCard("📈 Ton score par rapport au par, partie après partie (aire)", srs.map(function (x) { return x.vsPar; }), { color: "#0e8a63", zero: 0, axisX: "parties (ordre chronologique)", axisY: "\u00b1 coups par rapport au par" }, dates);
  if (met.indexOf("pts") !== -1) html += areaCard("🏅 Points Stableford par partie (aire)", srs.map(function (x) { return x.points; }), { color: "#d9a441", axisX: "parties (ordre chronologique)", axisY: "points Stableford" }, dates);
  if (met.indexOf("putts") !== -1) html += chartCard("🏌️ Putts par partie (courbe)", srs.map(function (x) { return x.putts; }), { color: "#3d51b5", axisX: "parties (ordre chronologique)", axisY: "nombre de putts" }, dates);
  if (met.indexOf("gir") !== -1) html += areaCard("🎯 Green en régulation par partie, en % (aire)", srs.map(function (x) { return x.gir; }), { color: "#12a877", zero: 0, unit: "%", axisX: "parties (ordre chronologique)", axisY: "% de greens touch\u00e9s" }, dates);
  if (met.indexOf("fir") !== -1) html += areaCard("🛫 Fairways en régulation par partie, en % (aire)", srs.map(function (x) { return x.fir; }), { color: "#0b6e4f", zero: 0, unit: "%", axisX: "parties (ordre chronologique)", axisY: "% de fairways touch\u00e9s" }, dates);
  if (met.indexOf("dist") !== -1) {
    var distItems = [
      { label: "Birdie ou mieux", value: ag.dist.albatros + ag.dist.eagle + ag.dist.birdie, color: "#12a877" },
      { label: "Par", value: ag.dist.par, color: "#9db8ab" },
      { label: "Bogey", value: ag.dist.bogey, color: "#e8a13c" },
      { label: "Double ou pire", value: ag.dist.double + ag.dist.triple, color: "#d9534f" },
    ];
    html += cardWide("🍩 Répartition de tes trous (camembert)", donutChartHtml(distItems, "trous"));
  }
  if (met.indexOf("firDir") !== -1) {
    var dirItems = [
      { label: "Fairway touché", value: ag.firHit, color: "#12a877" },
      { label: "À gauche", value: ag.firLeft, color: "#d9a441" },
      { label: "À droite", value: ag.firRight, color: "#d9534f" },
    ];
    html += cardWide("🧭 Direction de tes départs (camembert)", donutChartHtml(dirItems, "départs"));
  }
  if (met.indexOf("mind") !== -1) html += cardWide("🗺️ Mind map de ton jeu", mindMapHtml(ag));
  return html;
}

var PERF_TABS = [
  { key: "tableau", label: "📊 Tableau" },
  { key: "evolution", label: "📈 Évolution" },
  { key: "depart", label: "🏌️ Départ" },
  { key: "approches", label: "🚩 Approches" },
  { key: "putt", label: "⚪ Putting" },
  { key: "scrambling", label: "🛟 Scrambling" },
  { key: "maitrise", label: "🚧 Maîtrise" },
  { key: "board", label: "🔍 Vue d'ensemble" },
  { key: "match", label: "⚔️ Match play" },
  { key: "progression", label: "🚀 Ma progression" },
];

function statsFiltersHtml(myRounds) {
  var used = {}, champIds = {};
  myRounds.forEach(function (r) {
    used[r.courseId] = true;
    if (r.champId) champIds[r.champId] = true;
  });
  var manual = !!uiState.statSelIds;
  var html = '<div class="chips">';
  [["5", "5 derni\u00e8res"], ["10", "10"], ["20", "20"], ["season", "Saison"], ["all", "Toutes"]].forEach(function (p) {
    html += '<button class="chip ' + (!manual && uiState.perfPeriod === p[0] ? "active" : "") + '" data-action="perf-period" data-p="' + p[0] + '">' + p[1] + "</button>";
  });
  html += '<button class="chip' + (manual ? " active" : "") + '" data-action="stat-sel-open">\u2611 S\u00e9lection manuelle' + (manual ? " \u00b7 " + uiState.statSelIds.length : "") + "</button>";
  html += "</div>";
  if (uiState.statSelOpen) html += statSelPanelHtml(myRounds);
  html += '<div class="filter-bar">';
  html += '<select id="statCourse" class="filter-select"><option value="all">Tous les parcours</option>';
  getCourses().forEach(function (c) {
    if (!used[c.id]) return;
    html += '<option value="' + c.id + '"' + (uiState.perfCourse === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
  });
  html += "</select>";
  var champKeys = Object.keys(champIds);
  if (champKeys.length) {
    html += '<select id="statChamp" class="filter-select"><option value="all">Toutes les comp\u00e9titions</option>' +
      '<option value="none"' + (uiState.perfChamp === "none" ? " selected" : "") + ">Hors championnat</option>";
    champKeys.forEach(function (cid) {
      var ch = (state.champs || []).filter(function (x) { return x.id === cid; })[0];
      html += '<option value="' + cid + '"' + (uiState.perfChamp === cid ? " selected" : "") + ">" + esc(ch ? ch.name : "Championnat") + "</option>";
    });
    html += "</select>";
  }
  html += '<div class="chips fmt-chips">';
  [["all", "Tous"], ["9", "9 trous"], ["18", "18 trous"]].forEach(function (f) {
    html += '<button class="chip sm ' + (uiState.perfFormat === f[0] ? "active" : "") + '" data-action="perf-format" data-f="' + f[0] + '">' + f[1] + "</button>";
  });
  html += "</div>";
  html += '<select id="statType" class="filter-select"><option value="all">Tous les types</option>' +
    '<option value="amical"' + (uiState.perfType === "amical" ? " selected" : "") + ">Amical</option>" +
    '<option value="competition"' + (uiState.perfType === "competition" ? " selected" : "") + ">Comp\u00e9tition</option>" +
    '<option value="matchplay"' + (uiState.perfType === "matchplay" ? " selected" : "") + ">Match-play</option></select>";
  html += "</div>";
  return html;
}

/* Panneau de sélection manuelle des parties analysées */
function statSelPanelHtml(myRounds) {
  if (!uiState.statSelTmp) uiState.statSelTmp = uiState.statSelIds ? uiState.statSelIds.slice() : [];
  var tmp = uiState.statSelTmp;
  var html = '<div class="card sel-panel"><div class="card-title">\u2611 Choisir les parties analys\u00e9es</div>' +
    '<div class="player-sub">La s\u00e9lection manuelle <b>remplace</b> le filtre \u00ab 5 / 10 / 20 derni\u00e8res parties \u00bb et se combine aux filtres parcours, type, comp\u00e9tition et format. Applique pour recalculer toutes les statistiques.</div>';
  html += '<div class="sel-actions">' +
    '<button class="btn btn-sm" data-action="stat-sel-all" data-v="1">Tout s\u00e9lectionner</button>' +
    '<button class="btn btn-sm" data-action="stat-sel-all" data-v="0">Tout d\u00e9s\u00e9lectionner</button>' +
    '<button class="btn btn-primary btn-sm" data-action="stat-sel-apply">Appliquer la s\u00e9lection (' + tmp.length + ")</button>" +
    '<button class="btn btn-danger btn-sm" data-action="stat-sel-reset">R\u00e9initialiser</button></div>';
  var rows = myRounds.slice().sort(function (a, b) { return b.date - a.date; });
  html += '<div class="sel-list">';
  rows.forEach(function (r) {
    var c = courseById(r.courseId);
    var det = roundDetail(r);
    var d = fmtDayMonth(r.date);
    var on = tmp.indexOf(r.id) !== -1;
    var isGrpR = ["chouette", "leloup", "lapin", "skins", "banquier", "shamble"].indexOf(r.team) !== -1;
    var typeTxt = r.type === "competition" ? "\U0001f3c6" : r.type === "matchplay" || isGrpR ? "\u2694\ufe0f" : "\u26f3";
    var comp = "";
    if (r.champId) {
      var ch = (state.champs || []).filter(function (x) { return x.id === r.champId; })[0];
      comp = ch ? ch.name : "Championnat";
    } else if (r.name) comp = r.name;
    html += '<div class="sel-row' + (on ? " on" : "") + '" data-action="stat-sel-tog" data-id="' + r.id + '">' +
      '<span class="cbx' + (on ? " on" : "") + '">' + (on ? "\u2713" : "") + "</span>" +
      '<span class="sel-main"><span class="sel-line1">' + typeTxt + " " + esc(r.name || (c ? c.name : "Partie")) + "</span>" +
      '<span class="sel-line2">' + d.day + " " + d.month + " \u00b7 " + esc(c ? c.name : "") + (comp ? " \u00b7 " + esc(comp) : "") + " \u00b7 " + roundTypeLabel(r) + "</span></span>" +
      '<span class="sel-scores">' + (det.gross ? det.gross : "\u2013") + " <small>brut SP</small>" +
      (det.sba !== null && det.sba !== undefined ? " \u00b7 " + det.sba + " <small>SBA</small>" : "") +
      " \u00b7 " + det.points + " <small>pts</small></span></div>";
  });
  html += "</div></div>";
  return html;
}

