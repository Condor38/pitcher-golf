/* ==================== XP — moteur centralisé, idempotent et journalisé ==================== */
/* Les XP sont indépendants des autres systèmes de points (pronostics, match-play, formules de
   jeu, championnats). Chaque attribution est journalisée et une même activité ne peut jamais
   rapporter deux fois des XP (clé utilisateur + source + référence). Règles paramétrables. */
/* V1 d'essai (jusqu'à ~100 utilisateurs) : les badges sont présentés en aperçu —
   visibles et documentés (infobulle / fiche), grisés, avec la mention « sera déblocable
   dans une prochaine version ». Ils ne sont ni attribués, ni notifiés, ni récompensés
   en XP tant que ce verrou est actif. */
var BADGES_LOCKED = true;

var XP_RULES = {
  round: 15,        /* partie enregistrée avec carte */
  perf: 30,         /* bonne performance : 36 points Stableford ou plus */
  birdies: 20,      /* 3 birdies ou mieux dans une même partie */
  badge: 30,        /* badge ou mérite débloqué */
  objectif: 100,    /* objectif personnel terminé */
  defi: 20,         /* défi match-play terminé */
  competition: 25,  /* participation à une compétition */
  pronostic: 15,    /* pronostic gagnant */
  parrainage: 50,   /* parrainage validé */
  serie: 10,        /* bonus de série : 3 parties en 7 jours */
  dailyCap: 150,    /* plafond de XP gagnables par jour */
};
var XP_LEVELS = [
  { min: 0, name: "Débutant", emoji: "🌱" },
  { min: 100, name: "Régulier", emoji: "⛳" },
  { min: 250, name: "Confirmé", emoji: "🏌️" },
  { min: 500, name: "Aguerri", emoji: "🏅" },
  { min: 900, name: "Expert", emoji: "🥇" },
  { min: 1400, name: "Maître", emoji: "🎖️" },
  { min: 2000, name: "Légende", emoji: "👑" },
];
var XP_SOURCE_LABELS = {
  round: "⛳ Partie", perf: "🔥 Performance", birdies: "🐦 Birdies", badge: "🏅 Badge",
  objectif: "🎯 Objectif", defi: "⚔️ Défi", competition: "🏆 Compétition",
  pronostic: "📊 Pronostic", parrainage: "🤝 Parrainage", serie: "⚡ Série",
  correction: "↩️ Correction",
};
function xpEarnedOf(e) { return e.status === "annulé" ? 0 : e.delta; }
function xpTotalOf(pid) {
  return (state.xpLog || []).filter(function (e) { return e.uid === pid; })
    .reduce(function (t, e) { return t + xpEarnedOf(e); }, 0);
}
function xpLevelOf(total) {
  var lvl = XP_LEVELS[0];
  XP_LEVELS.forEach(function (l) { if (total >= l.min) lvl = l; });
  return lvl;
}
function xpNextLevel(total) {
  for (var i = 0; i < XP_LEVELS.length; i++) if (XP_LEVELS[i].min > total) return XP_LEVELS[i];
  return null;
}
function xpDaySum(pid, day) {
  return (state.xpLog || []).filter(function (e) { return e.uid === pid && e.day === day; })
    .reduce(function (t, e) { return t + xpEarnedOf(e); }, 0);
}
function xpMultActive() {
  var m = state.xpMult;
  return !!(m && m.until > Date.now() && m.uses > 0);
}
/* Attribution idempotente : si une entrée existe déjà pour (utilisateur, source, référence),
   l'opération ne produit aucun effet, même répétée. Le plafond journalier et le multiplicateur
   éventuel sont appliqués sans jamais pouvoir être contournés. */
