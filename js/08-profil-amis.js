/* ---------- AMIS ---------- */
/* ---------- SUIVI DE MON PRO : dossier \u00e9l\u00e8ve ---------- */
function proNotesFor(studentId, roundId) {
  return (state.proNotes || []).filter(function (n) {
    return n.aboutId === studentId && (roundId === null ? !n.roundId : n.roundId === roundId);
  }).sort(function (a, b) { return b.date - a.date; });
}
function noteRowHtml(n, canDel) {
  var au = playerById(n.byId);
  var rr = n.roundId ? state.rounds.filter(function (x) { return x.id === n.roundId; })[0] : null;
  var crsN = rr ? courseById(rr.courseId) : null;
  return '<div class="trophy-row"><div class="tr-main"><div class="tr-name">' + esc(au ? (au.pseudo || au.name) : "Pro") +
    (rr ? " \u00b7 " + esc(rr.name || (crsN ? crsN.name : "Partie")) : " \u00b7 Note g\u00e9n\u00e9rale") + "</div>" +
    '<div class="tr-sub">' + new Date(n.date).toLocaleDateString("fr-FR") + " \u00b7 " + esc(n.text) + "</div></div>" +
    (canDel ? '<button class="tr-del" data-action="pro-note-del" data-id="' + n.id + '" title="Supprimer la note">\u2715</button>' : "") + "</div>";
}
function openProNoteModal(studentId, roundId) {
  openModal('<div class="sheet-title"> Note du pro</div><div class="form-grid">' +
    '<div class="field"><label>' + (roundId ? "Note sur cette partie" : "Note g\u00e9n\u00e9rale sur l'\u00e9l\u00e8ve") + '</label><textarea id="proNoteTxt" rows="4" placeholder="Points forts, points \u00e0 travailler, conseils\u2026"></textarea></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="pro-note-save" data-round="' + (roundId || "") + '">Enregistrer la note</button></div>');
}
function viewProDossier() {
  var st = playerById(uiState.proStudentId);
  if (!st) { currentView = "amis"; uiState.proStudentId = null; return viewFriends(); }
  var rs = state.rounds.filter(function (r) { return r.userId === st.id; }).sort(function (a, b) { return b.date - a.date; });
  var ag = aggregateStats(rs.filter(function (r) { return r.scores && !r.planned; }));
  var html = '<div class="backbar"><button class="btn-back" data-action="pro-dossier-back">' + ico("back") + "</button>" +
    "<div><h2>" + esc(st.pseudo || st.name) + '</h2><div class="sub"> Dossier \u00e9l\u00e8ve \u00b7 suivi de mon pro</div></div></div>';
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Statistiques de l\u2019\u00e9l\u00e8ve<span class="card-hint">' + ag.count + " partie" + (ag.count > 1 ? "s" : "") + " avec carte</span></div>";
  html += '<div class="dash-nums">' +
    '<div class="dash-num"><div class="dn-v">' + (ag.count ? ag.avgPoints.toFixed(1) : "\u2014") + '</div><div class="dn-l">Points / partie</div></div>' +
    '<div class="dash-num"><div class="dn-v">' + (ag.firPct === null ? "\u2014" : ag.firPct + "%") + '</div><div class="dn-l">Fairways</div></div>' +
    '<div class="dash-num"><div class="dn-v">' + (ag.girPct === null ? "\u2014" : ag.girPct + "%") + '</div><div class="dn-l">Greens</div></div>' +
    '<div class="dash-num"><div class="dn-v">' + (ag.puttsPerHole === null ? "\u2014" : ag.puttsPerHole.toFixed(2)) + '</div><div class="dn-l">Putts / trou</div></div></div>';
  var gNotes = proNotesFor(st.id, null);
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Notes g\u00e9n\u00e9rales</div>';
  if (!gNotes.length) html += '<div class="player-sub">Aucune note g\u00e9n\u00e9rale pour le moment.</div>';
  gNotes.forEach(function (n) { html += noteRowHtml(n, n.byId === state.me); });
  html += '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="pro-note-open" data-id="all">+ Ajouter une note g\u00e9n\u00e9rale</button></div>';
  html += '<div class="card"><div class="card-title">Cartes de score<span class="card-hint">' + rs.length + " partie" + (rs.length > 1 ? "s" : "") + '</span></div>';
  if (!rs.length) html += '<div class="player-sub">Ton \u00e9l\u00e8ve n\u2019a pas encore de partie enregistr\u00e9e.</div>';
  rs.forEach(function (r) {
    var crsD = courseById(r.courseId);
    var sD = r.scores ? roundSummary(r) : null;
    html += '<div class="trophy-row"><div class="tr-main"><div class="tr-name">' + esc(r.name || (crsD ? crsD.name : "Partie")) + "</div>" +
      '<div class="tr-sub">' + new Date(r.date).toLocaleDateString("fr-FR") + " \u00b7 " + roundTypeLabel(r) + (sD ? " \u00b7 brut " + sD.gross + " \u00b7 " + sD.points + " pts" : " \u00b7 sans carte") + "</div></div>" +
      (r.scores ? '<button class="btn btn-ghost btn-sm" data-action="pro-note-open" data-id="' + r.id + '"> Noter</button>' : "") + "</div>";
    proNotesFor(st.id, r.id).forEach(function (n) { html += noteRowHtml(n, n.byId === state.me); });
  });
  html += "</div>";
  return html;
}

function viewFriends() {
  var q = uiState.friendsQuery.toLowerCase();
  var html = '<div class="hello"><h1>Partenaires</h1><p>Ta communauté Pitcher</p></div>' + partnersNav();
  html += '<div class="actions-row" style="margin:0 0 12px"><button class="btn btn-ghost btn-block" data-action="scroll-to" data-target="sec-pro">🎓 Suivi du Pro</button></div>';
  html += '<div class="searchbar">' + ico("search") + '<input id="friendSearch" type="text" placeholder="Rechercher un ami…" value="' + esc(uiState.friendsQuery) + '" data-action-input="friend-search"></div>';

  var friends = state.friendIds.map(playerById).filter(function (p) {
    return !q || p.name.toLowerCase().indexOf(q) !== -1;
  });

  html += sectionTitle("Mes amis (" + state.friendIds.length + ")");
  if (!friends.length) {
    html += '<div class="card empty"><div class="e-ico">🔍</div><div class="e-title">Aucun résultat</div><div class="e-sub">Essaie un autre nom.</div></div>';
  } else {
    html += '<div class="card list-card">';
    friends.forEach(function (p, i) {
      if (i) html += '<div class="divider"></div>';
      html += '<div class="friend-card">' + avatarHtml(p, "sm") +
        '<div class="friend-info clickable" data-action="player-open" data-id="' + p.id + '"><div class="player-name">' + esc(p.name) + (p.isPro ? ' <span class="pro-badge">PRO</span>' : "") + '</div>' +
        '<div class="player-sub">Index ' + p.index.toFixed(1) + '</div><div class="round-more">Voir le profil ›</div></div>' +
        '<div class="friend-actions">' +
        '<button class="iconbtn" title="Demander une partie" data-action="friend-partie" data-id="' + p.id + '">' + ico("calendar") + "</button>" +
        '<button class="iconbtn gold" title="Défier en match-play" data-action="friend-defi" data-id="' + p.id + '">' + ico("swords") + "</button>" +
        "</div></div>";
    });
    html += "</div>";
  }


  /* Suivi de mon pro (déplacé du Vestiaire) : désigner les pros de confiance */
  html += '<div id="sec-pro"></div>' + sectionTitle(" Suivi de mon pro");
  html += '<div class="card"><div class="player-sub" style="margin-bottom:8px">D\u00e9signe un ou plusieurs pros de confiance : ils peuvent voir la totalit\u00e9 de tes cartes et statistiques, et laisser des notes sur ton profil et sur chaque partie (points forts, points \u00e0 travailler\u2026).</div>';
  state.friendIds.forEach(function (fid) {
    var fp = playerById(fid);
    if (!fp) return;
    var on = (state.proVis || []).indexOf(fid) !== -1;
    html += '<div class="player-row ' + (on ? "selected" : "") + '" data-action="pro-toggle" data-id="' + fid + '">' + avatarHtml(fp, "sm") +
      '<div class="player-who"><div class="player-name">' + esc(fp.pseudo || fp.name) + (fp.isPro ? ' <span class="pro-badge">PRO</span>' : "") + '</div><div class="player-sub">' + (on ? "Pro activé · accès à tes cartes et stats" : "Activer le suivi") + '</div></div>' +
      '<div class="check">' + ico("flag") + "</div></div>";
  });
  html += "</div>";

  var proStudents = (state.players || []).filter(function (p) { return p && p.proStudents && p.proStudents.indexOf(state.me) !== -1; });
  if (proStudents.length) {
    html += sectionTitle(" Suivi de mes \u00e9l\u00e8ves");
    html += '<div class="card list-card">';
    proStudents.forEach(function (st, i) {
      if (i) html += '<div class="divider"></div>';
      html += '<div class="friend-card">' + avatarHtml(st, "sm") +
        '<div class="friend-info"><div class="player-name">' + esc(st.pseudo || st.name) + '</div><div class="player-sub">Ton \u00e9l\u00e8ve \u00b7 toutes ses cartes et stats ouvertes</div></div>' +
        '<div class="friend-actions"><button class="btn btn-ghost btn-sm" data-action="pro-dossier-open" data-id="' + st.id + '">Dossier \u203a</button></div></div>';
    });
    html += "</div>";
  }

  var suggestions = state.suggestionIds.map(playerById).filter(function (p) {
    return !q || p.name.toLowerCase().indexOf(q) !== -1;
  });
  if (suggestions.length) {
    html += sectionTitle("Suggestions");
    html += '<div class="card list-card">';
    suggestions.forEach(function (p, i) {
      if (i) html += '<div class="divider"></div>';
      html += '<div class="friend-card">' + avatarHtml(p, "sm") +
        '<div class="friend-info clickable" data-action="player-open" data-id="' + p.id + '"><div class="player-name">' + esc(p.name) + '</div>' +
        '<div class="player-sub">Index ' + p.index.toFixed(1) + '</div><div class="round-more">Voir le profil ›</div></div>' +
        '<button class="btn btn-ghost btn-sm" data-action="friend-add" data-id="' + p.id + '">Ajouter</button></div>';
    });
    html += "</div>";
  }
  return html;
}

