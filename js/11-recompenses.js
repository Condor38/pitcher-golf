/* ==================== GAMIFICATION : progression, collections, classements ==================== */

/* Rattrapage + notification des nouveaux badges de progression (acquis définitifs) */
/* Notifications humoristiques de badges (second degre, parametrables) */
var BADGE_FUN = [
  "Les fairways en parlent d\u00e9j\u00e0 au club-house : \u00ab {b} \u00bb {e} vient de tomber !",
  "On a cherch\u00e9 la balle, on a trouv\u00e9 un badge : \u00ab {b} \u00bb {e} d\u00e9bloqu\u00e9 !",
  "Le green-keeper demande des comptes : \u00ab {b} \u00bb {e} vient d\u2019\u00eatre d\u00e9bloqu\u00e9 !",
  "Les birdies sortent la nuit pour pr\u00e9parer des badges comme \u00e7a : \u00ab {b} \u00bb {e} !",
  "Stop au doped putting : \u00ab {b} \u00bb {e} vient d\u2019atterrir dans l\u2019Armoire !",
  "M\u00eame le drapeau applaudit : \u00ab {b} \u00bb {e} d\u00e9bloqu\u00e9 !",
];
function notifyBadgeFun(key, info) {
  if (!SHOW_REWARDS) return;
  try {
    var me = playerById(state.me);
    var tpl = BADGE_FUN[Math.floor(Math.random() * BADGE_FUN.length)];
    var msg = tpl.replace("{b}", esc(info.name)).replace("{e}", info.emoji).replace("{p}", esc(me ? (me.pseudo || me.name) : ""));
    notify("\ud83c\udf89", msg, "social");
  } catch (e) {}
}

/* Objectifs pr\u00e9d\u00e9finis (un tap pour activer) */
var OBJ_PRESETS = [
  { name: "Jouer une fois par semaine", freq: "week", metric: "rounds", target: 1 },
  { name: "36 trous par semaine", freq: "week", metric: "holes", target: 36 },
  { name: "Une s\u00e9ance d'entra\u00eenement par semaine", freq: "week", metric: "manual", target: 1 },
  { name: "Une partie amicale par semaine", freq: "week", metric: "matchs", target: 1 },
  { name: "Un nouvel ami chaque semaine", freq: "week", metric: "partners", target: 1 },
  { name: "Une comp\u00e9tition par mois", freq: "month", metric: "comps", target: 1 },
  { name: "4 parties dans le mois", freq: "month", metric: "rounds", target: 4 },
  { name: "100 trous dans le mois", freq: "month", metric: "holes", target: 100 },
  { name: "D\u00e9couvrir un nouveau parcours ce mois", freq: "month", metric: "newcourses", target: 1 },
  { name: "5 partenaires diff\u00e9rents ce mois", freq: "month", metric: "partners", target: 5 },
  { name: "50 parties dans l'ann\u00e9e", freq: "year", metric: "rounds", target: 50 },
  { name: "1 000 trous dans l'ann\u00e9e", freq: "year", metric: "holes", target: 1000 },
  { name: "5 nouveaux parcours cette ann\u00e9e", freq: "year", metric: "newcourses", target: 5 },
  { name: "3 pays diff\u00e9rents cette ann\u00e9e", freq: "year", metric: "countries", target: 3 },
  { name: "12 comp\u00e9titions dans l'ann\u00e9e", freq: "year", metric: "comps", target: 12 },
];

function checkObjectives(myRounds) {
  if (!state.objectives) state.objectives = [];
  var changed = false;
  state.objectives.forEach(function (obj) {
    if (obj.done) return;
    var pr = objectiveProgress(obj, myRounds);
    if (pr.done) {
      obj.done = Date.now();
      changed = true;
      grantXp("objectif", obj.id, XP_RULES.objectif, "Objectif terminé : " + obj.name);
      if (state.settings && state.settings.socialNotifs !== false) {
        var me = playerById(state.me);
        notify("\ud83c\udfaf", "Bravo ! <b>" + esc(me ? (me.pseudo || me.name) : "") + "</b> vient de terminer son objectif : \u00ab " + esc(obj.name) + " \u00bb !", "social");
      }
    }
  });
  if (changed) saveState();
}

function objectivesHtml(myRoundsAll) {
  if (!state.objectives) state.objectives = [];
  var html = sectionTitle("\ud83c\udfaf Mes objectifs");
  if (!state.objectives.length && !uiState.objForm) {
    html += '<div class="card empty"><div class="e-ico">\ud83c\udfaf</div><div class="e-title">Aucun objectif pour le moment</div><div class="e-sub">Choisis un objectif pr\u00e9d\u00e9fini ou cr\u00e9e le tien : parties, trous, comp\u00e9titions, birdies, parcours d\u00e9couverts\u2026</div></div>';
  } else {
    html += '<div class="card list-card">';
    state.objectives.forEach(function (obj) {
      var pr = objectiveProgress(obj, myRoundsAll);
      var st = obj.done ? '<span class="pill comp">r\u00e9ussi</span>' : pr.done ? '<span class="pill comp">r\u00e9ussi</span>' : pr.expired ? '<span class="pill">non atteint</span>' : '<span class="pill">en cours</span>';
      var rest = "";
      if (!obj.done && !pr.expired) {
        var days = Math.max(0, Math.ceil((pr.end - Date.now()) / 864e5));
        rest = " \u00b7 " + (days > 0 ? days + " j restant" + (days > 1 ? "s" : "") : "dernier jour");
      }
      html += '<div class="rank-row"><div class="rank-num">\ud83c\udfaf</div>' +
        '<div class="player-who" style="flex:1"><div class="player-name">' + esc(obj.name) + " " + st + "</div>" +
        '<div class="player-sub">' + OBJ_FREQ[obj.freq] + " \u00b7 " + OBJ_METRICS[obj.metric].label + rest + "</div>" +
        pbarHtml(pr.pct) +
        '<div class="player-sub" style="margin-top:4px">' + pr.cur + " / " + pr.target + " \u00b7 " + pr.pct + "%</div></div>" +
        (obj.metric === "manual" && !obj.done ? '<button class="btn btn-ghost btn-sm" data-action="obj-bump" data-id="' + obj.id + '">+1</button>' : "") +
        '<button class="tr-del" data-action="obj-del" data-id="' + obj.id + '" title="Supprimer">\u2715</button></div>';
    });
    html += "</div>";
  }
  if (uiState.objForm) {
    var mf = uiState.objFreq || "week", mm = uiState.objMetric || "rounds";
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Nouvel objectif</div>' +
      '<div class="field"><label>Nom</label><input id="objName" placeholder="Ex. 2 parties amicales par semaine" value="' + esc(uiState.objName || "") + '"></div>' +
      '<div class="field"><label>Fr\u00e9quence</label><div class="chips">' +
      ["week", "month", "year"].map(function (f2) { return '<button class="chip' + (mf === f2 ? " active" : "") + '" data-action="obj-freq" data-v="' + f2 + '">' + OBJ_FREQ[f2] + "</button>"; }).join("") + "</div></div>" +
      '<div class="field"><label>Quantit\u00e9 \u00e0 atteindre</label><input id="objTarget" type="number" min="1" value="' + (uiState.objTarget || 1) + '"></div>' +
      '<div class="field"><label>Cat\u00e9gorie (mesure suivie)</label><select id="objMetric">' +
      Object.keys(OBJ_METRICS).map(function (m) { return '<option value="' + m + '"' + (mm === m ? " selected" : "") + ">" + OBJ_METRICS[m].label + "</option>"; }).join("") + "</select></div>" +
      '<button class="btn btn-primary btn-block" data-action="obj-create">Cr\u00e9er l\u2019objectif</button>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="obj-form">Annuler</button></div>';
  } else {
    html += '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="obj-form">+ Cr\u00e9er un objectif personnalis\u00e9</button>';
  }
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Objectifs sugg\u00e9r\u00e9s<span class="card-hint">un tap pour activer</span></div><div class="chips">';
  OBJ_PRESETS.forEach(function (p, i) {
    html += '<button class="chip" data-action="obj-preset" data-i="' + i + '">' + esc(p.name) + "</button>";
  });
  html += "</div></div>";
  return html;
}

