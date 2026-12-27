/* ---------- Partie multijoueur sans carte de score ---------- */
function saveNoCardRound() {
  var course = courseById(wizard.courseId);
  var dateParts = (wizard.date || todayISO()).split("-");
  var ts = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]), 12).getTime();
  var round = {
    id: uid("r"), userId: state.me, courseId: wizard.courseId, type: "amical", date: ts,
    index: playerById(state.me).index, scores: null, details: null, oppScores: null, oppId: null,
    noCard: true, name: wizard.name || null, players: wizard.mates.slice(),
  };
  state.rounds.unshift(round);
  state.posts.unshift({ id: uid("p"), userId: state.me, type: "round", roundId: round.id, date: Date.now(), reactions: {} });
  if (wizard.invite) createGameInvites(ts, round.courseId, wizard.mates);
  saveState(); wizard = null; uiState.roundId = round.id; currentView = "round"; render();
  toast("⛳ Partie enregistrée" + (round.players.length ? " avec " + round.players.map(function (p) { return playerById(p).name.split(" ")[0]; }).join(", ") : "") + " !");
}

/* ---------- Partie multijoueur : invitation seule, carte à saisir plus tard ---------- */
function savePlannedGame() {
  var course = courseById(wizard.courseId);
  var dateParts = (wizard.date || todayISO()).split("-");
  var ts = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]), 12).getTime();
  var mates;
  if (wizard.type === "multi") mates = wizard.mates.slice();
  else if (wizard.type === "matchplay") {
    mates = wizard.team !== "solo" ? [wizard.partnerId, wizard.oppId, wizard.opp2Id] : [wizard.oppId];
    mates = mates.filter(function (x) { return x; });
  }
  else if (wizard.type === "chouette") mates = [wizard.chou1, wizard.chou2].filter(function (x) { return x; });
  else mates = [wizard.chou1, wizard.chou2, wizard.chou3].filter(function (x) { return x; });
  var round = {
    id: uid("r"), userId: state.me, courseId: wizard.courseId, type: wizard.type, date: ts,
    index: playerById(state.me).index, scores: null, details: null, oppScores: null,
    oppId: wizard.type === "matchplay" ? wizard.oppId : null,
    planned: true, noCard: true, name: wizard.name || null,
    players: wizard.type === "multi" ? wizard.mates.slice() : mates,
    team: wizard.type === "chouette" ? "chouette" : wizard.type === "leloup" ? "leloup" : (wizard.type === "matchplay" ? (wizard.team || "solo") : null),
    partnerId: wizard.type === "chouette" || wizard.type === "leloup" ? wizard.chou1 : (wizard.type === "matchplay" && wizard.team !== "solo" ? wizard.partnerId : null),
    opp2Id: wizard.type === "chouette" || wizard.type === "leloup" ? wizard.chou2 : (wizard.type === "matchplay" && wizard.team !== "solo" ? wizard.opp2Id : null),
    p3Id: wizard.type === "leloup" ? wizard.chou3 : null,
    net: wizard.type === "matchplay" && wizard.net ? true : false,
    netPct: wizard.type === "matchplay" && wizard.net ? (wizard.netPct || 100) : null,
    crs: wizard.type === "matchplay" && wizard.net ? { me: wizard.crs.me, part: wizard.crs.part, opp: wizard.crs.opp, opp2: wizard.crs.opp2 } : null,
    wolfNet: wizard.type === "leloup" ? (wizard.wolfNet ? true : false) : null,
  };
  applyGrpFields(round, wizard, false);
  state.rounds.unshift(round);
  createGameInvites(ts, round.courseId, mates);
  /* Pronostiques du match-play : audience choisie, notifications envoyées, verrouillage au début du match */
  if (wizard.type === "matchplay" && wizard.pronoOn) {
    saveWizPronoGroups();
    createMatchProno(round);
  }
  var myName = playerById(state.me).pseudo || playerById(state.me).name.split(" ")[0];
  var dFr = wizard.date ? wizard.date.split("-").reverse().join("/") : "";
  mates.forEach(function (cid) {
    var fp = playerById(cid);
    if (fp) notify("\u2709\ufe0f", "<b>" + esc(fp.name.split(" ")[0]) + "</b>, tu es invité(e) : <b>" + esc(myName) + "</b> te propose " + esc(roundTypeLabel(round)) + " à <b>" + esc(course.name) + "</b>" + (dFr ? " le " + dFr : "") + ".", "invite");
  });
  saveState(); wizard = null; uiState.roundId = round.id; currentView = "round"; render();
  toast("\ud83d\udce8 Invitation envoyée" + (mates.length ? " à " + mates.map(function (p) { return playerById(p).name.split(" ")[0]; }).join(", ") : "") + " ! La carte pourra être saisie plus tard.");
}

/* ---------- Match-play : résultat final seulement (ex : 3&2) ---------- */
function saveQuickRound() {
  var qIn = document.getElementById("quickScore");
  if (qIn) wizard.quickScore = qIn.value.trim();
  var course = courseById(wizard.courseId);
  var dateParts = (wizard.date || todayISO()).split("-");
  var ts = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]), 12).getTime();
  var round = {
    id: uid("r"), userId: state.me, courseId: wizard.courseId, type: "matchplay", date: ts,
    index: playerById(state.me).index, scores: null, details: null,
    oppScores: null, oppId: wizard.oppId || null, noCard: true,
    quick: { winner: wizard.quickWinner || "me", score: wizard.quickScore || "" },
    name: wizard.name || null,
  };
  state.rounds.unshift(round);
  state.posts.unshift({ id: uid("p"), userId: state.me, type: "round", roundId: round.id, date: Date.now(), reactions: {} });
  settlePronosForRound(round); /* les pronostics du match sont validés dès le résultat final */
  if (round.oppId) {
    var ch = findChallenge(state.me, round.oppId);
    if (ch && ch.status !== "completed") {
      ch.status = "completed";
      var wTxt = round.quick.winner === "me" ? "Tu gagnes" : round.quick.winner === "opp" ? esc(playerById(round.oppId).name.split(" ")[0]) + " gagne" : "Égalité";
      notify("⚔️", "Défi vs <b>" + esc(playerById(round.oppId).name) + "</b> terminé : " + wTxt + (round.quick.score ? " " + esc(round.quick.score) : "") + ".", "defi");
    }
  }
  if (wizard.invite && wizard.oppId) createGameInvites(ts, round.courseId, [wizard.oppId]);
  saveState(); wizard = null; uiState.roundId = round.id; currentView = "round"; render();
  toast("⚔️ Résultat du match enregistré !");
}

/* ---------- Invitations : notification immédiate + rappel la veille à 19h ---------- */
function createGameInvites(dateTs, courseId, mateIds) {
  var ids = (mateIds || []).filter(function (x) { return x; });
  if (!ids.length || dateTs <= Date.now()) return;
  ids.forEach(function (cid) {
    state.invites.unshift({ id: uid("i"), fromId: state.me, toIds: [cid], courseId: courseId, date: dateTs, message: "", status: "accepted", remindSent: false, auto: true });
  });
  var names = ids.map(function (cid) { return playerById(cid).name.split(" ")[0]; }).join(", ");
  notify("✉️", "Partie planifiée avec <b>" + esc(names) + "</b> · invitation envoyée, rappel la veille à 19h.", "invite");
}

/* Rappels de parties : la veille à 19h, une seule fois par partie */
function checkReminders() {
  if (!state.settings || !state.settings.notifsEnabled) return;
  var now = Date.now(), changed = false;
  state.invites.forEach(function (inv) {
    if (inv.remindSent || inv.status !== "accepted") return;
    if (inv.date < now - 3600e3) return;
    var d = new Date(inv.date);
    var remindAt = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 19, 0, 0).getTime();
    if (now >= remindAt) {
      inv.remindSent = true; changed = true;
      var isToday = new Date(now).toDateString() === d.toDateString();
      notify("⏰", "Rappel : ta partie à <b>" + esc(courseById(inv.courseId).name) + "</b> est prévue " + (isToday ? "aujourd\u2019hui" : "demain") + ".", "invite");
    }
  });
  if (changed) saveState();
}

/* ---------- Renommer une partie ---------- */
function openRenameModal(roundId) {
  var r = state.rounds.filter(function (x) { return x.id === roundId; })[0];
  if (!r) return;
  openModal('<div class="sheet-title">Nommer la partie</div><div class="form-grid">' +
    '<div class="field"><label>Nom de la partie (optionnel)</label><input type="text" id="renameInput" value="' + esc(r.name || "") + '" placeholder="Ex : Sortie du club, défi du dimanche…"></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="rename-save" data-id="' + roundId + '">Enregistrer</button></div>');
}

/* ---------- Modales diverses ---------- */
function openNotifs() {
  var html = '<div class="sheet-title">Notifications' +
    '<button class="btn btn-ghost btn-sm" data-action="notifs-read">Tout lire</button></div>';
  if (!state.notifications.length) {
    html += '<div class="empty"><div class="e-ico">🔔</div><div class="e-title">Aucune notification</div></div>';
  }
  state.notifications.forEach(function (n) {
    html += '<div class="notif-row ' + (n.read ? "" : "unread") + '"><div class="notif-emoji">' + n.emoji + '</div>' +
      '<div><div class="notif-text">' + n.text + '</div><div class="notif-when">' + fmtWhen(n.date) + "</div></div></div>";
  });
  openModal(html);
  state.notifications.forEach(function (n) { n.read = true; });
  saveState();
  var badge = document.getElementById("notifBadge");
  badge.classList.add("hidden");
}

function openReactPicker(postId) {
  var emojis = ["👏", "🔥", "⛳", "🎉", "🤯"];
  var html = '<div class="sheet-title">Réagir</div><div style="display:flex;gap:10px;justify-content:center;padding:6px 0 14px">';
  emojis.forEach(function (e) {
    html += '<button class="reaction-btn" style="font-size:20px;padding:10px 14px" data-action="react" data-post="' + postId + '" data-emoji="' + e + '">' + e + "</button>";
  });
  html += "</div>";
  openModal(html);
}

function openPartieModal(friendId) {
  var friend = playerById(friendId);
  var html = '<div class="sheet-title">Demande de partie</div><div class="form-grid">' +
    '<div class="field"><label>Parcours</label><select id="invCourse">';
  getCourses().forEach(function (c) {
    html += '<option value="' + c.id + '">' + esc(c.name) + " (Par " + coursePar(c) + ")</option>";
  });
  html += '</select></div>' +
    '<div class="field"><label>Date et heure</label><input type="datetime-local" id="invDate"></div>' +
    '<div class="field"><label>Message (optionnel)</label><textarea id="invMsg" rows="2" placeholder="Ex : Départ 9h30, on se fait le Forez ?"></textarea></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="invite-send" data-id="' + friendId + '">Envoyer l\u2019invitation à ' + esc(friend.name.split(" ")[0]) + "</button>" +
    "</div>";
  openModal(html);
}

function openDefiModal(friendId) {
  var friend = playerById(friendId);
  var html = '<div class="sheet-title">Défier ' + esc(friend.name.split(" ")[0]) + ' ⚔️</div><div class="form-grid">' +
    '<div class="field"><label>Parcours du match-play</label><select id="defiCourse">';
  getCourses().forEach(function (c) {
    html += '<option value="' + c.id + '">' + esc(c.name) + " (Par " + coursePar(c) + ")</option>";
  });
  html += '</select></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="defi-send" data-id="' + friendId + '">Lancer le défi</button>' +
    "</div>";
  openModal(html);
}

/* Anniversaires : une notification le jour J (une seule vérification par jour) */
function checkBirthdays() {
  if (!state.settings || !state.settings.notifsEnabled) return;
  var today = new Date();
  var key = today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();
  if (state.settings.lastBirthdayCheck === key) return;
  state.settings.lastBirthdayCheck = key;
  var ids = [state.me].concat(state.friendIds || []);
  ids.forEach(function (pid) {
    var p = playerById(pid);
    if (!p || !p.birth) return;
    var b = new Date(p.birth);
    if (b.getMonth() === today.getMonth() && b.getDate() === today.getDate()) {
      if (pid === state.me) notify("🎂", "Joyeux anniversaire ! Toute la communauté Pitcher Golf te souhaite une belle journée sur les fairways.", "birthday");
      else notify("🎂", "C\u2019est l\u2019anniversaire de " + p.name + " ! Passe-lui le bonjour sur le parcours.", "birthday");
    }
  });
  saveState();
}

function openEditProfile() {
  var me = playerById(state.me);
  var html = '<div class="sheet-title">Modifier le profil</div><div class="form-grid">' +
    '<div class="field"><label>Nom</label><input id="editName" type="text" value="' + esc(me.name) + '"></div>' +
    '<div class="field"><label>Pseudonyme</label><input id="editPseudo" type="text" value="' + esc(me.pseudo || me.name) + '" placeholder="Ton pseudo de jeu"></div>' +
    '<div class="field"><label>Index de jeu</label><input id="editIndex" type="number" step="0.1" min="-5" max="54" value="' + me.index + '"></div>' +
    '<div class="field"><label>Club résident (vide = itinérant)</label><input id="editClub" type="text" value="' + esc(me.club || "") + '" placeholder="Ex. Golf Club de Genève"></div>' +
    '<label class="check-line"><input type="checkbox" id="editItin"' + (me.itinerant ? " checked" : "") + '> Golfeur itinérant (pas de club attitré)</label>' +
    '<div class="field"><label>Genre</label><select id="editSexe">' +
    '<option value=""' + (!me.sexe ? " selected" : "") + ">Non pr\u00e9cis\u00e9</option>" +
    '<option value="H"' + (me.sexe === "H" ? " selected" : "") + ">Homme</option>" +
    '<option value="F"' + (me.sexe === "F" ? " selected" : "") + ">Femme</option></select></div>" +
    '<div class="field"><label>Date de naissance</label><input id="editBirth" type="date" value="' + (me.birth || "") + '"></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="profile-save">Enregistrer</button></div>';
  openModal(html);
}