/* ---------- PROFIL ---------- */
function viewProfil() {
  var me = playerById(state.me);
  var stats = statsFor(state.me);
  var html = '<div class="hello"><h1>Vestiaire</h1><p>Ton profil et tes réglages</p></div>';

  html += '<div class="profile-head">' + avatarHtml(me, "lg") +
    '<div><div class="ph-name">' + esc(me.pseudo || me.name) + featuredBadgeHtml(me) + (me.isPro ? ' <span class="pro-badge">PRO</span>' : "") + "</div>" +
    '<div class="ph-sub">' + esc(me.name) + " · Index " + me.index.toFixed(1) + " · " + stats.count + " partie" + (stats.count > 1 ? "s" : "") + " enregistrée" + (stats.count > 1 ? "s" : "") + "</div>" +
    '<div class="ph-sub">' + (me.itinerant || !me.club ? "🚐 Golfeur itinérant" : "⛳ " + esc(me.club)) +
    (me.birth && ageCatOf(me) === "junior" ? " · 🛡️ Profil protégé (mineur) — confidentialité renforcée" : "") + "</div></div></div>";

  /* Tuiles d'accès rapide : un domaine par écran, plus de longues pages à dérouler */
  var curTab = uiState.profilTab || "profil";
  /* le suivi du pro vit dans l'onglet Partenaires (plus de tuile Mon pro ici) */
  var PTABS = [
    { k: "profil", ico: "👤", label: "Mon profil" },
    { k: "recompenses", ico: "🏆", label: "Récompenses" },
    { k: "parcours", ico: "⛳", label: "Parcours" },
    { k: "sac", ico: "🎒", label: "Mon sac" },
    { k: "reglages", ico: "⚙️", label: "Réglages" },
  ];
  html += '<div class="tiles">' + PTABS.map(function (t) {
    return '<button class="tile' + (curTab === t.k ? " on" : "") + '" data-action="profil-tab" data-v="' + t.k + '"><span class="tile-ico">' + t.ico + "</span>" + t.label + "</button>";
  }).join("") + "</div>";

  if (curTab === "profil") {
  html += '<div class="actions-row" style="margin:0 0 14px">' +
    '<button class="btn btn-ghost btn-block" data-action="edit-profile">' + ico("user") + " Modifier le profil</button></div>";
  /* XP & niveau — progression centrale du joueur */
  if (SHOW_REWARDS) {
  var xpT = xpTotalOf(state.me);
  var lvl = xpLevelOf(xpT);
  var nx = xpNextLevel(xpT);
  var xpPct = nx ? Math.round(((xpT - lvl.min) / (nx.min - lvl.min)) * 100) : 100;
  var xpLogAll = (state.xpLog || []).slice().reverse();
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">⭐ Niveau & XP<span class="card-hint">' + lvl.emoji + " " + lvl.name + '</span></div>' +
    '<div class="player-sub" style="margin-bottom:6px"><b>' + xpT + " XP</b>" + (nx ? " · prochain niveau : " + nx.emoji + " " + nx.name + " à " + nx.min + " XP" : " · niveau maximum atteint !") + "</div>" +
    pbarHtml(xpPct) +
    (xpMultActive()
      ? '<div class="player-sub" style="margin-top:6px">✨ Multiplicateur ×2 actif · ' + state.xpMult.uses + " utilisation(s) restante(s)</div>"
      : (xpTotalOf(state.me) >= XP_LEVELS[2].min
        ? '<button class="btn btn-ghost btn-sm" style="margin-top:8px" data-action="xp-mult">✨ Activer un multiplicateur ×2 (24 h, 10 attributions)</button>'
        : '<div class="player-sub" style="margin-top:6px">✨ Multiplicateur ×2 débloquable au niveau ' + XP_LEVELS[2].name + "</div>")) +
    '<div style="margin-top:10px"><button class="btn btn-ghost btn-sm" data-action="toggle-xp-journal">' + (uiState.xpJournal ? "Masquer le journal" : "📜 Journal des XP") + "</button></div></div>";
  if (uiState.xpJournal) {
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">📜 Journal des XP<span class="card-hint">' + xpLogAll.length + " opération(s)</span></div>";
    if (!xpLogAll.length) html += '<div class="player-sub">Aucune opération pour le moment — enregistre une partie pour lancer ta progression !</div>';
    xpLogAll.slice(0, 30).forEach(function (e) {
      html += '<div class="rank-row"><div class="rank-num">' + (e.delta > 0 ? "+" : "") + e.delta + '</div><div class="player-who"><div class="player-name">' + (XP_SOURCE_LABELS[e.source] || e.source) + '</div><div class="player-sub">' + esc(e.reason || "") + " · " + new Date(e.date).toLocaleDateString("fr-FR") + (e.status !== "ok" ? " · <b>" + e.status + "</b>" : "") + "</div></div></div>";
    });
    html += "</div>";
  }

  }

  var myNotes = (state.proNotes || []).filter(function (n) { return n.aboutId === state.me; }).sort(function (a, b) { return b.date - a.date; });
  if (myNotes.length) {
    html += sectionTitle(" Notes de mon pro");
    html += '<div class="card list-card">';
    myNotes.slice(0, 6).forEach(function (n) { html += noteRowHtml(n, false); });
    html += "</div>";
  }


  var myRoundsAll = state.rounds.filter(function (r) { return r.userId === state.me; });
  if (myRoundsAll.length) {
    var sortedR = myRoundsAll.slice().sort(function (a, b) { return a.date - b.date; });
    var first5 = sortedR.slice(0, 5), last5 = sortedR.slice(-5);
    var avgVp = function (arr) { var t = 0; arr.forEach(function (r) { t += roundSummary(r).vsPar; }); return t / arr.length; };
    var e0 = avgVp(first5), e1 = avgVp(last5);
    var trend = e1 < e0 - 0.3 ? "📉 en amélioration" : e1 > e0 + 0.3 ? "📈 à travailler" : "➡️ stable";
    var fdm = fmtDayMonth(sortedR[0].date);
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Ton évolution</div>' +
      '<div class="player-sub" style="line-height:1.6">Première partie le <b>' + fdm.day + " " + fdm.month + "</b> · " + sortedR.length + " parties depuis" +
      (me.createdAt ? " · membre depuis le " + new Date(me.createdAt).toLocaleDateString("fr-FR") : "") + "</div>" +
      '<div class="player-sub" style="line-height:1.6">vs par : ' + signed(e0) + " (début) → " + signed(e1) + " (récent) " + trend + "</div></div>";
  }
  } else if (curTab === "recompenses" && !SHOW_REWARDS) {
  html += '<div class="card empty"><div class="e-ico">🏗️</div><div class="e-title">Le trophée est encore chez le graveur</div>' +
    '<div class="e-sub">Il a mal orthographié « birdie » trois fois. Les badges et les récompenses arrivent bientôt. En attendant, entraîne ton putting : on compte sur toi.</div></div>';
  } else if (curTab === "recompenses") {
  html += '<div class="actions-row" style="margin:0 0 14px"><button class="btn btn-ghost btn-block" data-action="trophies-open">🏆 Armoire à trophées</button></div>';
  var myRoundsAll = state.rounds.filter(function (r) { return r.userId === state.me; });
  if (myRoundsAll.length) {
    var badges = evaluateBadges(aggregateStats(myRoundsAll));
    var earnedN = badges.filter(function (b) { return b.earned; }).length;
    html += sectionTitle("Mérites", '<span style="font-size:11.5px;color:var(--ink-faint)">' + earnedN + "/" + badges.length + "</span>");
    html += '<div class="badge-grid">';
    badges.forEach(function (b) {
      html += '<div class="badge ' + (b.earned ? "earned" : "locked") + '"><div class="b-emoji">' + b.emoji + '</div><div class="b-name">' + esc(b.name) + '</div><div class="b-desc">' + esc(b.desc) + "</div>" +
        (b.earned ? '<button class="badge-feat ' + (me.featuredBadge === b.key ? "on" : "") + '" data-action="badge-feature" data-key="' + b.key + '">' + (me.featuredBadge === b.key ? "★ Affichée" : "Afficher à côté de mon pseudo") + "</button>" : "") + "</div>";
    });
    html += "</div>";
  }

  if (myRoundsAll.length) html += badgesSectionHtml(myRoundsAll);

  /* Parrainage : code à partager, filleuls et distinctions */
  ensureSponsorCode(me);
  var myFilleuls = (state.sponsorships || []).filter(function (sp) { return sp.sponsorId === state.me; });
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🤝 Parrainage<span class="card-hint">' + validatedSponsorCount(state.me) + " validé(s)</span></div>" +
    '<div class="player-sub">Partage ton code : ton ami le saisit à l\u2019inscription ; le parrainage est validé quand il enregistre sa première partie (dans les 90 jours). +50 XP par filleul validé, et des distinctions à 1, 5, 25 et 50 filleuls.</div>' +
    '<div style="margin:8px 0"><b style="font-size:16px;letter-spacing:1px">' + me.sponsorCode + "</b> <button class=\"btn btn-ghost btn-sm\" data-action=\"parrain-copy\">Copier</button></div>";
  if (myFilleuls.length) {
    html += '<div class="divider"></div>';
    myFilleuls.forEach(function (sp) {
      var fl = playerById(sp.filleulId);
      html += '<div class="rank-row"><div class="rank-num">🤝</div><div class="player-who"><div class="player-name">' + esc(fl ? fl.name : "Joueur") + '</div><div class="player-sub">' +
        (sp.status === "validated" ? "validé ✓" : sp.status === "pending" ? "en attente de sa première partie" : sp.status) + "</div></div></div>";
    });
  }
  PARRAIN_PALIERS.forEach(function (pal) {
    if (state.progressKeys[pal.key]) html += '<div class="player-sub">' + pal.emoji + " <b>" + pal.name + "</b></div>";
  });
  html += "</div>";

  } else if (curTab === "parcours") {
  var allCourses = coursesSorted();
  var courseQ = (uiState.courseQuery || "").trim().toLowerCase();
  var shownCourses = courseQ ? allCourses.filter(function (c) {
    return (c.name || "").toLowerCase().indexOf(courseQ) !== -1 || (c.city || "").toLowerCase().indexOf(courseQ) !== -1 || (c.country || "").toLowerCase().indexOf(courseQ) !== -1;
  }) : allCourses;
  html += sectionTitle("Mes parcours", '<span style="font-size:11.5px;color:var(--ink-faint)">' + allCourses.length + " parcours</span>");
  html += '<div class="searchbar">' + ico("search") + '<input id="courseSearch" type="text" placeholder="Rechercher un parcours (nom, ville, pays)…" value="' + esc(uiState.courseQuery || "") + '" data-action-input="course-search"></div>';
  html += '<div class="card list-card">';
  if (!shownCourses.length) html += '<div class="empty" style="padding:12px 14px"><div class="e-sub">Aucun parcours ne correspond à « ' + esc(uiState.courseQuery || "") + " ». Tu peux l'ajouter avec le bouton ci-dessous.</div></div>";
  shownCourses.forEach(function (c, i) {
    if (i) html += '<div class="divider"></div>';
    html += '<div class="friend-card">' +
      '<div class="course-ico">' + ico("flag") + "</div>" +
      '<div class="friend-info"><div class="player-name">' + esc(c.name) + (c.custom ? ' <span class="pill">perso</span>' : "") + (isFav(c.id) ? ' <span class="pill">★</span>' : "") + '</div>' +
      '<div class="player-sub">Par ' + coursePar(c) + " · " + c.pars.length + " trous" + (c.cr ? " · CR " + c.cr + " / Slope " + c.slope : "") + "</div>" +
      '<div class="player-sub">' + (c.city ? esc(c.city) : "") + "</div></div>" +
      '<div class="friend-actions">' +
      '<button class="iconbtn fav ' + (isFav(c.id) ? "on" : "") + '" style="width:32px;height:32px;font-size:16px" title="Favori" data-action="fav-toggle" data-id="' + c.id + '">' + (isFav(c.id) ? "★" : "☆") + "</button>" +
      (c.custom ? '<button class="iconbtn" style="width:32px;height:32px" title="Supprimer" data-action="course-delete" data-id="' + c.id + '">' + ico("trash") + "</button>" : "") +
      (isAdmin() ? '<button class="iconbtn" style="width:32px;height:32px" title="Modifier la fiche (admin)" data-action="course-edit-open" data-id="' + c.id + '">✏️</button>' : "") +
      (!isAdmin() ? '<button class="iconbtn" style="width:32px;height:32px" title="Demander une correction" data-action="course-request-open" data-id="' + c.id + '">📝</button>' : "") +
      "</div></div>";
  });
  var pendingReqs = (state.courseRequests || []).filter(function (q) { return q.status === "pending"; });
  if (isAdmin() && pendingReqs.length) {
    html += '<div class="card" style="margin:12px 0"><div class="card-title">📝 Demandes de correction<span class="card-hint">' + pendingReqs.length + " en attente</span></div>";
    pendingReqs.forEach(function (q) {
      var cc = courseById(q.courseId);
      var who = playerById(q.by);
      html += '<div class="req-row"><div class="player-who"><div class="player-name">' + esc(cc ? cc.name : "?") + " \u2014 " + esc(q.field) + (q.hole ? " (trou " + q.hole + ")" : "") + "</div>" +
        '<div class="player-sub">' + (q.wrong ? "Actuel : " + esc(q.wrong) + " \u00b7 " : "") + "Propos\u00e9 : <b>" + esc(q.proposed) + "</b>" + (q.comment ? " \u00b7 " + esc(q.comment) : "") + " \u00b7 par " + esc(who.name) + "</div></div>" +
        '<div class="friend-actions"><button class="btn btn-ghost btn-sm" data-action="course-request-accept" data-id="' + q.id + '">Accepter</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="course-request-refuse" data-id="' + q.id + '">Refuser</button></div></div>';
    });
    html += "</div>";
  }
  var myReqs = (state.courseRequests || []).filter(function (q) { return q.by === state.me; });
  if (myReqs.length) {
    html += '<div class="note" style="margin:8px 4px">Tes demandes de correction : ' + myReqs.map(function (q) {
      return esc((courseById(q.courseId) || {}).name || "?") + " (" + (q.status === "pending" ? "en attente" : q.status === "accepted" ? "accept\u00e9e \u2713" : "refus\u00e9e") + ")";
    }).join(" \u00b7 ") + "</div>";
  }
  html += '</div><button class="btn btn-ghost btn-block" style="margin-top:10px;margin-bottom:6px" data-action="add-course">＋ Ajouter un parcours</button>';

  } else if (curTab === "sac") {
  /* Mon sac de golf */
  if (!state.sac) state.sac = [];
  var SAC_PRESETS = ["Driver 🚀", "Bois 3 🌳", "Bois 5 🌳", "Hybride 🔀", "Fer 4", "Fer 5", "Fer 6", "Fer 7", "Fer 8", "Fer 9", "PW", "GW", "SW 🏖️", "LW", "Putter 🎯"];
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🎒 Mon sac de golf<span class="card-hint">' + state.sac.length + " club(s)</span></div>";
  if (state.sac.length) {
    html += '<div class="chips" style="margin-bottom:8px">';
    state.sac.forEach(function (cl) {
      html += '<span class="chip active">' + esc(cl.name) + ' <b data-action="sac-del" data-id="' + cl.id + '" style="cursor:pointer">✕</b></span>';
    });
    html += "</div>";
  } else html += '<div class="player-sub" style="margin-bottom:8px">Ton sac est vide — ajoute tes clubs pour personnaliser ton vestiaire.</div>';
  html += '<div class="chips" style="margin-bottom:8px">';
  SAC_PRESETS.forEach(function (n) {
    var already = state.sac.some(function (cl) { return cl.name === n; });
    if (!already) html += '<button class="chip" data-action="sac-add" data-v="' + esc(n) + '">+ ' + esc(n) + "</button>";
  });
  html += "</div>";
  html += '<div style="display:flex;gap:8px"><input id="sacName" type="text" placeholder="Club personnalisé (ex : Wedge 60°)" style="flex:1"><button class="btn btn-ghost btn-sm" data-action="sac-addcustom">Ajouter</button></div></div>';

  } else {
  if (state.auth && state.auth.mode === "account") {
    html += '<div style="margin:0 2px 14px"><button class="btn btn-danger btn-sm" data-action="auth-logout">Se déconnecter</button></div>';
  }

  var defType = (state.settings && state.settings.defaultType) || "amical";
  var typeLabels = { amical: "Amical", competition: "Compétition", matchplay: "Match-play" };
  html += sectionTitle("Réglages");
  html += '<div class="card">' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Notifications</div><div class="player-sub">Défis, demandes de partie et réactions</div></div>' +
    '<div class="switch ' + (state.settings.notifsEnabled ? "on" : "") + '" data-action="toggle-notifs"></div></div>' +
    '<div class="divider" style="margin:8px 2px"></div>' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Exploits des amis</div><div class="player-sub">Badges, objectifs et r\u00e9ussites de tes partenaires</div></div>' +
    '<div class="switch ' + (state.settings.socialNotifs !== false ? "on" : "") + '" data-action="toggle-social"></div></div>' +
    '<div class="divider" style="margin:8px 2px"></div>' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Badges &amp; niveau</div><div class="player-sub">Nouveaux badges, distinctions et XP</div></div>' +
    '<div class="switch ' + (!(state.settings.notifPrefs && state.settings.notifPrefs.badge === false) ? "on" : "") + '" data-action="notif-pref" data-t="badge"></div></div>' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Pronostics</div><div class="player-sub">Résultats et rappels de pronostics</div></div>' +
    '<div class="switch ' + (!(state.settings.notifPrefs && state.settings.notifPrefs.prono === false) ? "on" : "") + '" data-action="notif-pref" data-t="prono"></div></div>' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Parrainage</div><div class="player-sub">Validations et distinctions de parrain</div></div>' +
    '<div class="switch ' + (!(state.settings.notifPrefs && state.settings.notifPrefs.parrain === false) ? "on" : "") + '" data-action="notif-pref" data-t="parrain"></div></div>' +
    '<div class="divider" style="margin:8px 2px"></div>' +
    '<div style="padding:8px 2px 6px">' +
    '<div class="player-name" style="margin-bottom:2px">Format de partie par défaut</div>' +
    '<div class="player-sub" style="margin-bottom:8px">Préselectionné à chaque nouveau départ</div>' +
    '<div class="chips">';
  Object.keys(typeLabels).forEach(function (t) {
    html += '<button class="chip ' + (defType === t ? "active" : "") + '" data-action="set-default-type" data-t="' + t + '">' + typeLabels[t] + "</button>";
  });
  html += '</div></div>' +
    '<div class="divider" style="margin:8px 2px"></div>' +
    '<div style="padding:10px 2px 4px"><button class="btn btn-danger btn-sm btn-block" data-action="reset-demo">Réinitialiser les données de démonstration</button></div>' +
    "</div>";
  return html;
}  return html;
}