function grantXp(source, ref, delta, reason, pid) {
  pid = pid || state.me;
  if (!state.xpLog) state.xpLog = [];
  delta = Math.round(delta);
  if (delta <= 0) return null;
  var dup = state.xpLog.some(function (e) { return e.uid === pid && e.source === source && e.ref === ref && e.status !== "annulé"; });
  if (dup) return null;
  var day = todayISO();
  var granted = delta;
  if (xpMultActive()) { granted = delta * 2; reason = (reason || "") + " · multiplicateur ×2"; }
  var daySum = xpDaySum(pid, day);
  var status = "ok";
  if (daySum + granted > XP_RULES.dailyCap) {
    granted = Math.max(0, XP_RULES.dailyCap - daySum);
    status = "plafonné";
  }
  /* Traçabilité : une opération plafonnée à 0 reste journalisée (delta 0),
     et compte comme déjà traitée (idempotence — pas de nouvelle tentative). */
  var e = { id: uid("x"), uid: pid, source: source, ref: ref, delta: granted, date: Date.now(), day: day, reason: reason, status: status };
  state.xpLog.push(e);
  if (state.xpMult) {
    state.xpMult.uses = Math.max(0, state.xpMult.uses - 1);
    if (state.xpMult.uses <= 0 || state.xpMult.until <= Date.now()) state.xpMult = null;
  }
  return e;
}
/* Correction traçable : l'activité source est supprimée ou invalidée → les XP correspondants
   sont annulés et une entrée négative explicite est ajoutée au journal. */
function revokeXpFor(source, ref, pid) {
  pid = pid || state.me;
  var mine = (state.xpLog || []).filter(function (e) { return e.uid === pid && e.source === source && e.ref === ref && e.status !== "annulé"; });
  if (!mine.length) return 0;
  var sum = mine.reduce(function (t, e) { return t + e.delta; }, 0);
  mine.forEach(function (e) { e.status = "annulé"; });
  if (sum > 0) state.xpLog.push({ id: uid("x"), uid: pid, source: "correction", ref: ref, delta: -sum, date: Date.now(), day: todayISO(), reason: "Correction — activité supprimée ou invalidée", status: "correction" });
  return sum;
}
/* Bonus de série : 3 parties avec carte en 7 jours (une seule fois par semaine) */
function checkSerieXp() {
  var d = new Date();
  var jan = new Date(d.getFullYear(), 0, 1);
  var wk = d.getFullYear() + "-S" + Math.ceil((((d - jan) / 864e5) + jan.getDay() + 1) / 7);
  var recent = state.rounds.filter(function (r) { return r.userId === state.me && r.scores && !r.planned && r.date >= Date.now() - 7 * 864e5; });
  if (recent.length >= 3) grantXp("serie", wk, XP_RULES.serie, "Bonus de série : 3 parties en 7 jours");
}
/* XP d'une partie enregistrée : base + performance + birdies + compétition (idempotent) */
function grantRoundXp(r) {
  if (!r.scores || r.planned) return;
  grantXp("round", r.id, XP_RULES.round, "Partie enregistrée");
  var sum = roundSummary(r);
  if (sum.points >= 36) grantXp("perf", r.id, XP_RULES.perf, "Bonne performance : " + sum.points + " points Stableford");
  var course = courseById(r.courseId);
  if (course && r.scores.filter(function (s, h) { return s - course.pars[h] <= -1; }).length >= 3) {
    grantXp("birdies", r.id, XP_RULES.birdies, "3 birdies ou mieux dans la même partie");
  }
  if (r.champId) grantXp("competition", r.id, XP_RULES.competition, "Participation à une compétition");
  checkSerieXp();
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
      (SHOW_REWARDS ? '<div class="field"><label>Code de parrain (optionnel)</label><input id="su-parrain" type="text" placeholder="Ex : PG-XXXX-X"></div>' : "") +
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
  /* Parrainage : le code saisi à l'inscription lie le filleul à son parrain (auto-parrainage
     et doublons bloqués) ; la validation n'interviendra qu'après la première partie. */
  var parrainIn = document.getElementById("su-parrain");
  if (parrainIn && parrainIn.value.trim()) {
    var sponsorP = sponsorByCode(parrainIn.value);
    if (!sponsorP) toast("Code de parrain inconnu — inscription sans parrainage");
    else {
      var spRes = createSponsorship(sponsorP.id, state.me);
      if (spRes === "auto") toast("L'auto-parrainage n'est pas autorisé");
      else if (spRes === "doublon") toast("Tu as déjà un parrain");
      else notify("🤝", "Parrainage enregistré : enregistre ta première partie pour le valider !", "parrain");
    }
  }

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