function evaluateProgress(silent) {
  if (!state.progressKeys) state.progressKeys = {};
  var myRounds = state.rounds.filter(function (r) { return r.userId === state.me; });
  /* V1 d'essai : badges en aperçu — aucun badge de progression attribué (les objectifs restent actifs) */
  if (BADGES_LOCKED) { checkObjectives(myRounds); return []; }
  var added = [];
  progressEarnedKeys(myRounds).forEach(function (e) {
    if (!state.progressKeys[e.key]) { state.progressKeys[e.key] = true; added.push(e); }
  });
  if (added.length) {
    saveState();
    added.forEach(function (e) { grantXp("badge", e.key, XP_RULES.badge, "Badge débloqué"); });
    if (!silent) {
      added.slice(0, 4).forEach(function (e) {
        var info = progressBadgeInfo(e.key);
        notify("🏅", "Nouveau badge : <b>" + esc(info.name) + "</b> " + info.emoji, "badge");
        if (state.settings && state.settings.socialNotifs !== false) notifyBadgeFun(e.key, info);
      });
      checkObjectives(myRounds);
    }
  }
  checkObjectives(myRounds);
  return added;
}

function pbarHtml(pct) {
  var v = Math.max(0, Math.min(100, pct || 0));
  return '<div class="pbar"><div class="pbar-fill" style="width:' + v + '%"></div></div>';
}

function bestPctAcrossScopes(rounds, domain) {
  var best = null;
  PROG_SCOPES.forEach(function (sc) {
    var f = scopeFacts(rounds, sc.key);
    if (!f.ok) return;
    var pct = domain === "gir" ? f.girPct : f.firPct;
    if (pct !== null && (best === null || pct > best)) best = pct;
  });
  return best;
}

/* Prochain palier d'une collection, avec barre de progression */
function nextLadderHtml(label, ladder, best) {
  var tier = ladderTier(ladder, best);
  if (tier >= ladder.length - 1) {
    return '<div class="nb-row"><span class="nb-label">' + label + '</span><span class="nb-target">Collection complète ' + TIERS[ladder.length - 1].emoji + "</span></div>";
  }
  var next = ladder[tier + 1];
  var pct = best === null ? 0 : Math.round(100 * best / next.pct);
  return '<div class="nb-row"><span class="nb-label">' + label + '</span><div class="nb-bar">' + pbarHtml(pct) + "</div>" +
    '<span class="nb-target">' + TIERS[tier + 1].emoji + " " + esc(TIERS[tier + 1].name) + " · " + next.pct + " %</span></div>";
}

function inlineCount(n) { return n + " partie" + (n > 1 ? "s" : ""); }

/* Explication concrète du prochain palier : combien de fairways / greens manquent */
function howToNext(domain, ce, next, myRoundsAll) {
  var f = ce.viaF || (ce.via ? scopeFacts(myRoundsAll, ce.via) : scopeFacts(myRoundsAll, "all"));
  var pctF = f ? (domain === "gir" ? f.girPct : f.firPct) : null;
  if (!f || !f.ok || pctF === null || pctF === undefined) {
    return domain === "gir"
      ? "🎯 Comment atteindre le prochain palier : renseigne tes greens en régulation sur une carte (saisie avancée : putts, fairways, GIR) — le nombre exact de greens manquants s'affichera ici."
      : "🎯 Comment atteindre le prochain palier : renseigne tes fairways touchés sur une carte (saisie avancée : putts, fairways, GIR) — le nombre exact de fairways manquants s'affichera ici.";
  }
  if (domain === "gir") {
    var needG = Math.max(0, Math.ceil(next.pct * f.girHoles / 100) - f.gir);
    return "🎯 Comment atteindre le prochain palier : touche " + needG + " green" + (needG > 1 ? "s" : "") + " en régulation de plus" +
      (f.girHoles ? " sur " + f.girHoles + " trous comptés" : "") + (ce.viaTxt ? " (" + esc(ce.viaTxt) + ")" : "") +
      " — soit " + next.pct + " % de greens touchés.";
  }
  var needF = Math.max(0, Math.ceil(next.pct * f.firRecorded / 100) - f.firHit);
  return "🎯 Comment atteindre le prochain palier : touche " + needF + " fairway" + (needF > 1 ? "s" : "") + " de plus" +
    (f.firRecorded ? " sur " + f.firRecorded + " départs éligibles" : "") + (ce.viaTxt ? " (" + esc(ce.viaTxt) + ")" : "") +
    " — soit " + next.pct + " % de fairways touchés.";
}