/* Libellé d'un résultat match-play, net si des coups rendus sont appliqués */
/* Table des coups reçus totaux d'une carte enregistrée (4 emplacements) */
function roundCrsArr(r, course) {
  if (r.crs) return [r.crs.me || 0, r.crs.part || 0, r.crs.opp || 0, r.crs.opp2 || 0];
  var opp = r.oppId ? playerById(r.oppId) : null;
  var tot = function (idx) { var t = 0; for (var h = 0; h < course.pars.length; h++) t += strokesReceived(idx, course, h); return t; };
  var idxMe = r.index !== undefined ? r.index : 0;
  return [tot(idxMe), 0, tot(opp ? opp.index : idxMe), 0];
}

/* Coups reçus Le Loup : par joueur (moi + 3 partenaires), selon les index et les boules de départ */
function roundWolfRecv(r, course) {
  if (!r.wolfNet) return null;
  var mk = function (pid) {
    var p = pid ? playerById(pid) : null;
    return course.pars.map(function (_, h) { return p ? strokesReceived(p.index, course, h) : 0; });
  };
  return { me: mk(r.userId), p1: mk(r.partnerId), p2: mk(r.opp2Id), p3: mk(r.p3Id) };
}

/* Coups reçus par joueur et par trou (0 partout hors mode net) */
function roundRecvArrays(r, course) {
  var n = course.pars.length, zero = [], i;
  for (i = 0; i < n; i++) zero.push(0);
  var crs = roundCrsArr(r, course);
  if (!r.net) return { me: zero, part: zero, opp: zero, opp2: zero };
  if (r.team === "fourball" && r.partnerScores && r.opp2Scores) {
    var rs = groupReceivers(crs, course, r.netPct);
    return { me: rs[0], part: rs[1], opp: rs[2], opp2: rs[3] };
  }
  var nr = netReceiversTotals(crs[0], crs[2], course, r.netPct);
  return { me: nr.a, part: zero, opp: nr.b, opp2: zero };
}