/* ============================================================
   ÉVÉNEMENTS
   ============================================================ */

document.addEventListener("click", function (e) {
  var el = e.target.closest("[data-action]");
  if (!el) {
    if (e.target.id === "modal-root") closeModal();
    return;
  }
  var action = el.dataset.action;
  var id = el.dataset.id;

  if (action === "nav") { if (currentView === "auth") return; currentView = el.dataset.nav; if (currentView !== "scorecard") wizard = null; render(); }
  else if (action === "open-notifs") openNotifs();

  /* Connexion / inscription */
  else if (action === "auth-tab") { uiState.authTab = el.dataset.tab; render(); }
  else if (action === "auth-signup") doSignup();
  else if (action === "auth-login") doLogin();
  else if (action === "auth-demo") {
    var hasPersonalData =
      state.rounds.some(function (r) { return r.userId === state.me; }) ||
      state.posts.some(function (p) { return p.userId === state.me; });
    var keepAccount = state.auth ? state.auth.account : null;
    if (!keepAccount || !hasPersonalData) {
      /* Monde de démonstration vierge (Alex Martin & co) */
      state = seedState();
      state.auth = { loggedIn: true, mode: "demo", account: keepAccount };
      saveState();
    } else {
      state.auth.loggedIn = true;
      state.auth.mode = "demo";
      saveState();
    }
    currentView = "accueil";
    render();
    toast("Mode démonstration activé 🏌️");
  }
  else if (action === "auth-logout") {
    state.auth.loggedIn = false;
    state.auth.mode = null;
    saveState();
    currentView = "auth";
    uiState.authTab = state.auth.account ? "login" : "signup";
    render();
    toast("À bientôt sur le fairway ! ⛳");
  }

  /* Ajout de parcours */
  else if (action === "add-course") openAddCourse();
  else if (action === "ac-holes") { uiState.acHoles = Number(id); uiState.acName = val("acName") || uiState.acName; uiState.acCity = val("acCity") || uiState.acCity; uiState.acCountry = document.getElementById("acCountry") ? document.getElementById("acCountry").value : uiState.acCountry; uiState.acCr = document.getElementById("acCr") ? document.getElementById("acCr").value : (uiState.acCr || ""); uiState.acSlope = document.getElementById("acSlope") ? document.getElementById("acSlope").value : (uiState.acSlope || ""); uiState.acSi = document.getElementById("acSi") ? document.getElementById("acSi").value : (uiState.acSi || ""); openModal(acFormHtml()); }
  else if (action === "ac-save") saveCustomCourse();
  else if (action === "course-edit-open") courseEditOpen(el.dataset.id);
  else if (action === "course-edit-save") saveCourseEdit();
  else if (action === "course-request-open") openCourseRequest(el.dataset.id);
  else if (action === "course-request-save") saveCourseRequest();
  else if (action === "course-request-accept") {
    var qAcc = (state.courseRequests || []).filter(function (x) { return x.id === el.dataset.id; })[0];
    if (qAcc && qAcc.status === "pending") {
      var okApply = applyCourseChange(qAcc);
      qAcc.status = okApply ? "accepted" : "refused";
      if (okApply) notify("📝", "Ta demande de correction sur <b>" + esc((courseById(qAcc.courseId) || {}).name || "parcours") + "</b> a \u00e9t\u00e9 accept\u00e9e : la fiche est mise \u00e0 jour.", "correction");
      saveState();
      render();
      toast(okApply ? "Correction appliqu\u00e9e \u00e0 la fiche de r\u00e9f\u00e9rence" : "Valeur propos\u00e9e invalide \u2014 demande refus\u00e9e");
    }
  }
  else if (action === "course-request-refuse") {
    var qRef = (state.courseRequests || []).filter(function (x) { return x.id === el.dataset.id; })[0];
    if (qRef && qRef.status === "pending") {
      qRef.status = "refused";
      notify("📝", "Ta demande de correction sur <b>" + esc((courseById(qRef.courseId) || {}).name || "parcours") + "</b> a \u00e9t\u00e9 refus\u00e9e par un administrateur.", "correction");
      saveState();
      render();
      toast("Demande refus\u00e9e");
    }
  }
  else if (action === "course-delete") {
    var used = state.rounds.some(function (r) { return r.courseId === id; });
    if (used) { toast("Impossible : des parties sont enregistrées sur ce parcours"); return; }
    state.courses = state.courses.filter(function (c) { return c.id !== id; });
    saveState(); render(); toast("Parcours supprimé");
  }
  else if (action === "notifs-read") { state.notifications.forEach(function (n) { n.read = true; }); saveState(); closeModal(); render(); }
  else if (action === "close-modal") closeModal();

  /* Fil & réactions */
  else if (action === "react-open") openReactPicker(id);
  else if (action === "react") {
    var post = null;
    state.posts.forEach(function (p) { if (p.id === id) post = p; });
    if (post) {
      var emoji = el.dataset.emoji;
      if (!post.reactions[emoji]) post.reactions[emoji] = [];
      var idx = post.reactions[emoji].indexOf(state.me);
      if (idx === -1) post.reactions[emoji].push(state.me);
      else post.reactions[emoji].splice(idx, 1);
      if (!post.reactions[emoji].length) delete post.reactions[emoji];
      saveState();
      closeModal();
      render();
    }
  }

  /* Invitations & défis */
  else if (action === "invite-accept") {
    state.invites.forEach(function (inv) { if (inv.id === id) { inv.status = "accepted"; notify("📅", "Partie confirmée avec <b>" + esc(playerById(inv.fromId).name) + "</b> · " + esc(courseById(inv.courseId).name), "invite"); } });
    saveState(); render(); toast("📅 Partie confirmée !");
  }
  else if (action === "invite-decline") {
    var ivD = state.invites.filter(function (x) { return x.id === id; })[0];
    state.invites.forEach(function (inv) { if (inv.id === id) inv.status = "declined"; });
    if (ivD && ivD.fromId && ivD.fromId !== state.me) { var ivP = playerById(ivD.fromId); if (ivP) ivP.refusals = (ivP.refusals || 0) + 1; }
    saveState(); render(); toast("Invitation refusée");
  }
  else if (action === "challenge-accept") {
    state.challenges.forEach(function (c) { if (c.id === id) { c.status = "accepted"; var other = playerById(c.fromId); notify("⚔️", "Tu as accepté le défi de <b>" + esc(other.name) + "</b> ! Enregistre ton score en match-play.", "defi"); } });
    saveState(); render(); toast("⚔️ Défi accepté, bonne chance !");
  }
  else if (action === "challenge-decline") {
    var cD = state.challenges.filter(function (x) { return x.id === id; })[0];
    state.challenges.forEach(function (c) { if (c.id === id) c.status = "declined"; });
    if (cD && cD.fromId && cD.fromId !== state.me) { var cDP = playerById(cD.fromId); if (cDP) cDP.refusals = (cDP.refusals || 0) + 1; }
    saveState(); render(); toast("Défi refusé");
  }

  /* Amis */
  else if (action === "friend-add") { addFriend(id); render(); toast("🤝 " + esc(playerById(id).name.split(" ")[0]) + " ajouté à tes amis !"); }
  else if (action === "friend-partie") openPartieModal(id);
  else if (action === "friend-defi") openDefiModal(id);
  else if (action === "invite-send") {
    var courseSel = document.getElementById("invCourse");
    var dateIn = document.getElementById("invDate");
    var msgIn = document.getElementById("invMsg");
    state.invites.unshift({
      id: uid("i"),
      fromId: state.me,
      toIds: [id],
      courseId: courseSel ? courseSel.value : getCourses()[0].id,
      date: dateIn && dateIn.value ? new Date(dateIn.value).getTime() : Date.now() + 86400e3,
      message: msgIn ? msgIn.value : "",
      status: "pending",
    });
    saveState(); closeModal(); currentView = "jouer"; render();
    toast("📤 Invitation envoyée à " + esc(playerById(id).name.split(" ")[0]) + " !");
  }
  else if (action === "defi-send") {
    var courseDefi = document.getElementById("defiCourse");
    state.challenges.unshift({
      id: uid("ch"),
      fromId: state.me,
      toId: id,
      courseId: courseDefi ? courseDefi.value : getCourses()[0].id,
      status: "pending",
      date: Date.now(),
    });
    saveState(); closeModal(); currentView = "jouer"; render();
    toast("⚔️ Défi lancé à " + esc(playerById(id).name.split(" ")[0]) + " !");
  }

  /* Stats & segments */
  else if (action === "stats-tab") { uiState.statsTab = el.dataset.tab; render(); }
  else if (action === "profil-tab") { if (el.dataset.v === "pro") { uiState.profilTab = "profil"; currentView = "amis"; render(); } else { uiState.profilTab = el.dataset.v; render(); } }
  else if (action === "scroll-to") { var stEl = document.getElementById(el.dataset.target); if (stEl) stEl.scrollIntoView({ behavior: "smooth", block: "start" }); }
  else if (action === "dash-scope") { uiState.dashScope = el.dataset.v; render(); }
  else if (action === "rank-cat") { uiState.rankCat = el.dataset.v; render(); }
  else if (action === "prog-year") { uiState.progYear = el.dataset.v; render(); }
  else if (action === "chart-metric") { uiState.chartMetric = el.dataset.v; render(); }
  else if (action === "chart-a") { uiState.chartA = el.dataset.v; render(); }
  else if (action === "chart-b") { uiState.chartB = el.dataset.v; render(); }
  else if (action === "perf-tab") { uiState.perfTab = el.dataset.tab; render(); }
  else if (action === "tab-year") { uiState.tabYear = el.dataset.y || "all"; render(); }
  else if (action === "compile-metric") {
    var mk = el.dataset.m;
    var arr = (uiState.compileMetrics || []).slice();
    var mi = arr.indexOf(mk);
    if (mi >= 0) arr.splice(mi, 1); else arr.push(mk);
    uiState.compileMetrics = arr;
    render();
  }
  else if (action === "perf-period") { uiState.perfPeriod = el.dataset.p; render(); }
  else if (action === "stat-sel-open") { uiState.statSelOpen = !uiState.statSelOpen; uiState.statSelTmp = null; render(); }
  else if (action === "stat-sel-tog") {
    var sid = el.dataset.id;
    if (!uiState.statSelTmp) uiState.statSelTmp = uiState.statSelIds ? uiState.statSelIds.slice() : [];
    var six = uiState.statSelTmp.indexOf(sid);
    if (six === -1) uiState.statSelTmp.push(sid); else uiState.statSelTmp.splice(six, 1);
    /* mise à jour en place : la liste ne se recharge pas, on reste à la même position */
    var row2 = document.querySelector('.sel-row[data-id="' + sid + '"]');
    if (row2) {
      var on2 = uiState.statSelTmp.indexOf(sid) !== -1;
      row2.classList.toggle("on", on2);
      var cb2 = row2.querySelector(".cbx");
      if (cb2) cb2.textContent = on2 ? "\u2713" : "";
      var ab2 = document.querySelector('[data-action="stat-sel-apply"]');
      if (ab2) ab2.textContent = "Appliquer la sélection (" + uiState.statSelTmp.length + ")";
    } else render();
  }
  else if (action === "stat-sel-all") {
    var allIds = state.rounds.filter(function (r) { return r.userId === state.me; }).map(function (r) { return r.id; });
    uiState.statSelTmp = el.dataset.v === "1" ? allIds : [];
    /* mise à jour en place de toutes les lignes cochables, sans recharger */
    var rows3 = document.querySelectorAll(".sel-row");
    if (rows3.length) {
      rows3.forEach(function (rw) {
        var on3 = uiState.statSelTmp.indexOf(rw.dataset.id) !== -1;
        rw.classList.toggle("on", on3);
        var cb3 = rw.querySelector(".cbx");
        if (cb3) cb3.textContent = on3 ? "\u2713" : "";
      });
      var ab3 = document.querySelector('[data-action="stat-sel-apply"]');
      if (ab3) ab3.textContent = "Appliquer la sélection (" + uiState.statSelTmp.length + ")";
    } else render();
  }
  else if (action === "stat-sel-apply") {
    uiState.statSelIds = (uiState.statSelTmp || []).slice();
    uiState.statSelOpen = false;
    uiState.statSelTmp = null;
    render();
    toast(uiState.statSelIds.length + " partie" + (uiState.statSelIds.length > 1 ? "s" : "") + " s\u00e9lectionn\u00e9e" + (uiState.statSelIds.length > 1 ? "s" : "") + " \u2014 statistiques recalcul\u00e9es");
  }
  else if (action === "stat-sel-reset") {
    uiState.statSelIds = null;
    uiState.statSelTmp = null;
    uiState.statSelOpen = false;
    render();
  }
  else if (action === "evo-point") { uiState.evoInfo = uiState.evoInfo === id ? null : id; render(); }
  else if (action === "perf-format") { uiState.perfFormat = el.dataset.f; render(); }

  /* Assistant de partie */
  else if (action === "wiz-start") startWizard();
  else if (action === "wiz-cancel") { wizard = null; currentView = "jouer"; render(); }
  else if (action === "wiz-back") {
    if (wizard.step === 2 && wizard.cardLater) { wizard = null; currentView = "round"; }
    else if (wizard.step === 1) { wizard = null; currentView = "jouer"; }
    else wizard.step--;
    render();
  }
  else if (action === "wiz-course") { wizard.courseId = id; wizardInitScores(); render(); }
  else if (action === "wiz-format") { wizard.type = id; if (id !== "matchplay") wizard.oppId = null; if (id === "chouette") wizard.cardView = "me"; render(); }
  else if (action === "wiz-cat") {
    wizard.category = id;
    if (id === "multi" && wizard.type !== "matchplay" && wizard.type !== "chouette") wizard.type = "multi";
    if (id === "solo" && wizard.type !== "amical" && wizard.type !== "competition") wizard.type = "amical";
    render();
  }
  else if (action === "wiz-mate") {
    var mi = wizard.mates.indexOf(id);
    if (mi >= 0) wizard.mates.splice(mi, 1); else wizard.mates.push(id);
    render();
  }
  else if (action === "wiz-entry") {
    if (el.dataset.v === "nocard") { wizard.noCard = true; wizard.quick = false; }
    else if (el.dataset.v === "quick") { wizard.quick = true; wizard.noCard = false; }
    else { wizard.noCard = false; wizard.quick = false; }
    render();
  }
  else if (action === "wiz-inv-toggle") { wizard.invite = !wizard.invite; render(); }
  else if (action === "wiz-renard") { wizard.renardKey = el.dataset.v; render(); }
  else if (action === "wiz-wnet") { wizard.wolfNet = el.dataset.v === "net"; render(); }
  else if (action === "wiz-fmode") { wizard.foursomeMode = el.dataset.v === "stroke" ? "stroke" : "match"; render(); }
  else if (action === "wiz-grp-net") { wizard.grpNet = el.dataset.v === "net"; render(); }
  else if (action === "wiz-skins-close") { wizard.skinsClose = el.dataset.v === "share" ? "share" : "none"; render(); }
  else if (action === "wiz-sham-retain") { wizard.shamRetain = Math.max(1, Math.min(4, Number(el.dataset.v) || 2)); render(); }
  else if (action === "banq-double") {
    var bdH = wizard.selHole, bdS = el.dataset.slot;
    if (!wizard.banqDoubles) wizard.banqDoubles = {};
    if (!wizard.banqDoubles[bdH]) wizard.banqDoubles[bdH] = {};
    if (wizard.banqDoubles[bdH][bdS]) delete wizard.banqDoubles[bdH][bdS];
    else wizard.banqDoubles[bdH][bdS] = true;
    render();
  }
  else if (action === "wolf-mode") { wizard.wolfTeams[wizard.selHole] = { mode: el.dataset.mode, partner: el.dataset.mode === "pair" ? (el.dataset.partner || null) : null }; render(); }
  else if (action === "quick-w") { wizard.quickWinner = el.dataset.v; render(); }
  else if (action === "round-rename") openRenameModal(id);
  else if (action === "rename-save") {
    var rin = document.getElementById("renameInput");
    var rnName = rin && rin.value.trim() ? rin.value.trim() : null;
    state.rounds.forEach(function (rr) { if (rr.id === id) rr.name = rnName; });
    saveState(); closeModal(); render(); toast("Partie renommée ✔");
  }
  else if (action === "wiz-opp") { wizard.oppId = id; if (wizard.partnerId === id) wizard.partnerId = null; if (wizard.opp2Id === id) wizard.opp2Id = null; wizardPrefillCrs(); render(); }
  else if (action === "wiz-team") { wizard.team = el.dataset.v; wizardPrefillCrs(); render(); }
  else if (action === "wiz-opp-toggle") { wizard.includeOpp = !wizard.includeOpp; if (!wizard.includeOpp) wizard.cardView = "me"; render(); }
  else if (action === "wiz-card") { wizard.cardView = el.dataset.v; if (wizard.cardView !== "me") wizard.entryTarget = "score"; render(); }
  else if (action === "wiz-net") { wizard.net = el.dataset.v === "net"; render(); }
  else if (action === "wiz-next") {
    if (wizard.step === 1) { wizardInitScores(); wizard.step = 2; }
    else if (wizard.step === 2) {
      var dateInput = document.getElementById("wizDate");
      if (dateInput && dateInput.value) wizard.date = dateInput.value;
      var npInput = document.getElementById("netPct");
      if (npInput) wizard.netPct = Math.max(0, Math.min(100, Number(npInput.value) || 0));
      var crMap = { crMe: "me", crPart: "part", crOpp: "opp", crOpp2: "opp2" };
      Object.keys(crMap).forEach(function (cid) {
        var cEl = document.getElementById(cid);
        if (cEl) wizard.crs[crMap[cid]] = Math.max(0, Number(cEl.value) || 0);
      });
      var nameInput = document.getElementById("wizName");
      if (nameInput) wizard.name = nameInput.value.trim();
      var champSel = document.getElementById("wizChamp");
      if (champSel) wizard.champId = champSel.value || null;
      if (wizard.category === "multi" && wizard.type === "multi" && !wizard.mates.length) { toast("Ajoute au moins un partenaire de jeu"); return; }
      if (wizard.category === "multi" && wizard.type === "chouette" && (!wizard.chou1 || !wizard.chou2 || wizard.chou1 === wizard.chou2)) { toast("Choisis deux partenaires différents pour la chouette"); return; }
      if (wizard.category === "multi" && wizard.type === "leloup") {
        var dSel = [wizard.chou1, wizard.chou2, wizard.chou3];
        if (dSel.some(function (x) { return !x; }) || dSel[0] === dSel[1] || dSel[0] === dSel[2] || dSel[1] === dSel[2]) { toast("Choisis trois joueurs différents pour le Loup"); return; }
      }
      if (wizard.category === "multi" && (wizard.type === "lapin" || wizard.type === "skins" || wizard.type === "banquier")) {
        var gSel = [wizard.chou1, wizard.chou2];
        if (gSel.some(function (x) { return !x; }) || gSel[0] === gSel[1]) { toast("Choisis deux joueurs différents pour cette formule"); return; }
        if (wizard.chou3 && (wizard.chou3 === wizard.chou1 || wizard.chou3 === wizard.chou2)) { toast("Choisis des joueurs différents"); return; }
      }
      if (wizard.category === "multi" && wizard.type === "shamble" && !wizard.chou1) { toast("Choisis au moins un partenaire d’équipe pour le shamble"); return; }
      if (wizard.type === "shamble" && wizard.chou3 && (wizard.chou3 === wizard.chou1 || wizard.chou3 === wizard.chou2)) { toast("Choisis des joueurs différents"); return; }
      var bRes = document.getElementById("banqReserve");
      if (bRes) wizard.banqReserve = Math.max(10, Number(bRes.value) || 100);
      var bStk = document.getElementById("banqStake");
      if (bStk) wizard.banqStake = Math.max(1, Number(bStk.value) || 1);
      var bBk = document.getElementById("banqBanker");
      if (bBk) wizard.banqBanker = bBk.value || "me";
      if (wizard.type === "banquier") {
        if ((wizard.banqBanker === "p1" && !wizard.chou1) || (wizard.banqBanker === "p2" && !wizard.chou2) || (wizard.banqBanker === "p3" && !wizard.chou3)) wizard.banqBanker = "me";
        if (!wizard.banqDoubles) wizard.banqDoubles = {};
      }
      if (wizard.type === "matchplay" && !wizard.oppId) { toast("Choisis un adversaire pour le match-play"); return; }
      if (wizard.category === "multi" && !wizard.cardLater) { savePlannedGame(); return; }
      if (wizard.type === "leloup" && !wizard.wolfTeams) {
        wizard.wolfTeams = [];
        for (var dh = 0; dh < courseById(wizard.courseId).pars.length; dh++) wizard.wolfTeams.push({ mode: "solo", partner: null });
      }
      wizard.step = 3;
    }
    render();
  }
  else if (action === "sg-select") { wizard.selHole = Number(el.dataset.hole); if (el.dataset.t) wizard.entryTarget = el.dataset.t; render(); }
  else if (action === "pad") {
    var ph = wizard.selHole;
    var pdir = Number(el.dataset.dir);
    if (el.dataset.opp) {
      var tArr = el.dataset.opp === "1" ? wizard.oppScores : el.dataset.opp === "2" ? wizard.opp2Scores : el.dataset.opp === "3" ? wizard.p3Scores : el.dataset.opp === "m" ? wizard.scores : wizard.partnerScores;
      tArr[ph] = Math.max(1, tArr[ph] + pdir);
    }
    else if (wizard.entryTarget === "putts") {
      var cur = wizard.details[ph].p;
      wizard.details[ph].p = pdir > 0 ? (cur === null ? 0 : cur + 1) : (cur === null ? null : Math.max(0, cur - 1));
    }
    else if (wizard.entryTarget === "partner") { wizard.partnerScores[ph] = Math.max(1, wizard.partnerScores[ph] + pdir); }
    else if (oppViewNow()) { var ova = activeScoreArr(); ova[ph] = Math.max(1, ova[ph] + pdir); }
    else wizard.scores[ph] = Math.max(1, wizard.scores[ph] + pdir);
    render();
  }
  else if (action === "pad-set") {
    var qh = wizard.selHole;
    var nHoles = courseById(wizard.courseId).pars.length;
    var nv = el.dataset.v === "x" ? 0 : Number(el.dataset.v);
    if (wizard.entryTarget === "putts") wizard.details[qh].p = nv;
    else if (wizard.entryTarget === "partner") wizard.partnerScores[qh] = nv;
    else if (oppViewNow()) activeScoreArr()[qh] = nv;
    else wizard.scores[qh] = nv;
    if (qh < nHoles - 1) wizard.selHole = qh + 1;
    render();
  }
  else if (action === "pad-putt-clear") { wizard.details[wizard.selHole].p = null; render(); }
  else if (action === "pad-next") {
    var nA = courseById(wizard.courseId).pars.length;
    if (wizard.selHole < nA - 1) wizard.selHole++;
    render();
  }
  else if (action === "fairway-cycle") {
    var fhc = Number(el.dataset.hole);
    var fcur = wizard.details[fhc].f;
    wizard.details[fhc].f = fcur === null ? "hit" : fcur === "hit" ? "left" : fcur === "right" ? null : "right";
    render();
  }
  else if (action === "det-cycle") {
    var dch = Number(el.dataset.hole);
    var dk = el.dataset.key;
    var dv = wizard.details[dch][dk] || 0;
    wizard.details[dch][dk] = (dv + 1) % 4;
    render();
  }
  else if (action === "gir-cycle") {
    var gc = Number(el.dataset.hole);
    var g0 = wizard.details[gc].g;
    wizard.details[gc].g = g0 === null ? true : g0 === true ? false : null;
    render();
  }
  else if (action === "girmiss-cycle") {
    var gmh = Number(el.dataset.hole);
    var order = [null, "short", "long", "left", "right"];
    var cur = wizard.details[gmh].gm === undefined ? null : wizard.details[gmh].gm;
    wizard.details[gmh].gm = order[(order.indexOf(cur) + 1) % order.length];
    render();
  }
  else if (action === "putt-select") {
    wizard.selHole = Number(el.dataset.hole);
    wizard.entryTarget = "putts";
    render();
  }
  else if (action === "entry-target") { wizard.entryTarget = el.dataset.t; render(); }
  else if (action === "pad-par") {
    var pArr = wizard.entryTarget === "partner" ? wizard.partnerScores : oppViewNow() ? activeScoreArr() : wizard.scores;
    pArr[wizard.selHole] = courseById(wizard.courseId).pars[wizard.selHole];
    render();
  }
  else if (action === "fav-toggle") {
    toggleFav(id);
    render();
    toast(isFav(id) ? "★ " + courseById(id).name + " ajouté aux favoris" : "Favori retiré");
  }
  else if (action === "wiz-cf") { uiState.wizCourseFilter = el.dataset.f; render(); }
  else if (action === "wiz-detail-toggle") { wizard.detail = !wizard.detail; render(); }
  else if (action === "step-detail") {
    var dh = Number(el.dataset.hole);
    var dkey = el.dataset.key;
    var ddir = Number(el.dataset.dir);
    var dd = wizard.details[dh];
    var lims = { p: 5, pen: 3, b: 4 };
    if (dd[dkey] === null) { if (ddir > 0) dd[dkey] = 0; }
    else {
      var nv = dd[dkey] + ddir;
      dd[dkey] = nv < 0 ? null : Math.min(lims[dkey], nv);
    }
    render();
  }
  else if (action === "fairway-set") {
    var fh = Number(el.dataset.hole);
    wizard.details[fh].f = wizard.details[fh].f === el.dataset.val ? null : el.dataset.val;
    render();
  }
  else if (action === "wiz-save") saveRound();
  else if (action === "ace-confirm") { wizard.aceOk = true; closeModal(); saveRound(); }
  else if (action === "wiz-mood") { var mi = Number(el.dataset.i); wizard.mood = wizard.mood === mi ? null : mi; render(); }
  else if (action === "mood-edit") {
    var rr2 = state.rounds.filter(function (x) { return x.id === uiState.roundId; })[0];
    if (rr2) { var mi2 = Number(el.dataset.i); rr2.mood = rr2.mood === mi2 ? null : mi2; saveState(); render(); }
  }

  /* Historique & réglages */
  else if (action === "player-open") { uiState.playerId = id; uiState.playerBack = currentView; currentView = "player"; render(); }
  else if (action === "player-back") { currentView = uiState.playerBack || "amis"; render(); }
  else if (action === "round-open") { uiState.roundId = id; currentView = "round"; render(); }
  else if (action === "round-edit") {
    var rE = state.rounds.filter(function (x) { return x.id === id; })[0];
    if (!rE) return;
    if (!rE.scores) { toast("Cette partie n\u2019a pas de carte à modifier"); return; }
    var cE = courseById(rE.courseId);
    var dE = new Date(rE.date);
    var dets = (rE.details || cE.pars.map(function () { return { p: null, f: null, pen: 0, b: 0, g: null, gm: null }; }))
      .map(function (d) { return { p: d.p === undefined ? null : d.p, f: d.f === undefined ? null : d.f, pen: d.pen || 0, b: d.b || 0, g: d.g === undefined ? null : d.g, gm: d.gm === undefined ? null : d.gm }; });
    wizard = {
      step: 3,
      editId: rE.id,
      courseId: rE.courseId,
      type: rE.team === "chouette" || rE.team === "leloup" ? rE.team : rE.type,
      date: dE.getFullYear() + "-" + String(dE.getMonth() + 1).padStart(2, "0") + "-" + String(dE.getDate()).padStart(2, "0"),
      oppId: rE.oppId || null,
      scores: rE.scores.slice(),
      oppScores: rE.oppScores ? rE.oppScores.slice() : cE.pars.slice(),
      includeOpp: !!rE.oppScores,
      net: !!rE.net,
      netPct: rE.netPct || 100,
      cardView: "me",
      champId: rE.champId || null,
      team: rE.team || "solo",
      partnerId: rE.partnerId || null,
      opp2Id: rE.opp2Id || null,
      partnerScores: rE.partnerScores ? rE.partnerScores.slice() : cE.pars.slice(),
      opp2Scores: rE.opp2Scores ? rE.opp2Scores.slice() : cE.pars.slice(),
      crs: rE.crs ? { me: rE.crs.me || 0, part: rE.crs.part || 0, opp: rE.crs.opp || 0, opp2: rE.crs.opp2 || 0 } : { me: 0, part: 0, opp: 0, opp2: 0 },
      detail: dets.some(function (d) { return d.f !== null || d.pen > 0 || d.b > 0; }),
      details: dets,
      selHole: 0,
      entryTarget: "score",
      mood: rE.mood === undefined ? null : rE.mood,
      chou1: rE.partnerId || null,
      chou2: rE.opp2Id || null,
      chou3: rE.p3Id || null,
      p3Scores: rE.p3Scores ? rE.p3Scores.slice() : cE.pars.slice(),
      wolfTeams: rE.wolfTeams ? rE.wolfTeams.map(function (t) { return { mode: t.mode, partner: t.partner || null }; })
        : cE.pars.map(function () { return { mode: "solo", partner: null }; }),
      wolfNet: rE.wolfNet !== false,
      renardKey: rE.renardKey || "me",
      name: rE.name || "",
      quick: false,
      quickWinner: "me",
      quickScore: "",
      noCard: false,
      invite: false,
      mates: rE.players ? rE.players.slice() : [],
      category: rE.type === "matchplay" || rE.team === "chouette" || rE.team === "leloup" ? "multi" : "solo",
    };
    currentView = "scorecard";
    render();
  }
  else if (action === "round-card") {
    var rC = state.rounds.filter(function (x) { return x.id === id; })[0];
    if (!rC) return;
    var cC = courseById(rC.courseId);
    var dC = new Date(rC.date);
    wizard = {
      step: 2,
      cardLater: true,
      editId: rC.id,
      courseId: rC.courseId,
      type: rC.team === "chouette" || rC.team === "leloup" ? rC.team : rC.type,
      category: "multi",
      date: dC.getFullYear() + "-" + String(dC.getMonth() + 1).padStart(2, "0") + "-" + String(dC.getDate()).padStart(2, "0"),
      name: rC.name || "",
      oppId: rC.oppId || null,
      includeOpp: rC.type === "matchplay",
      net: !!rC.net,
      netPct: rC.netPct || 100,
      crs: rC.crs ? { me: rC.crs.me || 0, part: rC.crs.part || 0, opp: rC.crs.opp || 0, opp2: rC.crs.opp2 || 0 } : { me: 0, part: 0, opp: 0, opp2: 0 },
      team: rC.team || "solo",
      partnerId: rC.partnerId || null,
      opp2Id: rC.opp2Id || null,
      chou1: rC.partnerId || null,
      chou2: rC.opp2Id || null,
      chou3: rC.p3Id || null,
      mates: rC.players ? rC.players.slice() : [],
      wolfNet: rC.wolfNet !== false,
      wolfTeams: null,
      quick: false,
      quickWinner: "me",
      quickScore: "",
      renardKey: "me",
      detail: false,
      selHole: 0,
      entryTarget: "score",
      cardView: "me",
      champId: rC.champId || null,
      scores: cC.pars.slice(),
      oppScores: cC.pars.slice(),
      partnerScores: cC.pars.slice(),
      opp2Scores: cC.pars.slice(),
      p3Scores: cC.pars.slice(),
      details: cC.pars.map(function () { return { p: null, f: null, pen: 0, b: 0, g: null, gm: null }; }),
    };
    currentView = "scorecard";
    render();
  }
  else if (action === "round-edit-cancel") { wizard = null; currentView = "round"; render(); }
  else if (action === "round-back") { currentView = "stats"; uiState.statsTab = "cartes"; render(); }
  else if (action === "round-delete") {
    var rId = id;
    /* Correction traçable : les XP liés à la partie supprimée sont annulés au journal */
    ["round", "perf", "birdies", "competition", "defi"].forEach(function (src) { revokeXpFor(src, rId); });
    /* Les pronostics liés à une partie supprimée ou invalidée sont annulés (règle prédéfinie) */
    (state.pronos || []).forEach(function (pr) {
      if (pr.targetType === "round" && pr.targetId === rId && pr.status !== "settled") pr.status = "cancelled";
    });
    state.rounds = state.rounds.filter(function (r) { return r.id !== rId; });
    state.posts = state.posts.filter(function (p) { return p.roundId !== rId; });
    saveState(); render(); toast("Partie supprimée");
  }
  else if (action === "set-default-type") {
    state.settings.defaultType = el.dataset.t;
    saveState(); render();
    toast("Format par défaut mis à jour");
  }
  else if (action === "toggle-notifs") {
    state.settings.notifsEnabled = !state.settings.notifsEnabled;
    saveState(); render();
    toast(state.settings.notifsEnabled ? "Notifications activées" : "Notifications désactivées");
  }
  else if (action === "toggle-social") {
    state.settings.socialNotifs = state.settings.socialNotifs === false ? true : false;
    saveState(); render();
    toast(state.settings.socialNotifs !== false ? "Exploits des amis affichés" : "Exploits des amis masqués");
  }
  else if (action === "toggle-xp-journal") { uiState.xpJournal = !uiState.xpJournal; render(); }
  else if (action === "xp-mult") {
    if (xpMultActive()) { toast("Multiplicateur déjà actif"); }
    else if (xpTotalOf(state.me) < XP_LEVELS[2].min) { toast("Multiplicateur débloquable au niveau " + XP_LEVELS[2].name); }
    else { state.xpMult = { until: Date.now() + 86400e3, uses: 10 }; saveState(); render(); toast("✨ Multiplicateur ×2 activé pour 24 h !"); }
  }
  else if (action === "prono-form") {
    uiState.pronoForm = (uiState.pronoForm === null || uiState.pronoForm === undefined) ? {} : null;
    render();
  }
  else if (action === "prono-ptype") { if (uiState.pronoForm) { uiState.pronoForm.type = el.dataset.v; render(); } }
  else if (action === "prono-paud") { if (uiState.pronoForm) { uiState.pronoForm.audience = el.dataset.v; render(); } }
  else if (action === "prono-phide") { if (uiState.pronoForm) { uiState.pronoForm.hide = !uiState.pronoForm.hide; render(); } }
  else if (action === "prono-exact") { uiState.pronoScore = uiState.pronoScore === id ? null : id; render(); }
  else if (action === "wiz-prono") { if (wizard) { wizard.pronoOn = el.dataset.v === "on"; render(); } }
  else if (action === "wiz-prono-aud") { if (wizard) { saveWizPronoGroups(); wizard.pronoAud = el.dataset.v; render(); } }
  else if (action === "prono-pick") {
    var pr = pronoById(id);
    if (!pr || pr.status !== "open") { toast("Pronostic verrouillé — plus aucun choix possible"); return; }
    if (pronoParticipants(pr).indexOf(state.me) !== -1) { toast("Tu participes à cette rencontre : pronostic réservé aux spectateurs"); return; }
    pr.picks[state.me] = el.dataset.k;
    saveState(); render();
    toast("📊 Ton pronostic est enregistré — modifiable jusqu’à la clôture");
  }
  else if (action === "prono-cancel") {
    var prC = pronoById(id);
    if (!prC || prC.by !== state.me || prC.status === "settled") { toast("Pronostic déjà validé — annulation impossible"); return; }
    prC.status = "cancelled";
    saveState(); render(); toast("Pronostic annulé");
  }
  else if (action === "prono-create") {
    var pf = uiState.pronoForm || {};
    var tv = (pf.targetId || "").split(":");
    var targetType = tv[0], targetId = tv[1];
    var choices = pronoChoicesFor(targetType, targetId);
    if (targetType === "round" && !state.rounds.filter(function (x) { return x.id === targetId; })[0]) { toast("Choisis une partie ou une compétition"); return; }
    var dl = null;
    var dlIn = document.getElementById("pronoDate");
    if (dlIn && dlIn.value) { var dp = dlIn.value.split("-"); dl = new Date(Number(dp[0]), Number(dp[1]) - 1, Number(dp[2]), 12).getTime(); }
    var targetR = targetType === "round" ? state.rounds.filter(function (x) { return x.id === targetId; })[0] : null;
    if (targetR && targetR.date) dl = Math.min(dl || targetR.date, targetR.date);
    if (!dl) dl = Date.now() + 86400e3;
    var grIn = document.getElementById("pronoGroup");
    state.pronos.unshift({
      id: uid("pr"), by: state.me, targetType: targetType, targetId: targetId, type: pf.type,
      choices: pf.type === "winner" ? choices : [
        { k: "p-low", label: "Moins de 30 pts" },
        { k: "p-mid", label: "Entre 30 et 36 pts" },
        { k: "p-high", label: "Plus de 36 pts" },
      ],
      deadline: dl, audience: { mode: pf.audience || "public", groupId: grIn ? grIn.value : (pf.groupId || null) },
      hide: !!pf.hide, status: "open", picks: {}, created: Date.now(), settled: null,
    });
    uiState.pronoForm = null;
    saveState(); render();
    toast("📊 Pronostic publié — les choix seront verrouillés à l’heure limite");
  }
  else if (action === "parrain-copy") {
    var meP = playerById(state.me);
    ensureSponsorCode(meP);
    var codeTxt = meP.sponsorCode;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(codeTxt).then(function () { toast("Code copié : " + codeTxt); }, function () { toast("Ton code : " + codeTxt); });
    } else toast("Ton code : " + codeTxt);
  }
  else if (action === "sac-add") {
    if (!state.sac) state.sac = [];
    state.sac.push({ id: uid("cl"), name: el.dataset.v });
    saveState(); render();
  }
  else if (action === "sac-del") {
    state.sac = (state.sac || []).filter(function (cl) { return cl.id !== id; });
    saveState(); render();
  }
  else if (action === "sac-addcustom") {
    var sacIn = document.getElementById("sacName");
    var sacN = sacIn ? sacIn.value.trim() : "";
    if (!sacN) { toast("Donne un nom à ton club"); return; }
    if (!state.sac) state.sac = [];
    state.sac.push({ id: uid("cl"), name: sacN });
    saveState(); render(); toast("🎒 " + sacN + " ajouté à ton sac");
  }
  else if (action === "round-folder") {
    var rF = state.rounds.filter(function (x) { return x.id === id; })[0];
    if (rF) { rF.folderId = el.dataset.v || null; saveState(); render(); }
  }
  else if (action === "folder-form") { uiState.folderForm = !uiState.folderForm; render(); }
  else if (action === "folder-create") {
    var fdIn = document.getElementById("folderName");
    var fdN = fdIn ? fdIn.value.trim() : "";
    if (!fdN) { toast("Donne un nom à ton dossier"); return; }
    if (!state.folders) state.folders = [];
    var fdNew = { id: uid("fd"), name: fdN };
    state.folders.push(fdNew);
    uiState.folderForm = false;
    saveState(); render(); toast("📁 Dossier « " + fdN + " » créé");
  }
  else if (action === "folder-filter") { uiState.folderFilter = el.dataset.v; render(); }
  else if (action === "notif-pref") {
    if (!state.settings.notifPrefs) state.settings.notifPrefs = {};
    state.settings.notifPrefs[el.dataset.t] = state.settings.notifPrefs[el.dataset.t] === false ? true : false;
    saveState(); render();
  }
  else if (action === "reset-demo") { resetState(); uiState = { statsTab: "stats", perfTab: "tableau", tabYear: "all", tabQuery: "", compileMetrics: ["vpar", "pts", "dist", "mind"], perfPeriod: "all", perfCourse: "all", perfFormat: "all", perfType: "all", wizCourseFilter: "all", friendsQuery: "", statSelIds: null, statSelOpen: false, statSelTmp: null, perfChamp: "all", evoInfo: null }; currentView = "accueil"; render(); closeModal(); toast("Données de démonstration réinitialisées"); }
  else if (action === "edit-profile") openEditProfile();
  else if (action === "profile-save") {
    var nameIn = document.getElementById("editName");
    var idxIn = document.getElementById("editIndex");
    var pseudoIn = document.getElementById("editPseudo");
    var clubIn = document.getElementById("editClub");
    var itinIn = document.getElementById("editItin");
    var birthIn = document.getElementById("editBirth");
    var sexeIn = document.getElementById("editSexe");
    state.players.forEach(function (p) {
      if (p.id === state.me) {
        if (nameIn && nameIn.value.trim()) p.name = nameIn.value.trim();
        if (pseudoIn && pseudoIn.value.trim()) p.pseudo = pseudoIn.value.trim();
        if (idxIn && idxIn.value !== "") p.index = Math.max(-5, Math.min(54, Number(idxIn.value)));
        if (sexeIn) p.sexe = sexeIn.value;
        if (itinIn) {
          p.itinerant = itinIn.checked;
          p.club = itinIn.checked ? "" : (clubIn ? clubIn.value.trim() : "");
        } else if (clubIn) {
          p.club = clubIn.value.trim();
          p.itinerant = !p.club;
        }
        if (birthIn && birthIn.value) p.birth = birthIn.value;
      }
    });
    saveState(); closeModal(); render(); toast("Profil mis à jour ✓");
  }
  else if (action === "badge-feature") {
    var meF = playerById(state.me);
    var bk = el.dataset.key;
    var isProgKey = /^(fairway|gir|month|season|prog|machine|competiteur|club|legende|pop|greats|social|dates|volume|formats|voyage)-/.test(bk);
    if (isProgKey && !(state.progressKeys && state.progressKeys[bk])) { toast("Ce badge n'est pas encore obtenu"); return; }
    meF.featuredBadge = meF.featuredBadge === bk ? null : bk;
    saveState(); render(); toast(meF.featuredBadge ? "Badge affiché à côté de ton pseudo ★" : "Badge retiré de ton pseudo");
  }
  else if (action === "trophies-open") { uiState.trForm = false; currentView = "trophies"; render(); }
  else if (action === "trophies-back") { currentView = "profil"; render(); }
  else if (action === "trophy-form") { uiState.trForm = true; render(); }
  else if (action === "trophy-format") { uiState.trNet = el.dataset.v === "net"; render(); }
  else if (action === "trophy-save") {
    var trName = val("trName"), trDate = val("trDate");
    if (!trName) { toast("Donne un nom à ta victoire"); return; }
    var tdp = (trDate || todayISO()).split("-");
    state.trophies = state.trophies || [];
    state.trophies.push({ id: uid("t"), name: trName, date: new Date(Number(tdp[0]), Number(tdp[1]) - 1, Number(tdp[2]), 12).getTime(), net: !!uiState.trNet });
    saveState(); uiState.trForm = false; toast("Trophée ajouté 🏆"); render();
  }
  else if (action === "obj-form") { uiState.objForm = !uiState.objForm; render(); }
  else if (action === "obj-freq") { uiState.objFreq = el.dataset.v; uiState.objName = val("objName") || uiState.objName; uiState.objTarget = Math.max(1, Number(val("objTarget")) || 1); uiState.objMetric = document.getElementById("objMetric") ? document.getElementById("objMetric").value : uiState.objMetric; render(); }
  else if (action === "obj-create") {
    var on2 = val("objName");
    if (!on2) { toast("Donne un nom \u00e0 ton objectif"); return; }
    var ot2 = Math.max(1, Number(val("objTarget")) || 1);
    var om2 = document.getElementById("objMetric") ? document.getElementById("objMetric").value : (uiState.objMetric || "rounds");
    state.objectives.unshift({ id: uid("o"), name: on2, freq: uiState.objFreq || "week", metric: om2, target: ot2, start: Date.now(), manual: 0, done: null });
    uiState.objForm = false; uiState.objName = ""; saveState();
    toast("Objectif cr\u00e9\u00e9 \ud83c\udfaf"); render();
  }
  else if (action === "obj-preset") {
    var op2 = OBJ_PRESETS[Number(el.dataset.i)];
    if (!op2) return;
    state.objectives.unshift({ id: uid("o"), name: op2.name, freq: op2.freq, metric: op2.metric, target: op2.target, start: Date.now(), manual: 0, done: null });
    saveState();
    toast("Objectif activ\u00e9 \ud83c\udfaf"); render();
  }
  else if (action === "obj-del") {
    state.objectives = (state.objectives || []).filter(function (o) { return o.id !== el.dataset.id; });
    saveState(); toast("Objectif supprim\u00e9"); render();
  }
  else if (action === "obj-bump") {
    var ob2 = (state.objectives || []).filter(function (o) { return o.id === el.dataset.id; })[0];
    if (ob2) { ob2.manual = (ob2.manual || 0) + 1; saveState(); render(); }
  }
  else if (action === "trophy-del") {
    state.trophies = (state.trophies || []).filter(function (t) { return t.id !== el.dataset.id; });
    saveState(); toast("Trophée retiré"); render();
  }
  else if (action === "badge-info") {
    var biKind = el.dataset.kind, biKey = el.dataset.key;
    var biInfo = null;
    if (biKind === "merite") { var biB = BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biB) biInfo = { emoji: biB.emoji, name: biB.name, desc: biB.desc }; }
    else if (biKind === "legende") { var biL = LEGENDS.filter(function (x) { return x.key === biKey; })[0]; if (biL) biInfo = { emoji: biL.emoji, name: biL.name, desc: biL.player + " (" + biL.years + ") \u00b7 " + biL.country + " \u00b7 " + biL.majors + " majeurs. " + biL.bio + " Pour le d\u00e9crocher : " + biL.cond }; }
    else if (biKind === "pop") {
      var biC = POP_BADGES.filter(function (x) { return x.key === biKey; })[0];
      if (biC) {
        biInfo = { emoji: biC.emoji, name: biC.name, desc: biC.film + " \u2014 " + biC.cond };
        if (biC.key === "ace") {
          var myAces = (state.aces || []).filter(function (a) { return a.userId === state.me; });
          if (myAces.length) biInfo.desc += " Historique de tes trous en un : " + myAces.map(function (a) {
            var ac = courseById(a.courseId);
            return "trou " + (a.hole + 1) + (ac ? " (" + ac.name + ")" : "") + " \u2014 " + new Date(a.date).toLocaleDateString("fr-FR");
          }).join(" \u00b7 ");
        }
      }
    }
    else if (biKind === "greats") { var biG = GREATS.filter(function (x) { return x.key === biKey; })[0]; if (biG) biInfo = { emoji: biG.emoji, name: biG.name, desc: RARITY[biG.tier].label + " · " + biG.player + ". " + biG.bio + " Pour le décrocher : " + biG.cond + " (championnat de groupe réunissant au moins 15 joueurs, cartes en compétition comptées)." }; }
    else if (biKind === "social") { var biS = SOCIAL_BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biS) biInfo = { emoji: biS.emoji, name: biS.name, desc: "Collection sociale — " + biS.desc }; }
    else if (biKind === "dates") { var biD = DATE_BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biD) biInfo = { emoji: biD.emoji, name: biD.name, desc: "Dates spéciales — " + biD.desc }; }
    else if (biKind === "volume") { var biV = VOLUME_BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biV) biInfo = { emoji: biV.emoji, name: biV.name, desc: "Grands volumes — " + biV.desc + " (trous réellement joués, comptés une seule fois)." }; }
    else if (biKind === "formats") { var biF = FORMAT_BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biF) biInfo = { emoji: biF.emoji, name: biF.name, desc: "Formules amicales — " + biF.desc }; }
    else if (biKind === "voyage") { var biY = VOYAGE_BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biY) biInfo = { emoji: biY.emoji, name: biY.name, desc: "Grand voyageur — " + biY.desc }; }
    else if (biKind === "gen") { var biGe = GEN_BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biGe) biInfo = { emoji: biGe.emoji, name: biGe.name, desc: "Générations — " + biGe.desc }; }
    else if (biKind === "idx") { var biIx = IDXP_BADGES.filter(function (x) { return x.key === biKey; })[0]; if (biIx) biInfo = { emoji: biIx.emoji, name: biIx.name, desc: "Progression d'index — " + biIx.desc + " (calculée d'après les index saisis manuellement, sur la confiance)." }; }
    else { var biP = progressBadgeInfo(biKey); biInfo = { emoji: biP.emoji, name: biP.name, desc: biP.sub }; }
    if (biInfo) openModal('<div class="sheet-title">' + biInfo.emoji + " " + esc(biInfo.name) + '</div><p class="player-sub" style="margin:0 4px 14px;line-height:1.6">' + esc(biInfo.desc || "") + '</p>' + (BADGES_LOCKED ? '<p class="player-sub" style="margin:-6px 4px 10px">🔒 Sera déblocable dans une prochaine version.</p>' : '') + '<button class="btn btn-primary btn-block" data-action="close-modal">Fermer</button>');
  }
  else if (action === "group-create-open") openGroupCreateModal();
  else if (action === "group-create-save") {
    var grName = val("grName");
    if (!grName) { toast("Donne un nom à ton groupe"); return; }
    var invited = [];
    document.querySelectorAll(".gr-chk").forEach(function (cb) { if (cb.checked) invited.push(cb.value); });
    state.groups.unshift({ id: uid("g"), name: grName, ownerId: state.me, members: [state.me], pending: invited });
    invited.forEach(function (id) {
      var fp = playerById(id);
      if (fp) notify("👥", "<b>" + esc(fp.name.split(" ")[0]) + "</b>, tu es invité(e) dans le groupe <b>" + esc(grName) + "</b> par <b>" + esc(playerById(state.me).name.split(" ")[0]) + "</b>.", "invite");
    });
    saveState(); closeModal(); toast("Groupe créé · invitations envoyées 📨"); render();
  }
  else if (action === "groups-page") { uiState.groupsPageTab = el.dataset.v; render(); }
    else if (action === "group-open") { uiState.groupView = el.dataset.id; uiState.champId = null; render(); }
  else if (action === "group-back") { uiState.groupView = null; uiState.champId = null; render(); }
  else if (action === "group-rename") { var gr = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0]; if (gr) openGroupRenameModal(gr); }
  else if (action === "group-rename-save") {
    var grn = val("grRename");
    var gR = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gR && grn) {
      gR.name = grn;
      gR.desc = val("grDesc") || "";
      saveState();
    }
    closeModal(); render(); toast("Groupe modifié ✓");
  }
  else if (action === "group-inv-accept") {
    var gA = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gA) {
      gA.pending = gA.pending.filter(function (id) { return id !== state.me; });
      if (gA.members.indexOf(state.me) === -1) gA.members.push(state.me);
      var gAo = playerById(gA.ownerId);
      notify("👥", "<b>" + esc(gAo ? gAo.name.split(" ")[0] : "") + "</b> a rejoint ton groupe <b>" + esc(gA.name) + "</b>.", "info");
      saveState();
    }
    render(); toast("Bienvenue dans le groupe 👥");
  }
  else if (action === "group-inv-decline") {
    var gD = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gD) { gD.pending = gD.pending.filter(function (id) { return id !== state.me; }); saveState(); }
    render(); toast("Invitation refusée");
  }
  else if (action === "group-invite-open") { var gI = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0]; if (gI) openGroupInviteModal(gI); }
  else if (action === "group-invite-save") {
    var gS = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gS) {
      document.querySelectorAll(".gr-chk2").forEach(function (cb) { if (cb.checked && gS.pending.indexOf(cb.value) === -1) gS.pending.push(cb.value); });
      gS.pending.forEach(function (id) {
        var fp = playerById(id);
        if (fp) notify("👥", "<b>" + esc(fp.name.split(" ")[0]) + "</b>, tu es invité(e) dans le groupe <b>" + esc(gS.name) + "</b>.", "invite");
      });
      saveState();
    }
    closeModal(); render(); toast("Invitations envoyées 📨");
  }
  else if (action === "group-leave") {
    var gL = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gL) {
      gL.members = gL.members.filter(function (id) { return id !== state.me; });
      saveState(); uiState.groupView = null;
    }
    render(); toast("Tu as quitté le groupe");
  }
  else if (action === "group-del") {
    var gX = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gX) {
      state.champs = state.champs.filter(function (c) { return c.groupId !== gX.id; });
      state.groups = state.groups.filter(function (x) { return x.id !== gX.id; });
      saveState(); uiState.groupView = null;
    }
    render(); toast("Groupe supprimé");
  }
  else if (action === "champ-create-open") { var gC = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0]; if (gC) openChampCreateModal(gC); }
  else if (action === "champ-wiz-next") {
    if (!uiState.champWiz) return;
    champWizSync();
    var wzN = uiState.champWiz;
    if (wzN.step === 1 && (!wzN.name || !String(wzN.name).trim())) { toast("Donne un nom à ton championnat"); return; }
    if (wzN.step === 2 && !wzN.formula) { toast("Choisis la formule sportive — elle est obligatoire et définitive dès la première manche"); return; }
    wzN.step = Math.min(7, wzN.step + 1);
    champWizDraw();
  }
  else if (action === "champ-wiz-back") {
    if (!uiState.champWiz) return;
    champWizSync();
    uiState.champWiz.step = Math.max(1, uiState.champWiz.step - 1);
    champWizDraw();
  }
  else if (action === "champ-wiz-formula") {
    if (!uiState.champWiz) return;
    uiState.champWiz.formula = el.dataset.v;
    var fW = formulaInfo(el.dataset.v);
    if (fW && fW.kind === "match") uiState.champWiz.series = []; /* pas de séries en Match Play */
    champWizDraw();
  }
  else if (action === "champ-wiz-serie-add") { champWizSync(); uiState.champWiz.series.push({ name: "", idxMin: "", idxMax: "", formula: uiState.champWiz.formula }); champWizDraw(); }
  else if (action === "champ-wiz-serie-del") { champWizSync(); uiState.champWiz.series.splice(Number(el.dataset.i) || 0, 1); champWizDraw(); }
  else if (action === "champ-wiz-create") { champWizCreate(); }
  else if (action === "champ-open") { uiState.champId = el.dataset.id; uiState.champEvoHide = null; uiState.champEvoInfo = null; uiState.champTab = null; render(); }
  else if (action === "champ-back") { uiState.champId = null; uiState.champTab = null; render(); }
  else if (action === "champ-scroll") {
    var tS = document.getElementById(el.dataset.target);
    if (tS && typeof tS.scrollIntoView === "function") { try { tS.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (eS) { tS.scrollIntoView(); } }
  }
  else if (action === "champ-tab") { uiState.champTab = el.dataset.v; render(); }
  else if (action === "champ-ev-comp") { uiState.champTab = "comps"; render(); }
  else if (action === "champ-evo-tog") {
    var pid = el.dataset.id;
    if (uiState.champEvoHide === null || uiState.champEvoHide === undefined) {
      /* materialiser la liste auto (top 8 par defaut) puis basculer */
      var evT = champEvolutionData(state.champs.filter(function (x) { return x.id === uiState.champId; })[0]);
      uiState.champEvoHide = evT.series.length > 8 ? evT.ids.slice(8) : [];
    }
    var hi = uiState.champEvoHide.indexOf(pid);
    if (hi === -1) uiState.champEvoHide.push(pid);
    else uiState.champEvoHide.splice(hi, 1);
    uiState.champEvoInfo = null;
    render();
  }
  else if (action === "champ-evo-point") { uiState.champEvoInfo = { p: el.dataset.p, d: Number(el.dataset.d) }; render(); }
  else if (action === "champ-evo-close") { uiState.champEvoInfo = null; render(); }
  else if (action === "champ-sort") { uiState.champSort = el.dataset.v; render(); }
  else if (action === "champ-manage") { uiState.champManage = !uiState.champManage; render(); }
  else if (action === "champ-card-add") {
    var rAdd = state.rounds.filter(function (x) { return x.id === el.dataset.id; })[0];
    var cAdd = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gA2 = cAdd ? state.groups.filter(function (x) { return x.id === cAdd.groupId; })[0] : null;
    if (rAdd && cAdd && gA2 && isAdminOf(gA2)) {
      /* rattachement automatique a la competition du meme jour (meme parcours si connu) */
      if (!rAdd.compId && (cAdd.comps || []).length) {
        var dK2 = new Date(rAdd.date); dK2.setHours(12, 0, 0, 0);
        var sameK = cAdd.comps.filter(function (k) {
          var kk = new Date(k.date); kk.setHours(12, 0, 0, 0);
          return kk.getTime() === dK2.getTime() && (!k.courseId || !rAdd.courseId || k.courseId === rAdd.courseId);
        })[0];
        if (sameK) rAdd.compId = sameK.id;
      }
      /* Règle : une carte ne compte dans le championnat que si elle correspond à une compétition
         officiellement paramétrée, pour un joueur dont l'inscription est validée.
         Les parties amicales ne sont jamais intégrées automatiquement. */
      var rgAdd = champRegOf(cAdd, rAdd.userId);
      if (!rgAdd || rgAdd.status !== "in") {
        toast("Carte non comptée : " + (rgAdd ? "l'inscription de ce joueur n'est pas encore validée" : "ce joueur n'est pas inscrit à ce championnat") + ". Les parties amicales ne sont jamais intégrées automatiquement.");
        return;
      }
      if ((cAdd.comps || []).length && !rAdd.compId) {
        toast("Carte non comptée : aucune compétition du championnat ne correspond à cette carte (même date et parcours attendus). Paramètre la compétition puis associe la carte.");
        return;
      }
      rAdd.champId = cAdd.id;
      cAdd.formulaLocked = true; /* premiere carte comptee : la formule devient definitivement verrouillee */
      /* regle des series reevaluees : reaffectation automatique a l'index du jour, toujours tracee */
      if (cAdd.seriesMode === "reevalue" && (cAdd.series || []).length) {
        var pA2 = playerById(rAdd.userId);
        var rgA2 = champRegOf(cAdd, rAdd.userId);
        var sN2 = pA2 ? serieForIndex(cAdd, pA2.index) : null;
        if (rgA2 && sN2 && rgA2.serieId !== sN2.id) {
          rgA2.serieId = sN2.id;
          if (!rgA2.serieLog) rgA2.serieLog = [];
          rgA2.serieLog.push({ serieId: sN2.id, date: Date.now(), by: "auto", note: "réévaluation à la compétition" });
          if (!cAdd.seriesHistory) cAdd.seriesHistory = [];
          cAdd.seriesHistory.unshift({ date: Date.now(), by: "auto", txt: "Réaffectation automatique de " + (pA2 ? pA2.name : rAdd.userId) + " vers " + sN2.name + " (règle : réévaluée à chaque compétition)" });
        }
      }
      var pAdd = playerById(rAdd.userId);
      notify("🏆", "Carte de <b>" + esc(pAdd ? pAdd.name : "") + "</b> comptée dans le championnat <b>" + esc(cAdd.name) + "</b>.", "info");
      saveState();
    }
    render(); toast("Carte comptée dans le championnat 🏆");
  }
  else if (action === "champ-card-remove") {
    var rRem = state.rounds.filter(function (x) { return x.id === el.dataset.id; })[0];
    var cRem = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (rRem && cRem && rRem.champId === cRem.id) { rRem.champId = null; saveState(); }
    render(); toast("Carte retirée du championnat");
  }
  else if (action === "comp-add-open") {
    var cKO = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gKO = cKO ? state.groups.filter(function (x) { return x.id === cKO.groupId; })[0] : null;
    if (cKO && gKO && isAdminOf(gKO)) openCompModal(cKO);
  }
  else if (action === "comp-add-save") {
    var cKA = state.champs.filter(function (x) { return x.id === el.dataset.id; })[0];
    var gKA = cKA ? state.groups.filter(function (x) { return x.id === cKA.groupId; })[0] : null;
    if (!cKA || !gKA || !isAdminOf(gKA)) return;
    var dK = val("cpDate");
    var resK = champCompAdd(cKA, { name: val("cpName"), date: dK ? new Date(dK + "T00:00").getTime() : Date.now(), courseId: val("cpCourse") || null, note: val("cpNote") || "" });
    if (resK === "formule") toast("Impossible : un championnat Match Play organise des rencontres, pas des compétitions de cartes");
    else if (resK === "nom") toast("Donne un nom à la compétition");
    else { saveState(); closeModal(); toast("Compétition ajoutée ✓ — elle reprend la formule du championnat"); }
    render();
  }
  else if (action === "comp-del") {
    var cKD = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gKD = cKD ? state.groups.filter(function (x) { return x.id === cKD.groupId; })[0] : null;
    if (!cKD || !gKD || !isAdminOf(gKD)) return;
    var resKD = champCompDelete(cKD, el.dataset.id);
    if (resKD === "resultats") toast("Suppression impossible : des cartes sont rattachées à cette compétition");
    else if (resKD === "ok") { saveState(); toast("Compétition supprimée"); }
    render();
  }
  else if (action === "serie-add-open") {
    var cSO = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gSO = cSO ? state.groups.filter(function (x) { return x.id === cSO.groupId; })[0] : null;
    if (!cSO || !gSO || !isAdminOf(gSO)) return;
    if (champFormulaLocked(cSO)) { toast("Le championnat a commencé : les séries ne peuvent plus être ajoutées"); return; }
    openSerieModal(cSO, null);
  }
  else if (action === "serie-edit-open") {
    var cSE = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gSE = cSE ? state.groups.filter(function (x) { return x.id === cSE.groupId; })[0] : null;
    if (cSE && gSE && isAdminOf(gSE)) openSerieModal(cSE, serieById(cSE, el.dataset.id));
  }
  else if (action === "serie-save") {
    var cSS = state.champs.filter(function (x) { return x.id === el.dataset.id; })[0];
    var gSS = cSS ? state.groups.filter(function (x) { return x.id === cSS.groupId; })[0] : null;
    if (!cSS || !gSS || !isAdminOf(gSS)) return;
    var nmS = val("seName");
    if (!nmS || !String(nmS).trim()) { toast("Donne un nom à la série"); return; }
    if (el.dataset.sid) {
      var resSS = champSerieEdit(cSS, el.dataset.sid, { name: nmS, idxMin: val("seIdxMin"), idxMax: val("seIdxMax"), formula: val("seForm") }, val("seJustif"), state.me);
      if (resSS === "formuleverrouillee") toast("La formule de cette série est verrouillée : le championnat a commencé");
      else if (resSS === "justification") toast("Une justification est obligatoire (championnat commencé — correction exceptionnelle tracée)");
      else if (resSS === "ok") { saveState(); closeModal(); toast("Série mise à jour ✓"); }
      else toast("Modification impossible");
    } else {
      if (champFormulaLocked(cSS)) { toast("Le championnat a commencé : les séries ne peuvent plus être ajoutées"); render(); return; }
      cSS.series = cSS.series || [];
      cSS.series.push({ id: uid("sr"), name: String(nmS).trim(), idxMin: val("seIdxMin") === "" || val("seIdxMin") === null ? null : Number(val("seIdxMin")), idxMax: val("seIdxMax") === "" || val("seIdxMax") === null ? null : Number(val("seIdxMax")), formula: val("seForm") || champFormula(cSS).key, order: cSS.series.length });
      if (seriesOverlap(cSS)) {
        cSS.series.pop();
        toast("Cet intervalle d'index chevauche une série existante");
        render();
        return;
      }
      saveState(); closeModal(); toast("Série ajoutée ✓");
    }
    render();
  }
  else if (action === "serie-del") {
    var cSD = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gSD = cSD ? state.groups.filter(function (x) { return x.id === cSD.groupId; })[0] : null;
    if (!cSD || !gSD || !isAdminOf(gSD)) return;
    var resSD = champSerieDelete(cSD, el.dataset.id);
    if (resSD === "occupee") toast("Suppression impossible : des inscrits sont rattachés à cette série");
    else if (resSD === "ok") { saveState(); toast("Série supprimée"); }
    render();
  }
  else if (action === "serie-reassign-open") {
    var cRO = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gRO = cRO ? state.groups.filter(function (x) { return x.id === cRO.groupId; })[0] : null;
    if (cRO && gRO && isAdminOf(gRO)) openReassignModal(cRO, el.dataset.id);
  }
  else if (action === "serie-reassign-save") {
    var cRS = state.champs.filter(function (x) { return x.id === el.dataset.id; })[0];
    var gRS = cRS ? state.groups.filter(function (x) { return x.id === cRS.groupId; })[0] : null;
    if (!cRS || !gRS || !isAdminOf(gRS)) return;
    var resRS = champReassign(cRS, el.dataset.pid, val("raSerie"), val("raNote"), state.me);
    if (resRS === "justification") toast("Une justification est obligatoire pour réaffecter un joueur");
    else if (resRS === "serie") toast("Série introuvable");
    else if (resRS === "ok") { saveState(); closeModal(); toast("Joueur réaffecté — modification tracée dans l'historique ✓"); }
    render();
  }
  else if (action === "duo-open") {
    var cDO = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (cDO && champFormula(cDO).key === "match-foursome") openDuoModal(cDO);
  }
  else if (action === "reg-join-duo") {
    var cJD = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (!cJD) return;
    var resJD = champRegister(cJD, state.me, val("duoPartner"));
    if (resJD === "pending") toast("Demande envoyée — en attente de validation ⏳");
    else if (resJD === "in") toast("Inscription en duo confirmée ✓");
    else if (resJD === "complet") toast("Le nombre maximal de participants est atteint");
    else if (resJD === "ferme") toast("Les inscriptions sont fermées");
    else if (resJD === "deja") toast("Tu es déjà inscrit");
    else if (resJD === "idxmin" || resJD === "idxmax") toast("Index hors des limites du championnat");
    else if (resJD === "formule") toast("L'inscription en duo est réservée au Foursome");
    else if (resJD === "partenaire") toast("Partenaire indisponible ou non éligible");
    else if (resJD === "partenairedeja") toast("Ce partenaire est déjà inscrit");
    else toast("Inscription impossible");
    if (resJD === "in" || resJD === "pending") { saveState(); closeModal(); }
    render();
  }
  else if (action === "champ-edit-open") {
    var cE = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gE = cE ? state.groups.filter(function (x) { return x.id === cE.groupId; })[0] : null;
    if (cE && gE && isAdminOf(gE)) openChampEditModal(cE);
  }
  else if (action === "champ-edit-save") {
    var cES = state.champs.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (!cES) return;
    var nm = val("ceName");
    if (!nm) { toast("Le nom est obligatoire"); return; }
    var stTs = val("ceStart") ? new Date(val("ceStart") + "T00:00").getTime() : cES.start;
    var enTs = val("ceEnd") ? new Date(val("ceEnd") + "T23:59").getTime() : cES.end;
    if (enTs < stTs) { toast("La fin doit être après le début"); return; }
    cES.name = nm; cES.desc = val("ceDesc") || "";
    var fSel2 = document.getElementById("ceFormula");
    if (fSel2 && !champFormulaLocked(cES)) {
      var fk2 = fSel2.value;
      if (formulaInfo(fk2)) cES.formula = fk2; /* formule modifiable tant que rien n'a commence */
    }
    cES.format = champFormula(cES).label;
    cES.start = stTs; cES.end = enTs; cES.status = val("ceStatus") || cES.status;
    cES.rules = val("ceRules") || "";
    cES.courses = [];
    document.querySelectorAll(".ce-course").forEach(function (cb) { if (cb.checked) cES.courses.push(cb.value); });
    cES.regMode = val("ceRegMode") || "ouvert"; cES.regValid = val("ceRegValid") || "auto";
    cES.regOpen = val("ceRegOpen") ? new Date(val("ceRegOpen") + "T00:00").getTime() : null;
    cES.regClose = val("ceRegClose") ? new Date(val("ceRegClose") + "T23:59").getTime() : null;
    cES.regMax = Math.max(0, Number(val("ceRegMax")) || 0);
    var iMn2 = val("ceIdxMin"), iMx2 = val("ceIdxMax");
    var nMn2 = iMn2 === "" || iMn2 === null ? null : Number(iMn2);
    var nMx2 = iMx2 === "" || iMx2 === null ? null : Number(iMx2);
    if (nMn2 !== null && nMx2 !== null && nMn2 > nMx2) { toast("L\u2019index minimum doit être inférieur au maximum"); return; }
    cES.idxMin = nMn2; cES.idxMax = nMx2;
    if ((cES.series || []).length && !champStarted(cES)) { var smE2 = val("ceSeriesMode"); if (smE2) cES.seriesMode = smE2; }
    if (champStarted(cES)) cES.formulaLocked = true; /* verrou cote code, applique a chaque enregistrement */
    saveState(); closeModal(); render(); toast("Championnat mis à jour ✓");
  }
  else if (action === "champ-status") {
    var cSt = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gSt = cSt ? state.groups.filter(function (x) { return x.id === cSt.groupId; })[0] : null;
    if (cSt && gSt && isAdminOf(gSt)) { cSt.status = el.dataset.v; saveState(); render(); toast("Statut : " + champStatusInfo(cSt).label); }
  }
  else if (action === "reg-join") {
    var cJ = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (!cJ) return;
    var resJ = champRegister(cJ, state.me);
    if (resJ === "pending") toast("Demande envoyée — en attente de validation ⏳");
    else if (resJ === "in") toast("Inscription confirmée ✓");
    else if (resJ === "complet") toast("Le nombre maximal de participants est atteint");
    else if (resJ === "ferme") toast("Les inscriptions sont fermées");
    else if (resJ === "deja") toast("Tu es déjà inscrit");
    else if (resJ === "idxmin") toast("Index trop bas pour ce championnat" + (champEligibilityTxt(cJ) ? " (" + champEligibilityTxt(cJ) + ")" : ""));
    else if (resJ === "idxmax") toast("Index trop élevé pour ce championnat" + (champEligibilityTxt(cJ) ? " (" + champEligibilityTxt(cJ) + ")" : ""));
    else if (resJ === "serie") toast("Aucune série ne correspond à ton index");
    else if (resJ === "formule") toast("L’inscription en duo est réservée au Foursome");
    else if (resJ === "partenaire") toast("Partenaire indisponible ou non éligible");
    else if (resJ === "partenairedeja") toast("Ce partenaire est déjà inscrit");
    else toast("Inscription impossible");
    if (resJ === "in" || resJ === "pending") saveState();
    render();
  }
  else if (action === "reg-leave") {
    var cL = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (cL && champUnregister(cL, state.me)) { saveState(); toast("Tu es désinscrit"); }
    else toast("Désinscription impossible après le début");
    render();
  }
  else if (action === "reg-validate" || action === "reg-refuse" || action === "reg-remove") {
    var cR = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gR = cR ? state.groups.filter(function (x) { return x.id === cR.groupId; })[0] : null;
    var regR = cR ? champRegOf(cR, el.dataset.id) : null;
    if (cR && gR && isAdminOf(gR) && regR) {
      if (action === "reg-validate") { regR.status = "in"; toast("Inscription validée ✓"); }
      else if (action === "reg-refuse") { regR.status = "refuse"; toast("Inscription refusée"); }
      else { cR.regs = cR.regs.filter(function (r) { return r.pid !== regR.pid; }); toast("Retiré des inscrits"); }
      saveState();
    }
    render();
  }
  else if (action === "reg-add-open") {
    var cRA = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gRA = cRA ? state.groups.filter(function (x) { return x.id === cRA.groupId; })[0] : null;
    if (cRA && gRA && isAdminOf(gRA)) openRegAddModal(cRA, gRA);
  }
  else if (action === "reg-add-save") {
    var cRS = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (cRS) {
      document.querySelectorAll(".ra-chk").forEach(function (cb) {
        if (cb.checked && !champRegOf(cRS, cb.value)) cRS.regs.push({ pid: cb.value, status: "in", date: Date.now() });
      });
      saveState(); toast("Inscrits ajoutés ✓");
    }
    closeModal(); render();
  }
  else if (action === "bracket-create-open") {
    var cB = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gB = cB ? state.groups.filter(function (x) { return x.id === cB.groupId; })[0] : null;
    if (cB && gB && isAdminOf(gB) && !cB.bracket) openBracketCreateModal(cB, gB);
  }
  else if (action === "bracket-kind") {
    uiState.bracketKind = el.dataset.v;
    document.querySelectorAll('[data-action="bracket-kind"]').forEach(function (b) { b.classList.toggle("active", b.dataset.v === uiState.bracketKind); });
    var bi = document.getElementById("btIndiv"), bt = document.getElementById("btTeams");
    if (bi) bi.style.display = uiState.bracketKind === "indiv" ? "" : "none";
    if (bt) bt.style.display = uiState.bracketKind === "foursome" ? "" : "none";
  }
  else if (action === "bracket-protect") {
    uiState.bracketProtect = el.dataset.v === "1";
    document.querySelectorAll('[data-action="bracket-protect"]').forEach(function (b) { b.classList.toggle("active", b.dataset.v === el.dataset.v); });
  }
  else if (action === "bracket-team-row-add") bracketTeamRowAdd();
  else if (action === "bracket-team-row-del") { var rowD = el.closest(".bt-row"); if (rowD) rowD.remove(); }
  else if (action === "bracket-create-save") {
    var cBC = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gBC = cBC ? state.groups.filter(function (x) { return x.id === cBC.groupId; })[0] : null;
    if (!cBC || !gBC || !isAdminOf(gBC) || cBC.bracket) return;
    var desc2 = [];
    if (uiState.bracketKind === "foursome") {
      document.querySelectorAll("#btTeamRows .bt-row").forEach(function (row) {
        var a = row.querySelector(".bt-a").value, b = row.querySelector(".bt-b").value;
        if (a && b) desc2.push({ a: a, b: b });
      });
      var seen2 = [];
      for (var di = 0; di < desc2.length; di++) {
        var duo = [desc2[di].a, desc2[di].b];
        for (var dj = 0; dj < duo.length; dj++) {
          if (seen2.indexOf(duo[dj]) !== -1) { toast("Un joueur ne peut appartenir qu'à une seule équipe"); return; }
          seen2.push(duo[dj]);
        }
      }
      if (desc2.length < 2) { toast("Il faut au moins 2 équipes de 2 joueurs"); return; }
    } else {
      document.querySelectorAll(".bt-chk").forEach(function (cb) { if (cb.checked) desc2.push({ a: cb.value }); });
      if (desc2.length < 2) { toast("Il faut au moins 2 participants"); return; }
    }
    var dlTs = val("btDeadline") ? new Date(val("btDeadline") + "T23:59").getTime() : cBC.end;
    cBC.bracket = buildBracket(desc2, uiState.bracketProtect);
    cBC.bracket.pronoDeadline = dlTs;
    matchPronosTick(cBC);
    saveState(); closeModal(); render(); toast("Tableau généré 🏁 · pronostics anonymes ouverts");
  }
  else if (action === "bracket-del") {
    var cBD = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    var gBD = cBD ? state.groups.filter(function (x) { return x.id === cBD.groupId; })[0] : null;
    if (cBD && gBD && isAdminOf(gBD)) { cBD.bracket = null; saveState(); toast("Tableau supprimé"); }
    render();
  }
  else if (action === "bracket-res-open") {
    var cRO = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (cRO && isAdminOf(state.groups.filter(function (x) { return x.id === cRO.groupId; })[0])) openMatchResultModal(cRO, el.dataset.id);
  }
  else if (action === "bracket-res-winner") {
    uiState.mpWinner = el.dataset.v;
    document.querySelectorAll("#mpWinners .chip").forEach(function (b) { b.classList.toggle("active", b.dataset.v === uiState.mpWinner); });
  }
  else if (action === "bracket-res-save") {
    var cBS = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
    if (!cBS || !cBS.bracket) return;
    if (!uiState.mpWinner) { toast("Choisis le vainqueur"); return; }
    var out = applyBracketResult(cBS, el.dataset.id, uiState.mpWinner, val("mpScore"), state.me);
    if (out !== "ok") { toast("Résultat invalide"); return; }
    var fBS = bracketFindMatch(cBS, el.dataset.id);
    matchPronosSettle(cBS, fBS.m);
    saveState(); closeModal(); render(); toast("Résultat validé 🏁 · pronostics recalculés");
  }
  else if (action === "group-logo-open") {
    var gLo = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gLo && isAdminOf(gLo)) openLogoModal(gLo);
  }
  else if (action === "group-logo-save") {
    var gLS = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gLS && isAdminOf(gLS) && uiState.logoTmp) {
      gLS.logo = uiState.logoTmp; saveState(); closeModal(); render(); toast("Logo enregistré ⛳");
    } else { toast("Choisis d'abord une image"); }
  }
  else if (action === "group-admin-tog") {
    var gAT = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    var mid3 = el.dataset.id;
    if (gAT && gAT.ownerId === state.me) {
      gAT.admins = gAT.admins || [];
      var was3 = gAT.admins.indexOf(mid3) !== -1;
      if (was3) gAT.admins = gAT.admins.filter(function (x) { return x !== mid3; });
      else gAT.admins.push(mid3);
      saveState(); toast(was3 ? "Droits d'administrateur retirés" : "Nouvel administrateur nommé ✓");
    }
    render();
  }
  else if (action === "group-member-remove") {
    var gMR = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    var mid4 = el.dataset.id;
    if (gMR && isAdminOf(gMR) && mid4 !== gMR.ownerId && mid4 !== state.me) {
      gMR.members = gMR.members.filter(function (x) { return x !== mid4; });
      gMR.admins = (gMR.admins || []).filter(function (x) { return x !== mid4; });
      gMR.pending = gMR.pending.filter(function (x) { return x !== mid4; });
      /* les inscriptions en cours de ce membre aux championnats du groupe sont retirées, l'historique est conservé */
      state.champs.forEach(function (c) { if (c.groupId === gMR.id && c.regs) c.regs = c.regs.filter(function (r) { return r.pid !== mid4; }); });
      saveState(); toast("Membre retiré · cartes et historique conservés");
    }
    render();
  }
  else if (action === "cal-mode") { uiState.calMode = el.dataset.v; render(); }
  else if (action === "cal-prev" || action === "cal-next") {
    var base2 = uiState.calMonth || calMonthStart(Date.now());
    var d2b = new Date(base2);
    uiState.calMonth = new Date(d2b.getFullYear(), d2b.getMonth() + (action === "cal-next" ? 1 : -1), 1).getTime();
    render();
  }
  else if (action === "event-create-open") {
    var gEv = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (gEv && isAdminOf(gEv)) openEventModal(gEv, null, el.dataset.champ || null);
  }
  else if (action === "event-edit-open") {
    var gEe = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    var evE = gEe ? (gEe.events || []).filter(function (x) { return x.id === el.dataset.id; })[0] : null;
    if (gEe && evE && isAdminOf(gEe)) openEventModal(gEe, evE);
  }
  else if (action === "event-save") {
    var gEv2 = state.groups.filter(function (x) { return x.id === el.dataset.id; })[0];
    if (!gEv2 || !isAdminOf(gEv2)) return;
    var evName = val("evName");
    if (!evName) { toast("Donne un nom à l'événement"); return; }
    var evTs = val("evDate") ? new Date(val("evDate") + "T" + (val("evTime") || "08:00")).getTime() : Date.now();
    if (uiState.eventEditId) {
      var evOld = (gEv2.events || []).filter(function (x) { return x.id === uiState.eventEditId; })[0];
      if (evOld) {
        evOld.name = evName; evOld.date = evTs; evOld.time = val("evTime");
        evOld.courseId = val("evCourse") || null; evOld.format = val("evFormat");
        evOld.desc = val("evDesc"); evOld.champId = val("evChamp") || null;
      }
    } else {
      if (!gEv2.events) gEv2.events = [];
      gEv2.events.push({ id: uid("e"), name: evName, date: evTs, time: val("evTime"), courseId: val("evCourse") || null, format: val("evFormat"), desc: val("evDesc"), champId: val("evChamp") || null, by: state.me, created: Date.now() });
    }
    saveState(); closeModal(); render(); toast("Événement enregistré 📅");
  }
  else if (action === "group-panel") { uiState.groupPanel = uiState.groupPanel === "membres" ? null : "membres"; render(); }
  else if (action === "calev-open") {
    var keyC = el.dataset.e || "";
    if (keyC.indexOf("r:") === 0) {
      uiState.roundId = keyC.slice(2);
      currentView = "scorecard";
      render();
    } else if (keyC.indexOf("k:") === 0) {
      var kcEv = state.champs.filter(function (x) { return (x.comps || []).some(function (k) { return k.id === keyC.slice(2); }); })[0];
      if (kcEv) { uiState.champId = kcEv.id; uiState.champTab = "comps"; uiState.groupView = kcEv.groupId; currentView = "groupes"; render(); }
    } else {
      uiState.groupView = el.dataset.g;
      currentView = "groupes";
      render();
      var tCal = document.getElementById("sec-cal");
      if (tCal && typeof tCal.scrollIntoView === "function") { try { tCal.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (eCal) { tCal.scrollIntoView(); } }
    }
  }
  else if (action === "cal-pers-day") { uiState.calPersDay = parseInt(el.dataset.d, 10); render(); }
  else if (action === "cal-pers-prev") { var mPv = new Date(calPersBase()); mPv.setMonth(mPv.getMonth() - 1); uiState.calPersMonth = calMonthStart(mPv.getTime()); uiState.calPersDay = null; render(); }
  else if (action === "cal-pers-next") { var mNx = new Date(calPersBase()); mNx.setMonth(mNx.getMonth() + 1); uiState.calPersMonth = calMonthStart(mNx.getTime()); uiState.calPersDay = null; render(); }
  else if (action === "event-del") {
    var gEd = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    var evD = gEd ? (gEd.events || []).filter(function (x) { return x.id === el.dataset.id; })[0] : null;
    if (gEd && evD && isAdminOf(gEd)) {
      gEd.events = gEd.events.filter(function (x) { return x.id !== evD.id; });
      gEd.docs = (gEd.docs || []).filter(function (d) { return !(d.kind === "event" && d.refId === evD.id); });
      saveState(); toast("Événement supprimé");
    }
    render();
  }
  else if (action === "doc-add-open") {
    var gDA = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    if (gDA && isAdminOf(gDA)) openDocModal(gDA, el.dataset.kind, el.dataset.ref, null);
  }
  else if (action === "doc-replace-open") {
    var gDR = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    var docR = gDR ? (gDR.docs || []).filter(function (x) { return x.id === el.dataset.id; })[0] : null;
    if (gDR && docR && isAdminOf(gDR)) openDocModal(gDR, docR.kind, docR.refId, docR);
  }
  else if (action === "doc-save") {
    var gDS = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    if (!gDS || !isAdminOf(gDS)) return;
    if (!uiState.docTmp) { toast("Choisis d'abord un fichier PDF, JPEG ou PNG"); return; }
    try {
      if (uiState.docEditId) {
        var docO = (gDS.docs || []).filter(function (x) { return x.id === uiState.docEditId; })[0];
        if (docO) { docO.name = uiState.docTmp.name; docO.size = uiState.docTmp.size; docO.dataUrl = uiState.docTmp.dataUrl; docO.comment = val("docComment"); }
        toast("Document remplacé ↻");
      } else {
        if (!gDS.docs) gDS.docs = [];
        gDS.docs.push({ id: uid("d"), kind: el.dataset.kind, refId: el.dataset.ref, name: uiState.docTmp.name, size: uiState.docTmp.size, dataUrl: uiState.docTmp.dataUrl, comment: val("docComment"), by: state.me, date: Date.now() });
        toast("Document ajouté 📎");
      }
      saveState();
    } catch (err) { toast("Stockage plein : supprime des documents pour en ajouter"); }
    uiState.docTmp = null;
    closeModal(); render();
  }
  else if (action === "doc-del") {
    var gDD = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    if (gDD && isAdminOf(gDD)) {
      gDD.docs = (gDD.docs || []).filter(function (x) { return x.id !== el.dataset.id; });
      saveState(); toast("Document supprimé");
    }
    render();
  }
  else if (action === "doc-open") {
    var gDO = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
    var docO2 = gDO ? (gDO.docs || []).filter(function (x) { return x.id === el.dataset.id; })[0] : null;
    if (docO2) docOpen(docO2);
  }
  else if (action === "pro-toggle") {
    if (!state.proVis) state.proVis = [];
    var ptId = el.dataset.id;
    var ptP = playerById(ptId);
    var wasOn = state.proVis.indexOf(ptId) !== -1;
    if (wasOn) state.proVis = state.proVis.filter(function (x) { return x !== ptId; });
    else state.proVis.push(ptId);
    if (ptP) {
      if (!ptP.proStudents) ptP.proStudents = [];
      if (wasOn) ptP.proStudents = ptP.proStudents.filter(function (x) { return x !== state.me; });
      else if (ptP.proStudents.indexOf(state.me) === -1) ptP.proStudents.push(state.me);
    }
    saveState();
    notify("", wasOn ? "Suivi d\u00e9sactiv\u00e9 : <b>" + esc(ptP ? ptP.name : "") + "</b> n'est plus ton pro." : "<b>" + esc(ptP ? ptP.name : "") + "</b> est maintenant ton pro  : il voit toutes tes cartes et statistiques et peut t'envoyer des notes.", "info");
    render(); toast(wasOn ? "Suivi d\u00e9sactiv\u00e9" : "Suivi activ\u00e9 ");
  }
  else if (action === "pro-dossier-open") { uiState.proStudentId = el.dataset.id; currentView = "prodossier"; render(); }
  else if (action === "pro-dossier-back") { uiState.proStudentId = null; currentView = "amis"; render(); }
  else if (action === "pro-note-open") { openProNoteModal(uiState.proStudentId, el.dataset.id && el.dataset.id !== "all" ? el.dataset.id : null); }
  else if (action === "pro-note-save") {
    var pnTxt = (document.getElementById("proNoteTxt").value || "").trim();
    if (!pnTxt || !uiState.proStudentId) { toast("\u00c9cris d'abord une note"); return; }
    if (!state.proNotes) state.proNotes = [];
    state.proNotes.unshift({ id: uid("n"), byId: state.me, aboutId: uiState.proStudentId, roundId: el.dataset.round || null, text: pnTxt, date: Date.now() });
    saveState(); closeModal(); render(); toast("Note enregistr\u00e9e ");
  }
  else if (action === "pro-note-del") {
    var pnDel = (state.proNotes || []).filter(function (n) { return n.id === el.dataset.id; })[0];
    if (pnDel && pnDel.byId === state.me) { state.proNotes = state.proNotes.filter(function (n) { return n.id !== el.dataset.id; }); saveState(); }
    render();
  }
});