/* Carte collection avec barre de progression unique : paliers en aperçu + jauge + prochain palier expliqué */
function collectionCardHtml(title, emoji, ladder, domain, res, myRoundsAll) {
  var ce = res;
  var best = res.best;
  var prefix = domain === "gir" ? "gir-" : "fairway-";
  var cur = ce.tier;
  var next = cur < ladder.length - 1 ? ladder[cur + 1] : null;
  var pct = next === null ? 100 : (best === null ? 0 : Math.min(100, Math.round(100 * best / next.pct)));
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">' + emoji + " " + esc(title) +
    '<span class="card-hint">obtenu une fois, acquis pour toujours</span></div>';
  /* Rangée des paliers : survoler ou appuyer pour lire la condition */
  html += '<div class="lp-tiers">';
  ladder.forEach(function (l, i) {
    var earned = i <= cur || !!state.progressKeys[prefix + i];
    var t = TIERS[i];
    var info = progressBadgeInfo(prefix + i);
    html += '<button class="lp-tier' + (earned ? " earned" : "") + '" data-action="badge-info" data-kind="prog" data-key="' + prefix + i + '" data-tip="' + esc((info && info.sub) || l.name + " · " + l.pct + " %") + '"><span>' + t.emoji + "</span>" + esc(l.name) + (earned ? " ✓" : "") + "</button>";
  });
  html += "</div>";
  /* Barre de progression unique : palier actuel · pourcentage · palier suivant */
  html += '<div class="lp-top"><span>' + (cur >= 0 ? TIERS[cur].emoji + " <b>" + esc(ladder[cur].name) + "</b>" : "➖ Pas encore de palier") + "</span>" +
    '<span class="lp-pct">' + pct + "&nbsp;%</span>" +
    (next !== null ? '<span class="lp-next">🎯 ' + TIERS[cur + 1].emoji + " " + esc(next.name) + " · " + next.pct + "&nbsp;%</span>" : '<span class="lp-next">👑 Collection complète&nbsp;!</span>') + "</div>";
  html += '<div class="lp-bar">' + pbarHtml(pct) + "</div>";
  html += '<div class="lp-howto">' + (next !== null ? howToNext(domain, ce, next, myRoundsAll) :
    "👑 Collection complète : bravo, tu as atteint le palier " + esc(ladder[ladder.length - 1].name) + " (" + ladder[ladder.length - 1].pct + " %). Il est acquis pour toujours.") + "</div>";
  html += "</div>";
  return html;
}

function monthCardHtml(myRoundsAll) {
  var mr = monthReport(myRoundsAll);
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">📅 Ton mois de golf · ' + esc(mr.label) + "</div>";
  if (!mr.f.ok) {
    html += '<div class="player-sub" style="line-height:1.6">Aucune partie notée ce mois-ci. Rentre une carte avec fairways et putts pour viser tes badges mensuels !</div>';
  } else {
    var fT = mr.fTier >= 0 ? TIERS[mr.fTier].emoji + " " + esc(FAIRWAY_LADDER[mr.fTier].name) : "—";
    var gT = mr.gTier >= 0 ? TIERS[mr.gTier].emoji + " " + esc(GIR_LADDER[mr.gTier].name) : "—";
    var nb = Object.keys(state.progressKeys).filter(function (k) { return k.indexOf("month-" + mr.monthKey + "-") === 0; }).length;
    html += '<div class="ladder-row"><div class="ladder-main"><div class="ladder-name">' + (mr.f.firPct === null ? "—" : mr.f.firPct + " %") + " fairways</div>" +
      '<div class="ladder-sub">' + (mr.f.firTxt ? esc(mr.f.firTxt) : "pas de données fairways") + "</div></div>" +
      '<div class="ladder-ok">' + fT + "</div></div>";
    html += '<div class="ladder-row"><div class="ladder-main"><div class="ladder-name">' + (mr.f.girPct === null ? "—" : mr.f.girPct + " %") + " greens en régulation</div>" +
      '<div class="ladder-sub">' + (mr.f.girTxt ? esc(mr.f.girTxt) : "pas de données GIR") + "</div></div>" +
      '<div class="ladder-ok">' + gT + "</div></div>";
    var deltas = [];
    if (mr.firDelta !== null) deltas.push("fairways " + (mr.firDelta >= 0 ? "+" : "") + mr.firDelta + " pts");
    if (mr.girDelta !== null) deltas.push("GIR " + (mr.girDelta >= 0 ? "+" : "") + mr.girDelta + " pts");
    html += '<div class="player-sub" style="margin-top:8px;line-height:1.6">Ton bilan : <b>' + nb + "</b> nouveau" + (nb > 1 ? "x" : "") + " badge" + (nb > 1 ? "s" : "") + " ce mois-ci" +
      (deltas.length ? " · " + esc(deltas.join(" · ")) + " vs mois précédent" : "") + "</div>";
  }
  html += "</div>";
  return html;
}

function seasonsCardHtml(myRoundsAll, yearSel) {
  var srs;
  if (yearSel && yearSel !== "total") {
    var seaLadderF = SEASON_FAIRWAY_LADDER.map(function (pv) { return { pct: pv }; });
    var seaLadderG = SEASON_GIR_LADDER.map(function (pv) { return { pct: pv }; });
    srs = ["printemps", "été", "automne", "hiver"].map(function (se) {
      var rs = myRoundsAll.filter(function (r) { return seasonOfDate(r.date) === se; });
      var ag = rs.length ? aggregateStats(rs) : { firPct: null, girPct: null };
      return {
        key: yearSel + "-" + se, season: SEASONS[se], year: String(yearSel), rounds: rs, count: rs.length,
        firPct: ag.firPct, girPct: ag.girPct,
        fairwayTier: rs.length ? ladderTier(seaLadderF, ag.firPct) : -1,
        girTier: rs.length ? ladderTier(seaLadderG, ag.girPct) : -1,
        isCurrent: seasonKeyOf(Date.now()) === yearSel + "-" + se,
      };
    });
  } else {
    srs = seasonReports(myRoundsAll);
  }
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">🍂 Badges saisonniers<span class="card-hint">2 badges par saison</span></div>';
  if (!srs.length) {
    html += '<div class="player-sub">Joue ta première carte pour décrocher les badges Printemps, Été, Automne et Hiver.</div>';
  } else {
    srs.slice(0, 8).forEach(function (s) {
      var fB = s.fairwayTier >= 0 ? esc(s.season.fairway) + " (" + TIERS[s.fairwayTier].name + ")" : "—";
      var gB = s.girTier >= 0 ? esc(s.season.gir) + " (" + TIERS[s.girTier].name + ")" : "—";
      html += '<div class="ladder-row">' +
        '<div class="tier-emoji' + (s.isCurrent ? " earned" : "") + '"><span>' + s.season.emoji + "</span></div>" +
        '<div class="ladder-main"><div class="ladder-name">' + esc(s.season.name) + " " + esc(s.year) + (s.isCurrent ? ' <span class="pill">en cours</span>' : "") + "</div>" +
        '<div class="ladder-sub">' + inlineCount(s.count) + " · fairways " + (s.firPct === null ? "—" : s.firPct + " %") + " · GIR " + (s.girPct === null ? "—" : s.girPct + " %") + "</div>" +
        '<div class="ladder-sub">⛳ ' + fB + " · 🥬 " + gB + "</div></div></div>";
    });
  }
  html += "</div>";
  return html;
}