/* Affichage d'un score saisi : 0 = croix (trou non terminé) */
function xLbl(v) { return (!v || v < 1) ? "X" : String(v); }

/* Libellé d'un résultat de match saisi en mode rapide (ex : « Hervy gagne 3&2 ») */
function quickLabelFor(r) {
  var q = r.quick || {};
  var meQ = playerById(r.userId);
  var oppQ = r.oppId ? playerById(r.oppId) : null;
  var scQ = q.score ? " " + q.score : "";
  if (q.winner === "opp") return (oppQ ? oppQ.name.split(" ")[0] : "L'adversaire") + " gagne" + scQ;
  if (q.winner === "even") return "Égalité" + (q.score ? " (" + q.score + ")" : "");
  return (meQ ? meQ.name.split(" ")[0] : "Tu") + " gagne" + scQ;
}

/* Libellé général d'un match enregistré : « Hervy gagne 5&4 », « Pierre gagne 2 up », « Égalité (net) »… */
/* Formules de groupe enregistrées : slots présents, ids et cartes */
function grpPlayersOf(r) {
  var ids = [r.userId, r.partnerId, r.opp2Id, r.p3Id];
  var arrs = [r.scores, r.partnerScores, r.opp2Scores, r.p3Scores];
  var out = { ids: [], arrs: [], slots: [] };
  ["me", "p1", "p2", "p3"].forEach(function (sl, i) {
    if (ids[i] && arrs[i]) { out.ids.push(ids[i]); out.arrs.push(arrs[i]); out.slots.push(sl); }
  });
  return out;
}
function grpRecvOf(r, course) {
  if (r.grpNet === false) return null;
  var g = grpPlayersOf(r);
  var recs = {};
  g.slots.forEach(function (sl, i) {
    var p = playerById(g.ids[i]);
    recs[sl] = p ? course.pars.map(function (_, h) { return strokesReceived(p.index, course, h); }) : null;
  });
  return recs;
}
/* Résultats recalculés d'une formule de groupe enregistrée */
function grpComputeR(r, course) {
  var g = grpPlayersOf(r);
  var recs = grpRecvOf(r, course);
  var res = { ids: g.ids, slots: g.slots, tot: null, kind: r.team };
  if (r.team === "lapin") res.tot = lapinPoints(g.arrs, recs).tot;
  else if (r.team === "skins") res.tot = skinsPoints(g.arrs, recs, r.skinsClose === "share" ? "share" : "none").tot;
  else if (r.team === "shamble") {
    var rk = ["me", "p1", "p2", "p3"], t = 0, per = [];
    course.pars.forEach(function (par, h) {
      t += shambleHole(g.arrs.map(function (a) { return a[h]; }),
        g.arrs.map(function (_, i) { return recs && recs[rk[i]] ? recs[rk[i]][h] : 0; }),
        Math.min(r.shamRetain || 2, g.arrs.length), par);
      per.push(t);
    });
    res.tot = [t];
    res.perHole = per;
  }
  else if (r.team === "banquier") {
    var bq = banquierSimulate(g.arrs, recs, { reserve: r.banqReserve || 100, stake: r.banqStake || 1, banker0: r.banqBanker0 || "me", doubles: r.banqDoubles || {} });
    res.tot = g.slots.map(function (sl) { return bq.balances[sl]; });
    res.bq = bq;
  }
  return res;
}

function matchLabelFor(r) {
  if (r.quick) return quickLabelFor(r);
  var course = courseById(r.courseId);
  if ((r.team === "chouette" || r.team === "leloup") && r.partnerScores && r.opp2Scores) {
    var isDolC = r.team === "leloup";
    var pResC = isDolC
      ? wolfPoints({ me: r.scores, p1: r.partnerScores, p2: r.opp2Scores, p3: r.p3Scores || [] }, r.wolfTeams || [], roundWolfRecv(r, course))
      : chouettePoints(r.scores, r.partnerScores, r.opp2Scores);
    var idsC = [r.userId, r.partnerId, r.opp2Id].concat(isDolC && r.p3Id ? [r.p3Id] : []);
    var winC = 0;
    for (var wci = 1; wci < pResC.tot.length; wci++) if (pResC.tot[wci] > pResC.tot[winC]) winC = wci;
    var tieTopC = pResC.tot.filter(function (t) { return t === pResC.tot[winC]; }).length > 1;
    var wNameC = playerById(idsC[winC]);
    if (tieTopC) return (isDolC ? "Le Loup" : "Chouette") + " : égalité à " + pResC.tot[winC] + " pts";
    return (wNameC ? wNameC.name.split(" ")[0] : "Vainqueur") + " gagne " + (isDolC ? "le Loup" : "la chouette") + " (" + pResC.tot[winC] + " pts)";
  }  if (["lapin", "skins", "banquier", "shamble"].indexOf(r.team) !== -1 && r.scores) {
    var nmM = r.team === "lapin" ? "Le Lapin" : r.team === "skins" ? "Skin Game" : r.team === "banquier" ? "Banquier" : "Shamble";
    if (r.team === "shamble") {
      var gSh = grpComputeR(r, course);
      return nmM + " : total équipe " + (gSh.tot && gSh.tot.length ? gSh.tot[0] : "—");
    }
    var gResM = grpComputeR(r, course);
    if (!gResM.tot || !gResM.tot.length) return nmM;
    var winM = 0;
    for (var wmi = 1; wmi < gResM.tot.length; wmi++) if (gResM.tot[wmi] > gResM.tot[winM]) winM = wmi;
    var tieM = gResM.tot.filter(function (t) { return t === gResM.tot[winM]; }).length > 1;
    var wNameM = playerById(gResM.ids[winM]);
    var unitM = r.team === "banquier" ? " pts" : r.team === "skins" ? " skins" : " pts";
    if (tieM) return nmM + " : égalité à " + gResM.tot[winM] + unitM;
    return (wNameM ? wNameM.name.split(" ")[0] : "Vainqueur") + " gagne " + nmM + " (" + gResM.tot[winM] + unitM + ")";
  }
  if (r.type === "doublebogey" && r.scores) {
    var crsDb = courseById(r.courseId);
    var recsDb = crsDb ? crsDb.pars.map(function (_, h) { return strokesReceived(playerById(r.userId).index, crsDb, h); }) : null;
    var dbM = dblBogeyAdj(r.scores, crsDb.pars, recsDb);
    return "Double Bogey Net : " + dbM.total + " (brut " + dbM.grossTotal + ")";
  }

  var mp = matchPlayHoles({ team: r.team || "solo", scores: r.scores, partnerScores: r.partnerScores, oppScores: r.oppScores, opp2Scores: r.opp2Scores, crs: roundCrsArr(r, course), pct: r.netPct, net: !!r.net, course: course });
  var m = matchScoreLabel(mp.a, mp.b);
  var me = playerById(r.userId);
  var opp = r.oppId ? playerById(r.oppId) : null;
  var suffix = r.net ? " (net)" : "";
  if (m.lead > 0) return (me ? me.name.split(" ")[0] : "Tu") + " gagne " + m.txt + suffix;
  if (m.lead < 0) return (opp ? opp.name.split(" ")[0] : "L'adversaire") + " gagne " + m.txt + suffix;
  return "Égalité" + suffix;
}

function roundTypeLabel(r) {
  if (r.team === "chouette" || r.type === "chouette") return "Chouette";
  if (r.team === "leloup" || r.type === "leloup") return "Le Loup";
  if (r.team === "lapin" || r.type === "lapin") return "Le Lapin";
  if (r.team === "skins" || r.type === "skins") return "Skin Game";
  if (r.team === "banquier" || r.type === "banquier") return "Banquier";
  if (r.team === "shamble" || r.type === "shamble") return "Shamble";
  if (r.type === "doublebogey") return "Double Bogey Net";
  if (r.type === "competition") return "Compétition";
  if (r.type === "matchplay") {
    if (r.team === "chouette") return "Chouette";
    if (r.team === "foursome") return "Foursome" + (r.foursomeMode === "stroke" ? " Stroke" : "");
    if (r.team === "fourball") return "4 Balles";
    return "Match-play";
  }
  return "Amical";
}

