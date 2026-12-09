/* ============================================================
   Pitcher Golf — Application (vue, navigation, interactions)
   ============================================================ */

/* ---------- Icônes SVG ---------- */
var ICONS = {
  home: '<svg class="stroke" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/></svg>',
  chart: '<svg class="stroke" viewBox="0 0 24 24"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></svg>',
  flag: '<svg class="stroke" viewBox="0 0 24 24"><path d="M6 21V4"/><path d="M6 4h11l-2.5 3.5L17 11H6"/></svg>',
  users: '<svg class="stroke" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 15.2c2.6.2 4.5 2 4.5 4.8"/></svg>',
  user: '<svg class="stroke" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/></svg>',
  bell: '<svg class="stroke" viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/></svg>',
  back: '<svg class="stroke" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg class="stroke" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
  check: '<svg class="stroke" viewBox="0 0 24 24"><path d="M4 12.5 9.5 18 20 6.5"/></svg>',
  trash: '<svg class="stroke" viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6.5 7l1 13h9l1-13"/></svg>',
  swords: '<svg class="stroke" viewBox="0 0 24 24"><path d="M4 4l7 7"/><path d="M4 4v4M4 4h4"/><path d="M20 4l-7 7"/><path d="M20 4v4M20 4h-4"/><path d="M4 20l5-5"/><path d="M20 20l-5-5"/><path d="M4 20h3M20 20h-3"/></svg>',
  calendar: '<svg class="stroke" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17"/><path d="M8 3v4M16 3v4"/></svg>',
  trophy: '<svg class="stroke" viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 5"/><path d="M17 6h3a3 3 0 0 1-3 5"/><path d="M12 14v3"/><path d="M8.5 20.5h7"/><path d="M12 17c-1.5 0-2.5 1.2-2.7 3.5h5.4C14.5 18.2 13.5 17 12 17z"/></svg>',
};

function ico(name) {
  return '<span class="ico">' + (ICONS[name] || "") + "</span>";
}

/* ---------- État d'interface ---------- */
var currentView = "accueil";
var uiState = { statsTab: "stats", friendsQuery: "", profilTab: "profil", authTab: null, acHoles: 18, acName: "", acCity: "" };
var wizard = null;