function personalCardHtml(roundsScope) {
  var me = playerById(state.me);
  var localEarned = progressionBadges(roundsScope).earned;
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">📈 Progression personnelle<span class="card-hint">comparé à toi-même · acquis définitivement</span></div>';
  PROG_PERSONAL.forEach(function (b) {
    var key = "prog-" + b.key;
    var earned = !!(state.progressKeys && state.progressKeys[key]) || localEarned.indexOf(b.key) !== -1;
    html += '<div class="ladder-row">' +
      '<div class="tier-emoji' + (earned ? " earned" : "") + '"><span>' + b.emoji + "</span></div>" +
      '<div class="ladder-main"><div class="ladder-name">' + esc(b.name) + '</div><div class="ladder-sub">' + esc(b.desc) + "</div></div>" +
      (earned ? '<button class="badge-feat' + (me && me.featuredBadge === key ? " on" : "") + '" data-action="badge-feature" data-key="' + key + '">' + (me && me.featuredBadge === key ? "★ Affichée" : "★ Afficher") + "</button>" : '<div class="ladder-lock">🔒</div>') +
      "</div>";
  });
  html += "</div>";
  return html;
}

function machinesCardHtml(myRoundsAll, showCur) {
  var mach = machineReport(myRoundsAll);
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">🤖 Les Machines du Golf<span class="card-hint">saison complète · 10 parties minimum</span></div>';
  if (showCur && mach.cur && mach.cur.count > 0 && mach.cur.count < 10) {
    html += '<div class="player-sub">Saison en cours : ' + inlineCount(mach.cur.count) + " notée" + (mach.cur.count > 1 ? "s" : "") + " — encore " + (10 - mach.cur.count) + " pour être éligible.</div>";
  }
  MACHINE_LADDER.forEach(function (m, i) {
    var earned = i <= mach.tier || !!(state.progressKeys && state.progressKeys["machine-" + i]);
    html += '<div class="ladder-row">' +
      '<div class="tier-emoji' + (earned ? " earned" : "") + '"><span>🤖</span></div>' +
      '<div class="ladder-main"><div class="ladder-name">' + esc(m.name) + '</div><div class="ladder-sub">' + m.fir + " % fairways et " + m.gir + " % GIR sur une même saison</div></div>" +
      (earned ? '<div class="ladder-ok">✔</div>' : '<div class="ladder-lock">🔒</div>') +
      "</div>";
  });
  html += "</div>";
  return html;
}

/* Carte Collection Compétiteur (compétitions uniquement) */
function competiteurCardHtml(roundsScope) {
  var me = playerById(state.me);
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">🏆 Collection Compétiteur<span class="card-hint">compétitions officielles uniquement</span></div>';
  var n = competiteurCount(roundsScope);
  var tier = competiteurTier(roundsScope);
  html += '<div class="player-sub">' + inlineCount(n) + " compétition" + (n > 1 ? "s" : "") + " jouée" + (n > 1 ? "s" : "") + "</div>";
  COMPETITEUR_LADDER.forEach(function (l, i) {
    var earned = i <= tier || !!(state.progressKeys && state.progressKeys["competiteur-" + i]);
    var key = "competiteur-" + i;
    html += '<div class="ladder-row">' +
      '<div class="tier-emoji' + (earned ? " earned" : "") + '"><span>' + TIERS[i].emoji + "</span></div>" +
      '<div class="ladder-main"><div class="ladder-name">' + esc(l.name) + '</div><div class="ladder-sub">' + l.n + " compétition" + (l.n > 1 ? "s" : "") + " jouée" + (l.n > 1 ? "s" : "") + "</div></div>" +
      (earned ? '<button class="badge-feat' + (me && me.featuredBadge === key ? " on" : "") + '" data-action="badge-feature" data-key="' + key + '">' + (me && me.featuredBadge === key ? "★ Affichée" : "★ Afficher") + "</button>" : '<div class="ladder-lock">🔒</div>') +
      "</div>";
  });
  html += "</div>";
  return html;
}

/* Carte Collection Ambiance Club (parties amicales uniquement) */
function clubCardHtml(roundsScope) {
  var me = playerById(state.me);
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">🎉 Collection Ambiance Club<span class="card-hint">parties amicales uniquement</span></div>';
  var rs = clubRounds(roundsScope);
  var partners = clubPartners(rs), courses = clubCourses(rs), organized = clubOrganized(rs);
  var counts = { sociable: partners, convivial: partners, explorateur: courses, globetrotter: courses, organisateur: organized, ambiance: rs.length };
  var earnedKeys = clubEarnedKeys(roundsScope);
  html += '<div class="player-sub">' + inlineCount(partners) + " partenaire" + (partners > 1 ? "s" : "") + " · " + inlineCount(courses) + " parcours · " + inlineCount(organized) + " avec amis · " + inlineCount(rs.length) + " partie" + (rs.length > 1 ? "s" : "") + " amicale" + (rs.length > 1 ? "s" : "") + "</div>";
  CLUB_BADGES.forEach(function (b) {
    var key = "club-" + b.key;
    var earned = earnedKeys.indexOf(b.key) !== -1 || !!(state.progressKeys && state.progressKeys[key]);
    html += '<div class="ladder-row">' +
      '<div class="tier-emoji' + (earned ? " earned" : "") + '"><span>' + b.emoji + "</span></div>" +
      '<div class="ladder-main"><div class="ladder-name">' + esc(b.name) + '</div><div class="ladder-sub">' + esc(b.desc) + " · " + Math.min(counts[b.key], b.n) + " / " + b.n + "</div></div>" +
      (earned ? '<button class="badge-feat' + (me && me.featuredBadge === key ? " on" : "") + '" data-action="badge-feature" data-key="' + key + '">' + (me && me.featuredBadge === key ? "★ Affichée" : "★ Afficher") + "</button>" : '<div class="ladder-lock">🔒</div>') +
      "</div>";
  });
  html += "</div>";
  return html;
}