function roundItemHtml(r) {
  var s = roundSummary(r);
  var d = fmtDayMonth(r.date);
  var typeLabel = roundTypeLabel(r);
  var isGrpR = ["chouette", "leloup", "lapin", "skins", "banquier", "shamble"].indexOf(r.team) !== -1;
  var sub = '<span class="pill ' + (r.type === "competition" ? "comp" : (r.type === "matchplay" || isGrpR) ? "match" : "") + '">' + typeLabel + "</span>" + (r.planned ? ' <span class="pill">à venir</span>' : r.noCard ? " partie sans carte" : " " + s.points + " pts");
  if (r.name) sub = esc(s.course.name) + " · " + sub;
  if ((r.type === "matchplay" && (r.quick || r.oppScores)) || (isGrpR && r.scores && !r.planned)) {
    sub += " \u00b7 " + matchLabelFor(r);
  }
  if (r.mood !== null && r.mood !== undefined && MOOD_EMOJIS[r.mood]) sub += " " + MOOD_EMOJIS[r.mood];
  return '<div class="round-item">' +
    '<div class="round-date"><span class="d">' + d.day + '</span><span class="m">' + d.month + "</span></div>" +
    '<div class="round-info" data-action="round-open" data-id="' + r.id + '" style="cursor:pointer"><div class="round-course">' + esc(r.name || s.course.name) + '</div>' +
    '<div class="round-sub">' + sub + '</div><div class="round-more">Voir le détail ›</div></div>' +
    '<div class="round-score"><div class="rs">' + (r.planned ? "\ud83d\udce8" : s.pickups ? s.adj + " <small>ajusté (" + vsParLabel(s.vsParAdj) + ")</small>" : s.gross + " <small>(" + vsParLabel(s.vsPar) + ")</small>") + "</div></div>" +
    '<button class="iconbtn" style="width:32px;height:32px" title="Supprimer" data-action="round-delete" data-id="' + r.id + '">' + ico("trash") + "</button>" +
    "</div>";
}