/* Champs live : recherche d'amis, formulaire de parcours */
document.addEventListener("input", function (e) {
  if (e.target.id === "acName") uiState.acName = e.target.value;
  else if (e.target.id === "acCity") uiState.acCity = e.target.value;
  else if (e.target.id === "acCountry") uiState.acCountry = e.target.value;
  else if (e.target.id && e.target.id.indexOf("ac-par-") === 0) {
    var total = document.getElementById("acTotal");
    if (total) total.textContent = acComputeTotal();
  }
  if (e.target.dataset && e.target.dataset.actionInput === "friend-search") {
    uiState.friendsQuery = e.target.value;
    var scroll = window.scrollY;
    render();
    var input = document.getElementById("friendSearch");
    if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    window.scrollTo(0, scroll);
  }
  if (e.target.dataset && e.target.dataset.actionInput === "course-search") {
    uiState.courseQuery = e.target.value;
    var scrollC = window.scrollY;
    render();
    var inputC = document.getElementById("courseSearch");
    if (inputC) { inputC.focus(); inputC.setSelectionRange(inputC.value.length, inputC.value.length); }
    window.scrollTo(0, scrollC);
  }
  if (e.target.dataset && e.target.dataset.actionInput === "tab-search") {
    uiState.tabQuery = e.target.value;
    var scrollT = window.scrollY;
    render();
    var inputT = document.getElementById("tabSearch");
    if (inputT) { inputT.focus(); inputT.setSelectionRange(inputT.value.length, inputT.value.length); }
    window.scrollTo(0, scrollT);
  }
});