/* Carte combinée Légendes du Golf + Grandes Légendes du Golf : les deux collections de champions réunies */
function legendGreatsCardHtml(roundsScope) {
  var legEarned = legendsEarnedKeys(roundsScope);
  var grEarned = greatsEarnedKeys(roundsScope);
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">🏆 Légendes &amp; Grandes Légendes<span class="card-hint">' + (legEarned.length + grEarned.length) + " / " + (LEGENDS.length + GREATS.length) + '</span></div>';
  html += '<div class="tg-lbl" style="margin-top:10px">⭐ Légendes du Golf (' + legEarned.length + "/" + LEGENDS.length + ')</div>';
  html += '<div class="player-sub">Un badge par champion de l\u2019histoire, attribué selon sa caractéristique : précision, créativité, puissance, régularité… Survole ou appuie sur un badge pour lire sa fiche.</div>';
  html += '<div class="trophy-grid" style="margin-top:8px">';
  LEGENDS.forEach(function (lg) {
    var got = legEarned.indexOf(lg.key) !== -1 || !!(state.progressKeys && state.progressKeys["legende-" + lg.key]);
    html += '<button class="t-badge' + (got && !BADGES_LOCKED ? "" : " locked") + '" data-action="badge-info" data-kind="legende" data-key="' + lg.key + '" data-tip="' + esc(lg.player + " (" + lg.years + ") · " + lg.country + " · " + lg.majors + " majeurs — " + lg.cond) + '"><span class="tb-emoji">' + lg.emoji + '</span><span class="tb-name">' + esc(lg.name) + "</span></button>";
  });
  html += "</div>";
  html += '<div class="tg-lbl" style="margin-top:14px">💎 Grandes Légendes du Golf (' + grEarned.length + "/" + GREATS.length + ')</div>';
  html += '<div class="player-sub">La collection la plus prestigieuse : réservée aux performances en championnats de groupe réunissant au moins 15 joueurs (cartes en compétition comptées). Quatre raretés, du plus accessible au quasi inaccessible.</div>';
  ["rare", "epique", "legendaire", "mythique"].forEach(function (tier) {
    html += '<div class="tg-lbl" style="margin-top:10px">' + RARITY[tier].emoji + " " + RARITY[tier].label + '</div><div class="trophy-grid">';
    GREATS.filter(function (b) { return b.tier === tier; }).forEach(function (b) {
      var got = grEarned.indexOf(b.key) !== -1 || !!(state.progressKeys && state.progressKeys["greats-" + b.key]);
      html += '<button class="t-badge' + (got && !BADGES_LOCKED ? "" : " locked") + " g-" + b.tier + '" data-action="badge-info" data-kind="greats" data-key="' + b.key + '" data-tip="' + esc(b.player + " — " + b.cond) + '"><span class="tb-emoji">' + b.emoji + '</span><span class="tb-name">' + esc(b.name) + "</span></button>";
    });
    html += "</div>";
  });
  html += "</div>";
  return html;
}

function communityCardHtml(roundsScope) {
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">\ud83e\udd1d Badges communautaires<span class="card-hint">social \u00b7 dates \u00b7 volumes \u00b7 formats \u00b7 voyage</span></div>';
  html += '<div class="player-sub">Les r\u00e9compenses de la vie du club : partenaires rencontr\u00e9s, dates symboliques, gros volumes de trous, formules amicales et parcours \u00e0 l\u2019\u00e9tranger. Toutes accessibles en amical, seul ou entre amis.</div>';
  var fams = [
    { label: "\ud83e\udd1d Esprit de communaut\u00e9", badges: SOCIAL_BADGES, earned: socialEarnedKeys(roundsScope), kind: "social", tip: function (b) { return b.desc; } },
    { label: "\ud83d\udcc5 Dates sp\u00e9ciales", badges: DATE_BADGES, earned: datesEarnedKeys(roundsScope), kind: "dates", tip: function (b) { return b.desc; } },
    { label: "\ud83c\udfc1 Grands volumes (trous jou\u00e9s)", badges: VOLUME_BADGES, earned: volumeEarnedKeys(roundsScope), kind: "volume", tip: function (b) { return b.desc; } },
    { label: "\u26F3 Formules amicales", badges: FORMAT_BADGES, earned: formatsEarnedKeys(roundsScope), kind: "formats", tip: function (b) { return b.desc; } },
    { label: "\u2708\uFE0F Grand voyageur", badges: VOYAGE_BADGES, earned: voyageEarnedKeys(roundsScope), kind: "voyage", tip: function (b) { return b.desc; } },
    { label: "👨‍👩‍👧 Générations", badges: GEN_BADGES, earned: genEarnedKeys(roundsScope), kind: "gen", tip: function (b) { return b.desc; } },
    { label: "📉 Progression d'index (sur la confiance)", badges: IDXP_BADGES, earned: idxEarnedKeys(roundsScope), kind: "idx", tip: function (b) { return b.desc; } },
  ];
  fams.forEach(function (fam) {
    html += '<div class="tg-lbl" style="margin-top:10px">' + fam.label + " (" + fam.earned.length + "/" + fam.badges.length + ')</div><div class="trophy-grid">';
    fam.badges.forEach(function (b) {
      var got = fam.earned.indexOf(b.key) !== -1 || !!(state.progressKeys && state.progressKeys[fam.kind + "-" + b.key]);
      html += '<button class="t-badge' + (got && !BADGES_LOCKED ? "" : " locked") + '" data-action="badge-info" data-kind="' + fam.kind + '" data-key="' + b.key + '" data-tip="' + esc(fam.tip(b)) + '"><span class="tb-emoji">' + b.emoji + '</span><span class="tb-name">' + esc(b.name) + "</span></button>";
    });
    html += "</div>";
  });
  html += "</div>";
  return html;
}

function popCardHtml(roundsScope) {
  var earned = popEarnedKeys(roundsScope);
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">🎬 Cinéma &amp; Jeux vidéo<span class="card-hint">' + earned.length + " / " + POP_BADGES.length + "</span></div>";
  html += '<div class="player-sub">Un badge par film ou jeu culte, à débloquer sur le green : exploits rares, séries, exploration, matchs… Appuie sur un badge pour lire sa condition (aussi dans l\u2019Armoire à trophées).</div>';
  html += '<div class="trophy-grid" style="margin-top:8px">';
  POP_BADGES.forEach(function (b) {
    var got = earned.indexOf(b.key) !== -1 || !!(state.progressKeys && state.progressKeys["pop-" + b.key]);
    html += '<button class="t-badge' + (got && !BADGES_LOCKED ? "" : " locked") + '" data-action="badge-info" data-kind="pop" data-key="' + b.key + '" data-tip="' + esc(b.film + " — " + b.cond) + '"><span class="tb-emoji">' + b.emoji + '</span><span class="tb-name">' + esc(b.name) + "</span></button>";
  });
  html += "</div></div>";
  return html;
}