/* ---------- ARMOIRE À TROPHÉES (Vestiaire) ---------- */
function viewTrophies() {
  var html = '<div class="backbar"><button class="btn-back" data-action="trophies-back">' + ico("back") + "</button>" +
    "<h2>Armoire à trophées</h2></div>";
  if (BADGES_LOCKED) html += '<div class="card" style="margin-bottom:12px;border-style:dashed"><div class="card-title">🧪 Version d’essai</div><div class="player-sub">Les badges sont présentés en <b>aperçu</b> : survole ou appuie sur un badge pour lire sa condition. Ils seront <b>déblocables dans une prochaine version</b> — en attendant, joue et garde ton historique : tout comptera !</div></div>';

  /* Navigation de section : sauter directement à une collection */
  html += '<div class="secnav">' + [["tg-merites", "🏅 Mérites"], ["tg-legendes", "⭐ Légendes"], ["tg-grandes", "💎 Grandes"], ["tg-cinema", "🎬 Cinéma"], ["tg-communaute", "🤝 Communauté"], ["tg-voyage", "✈️ Voyage"], ["tg-gen", "👨‍👩‍👧 Générations"], ["tg-idx", "📉 Index"]].map(function (c) {
    return '<button class="chip" data-action="scroll-to" data-target="' + c[0] + '">' + c[1] + "</button>";
  }).join("") + "</div>";

  /* Compétitions gagnées (saisies par le joueur) */
  var trophies = (state.trophies || []).slice().sort(function (a, b) { return b.date - a.date; });
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🏆 Compétitions gagnées<span class="card-hint">' + trophies.length + " trophée" + (trophies.length > 1 ? "s" : "") + "</span></div>";
  if (!trophies.length) {
    html += '<div class="empty"><div class="e-ico">🏆</div><div class="e-title">Aucun trophée pour le moment</div><div class="e-sub">Ajoute tes victoires en compétition : en brut (score brut ajusté) ou en net (avec coups reçus).</div></div>';
  }
  trophies.forEach(function (t) {
    html += '<div class="trophy-row"><div class="tr-ico">🏆</div>' +
      '<div class="tr-main"><div class="tr-name">' + esc(t.name) + "</div>" +
      '<div class="tr-sub">' + new Date(t.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " · " + (t.net ? "Victoire en net" : "Victoire en brut") + "</div></div>" +
      '<button class="tr-del" data-action="trophy-del" data-id="' + t.id + '" title="Retirer">✕</button></div>';
  });
  if (uiState.trForm) {
    /* conserver les valeurs saisies quand un chip (Brut/Net) relance le rendu */
    var trCurName = "", trCurDate = todayISO();
    var trNEl = document.getElementById("trName"); if (trNEl) trCurName = trNEl.value;
    var trDEl = document.getElementById("trDate"); if (trDEl && trDEl.value) trCurDate = trDEl.value;
    html += '<div class="form-grid" style="margin-top:10px">' +
      '<div class="field"><label>Nom de la compétition</label><input id="trName" value="' + esc(trCurName) + '" placeholder="Ex. Grand Prix du club"></div>' +
      '<div class="field"><label>Date</label><input type="date" id="trDate" value="' + trCurDate + '"></div>' +
      '<div class="field"><label>Formule du gain</label><div class="chips">' +
      '<button class="chip' + (uiState.trNet ? "" : " active") + '" data-action="trophy-format" data-v="brut">Brut</button>' +
      '<button class="chip' + (uiState.trNet ? " active" : "") + '" data-action="trophy-format" data-v="net">Net</button></div></div>' +
      '<button class="btn btn-primary btn-block" data-action="trophy-save">Ajouter le trophée 🏆</button></div>';
  } else {
    html += '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="trophy-form">+ Ajouter un trophée</button>';
  }
  html += "</div>";

  /* Tous les badges acquis, en grille */
  var myRoundsAll = state.rounds.filter(function (r) { return r.userId === state.me; });
  var merites = evaluateBadges(aggregateStats(myRoundsAll)).filter(function (b) { return b.earned; });
  var progKeys = Object.keys(state.progressKeys || {});
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🎖️ Mes badges<span class="card-hint">' + (merites.length + progKeys.length) + " acquis</span></div>";
  if (!merites.length && !progKeys.length) {
    html += '<div class="empty"><div class="e-ico">🎖️</div><div class="e-title">Aucun badge acquis</div><div class="e-sub">Joue des parties pour remplir ton armoire !</div></div>';
  }
  if (merites.length) {
    html += '<div class="tg-lbl" id="tg-merites">Mérites</div><div class="trophy-grid">';
    merites.forEach(function (b) {
      html += '<button class="t-badge' + (BADGES_LOCKED ? " locked" : "") + '" data-action="badge-info" data-kind="merite" data-key="' + b.key + '" data-tip="' + esc(b.desc) + '"><span class="tb-emoji">' + b.emoji + '</span><span class="tb-name">' + esc(b.name) + "</span></button>";
    });
    html += "</div>";
  }
  if (progKeys.length) {
    html += '<div class="tg-lbl">Progression</div><div class="trophy-grid">';
    progKeys.forEach(function (k) {
      var info = progressBadgeInfo(k);
      html += '<button class="t-badge' + (BADGES_LOCKED ? " locked" : "") + '" data-action="badge-info" data-kind="prog" data-key="' + k + '" data-tip="' + esc(info.sub) + '"><span class="tb-emoji">' + info.emoji + '</span><span class="tb-name">' + esc(info.name) + "</span></button>";
    });
    html += "</div>";
  }
    var legEarned = legendsEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl" id="tg-legendes">L\u00e9gendes du Golf (' + legEarned.length + "/" + LEGENDS.length + ')</div><div class="trophy-grid">';
  LEGENDS.forEach(function (lg) {
    var got = legEarned.indexOf(lg.key) !== -1 || !!(state.progressKeys && state.progressKeys["legende-" + lg.key]);
    html += '<button class="t-badge' + (got && !BADGES_LOCKED ? "" : " locked") + '" data-action="badge-info" data-kind="legende" data-key="' + lg.key + '" data-tip="' + esc(lg.player + " (" + lg.years + ") \u00b7 " + lg.country + " \u00b7 " + lg.majors + " majeurs \u2014 " + lg.cond) + '"><span class="tb-emoji">' + lg.emoji + '</span><span class="tb-name">' + esc(lg.name) + "</span></button>";
  });
  html += "</div>";
  /* --- Grilles de collections (helper commun) --- */
  var collectionGridHtml = function (badges, earned, kind, tipFn) {
    var h = '<div class="trophy-grid">';
    badges.forEach(function (b) {
      var got = earned.indexOf(b.key) !== -1 || !!(state.progressKeys && state.progressKeys[kind + "-" + b.key]);
      h += '<button class="t-badge' + (got && !BADGES_LOCKED ? "" : " locked") + (b.tier ? " g-" + b.tier : "") + '" data-action="badge-info" data-kind="' + kind + '" data-key="' + b.key + '" data-tip="' + esc(tipFn(b)) + '"><span class="tb-emoji">' + b.emoji + '</span><span class="tb-name">' + esc(b.name) + "</span></button>";
    });
    return h + "</div>";
  };
  var greatsEarned = greatsEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl" id="tg-grandes">💎 Grandes Légendes du Golf (' + greatsEarned.length + "/" + GREATS.length + ')<span class="rar-legend">championnats de groupe à 15 joueurs et plus · ' + RARITY.rare.emoji + " rare · " + RARITY.epique.emoji + " épique · " + RARITY.legendaire.emoji + " légendaire · " + RARITY.mythique.emoji + " mythique</span></div>";
  html += collectionGridHtml(GREATS, greatsEarned, "greats", function (b) { return RARITY[b.tier].label + " · " + b.player + " — " + b.cond; });
  var popEarned = popEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl" id="tg-cinema">Cinéma & Jeux vidéo (' + popEarned.length + "/" + POP_BADGES.length + ')</div><div class="trophy-grid">';
  POP_BADGES.forEach(function (b) {
    var got = popEarned.indexOf(b.key) !== -1 || !!(state.progressKeys && state.progressKeys["pop-" + b.key]);
    html += '<button class="t-badge' + (got && !BADGES_LOCKED ? "" : " locked") + '" data-action="badge-info" data-kind="pop" data-key="' + b.key + '" data-tip="' + esc(b.film + " — " + b.cond) + '"><span class="tb-emoji">' + b.emoji + '</span><span class="tb-name">' + esc(b.name) + "</span></button>";
  });
  html += "</div>";
  var socialEarned = socialEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl" id="tg-communaute">🤝 Esprit de communauté (' + socialEarned.length + "/" + SOCIAL_BADGES.length + ')</div>';
  html += collectionGridHtml(SOCIAL_BADGES, socialEarned, "social", function (b) { return b.desc; });
  var datesEarned = datesEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl">📅 Dates spéciales (' + datesEarned.length + "/" + DATE_BADGES.length + ')</div>';
  html += collectionGridHtml(DATE_BADGES, datesEarned, "dates", function (b) { return b.desc; });
  var volumeEarned = volumeEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl">🏁 Grands volumes (' + volumeEarned.length + "/" + VOLUME_BADGES.length + ')</div>';
  html += collectionGridHtml(VOLUME_BADGES, volumeEarned, "volume", function (b) { return b.desc; });
  var formatsEarned = formatsEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl">⛳ Formules amicales (' + formatsEarned.length + "/" + FORMAT_BADGES.length + ')</div>';
  html += collectionGridHtml(FORMAT_BADGES, formatsEarned, "formats", function (b) { return b.desc; });
  var voyageEarned = voyageEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl" id="tg-voyage">✈️ Grand voyageur (' + voyageEarned.length + "/" + VOYAGE_BADGES.length + ')</div>';
  html += collectionGridHtml(VOYAGE_BADGES, voyageEarned, "voyage", function (b) { return b.desc; });
  var genEarned = genEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl" id="tg-gen">👨‍👩‍👧 Générations (' + genEarned.length + "/" + GEN_BADGES.length + ')</div>';
  html += collectionGridHtml(GEN_BADGES, genEarned, "gen", function (b) { return b.desc; });
  var idxEarned = idxEarnedKeys(myRoundsAll);
  html += '<div class="tg-lbl" id="tg-idx">📉 Progression d’index (sur la confiance) (' + idxEarned.length + "/" + IDXP_BADGES.length + ')</div>';
  html += collectionGridHtml(IDXP_BADGES, idxEarned, "idx", function (b) { return b.desc; });
html += "</div>";
  return html;
}


/* ---------- DÉTAIL D'UNE CARTE DE SCORE (Carnet > Cartes) ---------- */
function viewRound() {
  var r = state.rounds.filter(function (x) { return x.id === uiState.roundId; })[0];
  if (!r) { currentView = "stats"; uiState.statsTab = "cartes"; return viewStats(); }
  var course = courseById(r.courseId);
  var player = playerById(r.userId);
  var s = roundSummary(r);
  var typeLabel = roundTypeLabel(r);
  var when = new Date(r.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  var html = '<div class="backbar"><button class="btn-back" data-action="round-back">' + ico("back") + "</button>" +
    '<div><h2>' + esc(r.name || course.name) + '</h2><div class="sub">' + typeLabel + " · " + when + (r.name ? " · " + esc(course.name) : "") + "</div></div></div>";

  /* Dossier personnalisé de la carte (organisation du carnet) */
  if (!state.folders) state.folders = [];
  if (r.folderId === undefined) r.folderId = null;
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">📁 Dossier<span class="card-hint">organise ton carnet</span></div><div class="chips">' +
    '<button class="chip' + (!r.folderId ? " active" : "") + '" data-action="round-folder" data-id="' + r.id + '" data-v="">Aucun</button>' +
    state.folders.map(function (fd) {
      return '<button class="chip' + (r.folderId === fd.id ? " active" : "") + '" data-action="round-folder" data-id="' + r.id + '" data-v="' + fd.id + '">📁 ' + esc(fd.name) + "</button>";
    }).join("") +
    '<button class="chip" data-action="folder-form">＋ Nouveau dossier</button></div>' +
    (uiState.folderForm ? '<div style="display:flex;gap:8px;margin-top:8px"><input id="folderName" type="text" placeholder="Nom du dossier" style="flex:1"><button class="btn btn-ghost btn-sm" data-action="folder-create">Créer</button></div>' : "") +
    "</div>";
  proNotesFor(r.userId, r.id).forEach(function (n) {
    var au = playerById(n.byId);
    html += '<div class="card" style="margin-bottom:12px;border-left:3px solid var(--gold)"><div class="card-title"> Note de mon pro</div><div class="player-sub" style="line-height:1.6">' + esc(au ? au.name : "Pro") + " \u00b7 " + new Date(n.date).toLocaleDateString("fr-FR") + "<br>" + esc(n.text) + "</div></div>";
  });

  /* Parties sans carte de score (amicale sans carte, résultat de match rapide) */
  if (!r.scores) {
    if (r.quick) html += victoryBannerHtml({ txt: r.quick.score || "", decidedHole: null }, quickLabelFor(r), r.quick.winner === "opp");
    if (r.players && r.players.length) {
      html += '<div style="font-size:13px;color:var(--ink-soft);margin:4px 2px 10px">🤝 Partie avec ' +
        r.players.map(function (pid) { var pp = playerById(pid); return pp ? esc(pp.name) : ""; }).filter(Boolean).join(", ") + "</div>";
    }
    if (r.planned) {
      html += '<div class="card" style="margin-bottom:12px"><div class="card-title">𝓨 Invitation envoyée</div>' +
        '<div style="font-size:13px;color:var(--ink-soft);margin-bottom:8px">Partie à venir · ' + fmtFuture(r.date) + " · " + esc(roundTypeLabel(r)) + "</div>" +
        '<div style="font-size:12.5px;color:var(--ink-faint);margin-bottom:12px">Les partenaires ont reçu une invitation (rappel automatique la veille à 19h). Saisis la carte quand tu veux, le jour de la partie ou après.</div>' +
        '<button class="btn btn-primary btn-lg btn-block" data-action="round-card" data-id="' + r.id + '">✍️ Rentrer la carte</button>' +
        '<div style="margin-top:10px"><button class="btn btn-ghost btn-sm" style="margin-right:8px" data-action="round-rename" data-id="' + r.id + '">✏️ Renommer</button>' +
        '<button class="btn btn-danger btn-sm" data-action="round-delete" data-id="' + r.id + '">' + ico("trash") + " Supprimer</button></div></div>";
      return html;
    }
    html += '<div class="card" style="margin-bottom:12px">' +
      '<div style="font-size:12.5px;color:var(--ink-faint);margin-bottom:12px">' + (r.quick ? "Résultat final saisi sans carte trou par trou." : "Partie enregistrée sans carte de score.") + "</div>" +
      '<button class="btn btn-primary btn-sm" style="margin-right:8px" data-action="round-card" data-id="' + r.id + '">✍️ Rentrer la carte</button>' +
      '<button class="btn btn-ghost btn-sm" style="margin-right:8px" data-action="round-rename" data-id="' + r.id + '">✏️ Renommer</button>' +
      '<button class="btn btn-danger btn-sm" data-action="round-delete" data-id="' + r.id + '">' + ico("trash") + " Supprimer</button></div>";
    return html;
  }

  /* Ressenti de la partie : facultatif, modifiable ici, sans effet sur le score */
  var moodCur = (r.mood === null || r.mood === undefined) ? -1 : r.mood;
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Ressenti de la partie<span class="card-hint">facultatif \u00b7 modifiable \u00b7 sans effet sur le score</span></div><div class="chips">';
  MOODS.forEach(function (m, i) {
    html += '<button class="chip' + (moodCur === i ? " active" : "") + '" data-action="mood-edit" data-i="' + i + '">' + esc(m) + "</button>";
  });
  html += "</div></div>";
  var det = roundDetail(r);
  html += '<div class="card" style="margin-bottom:12px">' +
    '<div class="rd-stats">' +
    '<div class="rd-stat"><div class="v">' + (s.pickups ? s.adj : s.gross) + '</div><div class="l">' + (s.pickups ? "Brut ajusté <small>(" + vsParLabel(s.vsParAdj) + ")</small>" : "Brut <small>(" + vsParLabel(s.vsPar) + ")</small>") + "</div></div>" +
    '<div class="rd-stat"><div class="v">' + s.points + '</div><div class="l">Points</div></div>' +
    '<div class="rd-stat"><div class="v">' + det.putts + '</div><div class="l">Putts</div></div>' +
    '<div class="rd-stat"><div class="v">' + (det.girHoles ? Math.round((det.gir / det.girHoles) * 100) + "%" : "–") + '</div><div class="l">GIR</div></div>' +
    '<div class="rd-stat"><div class="v">' + (det.firEligible ? Math.round((det.firHit / det.firEligible) * 100) + "%" : "–") + '</div><div class="l">Fairways</div></div>' +
    '<div class="rd-stat"><div class="v">' + det.penalties + '</div><div class="l">Pén.</div></div>' +
    '<div class="rd-stat"><div class="v">' + det.bunkers + '</div><div class="l">Bunkers</div></div>' +
    "</div>" +
    (s.pickups ? '<div style="font-size:11.5px;color:var(--ink-faint);margin-top:8px">Croix (X) sur ' + s.pickups + " trou" + (s.pickups > 1 ? "s" : "") + " : compt\u00e9 en double bogey net (score brut ajust\u00e9).</div>" : "") +
    '<button class="btn btn-ghost btn-sm" style="margin-top:12px;margin-right:8px" data-action="round-edit" data-id="' + r.id + '">' + ico("scorecard") + " Modifier la carte</button>" +
    '<button class="btn btn-ghost btn-sm" style="margin-top:12px" data-action="round-rename" data-id="' + r.id + '">✏️ Renommer</button>' +
    '<div style="font-size:11.5px;color:var(--ink-faint);margin-top:8px">Index au départ : ' + (r.index !== undefined ? r.index.toFixed(1) : "–") + " · Par " + s.parTotal + " · " + s.holes + " trous" + (course.cr ? " · CR " + course.cr + " / Slope " + course.slope : "") + "</div>" +
    "</div>";

  if (r.players && r.players.length) {
    html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">🤝 Partie avec ' +
      r.players.map(function (pid) { var pp = playerById(pid); return pp ? esc(pp.name) : ""; }).filter(Boolean).join(", ") + "</div>";
  }

  if (["chouette", "leloup", "lapin", "skins", "banquier", "shamble"].indexOf(r.team) !== -1 || (r.type === "matchplay" && r.oppScores)) {
    var opp = r.oppId ? playerById(r.oppId) : null;
    html += '<div class="pill match" style="display:inline-block;margin:0 2px 12px">' +
      matchLabelFor(r) + (r.net ? " · " + r.netPct + "% de coups rendus" : "") + "</div>";
    if (r.team === "chouette") {
      html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">🦊 La chouette · 3 joueurs · 6 points par trou (4-2-0, 3-3-0 à deux, 2-2-2 si égalité)</div>';
    }
    else if (r.team === "leloup") {
      html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">🐺 Le Loup · 4 joueurs · le loup tourne à chaque trou (allié 2 pts chacun en 2 contre 2, solo 3 pts, aveugle 4 pts — 1 pt à chacun des 3 s’il perd)</div>';
    }
    else if (r.team === "lapin") {
      html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">🐇 Le Lapin · 1 pt par adversaire strictement battu à chaque trou, lapin remis en jeu à chaque départ' + (r.grpNet !== false ? " · net" : " · brut") + "</div>";
    }
    else if (r.team === "skins") {
      html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">🪙 Skin Game · un skin par trou, remporté seulement en solo meilleur ; égalité = report au trou suivant · clôture : ' + (r.skinsClose === "share" ? "skins restants partagés" : "skins restants non attribués") + "</div>";
    }
    else if (r.team === "banquier") {
      html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">🏦 Banquier · réserve initiale ' + (r.banqReserve || 100) + " pts · mise de base " + (r.banqStake || 1) + " pt (doublage possible avant le trou) · solde final le plus élevé gagne</div>";
    }
    else if (r.team === "shamble") {
      html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">⛳ Shamble · meilleur départ, chacun joue sa balle · ' + Math.min(r.shamRetain || 2, 4) + " meilleurs scores retenus par trou" + (r.grpNet !== false ? " · net" : " · brut") + "</div>";
    }
    else if (r.team && r.team !== "solo") {
      var partR = r.partnerId ? playerById(r.partnerId) : null;
      var opp2R = r.opp2Id ? playerById(r.opp2Id) : null;
      html += '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">' +
        (r.team === "foursome" ? "Foursome (coups alternés)" : "Quatre balles meilleure balle") +
        (partR ? " · avec " + esc(partR.name) : "") +
        (opp2R ? " · contre " + (opp ? esc(opp.name) + " / " : "") + esc(opp2R.name) : "") + "</div>";
    }
  }

  if (r.type === "doublebogey" && r.scores && !r.planned) {
    var recsDbV = course.pars.map(function (_, h) { return strokesReceived(player.index, course, h); });
    var dbV = dblBogeyAdj(r.scores, course.pars, recsDbV);
    html += '<div class="pill match" style="display:inline-block;margin:0 2px 12px">📏 Double Bogey Net · total ajusté ' + dbV.total + " (brut " + dbV.grossTotal + ")" + (dbV.capped ? " · " + dbV.capped + " trou" + (dbV.capped > 1 ? "s" : "") + " plafonné" + (dbV.capped > 1 ? "s" : "") : "") + "</div>" +
      '<div style="font-size:12px;color:var(--ink-soft);margin:0 2px 12px">📏 Score retenu par trou plafonné à par + 2 + coups reçus ; les croix (X) comptent au plafond. Le brut reste conservé.</div>';
  }

  /* Grille trou par trou */
  var n = course.pars.length;
  var mpR = null;
  var fPtsR = null;
  if ((r.type === "chouette" || r.team === "chouette") && r.partnerScores && r.opp2Scores) {
    fPtsR = chouettePoints(r.scores, r.partnerScores, r.opp2Scores).pts.map(function (pp) { return pp[0]; });
  } else if ((r.type === "leloup" || r.team === "leloup") && r.partnerScores && r.opp2Scores) {
    fPtsR = wolfPoints({ me: r.scores, p1: r.partnerScores, p2: r.opp2Scores, p3: r.p3Scores || [] }, r.wolfTeams || [], roundWolfRecv(r, course)).pts.map(function (pp) { return pp[0]; });
  } else if (["lapin", "skins", "banquier", "shamble"].indexOf(r.team) !== -1 && r.scores) {
    var gArrsF = grpPlayersOf(r).arrs, gRecsF = grpRecvOf(r, course);
    if (r.team === "lapin") fPtsR = lapinPoints(gArrsF, gRecsF).pts.map(function (pp) { return pp[0]; });
    else if (r.team === "skins") fPtsR = skinsPoints(gArrsF, gRecsF, r.skinsClose === "share" ? "share" : "none").perHole.map(function (ph) { return ph.winner === 0 ? ph.value : 0; });
    else if (r.team === "shamble") fPtsR = grpComputeR(r, course).perHole;
    else fPtsR = course.pars.map(function (_, h) { var bqF = grpComputeR(r, course).bq; return bqF && bqF.balanceLog[h] ? bqF.balanceLog[h]["me"] : (r.banqReserve || 100); });
  }
  if (fPtsR && (r.team === "chouette" || r.team === "leloup" || r.type === "chouette" || r.type === "leloup")) {
    var isDolR = r.team === "leloup";
    var pResR = isDolR
      ? wolfPoints({ me: r.scores, p1: r.partnerScores, p2: r.opp2Scores, p3: r.p3Scores || [] }, r.wolfTeams || [], roundWolfRecv(r, course))
      : chouettePoints(r.scores, r.partnerScores, r.opp2Scores);
    var idsR = [r.userId, r.partnerId, r.opp2Id].concat(isDolR && r.p3Id ? [r.p3Id] : []);
    var standingsR = pResR.tot.map(function (t, i) { var pp = playerById(idsR[i]); return { name: pp ? pp.name.split(" ")[0] : "?", pts: t }; })
      .sort(function (x, y) { return y.pts - x.pts; });
    if (standingsR[0].pts > standingsR[1].pts) {
      html += victoryBannerHtml({ txt: standingsR[0].pts + " pts", decidedHole: null },
        standingsR[0].name + " gagne " + (isDolR ? "le Loup" : "la chouette") + " · " +
        standingsR.map(function (s2) { return s2.name + " " + s2.pts; }).join(" · "), false);
    }
  } else if (r.type === "matchplay" && r.oppScores) {
    mpR = matchPlayHoles({ team: r.team || "solo", scores: r.scores, partnerScores: r.partnerScores, oppScores: r.oppScores, opp2Scores: r.opp2Scores, crs: roundCrsArr(r, course), pct: r.netPct, net: !!r.net, course: course });
  }
  if (["lapin", "skins", "banquier", "shamble"].indexOf(r.team) !== -1 && r.scores && !r.planned) {
    var gSt = grpComputeR(r, course);
    var gNamesSt = gSt.ids.map(function (id) { var pp = playerById(id); return pp ? pp.name.split(" ")[0] : "?"; });
    if (r.team === "shamble") {
      html += victoryBannerHtml({ txt: String(gSt.tot[0]), decidedHole: null },
        "Total d’équipe retenu (" + Math.min(r.shamRetain || 2, gSt.slots.length) + " meilleurs/trou" + (r.grpNet !== false ? ", net" : ", brut") + ")", false);
    } else {
      var winSt = 0;
      for (var wsi = 1; wsi < gSt.tot.length; wsi++) if (gSt.tot[wsi] > gSt.tot[winSt]) winSt = wsi;
      var tieSt = gSt.tot.filter(function (t) { return t === gSt.tot[winSt]; }).length > 1;
      var unitSt = r.team === "banquier" ? " pts" : r.team === "skins" ? " skins" : " pts";
      var nmSt = r.team === "lapin" ? "le Lapin" : r.team === "skins" ? "le Skin Game" : r.team === "banquier" ? "la Banque" : "";
      if (!tieSt) {
        html += victoryBannerHtml({ txt: gSt.tot[winSt] + unitSt, decidedHole: null },
          (winSt === 0 ? "Tu gagnes " : gNamesSt[winSt] + " gagne ") + nmSt + " · " +
          gSt.tot.map(function (t, i) { return gNamesSt[i] + " " + t; }).join(" · "), winSt !== 0);
      } else {
        html += '<div class="pill match" style="display:inline-block;margin:0 2px 12px">Égalité en tête à ' + gSt.tot[winSt] + unitSt + " · " +
          gSt.tot.map(function (t, i) { return gNamesSt[i] + " " + t; }).join(" · ") + "</div>";
      }
    }
  }
  if (mpR) {
    var mscR = matchScoreLabel(mpR.a, mpR.b);
    if (mscR.lead !== 0) {
      if (r.team === "chouette") {
        var renIdB = r.renardKey === "p1" ? r.partnerId : r.renardKey === "p2" ? r.opp2Id : r.userId;
        var renB = playerById(renIdB);
        html += mscR.lead > 0
          ? victoryBannerHtml(mscR, (renB ? renB.name.split(" ")[0] : "Le renard") + " (renard) gagne", false)
          : victoryBannerHtml(mscR, "Le duo gagne le match", true);
      } else {
        var me0 = playerById(r.userId), opp0 = r.oppId ? playerById(r.oppId) : null;
        html += mscR.lead > 0
          ? victoryBannerHtml(mscR, (me0 ? me0.name.split(" ")[0] : "Tu") + (r.team && r.team !== "solo" && r.partnerId ? " et " + (playerById(r.partnerId).name.split(" ")[0]) : "") + " gagne" + (r.team && r.team !== "solo" ? "nt" : ""), false)
          : victoryBannerHtml(mscR, (opp0 ? opp0.name.split(" ")[0] : "L'adversaire") + " gagne le match", true);
      }
    }
  }
  var recvMe = r.net && r.oppScores ? roundRecvArrays(r, course).me : null;
  var blocks = n > 9 ? [[0, 9, "Aller · trous 1-9"], [9, n, "Retour · trous 10-" + n]] : [[0, n, n + " trous"]];
  blocks.forEach(function (b) {
    html += '<div class="sg-block"><div class="sg-block-title">' + b[2] + '</div><div class="sg-rows">';
    html += '<div class="sg-r"><span class="sg-lbl">Trou</span>';
    for (var h = b[0]; h < b[1]; h++) html += '<span class="sg-h' + (h % 2 ? " alt" : "") + (mpR && mscR && mscR.lead !== 0 && mscR.decidedHole === h + 1 ? " victory" : "") + '"><b>' + (h + 1) + "</b><i>Par " + course.pars[h] + (course.hcp && course.hcp[h] ? " · H" + course.hcp[h] : "") + "</i></span>";
    html += '</div><div class="sg-r"><span class="sg-lbl">Score</span>';
    for (var hs = b[0]; hs < b[1]; hs++) {
      var f = holeFacts(r, course, hs);
      html += '<span class="sg-cell' + (hs % 2 ? " alt" : "") + (f.isX ? " pick" : f.diff <= -1 ? " under" : f.diff >= 1 ? " over" : "") + '"><span class="sg-score">' + (f.isX ? "X" : f.strokes) + "</span>" + scoreBadge(f.diff) + "</span>";
    }
    if (mpR) {
      html += '</div><div class="sg-r"><span class="sg-lbl">Match</span>';
      var runR = 0;
      for (var hmr = b[0]; hmr < b[1]; hmr++) {
        if (mpR.a[hmr] < mpR.b[hmr]) runR++;
        else if (mpR.a[hmr] > mpR.b[hmr]) runR--;
        html += '<span class="sg-match ' + (runR > 0 ? "w" : runR < 0 ? "l" : "e") + '">' + (runR > 0 ? "+" + runR : runR < 0 ? String(runR) : "E") + "</span>";
      }
    }
    if (fPtsR) {
      html += '</div><div class="sg-r"><span class="sg-lbl">Formule</span>';
      var runF = 0;
      for (var hfr = b[0]; hfr < b[1]; hfr++) {
        runF += fPtsR[hfr];
        html += '<span class="sg-match ' + (fPtsR[hfr] > 0 ? "w" : fPtsR[hfr] < 1 ? "l" : "e") + '">' + runF + "</span>";
      }
    }
    if (recvMe) {
      html += '</div><div class="sg-r"><span class="sg-lbl">Reçus</span>';
      for (var hrr = b[0]; hrr < b[1]; hrr++) {
        html += '<span class="sg-recv' + (hrr % 2 ? " alt" : "") + '">' + (recvMe[hrr] > 0 ? "+" + recvMe[hrr] : "·") + "</span>";
      }
    }
    html += '</div><div class="sg-r"><span class="sg-lbl">Pts</span>';
    for (var hp2 = b[0]; hp2 < b[1]; hp2++) {
      var rec = strokesReceived(player.index, course, hp2);
      var p2 = stablefordHole(r.scores[hp2], course.pars[hp2], rec);
      html += '<span class="sg-putt' + (hp2 % 2 ? " alt" : "") + (p2 >= 2 ? " good" : p2 === 0 ? " bad" : "") + '">' + p2 + "</span>";
    }
    html += '</div><div class="sg-r"><span class="sg-lbl">Putts</span>';
    for (var hpu = b[0]; hpu < b[1]; hpu++) {
      var pv = holeFacts(r, course, hpu).putts;
      html += '<span class="sg-putt' + (hpu % 2 ? " alt" : "") + (pv !== null ? " set" : "") + '">' + (pv === null ? "–" : pv) + "</span>";
    }
    html += '</div><div class="sg-r"><span class="sg-lbl">GIR</span>';
    for (var hg = b[0]; hg < b[1]; hg++) {
      var g = holeFacts(r, course, hg).gir;
      html += '<span class="sg-gir' + (hg % 2 ? " alt" : "") + (g === true ? " hit" : g === false ? " miss" : "") + '">' + (g === true ? "✓" : g === false ? "✗" : "–") + "</span>";
    }
    html += '</div><div class="sg-r"><span class="sg-lbl">Départ</span>';
    for (var hf = b[0]; hf < b[1]; hf++) {
      var fw = holeFacts(r, course, hf).fairway;
      html += '<span class="sg-putt' + (hf % 2 ? " alt" : "") + (fw === "hit" ? " good" : fw ? " bad" : "") + '">' + (fw === "hit" ? "●" : fw === "left" ? "◄" : fw === "right" ? "►" : "–") + "</span>";
    }
    html += "</div></div></div>";
  });
  html += '<div class="legend-icons">' +
    '<span>' + scoreBadge(-3) + " albatros</span><span>" + scoreBadge(-2) + " eagle</span><span>" + scoreBadge(-1) + " birdie</span><span>" + scoreBadge(0) + " par</span><span>" + scoreBadge(1) + " bogey</span><span>" + scoreBadge(2) + " double+</span></div>" +
    '<p style="font-size:11.5px;color:var(--ink-faint);margin:6px 4px 14px;line-height:1.5">GIR auto déduit des putts si non saisi · Départ : ● fairway touché, ◄ manqué à gauche, ► manqué à droite.</p>';
  return html;
}

/* ---------- PROFIL D'UN PARTENAIRE ---------- */
function viewPlayer() {
  var p = playerById(uiState.playerId);
  if (!p) { currentView = "amis"; return viewFriends(); }
  var st = statsFor(p.id);
  var isFriend = state.friendIds.indexOf(p.id) !== -1;
  var html = '<div class="backbar"><button class="btn-back" data-action="player-back">' + ico("back") + "</button>" +
    '<div><h2>' + esc(p.name) + '</h2><div class="sub">Profil partenaire' + (p.isPro ? " · joueur PRO" : "") + "</div></div></div>";

  html += '<div class="profile-head">' + avatarHtml(p, "lg") +
    '<div><div class="ph-name">' + esc(p.pseudo || p.name) + featuredBadgeHtml(p) + (p.isPro ? ' <span class="pro-badge">PRO</span>' : "") + "</div>" +
    '<div class="ph-sub">' + esc(p.name) + " · Index " + p.index.toFixed(1) + " · " + st.count + " partie" + (st.count > 1 ? "s" : "") + " enregistrée" + (st.count > 1 ? "s" : "") + "</div>" +
    '<div class="ph-sub">' + (p.itinerant || !p.club ? "🚐 Golfeur itinérant" : "⛳ " + esc(p.club)) + "</div></div></div>";

  html += '<div class="actions-row" style="margin:0 0 14px">';
  if (isFriend) {
    html += '<button class="btn btn-ghost" data-action="friend-partie" data-id="' + p.id + '">' + ico("calendar") + " Partie</button>" +
      '<button class="btn btn-primary" data-action="friend-defi" data-id="' + p.id + '">' + ico("swords") + " Défier</button>";
  } else {
    html += '<button class="btn btn-primary btn-block" data-action="friend-add" data-id="' + p.id + '">Ajouter comme partenaire</button>';
  }
  html += "</div>";

  var pbEarned = playerBadges(p).filter(function (x) { return x.earned; });
  if (SHOW_REWARDS && pbEarned.length) {
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Mérites (' + pbEarned.length + ")</div>" +
      '<div class="mini-badges">' + pbEarned.map(function (x) { return '<span class="mini-badge" title="' + esc(x.desc) + '">' + x.emoji + " " + esc(x.name) + "</span>"; }).join("") + "</div></div>";
  }

  html += '<div class="card" style="margin-bottom:14px"><div class="rd-stats">' +
    '<div class="rd-stat"><div class="v">' + st.count + '</div><div class="l">Parties</div></div>' +
    '<div class="rd-stat"><div class="v">' + (st.count ? vsParLabel(st.avgVsPar) : "–") + '</div><div class="l">Score moyen</div></div>' +
    '<div class="rd-stat"><div class="v">' + (st.count ? Math.round(st.avgPoints) : "–") + '</div><div class="l">Pts / partie</div></div>' +
    '<div class="rd-stat"><div class="v">' + (st.best ? st.best.summary.gross : "–") + '</div><div class="l">Meilleure carte</div></div>' +
    "</div></div>";

  if (st.count) {
    if (SHOW_REWARDS) {
    var ag = aggregateStats(st.rounds);
    var badges = evaluateBadges(ag);
    var earnedN = badges.filter(function (b) { return b.earned; }).length;
    html += sectionTitle("Mérites", '<span style="font-size:11.5px;color:var(--ink-faint)">' + earnedN + "/" + badges.length + "</span>");
    html += '<div class="badge-grid">';
    badges.forEach(function (b) {
      html += '<div class="badge ' + (b.earned ? "earned" : "locked") + '"><div class="b-emoji">' + b.emoji + '</div><div class="b-name">' + esc(b.name) + '</div><div class="b-desc">' + esc(b.desc) + "</div></div>";
    });
    html += "</div>";
    }

    html += sectionTitle("Dernières cartes");
    html += '<div class="card list-card">';
    st.rounds.slice(0, 5).forEach(function (r, i) {
      if (i) html += '<div class="divider"></div>';
      html += roundItemHtml(r);
    });
    html += "</div>";
  }
  return html;
}