/* Listes déroulantes des filtres statistiques */
document.addEventListener("change", function (e) {
  if (e.target.id === "wizDate" && wizard) { wizard.date = e.target.value; return; }
  else if (e.target.id === "wizName" && wizard) { wizard.name = e.target.value.trim(); return; }
  else if (e.target.id === "statCourse") { uiState.perfCourse = e.target.value; render(); }
  else if (e.target.id === "statType") { uiState.perfType = e.target.value; render(); }
  else if (e.target.id === "statChamp") { uiState.perfChamp = e.target.value; render(); }
  else if (e.target.id === "netPct" && wizard) { wizard.netPct = Math.max(0, Math.min(100, Number(e.target.value) || 0)); render(); }
  else if (e.target.id === "wizPartner" && wizard) { wizard.partnerId = e.target.value || null; if (wizard.opp2Id === wizard.partnerId) wizard.opp2Id = null; wizardPrefillCrs(); render(); }
  else if (e.target.id === "wizOpp2" && wizard) { wizard.opp2Id = e.target.value || null; wizardPrefillCrs(); render(); }
  else if (e.target.id === "crMe" && wizard) { wizard.crs.me = Math.max(0, Number(e.target.value) || 0); render(); }
  else if (e.target.id === "crPart" && wizard) { wizard.crs.part = Math.max(0, Number(e.target.value) || 0); render(); }
  else if (e.target.id === "crOpp" && wizard) { wizard.crs.opp = Math.max(0, Number(e.target.value) || 0); render(); }
  else if (e.target.id === "crOpp2" && wizard) { wizard.crs.opp2 = Math.max(0, Number(e.target.value) || 0); render(); }
  else if (e.target.id === "chou1" && wizard) { wizard.chou1 = e.target.value || null; if (wizard.chou2 === wizard.chou1) wizard.chou2 = null; if (wizard.renardKey === "p1" && !wizard.chou1) wizard.renardKey = "me"; render(); }
  else if (e.target.id === "chou2" && wizard) { wizard.chou2 = e.target.value || null; if (wizard.chou1 === wizard.chou2) wizard.chou1 = null; if (wizard.renardKey === "p2" && !wizard.chou2) wizard.renardKey = "me"; render(); }
  else if (e.target.id === "chou3" && wizard) { wizard.chou3 = e.target.value || null; render(); }
  else if (e.target.id === "objMetric") { uiState.objMetric = e.target.value; }
  else if (e.target.id === "classementChamp") { uiState.classementChamp = e.target.value; render(); }
  else if (e.target.id === "cardComp") {
    var rCC = state.rounds.filter(function (x) { return x.id === e.target.getAttribute("data-rid"); })[0];
    if (rCC) { rCC.compId = e.target.value || null; saveState(); render(); }
  }
  else if (e.target.id === "courseEditCourse") { courseEditOpen(e.target.value); }
  else if (e.target.id === "docFile") {
    var fD = e.target.files && e.target.files[0];
    if (!fD) return;
    if (fD.size > DOC_LIMIT) { toast("Fichier trop lourd (max " + docSizeTxt(DOC_LIMIT) + ")"); e.target.value = ""; return; }
    var rdD = new FileReader();
    rdD.onload = function () {
      var du = String(rdD.result || "");
      if (!docMagicOk(fD.name, du)) { toast("Format non reconnu : PDF, JPEG ou PNG uniquement"); uiState.docTmp = null; return; }
      uiState.docTmp = { name: fD.name, size: fD.size, dataUrl: du };
      toast("Fichier prêt ✓ — clique sur Enregistrer");
    };
    rdD.readAsDataURL(fD);
  }
  else if (e.target.id === "logoFile") {
    var fL = e.target.files && e.target.files[0];
    if (!fL) return;
    if (fL.size > 2 * 1024 * 1024) { toast("Image trop lourde (max 2 Mo)"); return; }
    if (!/^image\/(jpeg|png|webp)$/.test(fL.type || "")) { toast("Formats acceptés : JPEG, PNG, WebP"); return; }
    var rdL = new FileReader();
    rdL.onload = function () {
      var src = String(rdL.result || "");
      try {
        var imgL = new Image();
        imgL.onload = function () {
          try {
            var side = 200, cv = document.createElement("canvas");
            cv.width = side; cv.height = side;
            var cx = cv.getContext && cv.getContext("2d");
            if (cx) { var wL = imgL.width, hL = imgL.height, sL = Math.min(wL, hL); cx.drawImage(imgL, (wL - sL) / 2, (hL - sL) / 2, sL, sL, 0, 0, side, side); uiState.logoTmp = cv.toDataURL("image/jpeg", 0.85); }
            else uiState.logoTmp = src;
          } catch (err) { uiState.logoTmp = src; }
          toast("Logo prêt ✓ — clique sur Enregistrer");
        };
        imgL.onerror = function () { uiState.logoTmp = src; toast("Logo prêt ✓"); };
        imgL.src = src;
      } catch (err) { uiState.logoTmp = src; toast("Logo prêt ✓"); }
    };
    rdL.readAsDataURL(fL);
  }
});