/* Années avec des parties, plus récente d'abord (année courante toujours proposée) */
function myRoundsYears(myRoundsAll) {
  var years = [];
  myRoundsAll.forEach(function (r) { var y = String(new Date(r.date).getFullYear()); if (years.indexOf(y) === -1) years.push(y); });
  years.sort().reverse();
  var cy = String(new Date().getFullYear());
  if (years.indexOf(cy) === -1) years.push(cy);
  return years;
}

/* Faits (firPct/girPct) calculés sur toutes les étendues d'une année : ronde, 5 dernières, chaque saison, chaque mois, année entière */
function progYearFacts(ry, yearLabel) {
  var facts = [];
  var f1 = scopeFacts(ry, "round");
  if (f1.ok) facts.push({ f: f1, viaTxt: "une partie de 18 trous" });
  var f2 = scopeFacts(ry, "last5");
  if (f2.ok) facts.push({ f: f2, viaTxt: "les 5 dernières parties" });
  ["printemps", "été", "automne", "hiver"].forEach(function (se) {
    var rs = ry.filter(function (r) { return seasonOfDate(r.date) === se; });
    if (rs.length) facts.push({ f: scopeFacts(rs, "all"), viaTxt: "la saison " + SEASONS[se].name.toLowerCase() + " " + yearLabel });
  });
  var byM = {};
  ry.forEach(function (r) { var m = new Date(r.date).getMonth(); (byM[m] = byM[m] || []).push(r); });
  Object.keys(byM).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (m) {
    var lbl = new Date(2000, Number(m), 1).toLocaleDateString("fr-FR", { month: "long" });
    facts.push({ f: scopeFacts(byM[m], "all"), viaTxt: lbl });
  });
  if (ry.length) facts.push({ f: scopeFacts(ry, "all"), viaTxt: "toute l'année " + yearLabel });
  return facts;
}

function bestTierFromFacts(ladder, domain, facts) {
  var best = -1, via = null, bestPct = null, viaF = null;
  facts.forEach(function (fa) {
    var pct = domain === "gir" ? fa.f.girPct : fa.f.firPct;
    if (pct === null || pct === undefined) return;
    var t = ladderTier(ladder, pct);
    if (t > best) { best = t; via = fa.viaTxt; viaF = fa.f; }
    if (bestPct === null || pct > bestPct) bestPct = pct;
  });
  return { tier: best, viaTxt: via, viaF: viaF, best: bestPct };
}

function totalCollectionRes(myRoundsAll, ladder, domain) {
  var res = collectionEarned(myRoundsAll, ladder, domain);
  res.best = bestPctAcrossScopes(myRoundsAll, domain);
  if (res.via) res.viaF = scopeFacts(myRoundsAll, res.via);
  return res;
}

/* Graphique superposable : plusieurs séries (par année) sur un même repère */
function overlayChartHtml(series, opts) {
  opts = opts || {};
  var n = 0, anyVal = false;
  series.forEach(function (sr) {
    n = Math.max(n, sr.vals.length);
    if (sr.vals.some(function (v) { return v !== null && !isNaN(v); })) anyVal = true;
  });
  if (!n || !anyVal) return '<div class="chart-empty">Pas encore assez de parties pour tracer cette comparaison.</div>';
  var W = 320, H = 130, padX = 10, padY = 14;
  var min, max;
  if (opts.pct) { min = 0; max = 100; }
  else {
    var all = [];
    series.forEach(function (sr) { sr.vals.forEach(function (v) { if (v !== null && !isNaN(v)) all.push(v); }); });
    min = Math.min(0, Math.min.apply(null, all)); max = Math.max(0, Math.max.apply(null, all));
    if (min === max) { min -= 1; max += 1; }
  }
  var span = max - min;
  var svg = "";
  if (min < 0) {
    var zy = padY + (H - 2 * padY) * (1 - (0 - min) / span);
    svg += '<line x1="' + padX + '" y1="' + zy.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + zy.toFixed(1) + '" stroke="#d8d2c0" stroke-width="1" stroke-dasharray="3,3"/>';
  }
  series.forEach(function (sr) {
    var pts = [];
    sr.vals.forEach(function (v, i) {
      if (v === null || isNaN(v)) return;
      var x = padX + ((W - 2 * padX) * i) / Math.max(1, n - 1);
      var y = padY + (H - 2 * padY) * (1 - (v - min) / span);
      pts.push([x, y]);
    });
    if (!pts.length) return;
    svg += '<polyline fill="none" stroke="' + sr.color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' +
      pts.map(function (pt) { return pt[0].toFixed(1) + "," + pt[1].toFixed(1); }).join(" ") + '"/>';
    pts.forEach(function (pt) { svg += '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="3" fill="' + sr.color + '"/>'; });
  });
  return '<div class="line-chart"><svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">' + svg + "</svg>" +
    '<div class="lc-max">' + fmtNum(max) + (opts.unit || "") + '</div><div class="lc-min">' + fmtNum(min) + (opts.unit || "") + "</div></div>";
}