/* ---------- Utilitaires ---------- */
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function avatarHtml(player, size) {
  var initials = player.name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
  return '<div class="avatar ' + (size || "") + '" style="background:' + player.color + '">' + initials + "</div>";
}
function toast(msg) {
  var root = document.getElementById("toast-root");
  var el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = msg;
  root.appendChild(el);
  setTimeout(function () { el.remove(); }, 2600);
}
function todayISO() {
  var d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

/* ---------- Modales ---------- */
function openModal(html) {
  var root = document.getElementById("modal-root");
  root.classList.remove("hidden");
  root.innerHTML = '<div class="sheet"><div class="sheet-handle"></div>' + html + "</div>";
}
function closeModal() {
  var root = document.getElementById("modal-root");
  root.classList.add("hidden");
  root.innerHTML = "";
}

/* ============================================================
   VUES
   ============================================================ */

function render() {
  var loggedIn = state.auth && state.auth.loggedIn;
  if (!loggedIn && currentView !== "auth") currentView = "auth";
  if (loggedIn && currentView === "auth") currentView = "accueil";

  var view = document.getElementById("view");
  if (currentView === "auth") view.innerHTML = viewAuth();
  else if (currentView === "accueil") view.innerHTML = viewHome();
  else if (currentView === "jouer") view.innerHTML = viewPlay();
  else if (currentView === "stats") view.innerHTML = viewStats();
  else if (currentView === "amis") view.innerHTML = viewFriends();
  else if (currentView === "profil") view.innerHTML = viewProfil();
  else if (currentView === "scorecard") view.innerHTML = viewScorecard();

  document.querySelectorAll(".navbtn").forEach(function (b) {
    b.classList.toggle("active", b.dataset.nav === currentView);
  });
  var badge = document.getElementById("notifBadge");
  var n = unreadCount();
  badge.classList.toggle("hidden", n === 0);
  badge.textContent = n;
  window.scrollTo(0, 0);
}

function sectionTitle(txt, right) {
  return '<div class="section-title"><h2>' + txt + "</h2>" + (right || "") + "</div>";
}

/* ---------- CONNEXION / INSCRIPTION ---------- */
function val(id) {
  var el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function viewAuth() {
  var tab = uiState.authTab || (state.auth && state.auth.account ? "login" : "signup");
  var html =
    '<div class="auth-hero">' +
    '<div class="auth-logo">⛳</div>' +
    '<div class="auth-name">Pitcher<em>golf</em></div>' +
    '<div class="auth-tag">Le golf, simplement. Enregistre tes scores, défie tes amis.</div>' +
    "</div>" +
    '<div class="segments">' +
    '<button class="segment ' + (tab === "signup" ? "active" : "") + '" data-action="auth-tab" data-tab="signup">Créer un compte</button>' +
    '<button class="segment ' + (tab === "login" ? "active" : "") + '" data-action="auth-tab" data-tab="login">Se connecter</button>' +
    "</div>" +
    '<div class="card">';

  if (tab === "signup") {
    html +=
      '<div class="form-grid">' +
      '<div class="field"><label>Nom</label><input id="su-nom" type="text" placeholder="Dupont" autocomplete="family-name"></div>' +
      '<div class="field"><label>Prénom</label><input id="su-prenom" type="text" placeholder="Camille" autocomplete="given-name"></div>' +
      '<div class="field"><label>Adresse e-mail</label><input id="su-email" type="email" placeholder="camille@exemple.fr" autocomplete="email"></div>' +
      '<div class="field"><label>Pseudo</label><input id="su-pseudo" type="text" placeholder="camille_golf" autocomplete="username"></div>' +
      '<div class="field"><label>Mot de passe</label><input id="su-pass" type="password" placeholder="Minimum 4 caractères" autocomplete="new-password"></div>' +
      '<button class="btn btn-primary btn-lg btn-block" data-action="auth-signup">Créer mon compte</button>' +
      "</div>";
  } else {
    html +=
      '<div class="form-grid">' +
      '<div class="field"><label>Pseudo ou e-mail</label><input id="li-ident" type="text" placeholder="camille_golf" autocomplete="username"></div>' +
      '<div class="field"><label>Mot de passe</label><input id="li-pass" type="password" autocomplete="current-password"></div>' +
      '<button class="btn btn-primary btn-lg btn-block" data-action="auth-login">Se connecter</button>' +
      "</div>";
  }

  html += "</div>";

  if (state.auth && state.auth.account) {
    html += '<p class="auth-note">Compte existant : ' + esc(state.auth.account.pseudo) + " · " + esc(state.auth.account.email) + "</p>";
  }
  html += '<button class="btn btn-ghost btn-block auth-demo" data-action="auth-demo">Essayer en mode démonstration</button>';
  return html;
}

function doSignup() {
  var nom = val("su-nom"), prenom = val("su-prenom"), email = val("su-email"), pseudo = val("su-pseudo"), pass = val("su-pass");
  if (!nom || !prenom || !pseudo) { toast("Nom, prénom et pseudo sont obligatoires"); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast("Adresse e-mail invalide"); return; }
  if (pass.length < 4) { toast("Mot de passe trop court (4 caractères minimum)"); return; }

  state.auth = {
    loggedIn: true,
    mode: "account",
    account: { nom: nom, prenom: prenom, email: email, pseudo: pseudo, passHash: hashPass(pass) },
  };

  /* Le compte prend la place du profil courant, avec un historique vierge */
  state.players.forEach(function (p) {
    if (p.id === state.me) {
      p.name = pseudo;
      p.firstName = prenom;
      p.lastName = nom;
      p.email = email;
    }
  });
  state.rounds = state.rounds.filter(function (r) { return r.userId !== state.me; });
  state.posts = state.posts.filter(function (p) { return p.userId !== state.me; });
  state.invites = state.invites.filter(function (i) { return i.fromId !== state.me && i.toIds.indexOf(state.me) === -1; });
  state.challenges = state.challenges.filter(function (c) { return c.fromId !== state.me && c.toId !== state.me; });
  state.notifications = [];
  notify("⛳", "Bienvenue sur Pitcher, <b>" + esc(pseudo) + "</b> ! Enregistre ta première partie et défie tes amis.", "info");

  saveState();
  currentView = "accueil";
  render();
  toast("Bienvenue " + esc(prenom) + " ! Ton compte est créé ✓");
}

function doLogin() {
  var ident = val("li-ident").toLowerCase(), pass = val("li-pass");
  var acc = state.auth && state.auth.account;
  if (!acc) { toast("Aucun compte enregistré — crée-en un d’abord"); return; }
  if ((acc.email.toLowerCase() === ident || acc.pseudo.toLowerCase() === ident) && acc.passHash === hashPass(pass)) {
    state.auth.loggedIn = true;
    state.auth.mode = "account";
    saveState();
    currentView = "accueil";
    render();
    toast("Connexion réussie ✓");
  } else {
    toast("Identifiant ou mot de passe incorrect");
  }
}

/* ---------- AJOUT DE PARCOURS ---------- */
function acComputeTotal() {
  var t = 0;
  for (var i = 0; i < uiState.acHoles; i++) {
    var el = document.getElementById("ac-par-" + i);
    if (el) t += Number(el.value);
  }
  return t;
}

function acFormHtml() {
  var n = uiState.acHoles;
  var template = n === 18 ? courseById("gc1").pars : courseById("ac").pars;
  var cells = "";
  for (var i = 0; i < n; i++) {
    cells +=
      '<div class="parcell"><span>N°' + (i + 1) + '</span><select id="ac-par-' + i + '">';
    [3, 4, 5].forEach(function (p) {
      cells += '<option value="' + p + '"' + (template[i] === p ? " selected" : "") + ">Par " + p + "</option>";
    });
    cells += "</select></div>";
  }
  return (
    '<div class="sheet-title">Ajouter un parcours</div><div class="form-grid">' +
    '<div class="field"><label>Nom du golf</label><input id="acName" type="text" placeholder="Ex : Golf de Grenoble-Chambers" value="' + esc(uiState.acName) + '"></div>' +
    '<div class="field"><label>Ville / région</label><input id="acCity" type="text" placeholder="Ex : Isère — Auvergne-Rhône-Alpes" value="' + esc(uiState.acCity) + '"></div>' +
    '<div class="field"><label>Nombre de trous</label><div class="segments" style="margin:0">' +
    '<button class="segment ' + (n === 9 ? "active" : "") + '" data-action="ac-holes" data-id="9">9 trous</button>' +
    '<button class="segment ' + (n === 18 ? "active" : "") + '" data-action="ac-holes" data-id="18">18 trous</button></div></div>' +
    '<div class="field"><label>Par de chaque trou (modifiable)</label><div class="par-grid">' + cells + "</div>" +
    '<div class="ac-total">Par total du parcours : <b id="acTotal">' + acComputeTotal() + "</b></div></div>" +
    '<button class="btn btn-primary btn-lg btn-block" data-action="ac-save">Enregistrer le parcours</button>' +
    "</div>"
  );
}

function openAddCourse() {
  openModal(acFormHtml());
}

function saveCustomCourse() {
  var name = val("acName") || uiState.acName;
  var city = val("acCity") || uiState.acCity;
  if (!name) { toast("Donne un nom à ton parcours"); return; }
  var pars = [];
  for (var i = 0; i < uiState.acHoles; i++) {
    pars.push(Number(document.getElementById("ac-par-" + i).value));
  }
  state.courses.push({ id: uid("c"), name: name, city: city, pars: pars, custom: true });
  uiState.acName = "";
  uiState.acCity = "";
  saveState();
  closeModal();
  render();
  toast("⛳ Parcours « " + esc(name) + " » ajouté !");
}

/* ---------- ACCUEIL ---------- */
function viewHome() {
  var me = playerById(state.me);
  var stats = statsFor(state.me);
  var lbPts = 0;
  leaderboard().forEach(function (r) { if (r.player.id === state.me) lbPts = r.points; });

  var html = '<div class="hello"><h1>Bonjour, ' + esc(me.name.split(" ")[0]) + ' 👋</h1><p>Prêt pour la prochaine partie ?</p></div>';

  html += '<div class="quickstats">' +
    '<div class="qstat"><div class="v">' + me.index.toFixed(1) + '</div><div class="l">Index</div></div>' +
    '<div class="qstat"><div class="v">' + stats.count + '</div><div class="l">Parties</div></div>' +
    '<div class="qstat"><div class="v">' + lbPts + ' <small>pts</small></div><div class="l">Classement</div></div>' +
    "</div>";

  /* Défis & demandes en attente */
  var pending = "";
  state.challenges.forEach(function (c) {
    if (c.status !== "pending" || (c.toId !== state.me && c.fromId !== state.me)) return;
    var other = playerById(c.fromId === state.me ? c.toId : c.fromId);
    var sent = c.fromId === state.me;
    pending += '<div class="card"><div class="pending">' +
      '<span class="chip-tag tag-defi">Défi</span>' +
      '<div class="ptext"><div class="ptitle">' + esc(other.name) + "</div>" +
      '<div class="psub">Match-play · ' + esc(courseById(c.courseId).name) + (sent ? " · en attente de réponse" : " · te défie !") + "</div></div>" +
      (sent ? "" : '<div class="pending-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="challenge-accept" data-id="' + c.id + '">Accepter</button>' +
        '<button class="btn btn-danger btn-sm" data-action="challenge-decline" data-id="' + c.id + '">Refuser</button>' +
        "</div>") +
      "</div></div>";
  });
  state.invites.forEach(function (inv) {
    if (inv.status !== "pending" || inv.toIds.indexOf(state.me) === -1 || inv.fromId === state.me) return;
    var from = playerById(inv.fromId);
    pending += '<div class="card"><div class="pending">' +
      '<span class="chip-tag tag-partie">Partie</span>' +
      '<div class="ptext"><div class="ptitle">' + esc(from.name) + " t'invite à jouer</div>" +
      '<div class="psub">' + esc(courseById(inv.courseId).name) + " · " + fmtFuture(inv.date) + "</div></div>" +
      '<div class="pending-actions">' +
      '<button class="btn btn-primary btn-sm" data-action="invite-accept" data-id="' + inv.id + '">Accepter</button>' +
      '<button class="btn btn-danger btn-sm" data-action="invite-decline" data-id="' + inv.id + '">Refuser</button>' +
      "</div></div></div>";
  });
  if (pending) {
    html += sectionTitle("En attente");
    html += pending;
  }

  /* Fil d'actualité */
  html += sectionTitle("Fil d'actualité");
  var posts = state.posts.slice().sort(function (a, b) { return b.date - a.date; });
  if (!posts.length) {
    html += '<div class="card empty"><div class="e-ico">🏌️</div><div class="e-title">Aucune actualité</div><div class="e-sub">Enregistre ta première partie ou ajoute des amis pour voir leurs scores ici.</div></div>';
  }
  posts.forEach(function (p) {
    html += postHtml(p);
  });
  return html;
}

function postHtml(p) {
  var player = playerById(p.userId);
  var meta = "";
  var body = "";
  if (p.type === "round" && p.roundId) {
    var round = null;
    state.rounds.forEach(function (r) { if (r.id === p.roundId) round = r; });
    if (round) {
      var s = roundSummary(round);
      var typeLabel = round.type === "competition" ? "Compétition" : round.type === "matchplay" ? "Match-play" : "Partie amicale";
      var pill = round.type === "competition" ? "comp" : round.type === "matchplay" ? "match" : "";
      meta = '<span class="pill ' + pill + '">' + typeLabel + "</span> · " + esc(s.course.name);
      if (round.type === "matchplay" && round.oppScores) {
        var res = matchResult(round.scores, round.oppScores, s.course);
        var opp = playerById(round.oppId || "");
        body = '<div class="score-strip">' +
          '<div class="score-box"><div class="v">' + s.points + '</div><div class="l">Points</div></div>' +
          '<div class="score-box"><div class="v ' + (res.lead > 0 ? "neg" : res.lead < 0 ? "pos" : "") + '">' + res.text + '</div><div class="l">vs ' + esc(opp.name.split(" ")[0]) + "</div></div>" +
          '<div class="score-box"><div class="v">' + s.gross + '</div><div class="l">Brut</div></div>' +
          "</div>";
      } else {
        body = '<div class="score-strip">' +
          '<div class="score-box"><div class="v">' + s.points + '</div><div class="l">Points Stdf.</div></div>' +
          '<div class="score-box"><div class="v ' + (s.vsPar < 0 ? "neg" : s.vsPar > 6 ? "pos" : "") + '">' + vsParLabel(s.vsPar) + '</div><div class="l">vs Par</div></div>' +
          '<div class="score-box"><div class="v">' + s.gross + '</div><div class="l">Brut</div></div>' +
          "</div>";
      }
    }
  }

  var reactionsHtml = "";
  var myReaction = null;
  Object.keys(p.reactions).forEach(function (emoji) {
    if (p.reactions[emoji].indexOf(state.me) !== -1) myReaction = emoji;
  });
  Object.keys(p.reactions).forEach(function (emoji) {
    var count = p.reactions[emoji].length;
    reactionsHtml += '<button class="reaction-btn ' + (myReaction === emoji ? "mine" : "") + '" data-action="react" data-post="' + p.id + '" data-emoji="' + emoji + '">' + emoji + " " + count + "</button>";
  });

  return '<div class="card">' +
    '<div class="post-header">' + avatarHtml(player) +
    '<div class="post-who"><div class="post-name">' + esc(player.name) + (player.isPro ? ' <span class="pro-badge">PRO</span>' : "") + "</div>" +
    '<div class="post-meta">' + meta + "</div></div>" +
    '<div class="post-when">' + fmtWhen(p.date) + "</div></div>" +
    body +
    '<div class="reactions">' + reactionsHtml +
    '<button class="reaction-add" data-action="react-open" data-post="' + p.id + '">+</button>' +
    "</div></div>";
}

/* ---------- JOUER ---------- */
function viewPlay() {
  var html = '<div class="hello"><h1>Jouer</h1><p>Organise tes parties et enregistre tes scores</p></div>';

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
function viewStats() {
  var html = '<div class="hello"><h1>Statistiques</h1><p>Ta progression, partie après partie</p></div>';
  html += '<div class="segments">' +
    '<button class="segment ' + (uiState.statsTab === "stats" ? "active" : "") + '" data-action="stats-tab" data-tab="stats">Statistiques</button>' +
    '<button class="segment ' + (uiState.statsTab === "classement" ? "active" : "") + '" data-action="stats-tab" data-tab="classement">Classement</button>' +
    "</div>";

  if (uiState.statsTab === "stats") {
    var stats = statsFor(state.me);
    if (!stats.count) {
      html += '<div class="card empty"><div class="e-ico">📊</div><div class="e-title">Pas encore de statistiques</div><div class="e-sub">Enregistre ta première partie pour voir apparaître tes stats.</div></div>';
      return html;
    }
    var best = stats.best.summary;
    html += '<div class="stat-grid">' +
      '<div class="stat-card"><div class="s-v">' + stats.count + '</div><div class="s-l">Parties jouées</div></div>' +
      '<div class="stat-card"><div class="s-v">' + (stats.avgVsPar > 0 ? "+" : "") + stats.avgVsPar.toFixed(1) + '</div><div class="s-l">Score moyen vs par</div></div>' +
      '<div class="stat-card"><div class="s-v">' + stats.avgPoints.toFixed(1) + ' <small>pts</small></div><div class="s-l">Moyenne Stableford</div></div>' +
      '<div class="stat-card"><div class="s-v">' + best.points + ' <small>pts</small></div><div class="s-l">Record · ' + esc(best.course.name.split(" ").slice(-2).join(" ")) + "</div></div>";

    /* Graphique : dernières parties */
    var last = stats.rounds.slice(0, 8).reverse();
    var maxPts = 0;
    last.forEach(function (r) { maxPts = Math.max(maxPts, roundSummary(r).points); });
    maxPts = Math.max(maxPts, 20);
    var bars = "";
    last.forEach(function (r) {
      var s = roundSummary(r);
      var hPct = Math.max(8, Math.round((s.points / (maxPts * 1.1)) * 100));
      var good = s.vsPar <= Math.round(s.holes / 4);
      bars += '<div class="bar-col"><span class="bar-val">' + vsParLabel(s.vsPar) + '</span>' +
        '<div class="bar ' + (good ? "good" : "") + '" style="height:' + hPct + '%"></div>' +
        '<span class="bar-label">' + fmtDayMonth(r.date).day + "/" + (new Date(r.date).getMonth() + 1) + "</span></div>";
    });
    html += '<div class="stat-card wide"><div class="card-title">Dernières parties</div><div class="bars">' + bars + "</div>" +
      '<div class="legend"><span><span class="dot" style="background:#0e8a63"></span> Bonne partie</span><span><span class="dot" style="background:#e8a13c"></span> À travailler</span></div></div>';

    /* Par parcours */
    html += '<div class="stat-card wide"><div class="card-title">Par parcours</div>';
    getCourses().forEach(function (c) {
      var rs = state.rounds.filter(function (r) { return r.userId === state.me && r.courseId === c.id; });
      if (!rs.length) return;
      var pts = 0, vs = 0;
      rs.forEach(function (r) { var s = roundSummary(r); pts += s.points; vs += s.vsPar; });
      html += '<div class="rank-row"><div class="rank-num">' + rs.length + '</div>' +
        '<div class="player-who"><div class="player-name">' + esc(c.name) + '</div><div class="player-sub">Par ' + coursePar(c) + " · " + c.pars.length + " trous</div></div>" +
        '<div class="rank-pts">' + (pts / rs.length).toFixed(1) + " <small>pts moy.</small></div></div>";
    });
    html += "</div></div>";
  } else {
    /* Classement */
    var rows = leaderboard();
    html += '<div class="card list-card">';
    if (!rows.length) html += '<div class="empty">Aucun joueur</div>';
    var order = ["first", "second", "third"];
    rows.forEach(function (row, i) {
      html += '<div class="rank-row ' + (i < 3 ? order[i] : "") + '">' +
        '<div class="rank-num">' + (i + 1) + "</div>" +
        avatarHtml(row.player, "sm") +
        '<div class="player-who"><div class="player-name">' + esc(row.player.name) + (row.player.isPro ? ' <span class="pro-badge">PRO</span>' : "") + (row.player.id === state.me ? ' <span class="pill comp">toi</span>' : "") + '</div>' +
        '<div class="player-sub">Index ' + row.player.index.toFixed(1) + " · " + row.rounds + " partie" + (row.rounds > 1 ? "s" : "") + "</div></div>" +
        '<div class="rank-pts">' + row.points + " <small>pts</small></div></div>";
    });
    html += '</div><p style="font-size:11.5px;color:var(--ink-faint);margin:10px 4px;line-height:1.5">Compétition = points Stableford · Amical = 1 pt · Match-play gagné = 3 pts</p>';
  }
  return html;
}

/* ---------- AMIS ---------- */
function viewFriends() {
  var q = uiState.friendsQuery.toLowerCase();
  var html = '<div class="hello"><h1>Amis</h1><p>Ta communauté Pitcher</p></div>';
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
        '<div class="friend-info"><div class="player-name">' + esc(p.name) + (p.isPro ? ' <span class="pro-badge">PRO</span>' : "") + '</div>' +
        '<div class="player-sub">Index ' + p.index.toFixed(1) + "</div></div>" +
        '<div class="friend-actions">' +
        '<button class="iconbtn" title="Demander une partie" data-action="friend-partie" data-id="' + p.id + '">' + ico("calendar") + "</button>" +
        '<button class="iconbtn gold" title="Défier en match-play" data-action="friend-defi" data-id="' + p.id + '">' + ico("swords") + "</button>" +
        "</div></div>";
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
        '<div class="friend-info"><div class="player-name">' + esc(p.name) + '</div>' +
        '<div class="player-sub">Index ' + p.index.toFixed(1) + "</div></div>" +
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
  var html = '<div class="hello"><h1>Profil</h1><p>Ton compte et ton historique</p></div>';

  html += '<div class="profile-head">' + avatarHtml(me, "lg") +
    '<div><div class="ph-name">' + esc(me.name) + (me.isPro ? ' <span class="pro-badge">PRO</span>' : "") + "</div>" +
    '<div class="ph-sub">Index ' + me.index.toFixed(1) + " · " + stats.count + " partie" + (stats.count > 1 ? "s" : "") + " enregistrée" + (stats.count > 1 ? "s" : "") + "</div></div></div>";

  html += '<div class="actions-row" style="margin:0 0 14px">' +
    '<button class="btn btn-ghost" data-action="edit-profile">Modifier le profil</button>' +
    '<button class="btn btn-primary" data-action="wiz-start">' + ico("flag") + " Nouvelle partie</button></div>";

  if (state.auth && state.auth.mode === "account") {
    html += '<div style="margin:0 2px 14px"><button class="btn btn-danger btn-sm" data-action="auth-logout">Se déconnecter</button></div>';
  }

  html += sectionTitle("Historique des parties");
  if (!stats.rounds.length) {
    html += '<div class="card empty"><div class="e-ico">⛳</div><div class="e-title">Aucune partie</div><div class="e-sub">Tes cartes de score apparaîtront ici.</div></div>';
  } else {
    html += '<div class="card list-card">';
    stats.rounds.forEach(function (r, i) {
      if (i) html += '<div class="divider"></div>';
      html += roundItemHtml(r);
    });
    html += "</div>";
  }

  html += sectionTitle("Mes parcours", '<span style="font-size:11.5px;color:var(--ink-faint)">' + getCourses().length + " parcours</span>");
  html += '<div class="card list-card">';
  getCourses().forEach(function (c, i) {
    if (i) html += '<div class="divider"></div>';
    html += '<div class="friend-card">' +
      '<div class="course-ico">' + ico("flag") + "</div>" +
      '<div class="friend-info"><div class="player-name">' + esc(c.name) + (c.custom ? ' <span class="pill">perso</span>' : "") + '</div>' +
      '<div class="player-sub">Par ' + coursePar(c) + " · " + c.pars.length + " trous" + (c.cr ? " · CR " + c.cr + " / Slope " + c.slope : "") + "</div>" +
      '<div class="player-sub">' + (c.city ? esc(c.city) : "") + "</div></div>" +
      (c.custom ? '<button class="iconbtn" style="width:32px;height:32px" title="Supprimer" data-action="course-delete" data-id="' + c.id + '">' + ico("trash") + "</button>" : "") +
      "</div>";
  });
  html += '</div><button class="btn btn-ghost btn-block" style="margin-top:10px;margin-bottom:6px" data-action="add-course">＋ Ajouter un parcours</button>';

  html += sectionTitle("Réglages");
  html += '<div class="card">' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Notifications</div><div class="player-sub">Défis, demandes de partie et réactions</div></div>' +
    '<div class="switch ' + (state.settings.notifsEnabled ? "on" : "") + '" data-action="toggle-notifs"></div></div>' +
    '<div class="divider" style="margin:8px 2px"></div>' +
    '<div style="padding:10px 2px 4px"><button class="btn btn-danger btn-sm btn-block" data-action="reset-demo">Réinitialiser les données de démonstration</button></div>' +
    "</div>";
  return html;
}

function roundItemHtml(r) {
  var s = roundSummary(r);
  var d = fmtDayMonth(r.date);
  var typeLabel = r.type === "competition" ? "Compétition" : r.type === "matchplay" ? "Match-play" : "Amical";
  var sub = '<span class="pill ' + (r.type === "competition" ? "comp" : r.type === "matchplay" ? "match" : "") + '">' + typeLabel + "</span> " + s.points + " pts";
  if (r.type === "matchplay" && r.oppScores) {
    sub += " · " + matchResult(r.scores, r.oppScores, s.course).label;
  }
  return '<div class="round-item">' +
    '<div class="round-date"><span class="d">' + d.day + '</span><span class="m">' + d.month + "</span></div>" +
    '<div class="round-info"><div class="round-course">' + esc(s.course.name) + '</div>' +
    '<div class="round-sub">' + sub + "</div></div>" +
    '<div class="round-score"><div class="rs">' + s.gross + " <small>(" + vsParLabel(s.vsPar) + ')</small></div></div>' +
    '<button class="iconbtn" style="width:32px;height:32px" title="Supprimer" data-action="round-delete" data-id="' + r.id + '">' + ico("trash") + "</button>" +
    "</div>";
}

/* ---------- CARTE DE SCORE (assistant) ---------- */
function viewScorecard() {
  if (!wizard) return viewPlay();
  var course = courseById(wizard.courseId);
  var me = playerById(state.me);
  var html = "";

  if (wizard.step === 1) {
    html = '<div class="backbar"><button class="btn-back" data-action="wiz-cancel">' + ico("back") + "</button>" +
      '<div><h2>Nouvelle partie</h2><div class="sub">Étape 1 sur 3 · Choisis le parcours</div></div></div>' +
      '<div class="steps">' +
      '<div class="step-dot active">1</div><div class="step-line"></div><div class="step-dot">2</div><div class="step-line"></div><div class="step-dot">3</div></div>' +
      '<button class="btn btn-ghost btn-block" style="margin-bottom:12px" data-action="add-course">＋ Ajouter un parcours</button>';
    getCourses().forEach(function (c) {
      var sel = wizard.courseId === c.id;
      var rating = c.cr ? " · CR " + c.cr + " / Slope " + c.slope : "";
      html += '<div class="card course-card ' + (sel ? "selected" : "") + '" data-action="wiz-course" data-id="' + c.id + '">' +
        '<div class="course-ico">' + ico("flag") + "</div>" +
        '<div class="course-info"><div class="course-name">' + esc(c.name) + '</div>' +
        '<div class="course-sub">Par ' + coursePar(c) + " · " + c.pars.length + " trous" + rating + '</div>' +
        '<div class="course-sub">' + esc(c.city) + "</div></div>" +
        '<div class="check">' + ico("check") + "</div></div>";
    });
    html += '<div style="margin-top:16px"><button class="btn btn-primary btn-lg btn-block" data-action="wiz-next">Continuer</button></div>';
    return html;
  }

  if (wizard.step === 2) {
    var typeNames = { amical: "Amical", competition: "Compétition", matchplay: "Match-play" };
    var typeIco = { amical: "⛳", competition: "🏆", matchplay: "⚔️" };
    html = '<div class="backbar"><button class="btn-back" data-action="wiz-back">' + ico("back") + "</button>" +
      '<div><h2>' + esc(course.name) + '</h2><div class="sub">Étape 2 sur 3 · Format de jeu</div></div></div>' +
      '<div class="steps">' +
      '<div class="step-dot done">' + ico("check") + '</div><div class="step-line"></div><div class="step-dot active">2</div><div class="step-line"></div><div class="step-dot">3</div></div>' +
      '<div class="card"><div class="form-grid">' +
      '<div class="field"><label>Format de jeu</label><div class="formats">';
    ["amical", "competition", "matchplay"].forEach(function (t) {
      html += '<button class="format-btn ' + (wizard.type === t ? "selected" : "") + '" data-action="wiz-format" data-id="' + t + '">' +
        '<div class="f-ico">' + typeIco[t] + '</div><div class="f-name">' + typeNames[t] + "</div></button>";
    });
    html += '</div></div>' +
      '<div class="field"><label>Date de la partie</label><input type="date" id="wizDate" value="' + (wizard.date || todayISO()) + '"></div>';

    if (wizard.type === "matchplay") {
      html += '<div class="field"><label>Adversaire</label>';
      var opps = state.friendIds.map(playerById);
      opps.forEach(function (p) {
        html += '<div class="player-row ' + (wizard.oppId === p.id ? "selected" : "") + '" data-action="wiz-opp" data-id="' + p.id + '">' +
          avatarHtml(p, "sm") +
          '<div class="player-who"><div class="player-name">' + esc(p.name) + '</div><div class="player-sub">Index ' + p.index.toFixed(1) + "</div></div>" +
          '<div class="check">' + ico("check") + "</div></div>";
      });
      html += "</div>";
    }
    html += "</div></div>" +
      '<div style="margin-top:16px"><button class="btn btn-primary btn-lg btn-block" data-action="wiz-next">Continuer</button></div>';
    return html;
  }

  /* Étape 3 : carte de score */
  var isMatch = wizard.type === "matchplay";
  var opp = isMatch && wizard.oppId ? playerById(wizard.oppId) : null;
  html = '<div class="backbar"><button class="btn-back" data-action="wiz-back">' + ico("back") + "</button>" +
    '<div><h2>' + esc(course.name) + '</h2><div class="sub">Étape 3 sur 3 · Ta carte de score · Par ' + coursePar(course) + "</div></div></div>" +
    '<div class="steps">' +
    '<div class="step-dot done">' + ico("check") + '</div><div class="step-line"></div><div class="step-dot done">' + ico("check") + '</div><div class="step-line"></div><div class="step-dot active">3</div></div>';

  if (isMatch) {
    html += '<div class="opp-toggle">' +
      '<div><div class="player-name">Score de l\u2019adversaire</div><div class="player-sub">' + (opp ? "Marque aussi les coups de " + esc(opp.name.split(" ")[0]) : "") + "</div></div>" +
      '<div class="switch ' + (wizard.includeOpp ? "on" : "") + '" data-action="wiz-opp-toggle"></div></div>';
  }

  html += '<div class="holes">';
  for (var h = 0; h < course.pars.length; h++) {
    var par = course.pars[h];
    var rec = strokesReceived(me.index, course, h);
    var pts = stablefordHole(wizard.scores[h], par, rec);
    var ptsCls = pts >= 4 ? "p4" : pts >= 3 ? "p3" : pts === 0 ? "p0" : "";
    var holeMeta = "Par " + par;
    if (course.hcp && course.hcp[h]) holeMeta += " · Hcp " + course.hcp[h];
    if (rec) holeMeta += " · +" + rec + " coup" + (rec > 1 ? "s" : "");
    html += '<div class="hole-row ' + (wizard.includeOpp && isMatch ? "has-opp" : "") + '">' +
      '<div class="hole-num">N°' + (h + 1) + "<small>" + holeMeta + "</small></div>" +
      '<div class="hole-dist">' + (course.meters && course.meters[h] ? course.meters[h] + " m" : "") + "</div>" +
      '<div class="stepper"><button data-action="step" data-hole="' + h + '" data-dir="-1">−</button>' +
      '<span class="val">' + wizard.scores[h] + "</span>" +
      '<button data-action="step" data-hole="' + h + '" data-dir="1">+</button></div>' +
      (wizard.includeOpp && isMatch
        ? '<div class="stepper opp-stepper"><button data-action="step" data-hole="' + h + '" data-dir="-1" data-opp="1">−</button>' +
          '<span class="val">' + wizard.oppScores[h] + "</span>" +
          '<button data-action="step" data-hole="' + h + '" data-dir="1" data-opp="1">+</button></div>'
        : "") +
      '<div class="hole-pts ' + ptsCls + '">' + pts + '</div></div>';
  }
  html += "</div>";

  /* Barre de score live */
  var gross = 0, pts = 0, played = 0;
  for (var i = 0; i < course.pars.length; i++) {
    gross += wizard.scores[i];
    pts += stablefordHole(wizard.scores[i], course.pars[i], strokesReceived(me.index, course, i));
    played++;
  }
  var vsPar = gross - coursePar(course);
  html += '<div class="scorebar">' +
    '<div class="sb-item"><div class="sb-v">' + gross + '</div><div class="sb-l">Brut</div></div>' +
    '<div class="sb-item"><div class="sb-v">' + vsParLabel(vsPar) + '</div><div class="sb-l">vs Par</div></div>' +
    '<div class="sb-item"><div class="sb-v">' + pts + '</div><div class="sb-l">Points</div></div>' +
    '<button class="btn btn-primary" style="padding:12px 22px" data-action="wiz-save">Valider ✔</button></div>';
  return html;
}

/* ============================================================
   ACTIONS
   ============================================================ */

function startWizard() {
  wizard = {
    step: 1,
    courseId: getCourses()[0].id,
    type: "amical",
    date: todayISO(),
    oppId: null,
    scores: null,
    oppScores: null,
    includeOpp: false,
  };
  currentView = "scorecard";
  render();
}

function wizardInitScores() {
  var course = courseById(wizard.courseId);
  wizard.scores = course.pars.slice();
  wizard.oppScores = course.pars.slice();
}

function saveRound() {
  var course = courseById(wizard.courseId);
  var dateParts = (wizard.date || todayISO()).split("-");
  var ts = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]), 12).getTime();

  var round = {
    id: uid("r"),
    userId: state.me,
    courseId: wizard.courseId,
    type: wizard.type,
    date: ts,
    scores: wizard.scores.slice(),
    oppScores: wizard.type === "matchplay" && wizard.includeOpp ? wizard.oppScores.slice() : null,
    oppId: wizard.type === "matchplay" ? wizard.oppId : null,
  };
  state.rounds.unshift(round);

  /* Publication dans le fil */
  state.posts.unshift({
    id: uid("p"),
    userId: state.me,
    type: "round",
    roundId: round.id,
    date: Date.now(),
    reactions: {},
  });

  /* Clôture du défi en match-play */
  if (round.type === "matchplay" && round.oppId) {
    var ch = findChallenge(state.me, round.oppId);
    if (ch && ch.status !== "completed") {
      ch.status = "completed";
      var res = matchResult(round.scores, round.oppScores || round.scores.map(function (s) { return s; }), course);
      if (res.win !== null) {
        notify("⚔️", "Défi vs <b>" + esc(playerById(round.oppId).name) + "</b> terminé : " + res.label + ".", "defi");
      }
    }
  }

  saveState();
  wizard = null;
  currentView = "accueil";
  render();
  toast("⛳ Partie enregistrée : " + roundSummary(round).points + " points !");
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

function openEditProfile() {
  var me = playerById(state.me);
  var html = '<div class="sheet-title">Modifier le profil</div><div class="form-grid">' +
    '<div class="field"><label>Nom</label><input id="editName" type="text" value="' + esc(me.name) + '"></div>' +
    '<div class="field"><label>Index de jeu</label><input id="editIndex" type="number" step="0.1" min="-5" max="54" value="' + me.index + '"></div>' +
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
  else if (action === "ac-holes") { uiState.acHoles = Number(id); uiState.acName = val("acName") || uiState.acName; uiState.acCity = val("acCity") || uiState.acCity; openModal(acFormHtml()); }
  else if (action === "ac-save") saveCustomCourse();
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
    state.invites.forEach(function (inv) { if (inv.id === id) inv.status = "declined"; });
    saveState(); render(); toast("Invitation refusée");
  }
  else if (action === "challenge-accept") {
    state.challenges.forEach(function (c) { if (c.id === id) { c.status = "accepted"; var other = playerById(c.fromId); notify("⚔️", "Tu as accepté le défi de <b>" + esc(other.name) + "</b> ! Enregistre ton score en match-play.", "defi"); } });
    saveState(); render(); toast("⚔️ Défi accepté, bonne chance !");
  }
  else if (action === "challenge-decline") {
    state.challenges.forEach(function (c) { if (c.id === id) c.status = "declined"; });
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

  /* Assistant de partie */
  else if (action === "wiz-start") startWizard();
  else if (action === "wiz-cancel") { wizard = null; currentView = "jouer"; render(); }
  else if (action === "wiz-back") {
    if (wizard.step === 1) { wizard = null; currentView = "jouer"; }
    else wizard.step--;
    render();
  }
  else if (action === "wiz-course") { wizard.courseId = id; wizardInitScores(); render(); }
  else if (action === "wiz-format") { wizard.type = id; if (id !== "matchplay") wizard.oppId = null; render(); }
  else if (action === "wiz-opp") { wizard.oppId = id; render(); }
  else if (action === "wiz-opp-toggle") { wizard.includeOpp = !wizard.includeOpp; render(); }
  else if (action === "wiz-next") {
    if (wizard.step === 1) { wizardInitScores(); wizard.step = 2; }
    else if (wizard.step === 2) {
      var dateInput = document.getElementById("wizDate");
      if (dateInput && dateInput.value) wizard.date = dateInput.value;
      if (wizard.type === "matchplay" && !wizard.oppId) { toast("Choisis un adversaire pour le match-play"); return; }
      wizard.step = 3;
    }
    render();
  }
  else if (action === "step") {
    var h = Number(el.dataset.hole);
    var dir = Number(el.dataset.dir);
    if (el.dataset.opp) wizard.oppScores[h] = Math.max(1, wizard.oppScores[h] + dir);
    else wizard.scores[h] = Math.max(1, wizard.scores[h] + dir);
    render();
  }
  else if (action === "wiz-save") saveRound();

  /* Historique & réglages */
  else if (action === "round-delete") {
    var rId = id;
    state.rounds = state.rounds.filter(function (r) { return r.id !== rId; });
    state.posts = state.posts.filter(function (p) { return p.roundId !== rId; });
    saveState(); render(); toast("Partie supprimée");
  }
  else if (action === "toggle-notifs") {
    state.settings.notifsEnabled = !state.settings.notifsEnabled;
    saveState(); render();
    toast(state.settings.notifsEnabled ? "Notifications activées" : "Notifications désactivées");
  }
  else if (action === "reset-demo") { resetState(); uiState = { statsTab: "stats", friendsQuery: "" }; currentView = "accueil"; render(); closeModal(); toast("Données de démonstration réinitialisées"); }
  else if (action === "edit-profile") openEditProfile();
  else if (action === "profile-save") {
    var nameIn = document.getElementById("editName");
    var idxIn = document.getElementById("editIndex");
    state.players.forEach(function (p) {
      if (p.id === state.me) {
        if (nameIn && nameIn.value.trim()) p.name = nameIn.value.trim();
        if (idxIn && idxIn.value !== "") p.index = Math.max(-5, Math.min(54, Number(idxIn.value)));
      }
    });
    saveState(); closeModal(); render(); toast("Profil mis à jour ✓");
  }
});

/* Champs live : recherche d'amis, formulaire de parcours */
document.addEventListener("input", function (e) {
  if (e.target.id === "acName") uiState.acName = e.target.value;
  else if (e.target.id === "acCity") uiState.acCity = e.target.value;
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
});

/* Touche Entrée : valider les formulaires de connexion / inscription */
document.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" || currentView !== "auth") return;
  if (e.target.id && e.target.id.indexOf("su-") === 0) doSignup();
  else if (e.target.id && e.target.id.indexOf("li-") === 0) doLogin();
});

/* Rendu initial */
render();