/* Touche Entrée : valider les formulaires de connexion / inscription */
document.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" || currentView !== "auth") return;
  if (e.target.id && e.target.id.indexOf("su-") === 0) doSignup();
  else if (e.target.id && e.target.id.indexOf("li-") === 0) doLogin();
});

/* Saisie clavier physique sur la carte de score : chiffres = score/putts, P = par, G = GIR, T = putts, flèches = trou */
document.addEventListener("keydown", function (e) {
  if (currentView !== "scorecard" || !wizard || wizard.step !== 3) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var t = e.target;
  if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
  var nH = courseById(wizard.courseId).pars.length;
  var k = e.key;
  function advance() { if (wizard.selHole < nH - 1) wizard.selHole++; }
  if (k === "x" || k === "X") {
    if (wizard.entryTarget === "partner") { wizard.partnerScores[wizard.selHole] = 0; advance(); }
    else if (oppViewNow()) { activeScoreArr()[wizard.selHole] = 0; advance(); }
    else if (wizard.entryTarget !== "putts") { wizard.scores[wizard.selHole] = 0; advance(); }
  }
  else if (/^[0-9]$/.test(k)) {
    var v = k === "0" ? 10 : Number(k);
    if (wizard.entryTarget === "putts") { wizard.details[wizard.selHole].p = v > 9 ? null : v; }
    else if (wizard.entryTarget === "partner") { wizard.partnerScores[wizard.selHole] = v; }
    else if (oppViewNow()) { activeScoreArr()[wizard.selHole] = v; }
    else { wizard.scores[wizard.selHole] = v; }
    advance();
  }
  else if (k === "ArrowRight") { wizard.selHole = Math.min(nH - 1, wizard.selHole + 1); }
  else if (k === "ArrowLeft") { wizard.selHole = Math.max(0, wizard.selHole - 1); }
  else if (k === "p" || k === "P") {
    if (wizard.entryTarget === "putts") wizard.details[wizard.selHole].p = null;
    else if (wizard.entryTarget === "partner") wizard.partnerScores[wizard.selHole] = courseById(wizard.courseId).pars[wizard.selHole];
    else if (oppViewNow()) activeScoreArr()[wizard.selHole] = courseById(wizard.courseId).pars[wizard.selHole];
    else wizard.scores[wizard.selHole] = courseById(wizard.courseId).pars[wizard.selHole];
  }
  else if (k === "g" || k === "G") {
    var g0 = wizard.details[wizard.selHole].g;
    wizard.details[wizard.selHole].g = g0 === null ? true : g0 === true ? false : null;
  }
  else if (k === "t" || k === "T") { wizard.entryTarget = wizard.entryTarget === "putts" ? "score" : "putts"; }
  else return;
  e.preventDefault();
  render();
});