/* Carte « Comparer mes saisons » : deux courbes superposables (fairways %, GIR %, score vs par) */
function seasonCompareCardHtml(myRoundsAll) {
  var years = myRoundsYears(myRoundsAll);
  if (uiState.chartA === null || years.indexOf(uiState.chartA) === -1) uiState.chartA = years[0];
  if (uiState.chartB && uiState.chartB !== "none" && years.indexOf(uiState.chartB) === -1) uiState.chartB = null;
  var met = uiState.chartMetric || "fir";
  var mets = [["fir", "Fairways %"], ["gir", "GIR %"], ["vpar", "Score vs par"]];
  var valsOf = function (y) {
    var rs = myRoundsAll.filter(function (r) { return String(new Date(r.date).getFullYear()) === y; })
      .sort(function (a, b) { return a.date - b.date; });
    return rs.map(function (r) {
      if (met === "vpar") return roundSummary(r).vsPar;
      var a = aggregateStats([r]);
      return met === "fir" ? a.firPct : a.girPct;
    });
  };
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">📉 Comparer mes saisons</div>';
  html += '<div class="chips cmp-mets">';
  mets.forEach(function (m) {
    html += '<button class="chip' + (met === m[0] ? " active" : "") + '" data-action="chart-metric" data-v="' + m[0] + '">' + m[1] + "</button>";
  });
  html += "</div>";
  html += '<div class="cmp-row"><span class="cmp-lbl">Courbe A</span><div class="chips">';
  years.forEach(function (y) {
    html += '<button class="chip' + (uiState.chartA === y ? " active" : "") + '" data-action="chart-a" data-v="' + y + '">' + y + "</button>";
  });
  html += '</div></div><div class="cmp-row"><span class="cmp-lbl">Courbe B</span><div class="chips">';
  html += '<button class="chip' + (!uiState.chartB || uiState.chartB === "none" ? " active" : "") + '" data-action="chart-b" data-v="none">Aucune</button>';
  years.forEach(function (y) {
    html += '<button class="chip' + (uiState.chartB === y ? " active" : "") + '" data-action="chart-b" data-v="' + y + '">' + y + "</button>";
  });
  html += "</div></div>";
  var series = [{ vals: valsOf(uiState.chartA), color: "#0e8a63", label: uiState.chartA }];
  if (uiState.chartB && uiState.chartB !== "none") series.push({ vals: valsOf(uiState.chartB), color: "#d9a441", label: uiState.chartB });
  html += overlayChartHtml(series, { pct: met !== "vpar", unit: met === "vpar" ? "" : " %" });
  html += '<div class="cmp-legend">';
  series.forEach(function (sr) {
    var vals = sr.vals.filter(function (v) { return v !== null; });
    var avg = vals.length ? Math.round(10 * vals.reduce(function (a, v) { return a + v; }, 0) / vals.length) / 10 : null;
    html += '<span class="cmp-leg"><i style="background:' + sr.color + '"></i>' + esc(sr.label) +
      (avg === null ? " : aucune donnée" : " : moyenne " + fmtNum(avg) + (met === "vpar" ? "" : " %")) + "</span>";
  });
  html += "</div></div>";
  return html;
}

/* Section « Progression » du Vestiaire : tableau de bord + collections + badges */
/* ----- Progression (dans les Statistiques du Carnet) : dash golfique, comparer mes saisons, collections ----- */
function progressionSectionHtml(myRoundsAll) {
  evaluateProgress(true);   /* rattrapage silencieux (nouveau mois, etc.) */
  var nKeys = Object.keys(state.progressKeys).length;
  var html = sectionTitle("Progression", '<span style="font-size:11.5px;color:var(--ink-faint)">' + nKeys + " badge" + (nKeys > 1 ? "s" : "") + " gagné" + (nKeys > 1 ? "s" : "") + "</span>");
  html += '<div class="secnav">' + [["pg-dash", "📊 Golfique"], ["pg-cmp", "📉 Saisons"], ["pg-col", "⛳ Fairways & GIR"], ["pg-mois", "📅 Mois & saisons"], ["pg-perso", "🏅 Personnel"], ["pg-club", "🏌 Club & objectifs"]].map(function (c) {
    return '<button class="chip" data-action="scroll-to" data-target="' + c[0] + '">' + c[1] + "</button>";
  }).join("") + "</div>";
  /* Onglets par saison / année + Total */
  var years = myRoundsYears(myRoundsAll);
  var cy = String(new Date().getFullYear());
  if (uiState.progYear !== "total" && years.indexOf(uiState.progYear) === -1) uiState.progYear = "total";
  html += '<div class="chips prog-years">';
  html += '<button class="chip' + (uiState.progYear === "total" ? " active" : "") + '" data-action="prog-year" data-v="total">Total</button>';
  years.slice().reverse().forEach(function (y) {
    html += '<button class="chip' + (uiState.progYear === y ? " active" : "") + '" data-action="prog-year" data-v="' + y + '">' + y + "</button>";
  });
  html += "</div>";
  var ry = uiState.progYear === "total" ? myRoundsAll : myRoundsAll.filter(function (r) { return String(new Date(r.date).getFullYear()) === uiState.progYear; });
  var isCurYear = uiState.progYear === cy;
  html += '<p class="player-sub" style="margin:0 4px 10px">' + (uiState.progYear === "total" ? "Toute ton historique" : "Saison " + uiState.progYear + " · " + ry.length + " partie" + (ry.length > 1 ? "s" : "")) +
    " · ⛳ chaque partie fait progresser : amical comme compétition (" + myRoundsAll.length + " parties)</p>";
  /* Tableau de bord « Mes statistiques golfiques » */
  var dash = scopeFacts(myRoundsAll, uiState.dashScope);
  var dashHtml = '<div class="card" style="margin-bottom:12px"><div class="card-title">Mes statistiques golfiques</div>';
  dashHtml += '<div class="chips dash-tabs">';
  DASH_SCOPES.forEach(function (s) {
    dashHtml += '<button class="chip' + (uiState.dashScope === s.key ? " active" : "") + '" data-action="dash-scope" data-v="' + s.key + '">' + s.label + "</button>";
  });
  dashHtml += "</div>";
  dashHtml += '<p class="player-sub">' + dash.count + " partie" + (dash.count > 1 ? "s" : "") + " prise" + (dash.count > 1 ? "s" : "") + " en compte</p>";
  dashHtml += '<div class="dash-nums">' +
    '<div class="dash-num"><div class="dn-v">' + (dash.firPct === null ? "—" : dash.firPct + "%") + '</div><div class="dn-l">Fairways en régulation</div></div>' +
    '<div class="dash-num"><div class="dn-v">' + (dash.girPct === null ? "—" : dash.girPct + "%") + '</div><div class="dn-l">Greens en régulation</div></div></div>';
  dashHtml += '<div class="next-badges">';
  dashHtml += nextLadderHtml("Fairways", FAIRWAY_LADDER, bestPctAcrossScopes(myRoundsAll, "fir"));
  dashHtml += nextLadderHtml("GIR", GIR_LADDER, bestPctAcrossScopes(myRoundsAll, "gir"));
  dashHtml += "</div></div>";
  html += '<div id="pg-dash">' + dashHtml + "</div>";
  html += '<div id="pg-cmp">' + seasonCompareCardHtml(myRoundsAll) + "</div>";
  if (!SHOW_REWARDS) return sectionTitle("Ma progression") + '<div id="pg-dash">' + dashHtml.replace(/<div class="next-badges">[\s\S]*<\/div><\/div>$/, "</div>") + "</div>" + seasonCompareCardHtml(myRoundsAll);
  var firRes = uiState.progYear === "total" ? totalCollectionRes(myRoundsAll, FAIRWAY_LADDER, "fir") : bestTierFromFacts(FAIRWAY_LADDER, "fir", progYearFacts(ry, uiState.progYear));
  var girRes = uiState.progYear === "total" ? totalCollectionRes(myRoundsAll, GIR_LADDER, "gir") : bestTierFromFacts(GIR_LADDER, "gir", progYearFacts(ry, uiState.progYear));
  html += '<div id="pg-col">' + collectionCardHtml("Les Maîtres du Fairway", "⛳", FAIRWAY_LADDER, "fir", firRes, myRoundsAll) +
    collectionCardHtml("Les Chirurgiens du Green", "🥬", GIR_LADDER, "gir", girRes, myRoundsAll) + "</div>";
  var moisHtml = "";
  if (uiState.progYear === "total" || isCurYear) moisHtml += monthCardHtml(myRoundsAll);
  moisHtml += seasonsCardHtml(ry, uiState.progYear);
  html += '<div id="pg-mois">' + moisHtml + "</div>";
  html += '<div id="pg-perso">' + personalCardHtml(ry) + machinesCardHtml(ry, isCurYear) + competiteurCardHtml(myRoundsAll) + "</div>";
  html += '<div id="pg-club">' + clubCardHtml(myRoundsAll) + objectivesHtml(myRoundsAll) + "</div>";
  return html;
}

/* ----- Badges & récompenses (onglet Récompenses du Vestiaire) ----- */
function badgesSectionHtml(myRoundsAll) {
  var html = legendGreatsCardHtml(myRoundsAll);
  html += popCardHtml(myRoundsAll);
  html += communityCardHtml(myRoundsAll);
  return html;
}

/* ---------- Classements entre amis par catégorie ---------- */
var RANK_CATS = [
  { key: "points", label: "Points" },
  { key: "fir-month", label: "Fairways du mois" },
  { key: "gir-season", label: "GIR de la saison" },
  { key: "progress", label: "Progression" },
  { key: "regular", label: "Régularité" },
  { key: "putts1", label: "1-putt" },
  { key: "penalties", label: "Pénalités" },
];
function rankCatsHtml() {
  var html = '<div class="chips rank-cats">';
  RANK_CATS.forEach(function (c) {
    html += '<button class="chip' + (uiState.rankCat === c.key ? " active" : "") + '" data-action="rank-cat" data-v="' + c.key + '">' + c.label + "</button>";
  });
  return html + "</div>";
}
function rankValTxt(cat, val) {
  if (cat === "regular") return "±" + String(val).replace(".", ",") + " <small>pts</small>";
  if (cat === "penalties") return String(val).replace(".", ",") + " <small>/partie</small>";
  if (cat === "progress") return (val >= 0 ? "+" : "") + val + " <small>pts</small>";
  return val + " <small>%</small>";
}
function rankCatNote(cat) {
  var notes = {
    "fir-month": "Le joueur le plus précis du mois : plus haut % de fairways touchés.",
    "gir-season": "Meilleur % de greens en régulation sur la saison en cours.",
    "progress": "Progression : 5 dernières parties comparées aux 5 d'avant (fairways + GIR).",
    "regular": "Régularité : écart-type du % de fairways — plus c'est bas, plus c'est régulier (3 parties minimum).",
    "putts1": "Meilleure part de trous joués en un seul putt.",
    "penalties": "Le joueur le plus propre du groupe : le moins de pénalités par partie.",
  };
  return notes[cat] ? '<p style="font-size:11.5px;color:var(--ink-faint);margin:10px 4px;line-height:1.5">' + notes[cat] + "</p>" : "";
}
function rankRowsFor(cat) {
  var now = new Date();
  var ids = [state.me].concat(state.friendIds);
  var rows = [];
  ids.forEach(function (id) {
    var p = playerById(id);
    if (!p) return;
    var rs = state.rounds.filter(function (r) { return r.userId === id && r.scores && !r.planned; });
    var val = null, sub = "";
    if (cat === "fir-month") {
      var mrs = rs.filter(function (r) { var d = new Date(r.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
      var a = aggregateStats(mrs);
      if (a.firPct !== null) { val = a.firPct; sub = inlineCount(mrs.length) + " ce mois"; }
    } else if (cat === "gir-season") {
      var sk = seasonKeyOf(now.getTime());
      var srs = rs.filter(function (r) { return seasonKeyOf(r.date) === sk; });
      var a2 = aggregateStats(srs);
      if (a2.girPct !== null) { val = a2.girPct; sub = inlineCount(srs.length) + " cette saison"; }
    } else if (cat === "progress") {
      if (rs.length >= 2) {
        var pb = progressionBadges(rs);
        if (pb.firPts !== null || pb.girPts !== null) {
          val = (pb.firPts || 0) + (pb.girPts || 0);
          sub = "fairways " + (pb.firPts === null ? "—" : signed(pb.firPts)) + " · GIR " + (pb.girPts === null ? "—" : signed(pb.girPts));
        }
      }
    } else if (cat === "regular") {
      var pcts = [];
      rs.forEach(function (r) { var a3 = aggregateStats([r]); if (a3.firPct !== null) pcts.push(a3.firPct); });
      if (pcts.length >= 3) {
        var mean = pcts.reduce(function (x, y) { return x + y; }, 0) / pcts.length;
        var v = 0;
        pcts.forEach(function (x) { v += (x - mean) * (x - mean); });
        val = Math.round(Math.sqrt(v / pcts.length) * 10) / 10;
        sub = pcts.length + " parties notées";
      }
    } else if (cat === "putts1") {
      var a4 = aggregateStats(rs);
      if (a4.puttsHoles) { val = Math.round(100 * a4.putts1 / a4.puttsHoles); sub = a4.putts1 + " 1-putt sur " + a4.puttsHoles + " trous"; }
    } else if (cat === "penalties") {
      var a5 = aggregateStats(rs);
      if (a5.count) { val = Math.round(10 * a5.penalties / a5.count) / 10; sub = a5.penalties + " pénalités en " + a5.count + " parties"; }
    }
    if (val !== null) rows.push({ player: p, val: val, sub: sub });
  });
  var desc = !(cat === "regular" || cat === "penalties");
  rows.sort(function (a, b) { return desc ? b.val - a.val : a.val - b.val; });
  return rows;
}


/* Mémorise l'ouverture des filtres entre deux rendus */
document.addEventListener("toggle", function (e) {
  if (e.target.matches && e.target.matches("details.filters-zone")) uiState.filtersOpen = e.target.open;
}, true);

/* Hydratation des icônes statiques puis rendu initial */
hydrateIcons();
render();
