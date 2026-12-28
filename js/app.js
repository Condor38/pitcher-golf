/* ============================================================
   Pitcher Golf — Application (vue, navigation, interactions)
   ============================================================ */

/* ==================== Configuration de la version de test ==================== */
/* Interrupteurs : false = fonctionnalité masquée (le code est conservé, réactivable
   en passant la valeur à true). FEEDBACK_URL : lien du formulaire « Donner mon avis ». */
var CONFIG = {
  SHOW_REWARDS: false,
  SHOW_PRONOS: false,
  STATS_FULL: false,   /* catégories statistiques avancées (Scrambling, Maîtrise, Vue d'ensemble, Ma progression) */
  FEEDBACK_URL: ""
};
/* Hook de rendu post-affichage (graphiques interactifs, ex. dispersion des départs) */
var viewPostRender = null;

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
  /* Icônes golf de la navigation */
  clubhouse: '<svg class="stroke" viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.2V20h13v-9.8"/><path d="M10 20v-5h4v5"/><path d="M12 4V1.6"/><path d="M12 1.6h3.6L13 3.6l2.6 2H12"/></svg>',
  tee: '<svg class="stroke" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4.7"/><path d="M12 13.2v3.6"/><path d="M9.4 16.8h5.2"/><path d="M10.6 20h2.8"/></svg>',
  scorecard: '<svg class="stroke" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17"/><path d="M8 7.6h.01M12 7.6h.01M16 7.6h.01"/><path d="M7 14h7M7 17h4.5"/></svg>',
  partners: '<svg class="stroke" viewBox="0 0 24 24"><circle cx="8" cy="7.5" r="2.9"/><path d="M3.5 20c0-3.5 2-5.6 4.5-5.6s4.5 2.1 4.5 5.6"/><path d="M15.2 20 19.6 6.2"/><circle cx="19.9" cy="16.6" r="1.5"/></svg>',
  groups: '<svg class="stroke" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3.6 2.4-5.8 5.5-5.8s5.5 2.2 5.5 5.8"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14.6c2.6.2 4 2.2 4 5.4"/></svg>',
  locker: '<svg class="stroke" viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><path d="M12 3.5v17"/><path d="M7.5 8h1.8M14.7 8h1.8M7.5 11.5h1.8M14.7 11.5h1.8"/><path d="M9.5 20.5v-2.2M14.5 20.5v-2.2"/></svg>',
  /* Bestiaire des scores (remplis, colorés via CSS) */
  birdie: '<svg class="fill" viewBox="0 0 24 24"><path d="M6.5 8.2 3 5.5l3 4.6z"/><circle cx="12.5" cy="12.5" r="7.5"/><path d="M19.4 11.3 23 12.3l-3.4 1.7z" fill="#f2a33c"/><circle cx="15.7" cy="10.1" r="1.5" fill="#fff"/><circle cx="16.1" cy="10.2" r="0.7" fill="#26403a"/><path d="M8.3 13c1.9-1.7 4.3-1.7 6.2 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M10 20.2v2.3M14 20.2v2.3" fill="none" stroke="#f2a33c" stroke-width="1.7" stroke-linecap="round"/></svg>',
  eagle: '<svg class="fill" viewBox="0 0 24 24"><path d="M2 9.5C5 7 8.5 6.6 11 8.2l1 .8 1-.8C15.5 6.6 19 7 22 9.5c-2.6.4-5 1.4-6.8 3l1.3 7.2L12 15.2l-4.5 4.5L8.8 12.5C7 10.9 4.6 9.9 2 9.5z"/><circle cx="12" cy="9.2" r="1" fill="#fff"/></svg>',
  albatros: '<svg class="fill" viewBox="0 0 24 24"><path d="M1.5 11c4-2.5 7.5-2.7 10.5-.6 3-2.1 6.5-1.9 10.5.6-3.2.8-6 2.2-8 4.2L12 20.2l-2.5-5c-2-2-4.8-3.4-8-4.2z"/><circle cx="12" cy="11.6" r="1" fill="#fff"/></svg>',
  parball: '<svg class="fill" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><circle cx="9.4" cy="9.8" r="1" fill="#fff"/><circle cx="13.2" cy="8.8" r="1" fill="#fff"/><circle cx="15.3" cy="12" r="1" fill="#fff"/><circle cx="11" cy="13" r="1" fill="#fff"/><circle cx="8.8" cy="14.8" r="1" fill="#fff"/></svg>',
  bogey: '<svg class="fill" viewBox="0 0 24 24"><path d="M5 21.5v-10a7 7 0 0 1 14 0v10l-2.35-1.9-2.3 1.9-2.35-1.9-2.35 1.9-2.3-1.9z"/><circle cx="9.8" cy="10.8" r="1.3" fill="#fff"/><circle cx="14.2" cy="10.8" r="1.3" fill="#fff"/><path d="M9.6 15.3q2.4-1.9 4.8 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
  ogre: '<svg class="fill" viewBox="0 0 24 24"><path d="M7.6 10.3 5.4 5l4.2 2.7z"/><path d="M16.4 10.3 18.6 5l-4.2 2.7z"/><path d="M5.4 21.5c-1-7 1.6-11.5 6.6-11.5s7.6 4.5 6.6 11.5z"/><circle cx="9.7" cy="14" r="1.3" fill="#fff"/><circle cx="14.3" cy="14" r="1.3" fill="#fff"/><path d="M8.6 17.6h6.8" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>',
};

function ico(name) {
  return '<span class="ico">' + (ICONS[name] || "") + "</span>";
}

function hydrateIcons() {
  document.querySelectorAll("[data-icon]").forEach(function (el) {
    var name = el.getAttribute("data-icon");
    if (ICONS[name]) el.innerHTML = ICONS[name];
  });
}

/* Bestiaire : petite icône selon le résultat vs par */
function scoreBadge(diff) {
  if (diff === null || diff === undefined) return "";
  if (diff <= -3) return '<span class="s-ico s-albatros" title="Albatros">' + ICONS.albatros + "</span>";
  if (diff === -2) return '<span class="s-ico s-eagle" title="Eagle">' + ICONS.eagle + "</span>";
  if (diff === -1) return '<span class="s-ico s-birdie" title="Birdie">' + ICONS.birdie + "</span>";
  if (diff === 0) return '<span class="s-ico s-par" title="Par">' + ICONS.parball + "</span>";
  if (diff === 1) return '<span class="s-ico s-bogey" title="Bogey">' + ICONS.bogey + "</span>";
  return '<span class="s-ico s-dbl" title="Double bogey ou plus">' + ICONS.ogre + "</span>";
}

/* ---------- État d'interface ---------- */
var currentView = "accueil";
var lastRenderedView = null;
var uiState = { roundId: null, playerId: null, playerBack: "amis", statsTab: "cartes", perfTab: "tableau", tabYear: "all", tabQuery: "", compileMetrics: ["vpar", "pts", "gir"], perfPeriod: "all", perfCourse: "all", perfFormat: "all", perfType: "all", wizCourseFilter: "all", friendsQuery: "", profilTab: "profil", groupView: null, champId: null, champSort: "net", champManage: false, proStudentId: null, authTab: null, acHoles: 18, acName: "", acCity: "", dashScope: "round", statSelIds: null, statSelOpen: false, statSelTmp: null, perfChamp: "all", evoInfo: null, rankCat: "points", progYear: "total", chartMetric: "fir", chartA: null, chartB: null, objForm: false, objFreq: "week", objMetric: "rounds", objTarget: 1, acCountry: "", champTab: null, champWiz: null, calPersMonth: null, calPersDay: null, groupPanel: null, statFiltersOpen: false, perfCourseExcl: [], dispCourse: null };
/* Ressenti de partie : 4 réponses humoristiques, facultatif, jamais utilisé pour le score ni les badges de performance */
var MOODS = [
  "Aujourd\u2019hui, le parcours m\u2019a d\u00e9roul\u00e9 le tapis rouge !",
  "\u00c7a swingue comme jamais !",
  "Un peu de golf, beaucoup de philosophie\u2026",
  "J\u2019aurais mieux fait de rester au club-house !",
];
var MOOD_EMOJIS = ["\ud83c\udf9b\ufe0f", "\u26f3", "\ud83e\udd14", "\ud83d\ude05"];
var wizard = null;

/* ---------- Utilitaires ---------- */
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/* Badge mis en avant par un joueur (affiché à côté de son pseudo) */
/* Cartes en compétition : seules comptent pour les badges de performance et la progression */
function compRounds(rounds) {
  return rounds.filter(function (r) { return r.type === "competition" && r.scores && !r.planned; });
}
function playerBadges(p) {
  var rounds = state.rounds.filter(function (r) { return r.userId === p.id; });
  return evaluateBadges(aggregateStats(rounds));
}
function featuredBadgeHtml(p) {
  if (!CONFIG.SHOW_REWARDS) return "";
  if (!p || !p.featuredBadge) return "";
  var b = playerBadges(p).filter(function (x) { return x.key === p.featuredBadge && x.earned; })[0];
  if (b) return ' <span class="feat-chip" title="' + esc(b.desc) + '">' + b.emoji + " " + esc(b.name) + "</span>";
  if (state.progressKeys && state.progressKeys[p.featuredBadge] && typeof progressBadgeInfo === "function") {
    var info = progressBadgeInfo(p.featuredBadge);
    return ' <span class="feat-chip" title="' + esc(info.sub) + '">' + info.emoji + " " + esc(info.name) + "</span>";
  }
  return "";
}

/* Bannière victoire / défaite en match-play */
function victoryBannerHtml(msc, title, lost) {
  return '<div class="mp-victory' + (lost ? " lost" : "") + '">' +
    (lost ? "" : '<span class="v-conf c1">🎉</span><span class="v-conf c2">🎊</span><span class="v-conf c3">✨</span>') +
    '<div class="v-trophy">' + (lost ? "⚔️" : "🏆") + '</div><div class="v-title">' + title + '</div><div class="v-score">' + msc.txt + "</div>" +
    '<div class="v-sub">' + (lost ? "Match décidé" : "Victoire acquise") + (msc.decidedHole ? " au trou n°" + msc.decidedHole : "") + "</div></div>";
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

/* ---------- Parcours favoris ---------- */
function isFav(id) {
  return state.favCourses && state.favCourses.indexOf(id) !== -1;
}
function toggleFav(id) {
  if (!state.favCourses) state.favCourses = [];
  var i = state.favCourses.indexOf(id);
  if (i === -1) state.favCourses.push(id);
  else state.favCourses.splice(i, 1);
  saveState();
}
function coursesSorted() {
  var cs = getCourses().slice();
  cs.sort(function (a, b) { return (isFav(b.id) ? 1 : 0) - (isFav(a.id) ? 1 : 0); });
  return cs;
}
function favBtnHtml(c, cls) {
  var on = isFav(c.id);
  return '<button class="' + (cls || "fav-btn") + (on ? " on" : "") + '" title="' + (on ? "Retirer des favoris" : "Ajouter aux favoris") + '" data-action="fav-toggle" data-id="' + c.id + '">' + (on ? "★" : "☆") + "</button>";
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
  if (loggedIn) { checkBirthdays(); checkReminders(); }

  var view = document.getElementById("view");
  if (currentView === "auth") view.innerHTML = viewAuth();
  else if (currentView === "accueil") view.innerHTML = viewHome();
  else if (currentView === "jouer") view.innerHTML = viewPlay();
  else if (currentView === "stats") view.innerHTML = viewStats();
  else if (currentView === "groupes") view.innerHTML = viewGroupsPage();
  else if (currentView === "amis") view.innerHTML = viewFriends();
  else if (currentView === "calendrier") view.innerHTML = viewCalendrier();
  else if (currentView === "profil") view.innerHTML = viewProfil();
  else if (currentView === "scorecard") view.innerHTML = viewScorecard();
  else if (currentView === "round") view.innerHTML = viewRound();
  else if (currentView === "player") view.innerHTML = viewPlayer();
  else if (currentView === "trophies") view.innerHTML = viewTrophies();
  else if (currentView === "prodossier") view.innerHTML = viewProDossier();

  document.querySelectorAll(".navbtn").forEach(function (b) {
    b.classList.toggle("active", b.dataset.nav === currentView || (currentView === "trophies" && b.dataset.nav === "profil") || (currentView === "prodossier" && b.dataset.nav === "amis"));
  });
  var badge = document.getElementById("notifBadge");
  var n = unreadCount();
  badge.classList.toggle("hidden", n === 0);
  badge.textContent = n;
  if (viewPostRender) { var fpr = viewPostRender; viewPostRender = null; try { fpr(); } catch (epr) { /* graphique non bloquant */ } }
  if (currentView !== lastRenderedView) { window.scrollTo(0, 0); var scv = document.getElementById("view"); if (scv) scv.scrollTop = 0; lastRenderedView = currentView; }
}

function sectionTitle(txt, right) {
  return '<div class="section-title"><h2>' + txt + "</h2>" + (right || "") + "</div>";
}

/* ---------- CONNEXION / INSCRIPTION ---------- */
function val(id) {
  var el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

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
      '<div class="field"><label>Mot de passe</label><input id="su-pass" type="password" placeholder="Minimum 6 caractères" autocomplete="new-password"></div>' +
      (CONFIG.SHOW_REWARDS ? '<div class="field"><label>Code de parrain (optionnel)</label><input id="su-parrain" type="text" placeholder="Ex : PG-XXXX-X"></div>' : "") +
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
  if (pass.length < 6) { toast("Mot de passe trop court (6 caractères minimum)"); return; }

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

/* ---------- ADMINISTRATION DES PARCOURS ---------- */
function isAdmin() {
  return (state.admins || []).indexOf(state.me) !== -1;
}

function axesCaption(opts) {
  if (!opts || (!opts.axisX && !opts.axisY)) return "";
  var h = '<div class="chart-axes">';
  if (opts.axisX) h += '<span>Axe horizontal : ' + opts.axisX + "</span>";
  if (opts.axisY) h += '<span>Axe vertical : ' + opts.axisY + "</span>";
  return h + "</div>";
}

function courseEditOpen(id) {
  if (!isAdmin()) { toast("Modification r\u00e9serv\u00e9e aux administrateurs"); return; }
  if (!id) id = uiState.ceCourse || (getCourses()[0] && getCourses()[0].id);
  var c = courseById(id);
  if (!c) return;
  uiState.ceCourse = id;
  var cells = "";
  for (var i = 0; i < c.pars.length; i++) {
    cells += '<div class="parcell"><span>N\u00b0' + (i + 1) + '</span><select id="ce-par-' + i + '">';
    [3, 4, 5].forEach(function (pp) {
      cells += '<option value="' + pp + '"' + (c.pars[i] === pp ? " selected" : "") + ">Par " + pp + "</option>";
    });
    cells += "</select></div>";
  }
  openModal(
    '<div class="sheet-title">Modifier le parcours (administrateur)</div>' +
    '<select id="courseEditCourse" class="filter-select" style="width:100%;margin-bottom:10px">' +
    getCourses().map(function (x) { return '<option value="' + x.id + '"' + (x.id === id ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") +
    "</select>" +
    '<div class="form-grid">' +
    '<div class="field"><label>Nom du golf</label><input id="ceName" type="text" value="' + esc(c.name) + '"></div>' +
    '<div class="field"><label>Ville / r\u00e9gion</label><input id="ceCity" type="text" value="' + esc(c.city || "") + '"></div>' +
    '<div class="field"><label>D\u00e9part (tee)</label><input id="ceTee" type="text" value="' + esc(c.teeName || "") + '"></div>' +
    '<div class="field"><label>Course Rating (CR)</label><input id="ceCr" type="text" inputmode="decimal" value="' + esc(c.cr === null || c.cr === undefined ? "" : String(c.cr)) + '"></div>' +
    '<div class="field"><label>Slope</label><input id="ceSlope" type="number" inputmode="numeric" value="' + esc(c.slope === null || c.slope === undefined ? "" : String(c.slope)) + '"></div>' +
    '<div class="field"><label>Par de chaque trou</label><div class="par-grid">' + cells + "</div></div>" +
    '<div class="field"><label>SI par trou (s\u00e9par\u00e9s par des virgules) \u2014 facultatif</label><input id="ceSi" type="text" value="' + esc((c.hcp || []).join(",")) + '"></div>' +
    '<div class="field"><label>Distances en m\u00e8tres (s\u00e9par\u00e9es par des virgules) \u2014 facultatif</label><input id="ceM" type="text" value="' + esc((c.meters || []).join(",")) + '"></div>' +
    '<div class="player-sub">Les modifications s\u2019appliquent \u00e0 la fiche de r\u00e9f\u00e9rence du parcours \u2014 les cartes de score d\u00e9j\u00e0 enregistr\u00e9es ne sont jamais modifi\u00e9es.</div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="course-edit-save">Enregistrer les modifications</button>' +
    "</div>"
  );
}

function saveCourseEdit() {
  if (!isAdmin()) { toast("Modification r\u00e9serv\u00e9e aux administrateurs"); return; }
  var c = courseById(uiState.ceCourse);
  if (!c) return;
  var name = val("ceName").trim();
  if (!name) { toast("Le nom du golf est obligatoire"); return; }
  var crEl = document.getElementById("ceCr");
  var cr = crEl && crEl.value.trim() !== "" ? Number(crEl.value.replace(",", ".")) : null;
  if (cr !== null && (isNaN(cr) || cr < 50 || cr > 90)) { toast("CR invalide : valeur attendue entre 50 et 90"); return; }
  var slopeEl = document.getElementById("ceSlope");
  var slope = slopeEl && slopeEl.value.trim() !== "" ? Number(slopeEl.value) : null;
  if (slope !== null && (isNaN(slope) || slope < 55 || slope > 155)) { toast("Slope invalide : valeur attendue entre 55 et 155"); return; }
  var pars = [];
  for (var i = 0; i < c.pars.length; i++) pars.push(Number(document.getElementById("ce-par-" + i).value));
  var hcp = null, meters = null;
  var siEl = document.getElementById("ceSi");
  if (siEl && siEl.value.trim() !== "") {
    var siArr = siEl.value.split(",").map(function (s) { return Math.round(Number(s)); });
    var siBad = siArr.length !== pars.length || siArr.some(function (x) { return isNaN(x) || x < 1 || x > pars.length; });
    if (siBad) { toast("SI invalides : il faut " + pars.length + " nombres entiers entre 1 et " + pars.length); return; }
    var seenSi = {};
    for (var siI = 0; siI < siArr.length; siI++) { if (seenSi[siArr[siI]]) { toast("Chaque SI doit \u00eatre utilis\u00e9 une seule fois"); return; } seenSi[siArr[siI]] = true; }
    hcp = siArr;
  }
  var mEl = document.getElementById("ceM");
  if (mEl && mEl.value.trim() !== "") {
    var mArr = mEl.value.split(",").map(function (s) { return Math.round(Number(s)); });
    var mBad = mArr.length !== pars.length || mArr.some(function (x) { return isNaN(x) || x < 40 || x > 700; });
    if (mBad) { toast("Distances invalides : il faut " + pars.length + " distances en m\u00e8tres (40 \u00e0 700)"); return; }
    meters = mArr;
  }
  var upd = { name: name, city: val("ceCity").trim() || null, teeName: val("ceTee").trim() || null, cr: cr, slope: slope, pars: pars };
  if (hcp) upd.hcp = hcp;
  if (meters) upd.meters = meters;
  var custom = (state.courses || []).filter(function (x) { return x.id === c.id; })[0];
  if (custom) Object.assign(custom, upd);
  else {
    if (!state.courseOverrides) state.courseOverrides = {};
    state.courseOverrides[c.id] = Object.assign({}, state.courseOverrides[c.id] || {}, upd);
  }
  saveState();
  closeModal();
  render();
  toast("Parcours mis \u00e0 jour \u2014 les cartes existantes ne sont pas modifi\u00e9es");
}

function openCourseRequest(id) {
  if (!id) return;
  var c = courseById(id);
  if (!c) return;
  uiState.reqCourse = id;
  openModal(
    '<div class="sheet-title">Demander une correction</div>' +
    '<div class="player-sub" style="margin-bottom:8px">Parcours concern\u00e9 : <b>' + esc(c.name) + "</b> \u2014 ta demande sera examin\u00e9e par un administrateur.</div>" +
    '<div class="form-grid">' +
    '<div class="field"><label>Caract\u00e9ristique \u00e0 corriger</label><select id="reqField">' +
    ["Nom du golf", "Ville / r\u00e9gion", "D\u00e9part (tee)", "Course Rating (CR)", "Slope", "Par du trou", "SI du trou", "Distance du trou"].map(function (o) { return "<option>" + o + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="field"><label>N\u00b0 du trou (si applicable)</label><input id="reqHole" type="number" min="1" max="' + c.pars.length + '" placeholder="Ex : 7"></div>' +
    '<div class="field"><label>Valeur erron\u00e9e actuelle</label><input id="reqWrong" type="text" placeholder="Ce qui est indiqu\u00e9 aujourd\u2019hui"></div>' +
    '<div class="field"><label>Correction propos\u00e9e</label><input id="reqProposed" type="text" placeholder="La bonne valeur"></div>' +
    '<div class="field"><label>Commentaire (facultatif)</label><input id="reqComment" type="text" placeholder="Pr\u00e9cisions utiles \u00e0 l\u2019administrateur"></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="course-request-save">Envoyer la demande</button>' +
    "</div>"
  );
}

function saveCourseRequest() {
  var c = courseById(uiState.reqCourse);
  if (!c) return;
  var field = val("reqField");
  var hole = val("reqHole") ? Math.round(Number(val("reqHole"))) : null;
  var proposed = val("reqProposed").trim();
  if (!proposed) { toast("Indique la correction propos\u00e9e"); return; }
  if (hole !== null && (isNaN(hole) || hole < 1 || hole > c.pars.length)) { toast("Num\u00e9ro de trou invalide (1 \u00e0 " + c.pars.length + ")"); return; }
  if (hole === null && (field === "Par du trou" || field === "SI du trou" || field === "Distance du trou")) { toast("Indique le num\u00e9ro du trou concern\u00e9"); return; }
  if (!state.courseRequests) state.courseRequests = [];
  state.courseRequests.unshift({ id: uid("req"), courseId: c.id, field: field, hole: hole, wrong: val("reqWrong").trim(), proposed: proposed, comment: val("reqComment").trim(), by: state.me, date: Date.now(), status: "pending" });
  saveState();
  closeModal();
  render();
  toast("Demande envoy\u00e9e \u00e0 un administrateur \u2014 merci !");
}

function applyCourseChange(req) {
  var c = courseById(req.courseId);
  if (!c) return false;
  var f = req.field, h = req.hole, v = req.proposed;
  var upd = {};
  if (f === "Nom du golf") upd.name = v;
  else if (f === "Ville / r\u00e9gion") upd.city = v;
  else if (f === "D\u00e9part (tee)") upd.teeName = v;
  else if (f === "Course Rating (CR)") { var cr = Number(String(v).replace(",", ".")); if (isNaN(cr) || cr < 50 || cr > 90) return false; upd.cr = cr; }
  else if (f === "Slope") { var sl = Math.round(Number(v)); if (isNaN(sl) || sl < 55 || sl > 155) return false; upd.slope = sl; }
  else if (f === "Par du trou") { if (!h) return false; var pars = c.pars.slice(); var pv = Math.round(Number(v)); if (isNaN(pv) || [3, 4, 5].indexOf(pv) === -1) return false; pars[h - 1] = pv; upd.pars = pars; }
  else if (f === "SI du trou") { if (!h || !c.hcp || !c.hcp.length) return false; var hcp = c.hcp.slice(); var sv = Math.round(Number(v)); if (isNaN(sv) || sv < 1 || sv > c.pars.length) return false; hcp[h - 1] = sv; upd.hcp = hcp; }
  else if (f === "Distance du trou") { if (!h || !c.meters || !c.meters.length) return false; var m = c.meters.slice(); var mv = Math.round(Number(v)); if (isNaN(mv) || mv < 40 || mv > 700) return false; m[h - 1] = mv; upd.meters = m; }
  else return false;
  var custom = (state.courses || []).filter(function (x) { return x.id === req.courseId; })[0];
  if (custom) Object.assign(custom, upd);
  else {
    if (!state.courseOverrides) state.courseOverrides = {};
    state.courseOverrides[req.courseId] = Object.assign({}, state.courseOverrides[req.courseId] || {}, upd);
  }
  return true;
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
    '<div class="field"><label>Pays (pour les badges Grand voyageur)</label><input id="acCountry" type="text" placeholder="Ex : France, Suisse, Espagne\u2026" value="' + esc(uiState.acCountry) + '"></div>' +
    '<div class="field"><label>Course Rating (CR)</label><input id="acCr" type="text" inputmode="decimal" placeholder="Ex : 71,2 ou 71.2" value="' + esc(uiState.acCr || "") + '"></div>' +
    '<div class="field"><label>Slope</label><input id="acSlope" type="number" inputmode="numeric" placeholder="Ex : 125" value="' + esc(uiState.acSlope || "") + '"></div>' +
    '<div class="field"><label>Nombre de trous</label><div class="segments" style="margin:0">' +
    '<button class="segment ' + (n === 9 ? "active" : "") + '" data-action="ac-holes" data-id="9">9 trous</button>' +
    '<button class="segment ' + (n === 18 ? "active" : "") + '" data-action="ac-holes" data-id="18">18 trous</button></div></div>' +
    '<div class="field"><label>Par de chaque trou (modifiable)</label><div class="par-grid">' + cells + "</div>" +
    '<div class="ac-total">Par total du parcours : <b id="acTotal">' + acComputeTotal() + "</b></div></div>" +
    '<div class="field"><label>SI par trou (Stroke Index) — facultatif</label><input id="acSi" type="text" placeholder="Ex : 7,1,13,3,15,9,17,5,11,8,2,14,4,16,10,18,6,12">' +
    '<div class="player-sub" style="margin-top:4px">Du trou le plus difficile (1) au plus facile, séparés par des virgules. Laisse vide si tu ne les connais pas — le parcours reste utilisable sans SI.</div></div>' +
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
  var country = (document.getElementById("acCountry") ? document.getElementById("acCountry").value.trim() : uiState.acCountry);
  if (!name) { toast("Donne un nom à ton parcours"); return; }
  var pars = [];
  for (var i = 0; i < uiState.acHoles; i++) {
    pars.push(Number(document.getElementById("ac-par-" + i).value));
  }
  var crEl = document.getElementById("acCr");
  var slopeEl = document.getElementById("acSlope");
  var siEl = document.getElementById("acSi");
  var cr = crEl && crEl.value.trim() !== "" ? Number(crEl.value.replace(",", ".")) : null;
  if (cr !== null && (isNaN(cr) || cr < 50 || cr > 90)) { toast("CR invalide : valeur attendue entre 50 et 90"); return; }
  var slope = slopeEl && slopeEl.value.trim() !== "" ? Number(slopeEl.value) : null;
  if (slope !== null && (isNaN(slope) || slope < 55 || slope > 155)) { toast("Slope invalide : valeur attendue entre 55 et 155"); return; }
  var hcp = null;
  if (siEl && siEl.value.trim() !== "") {
    var siArr = siEl.value.split(",").map(function (s) { return Math.round(Number(s)); });
    var siBad = siArr.length !== pars.length || siArr.some(function (x) { return isNaN(x) || x < 1 || x > pars.length; });
    if (siBad) { toast("SI invalides : il faut " + pars.length + " nombres entiers entre 1 et " + pars.length + ", séparés par des virgules"); return; }
    var seenSi = {};
    for (var siI = 0; siI < siArr.length; siI++) {
      if (seenSi[siArr[siI]]) { toast("Chaque SI doit être utilisé une seule fois"); return; }
      seenSi[siArr[siI]] = true;
    }
    hcp = siArr;
  }
  state.courses.push({ id: uid("c"), name: name, city: city, country: country || null, pars: pars, cr: cr, slope: slope, hcp: hcp, custom: true });
  uiState.acName = "";
  uiState.acCity = "";
  uiState.acCountry = "";
  uiState.acCr = "";
  uiState.acSlope = "";
  uiState.acSi = "";
  saveState();
  closeModal();
  render();
  toast("⛳ Parcours « " + esc(name) + " » ajouté !");
}

/* ---------- ACCUEIL ---------- */
/* ==================== Pronostics — exclusivement ludiques ==================== */
/* Points virtuels internes uniquement : aucun pari, dépôt, retrait ou échange contre de
   l'argent ou un bien de valeur. Les points de pronostics sont un système distinct des XP.
   Un seul pronostic par question et par personne, modifiable jusqu'au verrouillage
   (début de la partie ou heure limite) ; le résultat est calculé depuis la carte validée
   ou le classement officiel, jamais modifiable sans traçabilité. */
var PRONO_WIN_PTS = 10; /* points de pronostics attribués à chaque choix gagnant */
var PRONO_EXACT_PTS = 15; /* bonus « pronostic personnalisé » : score final exact du match */
function pronoById(id) { return (state.pronos || []).filter(function (p) { return p.id === id; })[0]; }
function pronoHash(str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h; }
function pronoAudienceIds(pr) {
  var a = pr.audience || { mode: "public" };
  if (a.mode === "amis") return [pr.by].concat(state.friendIds);
  if (a.mode === "groupe") {
    var g = (state.groups || []).filter(function (x) { return x.id === a.groupId; })[0];
    return g ? g.members.slice() : [pr.by];
  }
  if (a.mode === "groupes") {
    var ids = [];
    (a.groupIds || []).forEach(function (gid) {
      var g2 = (state.groups || []).filter(function (x) { return x.id === gid; })[0];
      if (g2) g2.members.forEach(function (m) { if (ids.indexOf(m) === -1) ids.push(m); });
    });
    return ids.length ? ids : [pr.by];
  }
  return null; /* public */
}
function pronoVisible(pr) { var aud = pronoAudienceIds(pr); return !aud || aud.indexOf(state.me) !== -1; }
function pronoTargetLabel(pr) {
  if (pr.targetType === "champmatch") {
    var cm = (state.champs || []).filter(function (x) { return x.id === pr.champId; })[0];
    if (!cm || !cm.bracket) return "Match de championnat";
    var f2 = bracketFindMatch(cm, pr.targetId);
    if (!f2) return "Match de championnat";
    return bracketRoundLabel(f2.m.bye ? 0 : cm.bracket.rounds[f2.r].length) + " · " + bracketPartName(cm.bracket, f2.m.a) + " vs " + bracketPartName(cm.bracket, f2.m.b);
  }
  if (pr.targetType === "round") {
    var r = state.rounds.filter(function (x) { return x.id === pr.targetId; })[0];
    if (!r) return "Partie supprimée";
    return (r.name || courseById(r.courseId).name) + " · " + fmtFuture(r.date);
  }
  var c = (state.champs || []).filter(function (x) { return x.id === pr.targetId; })[0];
  var g = c ? (state.groups || []).filter(function (x) { return x.id === c.groupId; })[0] : null;
  return c ? "Championnat · " + (c.name || (g ? g.name : "")) : "Compétition";
}
function pronoParticipants(pr) {
  if (pr.targetType === "champmatch") {
    var cm2 = (state.champs || []).filter(function (x) { return x.id === pr.champId; })[0];
    if (!cm2 || !cm2.bracket) return [];
    var f3 = bracketFindMatch(cm2, pr.targetId);
    if (!f3) return [];
    var ids = [];
    [f3.m.a, f3.m.b].forEach(function (pid) {
      var p = bracketPart(cm2.bracket, pid);
      if (p) { ids.push(p.a); if (p.b) ids.push(p.b); }
    });
    return ids;
  }
  if (pr.targetType === "round") {
    var r = state.rounds.filter(function (x) { return x.id === pr.targetId; })[0];
    if (!r) return [];
    var ids = [r.userId, r.oppId, r.partnerId, r.opp2Id, r.p3Id].concat(r.players || []);
    return ids.filter(function (x, i) { return x && ids.indexOf(x) === i; });
  }
  var c = (state.champs || []).filter(function (x) { return x.id === pr.targetId; })[0];
  var g = c ? (state.groups || []).filter(function (x) { return x.id === c.groupId; })[0] : null;
  return g ? g.members.slice() : [];
}
function pronoTypeLabel(t) { return t === "match" ? "Match-play" : t === "winner" ? "Vainqueur" : "Performance"; }
function pronoStatusInfo(pr) {
  if (pr.status === "open") return { pill: "", label: "ouvert" };
  if (pr.status === "locked") return { pill: "", label: "verrouillé · en attente de résultat" };
  if (pr.status === "settled") return { pill: "comp", label: "validé" };
  return { pill: "", label: "annulé" };
}
/* Choix proposés selon la cible : vainqueur (match-play, formules de groupe, championnat)
   ou performance (points Stableford de la carte). */
function pronoChoicesFor(targetType, targetId) {
  if (targetType === "round") {
    var r = state.rounds.filter(function (x) { return x.id === targetId; })[0];
    if (!r) return [];
    if (r.type === "matchplay") {
      var c = [{ k: "me", label: "Tu gagnes" }];
      if (r.oppId && playerById(r.oppId)) c.push({ k: r.oppId, label: playerById(r.oppId).name.split(" ")[0] + " gagne" });
      c.push({ k: "egal", label: "Égalité" });
      return c;
    }
    if (["chouette", "leloup", "lapin", "skins"].indexOf(r.team) !== -1) {
      return grpPlayersOf(r).ids.map(function (id) {
        var p = playerById(id);
        return { k: id, label: p ? p.name.split(" ")[0] : "?" };
      });
    }
    return [];
  }
  var c2 = (state.champs || []).filter(function (x) { return x.id === targetId; })[0];
  var g = c2 ? (state.groups || []).filter(function (x) { return x.id === c2.groupId; })[0] : null;
  return g ? g.members.map(function (id) { var p = playerById(id); return { k: id, label: p ? p.name.split(" ")[0] : "?" }; }) : [];
}
/* Verrouillage automatique à l'heure limite ou au début de la partie ; après clôture,
   les amis spectateurs de l'audience prennent part au pronostic (démo locale). */
function pronoLockTick() {
  (state.pronos || []).forEach(function (pr) {
    if (pr.status !== "open" || Date.now() < pr.deadline) return;
    pr.status = "locked";
    var aud = pronoAudienceIds(pr) || (state.players || []).map(function (p) { return p.id; });
    var parts = pronoParticipants(pr);
    aud.forEach(function (fid) {
      if (pr.picks[fid] || fid === state.me || parts.indexOf(fid) !== -1) return;
      var f = playerById(fid);
      if (!f || pronoHash(pr.id + fid) % 100 >= 70) return;
      pr.picks[fid] = pr.choices[pronoHash(pr.id + fid) % pr.choices.length].k;
    });
  });
}
/* Résultat calculé uniquement depuis la carte validée (ou le classement officiel) */
function pronoRoundKey(pr, r) {
  if (!r) return null;
  /* Résultat final seulement (saisie rapide) : côté gagnant + score déclaré */
  if (r.quick) {
    var qSide = r.quick.winner === "me" ? "me" : r.quick.winner === "opp" ? (r.oppId || "opp") : "egal";
    var qTxt = r.quick.score || "";
    var qLabel = qSide === "egal" ? "Égalité"
      : "Victoire " + (qSide === "me" ? "" : "de " + (playerById(qSide) ? playerById(qSide).name.split(" ")[0] : "l’adversaire") + " ") + (qTxt || "");
    return { key: qSide, side: qSide, score: qTxt, label: qLabel.replace(/\s+/g, " ").trim() };
  }
  if (!r.scores || r.planned) return null;
  if (pr.type === "points") {
    var pts = roundSummary(r).points;
    return { key: pts < 30 ? "p-low" : pts <= 36 ? "p-mid" : "p-high", label: pts + " points Stableford" };
  }
  if (r.type === "matchplay") {
    var course = courseById(r.courseId);
    var recA = null, recB = null;
    if (r.net) {
      recA = r.crs && r.crs.me ? r.crs.me : course.pars.map(function (_, h) { return strokesReceived(playerById(r.userId).index, course, h); });
      recB = r.crs && r.crs.opp ? r.crs.opp : (r.oppId && playerById(r.oppId) ? course.pars.map(function (_, h) { return strokesReceived(playerById(r.oppId).index, course, h); }) : null);
    }
    var res = matchResult(r.scores, r.oppScores || r.scores, course, recA, recB);
    var side = res.win === true ? "me" : res.win === false ? (r.oppId || "opp") : "egal";
    return { key: side, side: side, score: res.score, label: res.label };
  }
  if (["chouette", "leloup", "lapin", "skins"].indexOf(r.team) !== -1) {
    var gc = grpComputeR(r, courseById(r.courseId));
    if (!gc || !gc.tot || !gc.ids.length) return null;
    var bi = 0;
    gc.tot.forEach(function (t, i) { if (t > gc.tot[bi]) bi = i; });
    var wp = playerById(gc.ids[bi]);
    return { key: gc.ids[bi], label: "Victoire de " + (wp ? wp.name.split(" ")[0] : "?") };
  }
  return null;
}
/* Validation : chaque choix gagnant rapporte des points de pronostics (système séparé
   des XP) et, pour le joueur courant, des XP journalisés. Statistiques conservées. */
function pronoSettle(pr, key, label, exactKey) {
  pr.status = "settled";
  pr.settled = { key: key, label: label, date: Date.now() };
  Object.keys(pr.picks).forEach(function (pid) {
    var pick = pr.picks[pid];
    var p = playerById(pid);
    var win = pick === key || (exactKey && pick === exactKey);
    if (p && p.progStats) {
      p.progStats.played = (p.progStats.played || 0) + 1;
      if (win) p.progStats.won = (p.progStats.won || 0) + 1;
    }
    if (!win || !p) return;
    var pts = exactKey && pick === exactKey ? PRONO_EXACT_PTS : PRONO_WIN_PTS;
    p.progPts = (p.progPts || 0) + pts;
    if (pid === state.me) {
      grantXp("pronostic", pr.id, XP_RULES.pronostic, "Pronostic gagnant : " + label);
      notify("📊", "Pronostic gagnant ! <b>" + esc(label) + "</b> · +" + pts + " points de pronostics.", "prono");
    }
  });
}
/* Validation des pronostics d'une partie dont la carte vient d'être enregistrée ;
   partie annulée, supprimée ou sans carte valide → pronostics en attente ou annulés. */
function settlePronosForRound(r) {
  (state.pronos || []).forEach(function (pr) {
    if (pr.targetType !== "round" || pr.targetId !== r.id) return;
    if (pr.status !== "open" && pr.status !== "locked") return;
    if (Date.now() < pr.deadline) { pr.status = "locked"; }
    var out = pronoRoundKey(pr, r);
    if (!out) { pr.status = "locked"; return; }
    var exKey = (out.side && out.side !== "egal" && out.score && out.score !== "Égalité") ? "exact-" + out.side + "-" + out.score : null;
    pronoSettle(pr, out.key, out.label, exKey);
  });
}
/* Pronostics ouverts à la création d'un match-play : audience choisie par le créateur
   (tout le monde, ses amis, un ou plusieurs groupes), notification aux personnes
   concernées, verrouillage au début de la rencontre. Points virtuels uniquement. */
function createMatchProno(r) {
  if (!state.pronos) state.pronos = [];
  var meP = playerById(r.userId), oppP = playerById(r.oppId);
  var isTeam = r.team && r.team !== "solo";
  var lblA = (isTeam ? "l’équipe de " : "") + (meP ? meP.name.split(" ")[0] : "?");
  var lblB = (isTeam ? "l’équipe de " : "") + (oppP ? oppP.name.split(" ")[0] : "?");
  var pr = {
    id: uid("pr"), by: state.me, targetType: "round", targetId: r.id, type: "match",
    choices: [
      { k: "me", label: "Victoire de " + lblA },
      { k: r.oppId || "opp", label: "Victoire de " + lblB },
      { k: "egal", label: "Égalité" },
    ],
    deadline: Math.max(r.date || Date.now(), Date.now() + 60000),
    audience: { mode: (wizard && wizard.pronoAud) || "public", groupIds: (wizard && wizard.pronoAud === "groupes") ? (wizard.pronoGroups || []).slice() : null },
    hide: false, status: "open", picks: {}, created: Date.now(), settled: null,
  };
  state.pronos.unshift(pr);
  var parts = pronoParticipants(pr);
  var course = courseById(r.courseId);
  var ids = pronoAudienceIds(pr) || (state.players || []).map(function (p) { return p.id; });
  ids.forEach(function (pid) {
    if (pid === state.me || parts.indexOf(pid) !== -1) return;
    var pp = playerById(pid);
    if (pp) notify("📊", "<b>" + esc(pp.name.split(" ")[0]) + "</b>, pronostics ouverts sur le match <b>" + esc(course ? course.name : "") + "</b> : " + esc(lblA) + " contre " + esc(lblB) + ". À toi de jouer !", "prono");
  });
  return pr;
}
/* Récupère les groupes cochés à l'étape 2 (audience multi-groupes) */
function saveWizPronoGroups() {
  if (!wizard) return;
  wizard.pronoGroups = [];
  document.querySelectorAll(".wz-prono-grp").forEach(function (cb) { if (cb.checked) wizard.pronoGroups.push(cb.value); });
}
function countPicks(pr, k) { var n = 0; Object.keys(pr.picks).forEach(function (pid) { if (pr.picks[pid] === k) n++; }); return n; }
function pronoCardHtml(pr) {
  var st = pronoStatusInfo(pr);
  var mePick = pr.picks[state.me];
  var involved = pronoParticipants(pr).indexOf(state.me) !== -1;
  var nbPicks = Object.keys(pr.picks).length;
  var creator = playerById(pr.by);
  var html = '<div class="card"><div class="pending">' +
    '<span class="chip-tag tag-defi">📊 ' + pronoTypeLabel(pr.type) + "</span>" +
    '<div class="ptext"><div class="ptitle">' + esc(pronoTargetLabel(pr)) + "</div>" +
    '<div class="psub">' + (creator ? esc(creator.name.split(" ")[0]) : "?") + " · " + st.label + " · clôture " + fmtFuture(pr.deadline) + " · " + nbPicks + " pronostic(s)" + ((pr.hide || pr.targetType === "champmatch") && pr.status !== "settled" ? " · choix masqués jusqu'à la clôture" : "") + "</div></div></div>";
  html += '<div class="chips" style="margin-top:8px">';
  pr.choices.forEach(function (c) {
    var sel = mePick === c.k;
    var canPick = pr.status === "open" && !involved && pronoVisible(pr);
    html += '<button class="chip' + (sel ? " active" : "") + '"' +
      (canPick ? ' data-action="prono-pick" data-id="' + pr.id + '" data-k="' + c.k + '"' : "") + ">" + esc(c.label) +
      ((pr.hide || pr.targetType === "champmatch") && pr.status !== "settled" ? "" : " · " + countPicks(pr, c.k)) + "</button>";
  });
  html += "</div>";
  if (pr.type === "match" && pr.status === "open" && !involved && pronoVisible(pr)) {
    html += '<button class="btn btn-ghost btn-sm btn-block" style="margin-top:8px" data-action="prono-exact" data-id="' + pr.id + '">🎯 Pronostic personnalisé (score final exact)</button>';
    if (uiState.pronoScore === pr.id) {
      html += '<div class="prono-scores">';
      [pr.choices[0], pr.choices[1]].forEach(function (ch) {
        html += '<div class="prono-scores-lbl">' + esc(ch.label) + "…</div>";
        matchScoreOptions().forEach(function (sc) {
          var ek = "exact-" + ch.k + "-" + sc;
          html += '<button class="chip' + (mePick === ek ? " active" : "") + '" data-action="prono-pick" data-id="' + pr.id + '" data-k="' + esc(ek) + '">' + esc(sc) + "</button>";
        });
      });
      html += "</div>";
    }
  }
  if (involved && pr.status === "open") html += '<div class="player-sub" style="margin-top:6px">Tu participes à cette rencontre : le pronostic est réservé aux spectateurs.</div>';
  else if (pr.status === "open" && !mePick && pronoVisible(pr)) html += '<div class="player-sub" style="margin-top:6px">Un seul pronostic par personne — modifiable jusqu’à la clôture.</div>';
  if (pr.status === "settled") {
    var win = mePick === pr.settled.key;
    var okN = 0, koN = 0;
    Object.keys(pr.picks).forEach(function (pid) { if (pr.picks[pid] === pr.settled.key) okN++; else koN++; });
    html += '<div class="player-sub" style="margin-top:6px">Résultat : <b>' + esc(pr.settled.label) + "</b>" + (mePick ? (win ? " · ✅ gagné (+" + PRONO_WIN_PTS + " pts)" : " · ❌ perdu") : "") + "</div>";
    if (pr.targetType === "champmatch") {
      html += '<div class="player-sub" style="margin-top:2px">' + okN + " pronostic(s) correct(s) · " + koN + " incorrect(s) · les choix individuels restent anonymes.</div>";
      if ((pr.history || []).length) html += '<div class="player-sub" style="margin-top:2px">📝 ' + esc(pr.history[0].txt) + "</div>";
    }
  }
  if (pr.by === state.me && pr.status !== "settled" && pr.status !== "cancelled") {
    html += '<div style="margin-top:8px"><button class="btn btn-danger btn-sm" data-action="prono-cancel" data-id="' + pr.id + '">Annuler le pronostic</button></div>';
  }
  html += "</div>";
  return html;
}
/* Formulaire de création (Club-House) : cible, type, heure limite, audience, confidentialité */
function pronoFormHtml() {
  var f = uiState.pronoForm || {};
  var opts = [];
  state.rounds.filter(function (r) { return r.planned && r.date > Date.now() - 3600e3; }).forEach(function (r) {
    opts.push({ v: "round:" + r.id, label: "⛳ " + (r.name || courseById(r.courseId).name) + " · " + fmtFuture(r.date), date: r.date });
  });
  state.champs.forEach(function (c) {
    var g = (state.groups || []).filter(function (x) { return x.id === c.groupId; })[0];
    opts.push({ v: "champ:" + c.id, label: "🏆 " + (c.name || (g ? g.name : "Championnat")), date: c.end + 86400e3 });
  });
  if (!f.targetId && opts.length) f.targetId = opts[0].v;
  var tv = (f.targetId || "").split(":");
  var targetType = tv[0], targetId = tv[1];
  var targetOpt = opts.filter(function (o) { return o.v === f.targetId; })[0];
  var hasWinner = pronoChoicesFor(targetType, targetId).length > 0;
  if (!f.type) f.type = hasWinner ? "winner" : "points";
  if (f.type === "winner" && !hasWinner) f.type = "points";
  var defDate = targetOpt ? new Date(targetOpt.date - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) : todayISO();
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">Nouveau pronostic</div>' +
    '<div class="field"><label>Partie ou compétition</label><select id="pronoTarget">' +
    opts.map(function (o) { return '<option value="' + o.v + '"' + (o.v === f.targetId ? " selected" : "") + ">" + esc(o.label) + "</option>"; }).join("") + "</select></div>" +
    '<div class="field"><label>Type de pronostic</label><div class="chips">' +
    (hasWinner ? '<button class="chip' + (f.type === "winner" ? " active" : "") + '" data-action="prono-ptype" data-v="winner">Vainqueur</button>' : "") +
    '<button class="chip' + (f.type === "points" ? " active" : "") + '" data-action="prono-ptype" data-v="points">Performance (points Stableford)</button></div></div>' +
    '<div class="field"><label>Clôture des pronostics (heure limite)</label><input type="date" id="pronoDate" value="' + (f.date || defDate) + '"></div>' +
    '<div class="field"><label>Audience</label><div class="chips">' +
    ["public", "amis", "groupe"].map(function (m) {
      return '<button class="chip' + ((f.audience || "public") === m ? " active" : "") + '" data-action="prono-paud" data-v="' + m + '">' + (m === "public" ? "Public" : m === "amis" ? "Mes amis" : "Un groupe") + "</button>";
    }).join("") + "</div></div>" +
    ((f.audience || "public") === "groupe" ? '<div class="field"><label>Groupe</label><select id="pronoGroup">' +
      state.groups.map(function (g) { return '<option value="' + g.id + '"' + (f.groupId === g.id ? " selected" : "") + ">" + esc(g.name) + "</option>"; }).join("") + "</select></div>" : "") +
    '<div class="chips" style="margin-bottom:10px"><button class="chip' + (f.hide ? " active" : "") + '" data-action="prono-phide">🙈 Masquer les choix jusqu’à la clôture</button></div>' +
    '<button class="btn btn-primary btn-block" data-action="prono-create">📊 Publier le pronostic (points virtuels)</button>' +
    '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="prono-form">Annuler</button></div>';
  return html;
}

/* ==================== Parrainage — croissance réelle et vérifiée ==================== */
/* Un parrainage n'est définitif que lorsque le filleul a créé son compte, validé son
   inscription et réalisé les premières actions (première partie enregistrée) dans les
   90 jours. Auto-parrainage et doublons sont bloqués ; historique complet conservé. */
var PARRAIN_PALIERS = [
  { n: 1, key: "parrain-1", name: "Premier parrainage", emoji: "🕊️" },
  { n: 5, key: "parrain-5", name: "Parrain confirmé", emoji: "🎖️" },
  { n: 25, key: "parrain-25", name: "Ambassadeur", emoji: "🌟" },
  { n: 50, key: "parrain-50", name: "Grand ambassadeur", emoji: "👑" },
];
function ensureSponsorCode(p) {
  if (!p) return null;
  if (!p.sponsorCode) p.sponsorCode = ("PG-" + pronoHash(p.id + p.name).toString(36).toUpperCase().slice(0, 4) + "-" + (p.name.length % 10)).toUpperCase();
  return p.sponsorCode;
}
function sponsorByCode(code) {
  var c = (code || "").trim().toUpperCase();
  if (!c) return null;
  return (state.players || []).filter(function (p) { return (p.sponsorCode || "").toUpperCase() === c; })[0] || null;
}
function createSponsorship(sponsorId, filleulId) {
  if (!state.sponsorships) state.sponsorships = [];
  if (sponsorId === filleulId) return "auto";
  if ((state.sponsorships || []).some(function (sp) { return sp.filleulId === filleulId; })) return "doublon";
  state.sponsorships.push({ id: uid("s"), sponsorId: sponsorId, filleulId: filleulId, date: Date.now(), status: "pending", validated: null });
  return "ok";
}
function validatedSponsorCount(sponsorId) {
  return (state.sponsorships || []).filter(function (sp) { return sp.sponsorId === sponsorId && sp.status === "validated"; }).length;
}
function validateSponsorshipsFor(pid) {
  (state.sponsorships || []).forEach(function (sp) {
    if (sp.status !== "pending" || sp.filleulId !== pid) return;
    if (Date.now() - sp.date > 90 * 864e5) { sp.status = "expiré"; return; }
    sp.status = "validated";
    sp.validated = Date.now();
    var filleul = playerById(pid);
    grantXp("parrainage", sp.id, XP_RULES.parrainage, "Parrainage validé : " + (filleul ? filleul.name : "filleul"), sp.sponsorId);
    PARRAIN_PALIERS.forEach(function (pal) {
      if (validatedSponsorCount(sp.sponsorId) >= pal.n && !state.progressKeys[pal.key]) {
        if (!BADGES_LOCKED) state.progressKeys[pal.key] = true; /* v1 d'essai : badge en aperçu */
        if (sp.sponsorId === state.me) notify(pal.emoji, "Distinction de parrainage : <b>" + pal.name + "</b> !", "parrain");
      }
    });
    if (sp.sponsorId === state.me) notify("🤝", "Parrainage validé : <b>" + esc(filleul ? filleul.name : "") + "</b> a enregistré sa première partie ! +50 XP", "parrain");
  });
}

function viewHome() {
  var me = playerById(state.me);
  var stats = statsFor(state.me);
  var lbPts = 0;
  leaderboard().forEach(function (r) { if (r.player.id === state.me) lbPts = r.points; });

  var html = '<div class="hello"><h1>Bonjour, ' + esc(me.name.split(" ")[0]) + ' 👋</h1><p>Prêt pour la prochaine partie ?</p></div>';
  html += '<div class="note">🧪 Version de test — l’app évolue encore : vos données restent enregistrées uniquement sur votre appareil (dans votre navigateur), pas sur un serveur.</div>';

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
  /* Demandes de parties envoyées, en attente de réponse */
  state.invites.forEach(function (inv) {
    if (inv.status !== "pending" || inv.fromId !== state.me) return;
    var to = playerById(inv.toIds[0]);
    pending += '<div class="card"><div class="pending">' +
      '<span class="chip-tag tag-partie">Partie</span>' +
      '<div class="ptext"><div class="ptitle">' + (to ? esc(to.name) : "Joueur") + "</div>" +
      '<div class="psub">' + esc(courseById(inv.courseId).name) + " · " + fmtFuture(inv.date) + " · en attente de réponse</div></div>" +
      "</div></div>";
  });
  /* Navigation de section : accès direct sans faire défiler toute la page */
  var secChips = [];
  if (pending) secChips.push(["sec-attente", "⏳ En attente"]);
  if (CONFIG.SHOW_PRONOS) secChips.push(["sec-pronos", "📊 Pronostics"]);
  secChips.push(["sec-fil", "📰 Fil"]);
  html += '<div class="secnav">' + secChips.map(function (c) {
    return '<button class="chip" data-action="scroll-to" data-target="' + c[0] + '">' + c[1] + "</button>";
  }).join("") + "</div>";
  if (pending) {
    html += '<div id="sec-attente"></div>' + sectionTitle("En attente");
    html += pending;
  }

  /* Pronostics — points virtuels exclusivement */
  if (CONFIG.SHOW_PRONOS) {
    pronoLockTick();
    var pronosVis = (state.pronos || []).filter(function (pr) { return pr.status !== "cancelled" && pronoVisible(pr); })
      .sort(function (a, b) { return b.created - a.created; }).slice(0, 6);
    html += '<div id="sec-pronos"></div>' + sectionTitle("Pronostics", '<span style="font-size:11.5px;color:var(--ink-faint)">points virtuels · matchs-play</span>');
    if (!pronosVis.length) {
      html += '<div class="card empty"><div class="e-ico">📊</div><div class="e-title">Aucun pronostic pour le moment</div><div class="e-sub">Crée un match-play et ouvre-le aux pronostiques (étape 2 de l’assistant) : les spectateurs parient avec des points virtuels — aucun argent, que du fun !</div></div>';
    }
    pronosVis.forEach(function (pr) { html += pronoCardHtml(pr); });

    /* Fil d'actualité */
  }
  html += '<div id="sec-fil"></div>' + sectionTitle("Fil d'actualité");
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
  if (p.type === "record") {
    var rcourse = "";
    state.rounds.forEach(function (r) { if (r.id === p.roundId) rcourse = courseById(r.courseId).name; });
    meta = '<span class="pill record">Record</span>' + (rcourse ? " · " + esc(rcourse) : "");
    body = '<div class="record-box"><span class="r-emoji">' + (p.emoji || "🏆") + '</span><div><div class="r-title">' + esc(p.title) + '</div><div class="r-text">' + esc(p.text) + "</div></div></div>";
  }
  else if (p.type === "round" && p.roundId) {
    var round = null;
    state.rounds.forEach(function (r) { if (r.id === p.roundId) round = r; });
    if (round) {
      var s = roundSummary(round);
      var typeLabel = round.team === "chouette" ? "Chouette" : round.team === "leloup" ? "Le Loup" : round.team === "lapin" ? "Le Lapin" : round.team === "skins" ? "Skin Game" : round.team === "banquier" ? "Banquier" : round.team === "shamble" ? "Shamble" : round.type === "competition" ? "Compétition" : round.type === "matchplay" ? "Match-play" : "Partie amicale";
      var pill = (round.team === "chouette" || round.team === "leloup" || ["lapin", "skins", "banquier", "shamble"].indexOf(round.team) !== -1) ? "match" : round.type === "competition" ? "comp" : round.type === "matchplay" ? "match" : "";
      meta = '<span class="pill ' + pill + '">' + typeLabel + "</span> · " + (round.name ? esc(round.name) + " · " : "") + esc(s.course.name);
      if (round.quick) {
        body = '<div class="score-strip"><div class="score-box"><div class="v">' + esc(quickLabelFor(round)) + '</div><div class="l">Résultat du match</div></div></div>';
      } else if (round.noCard) {
        var matesP = (round.players || []).map(function (pid) { var pp = playerById(pid); return pp ? esc(pp.name.split(" ")[0]) : ""; }).filter(Boolean);
        body = '<div class="record-box"><span class="r-emoji">🤝</span><div><div class="r-title">Partie' + (matesP.length ? " avec " + matesP.join(", ") : " multijoueur") + '</div><div class="r-text">Jouée sans carte de score</div></div></div>';
      } else if ((round.team === "chouette" || round.team === "leloup") && round.partnerScores && round.opp2Scores) {
        body = '<div class="score-strip">' +
          '<div class="score-box"><div class="v">' + (s.pickups ? s.adj : s.gross) + '</div><div class="l">' + (s.pickups ? "Brut ajusté" : "Brut") + "</div></div>" +
          '<div class="score-box"><div class="v">' + esc(matchLabelFor(round)) + '</div><div class="l">' + (round.team === "leloup" ? "Le Loup" : "La chouette") + "</div></div>" +
          '<div class="score-box"><div class="v">' + s.points + '</div><div class="l">Points Stdf.</div></div>' +
          "</div>";
      } else if (["lapin", "skins", "banquier", "shamble"].indexOf(round.team) !== -1 && round.scores && !round.planned) {
        var lblG = round.team === "lapin" ? "Le Lapin" : round.team === "skins" ? "Skin Game" : round.team === "banquier" ? "Banquier" : "Shamble";
        body = '<div class="score-strip">' +
          '<div class="score-box"><div class="v">' + (s.pickups ? s.adj : s.gross) + '</div><div class="l">' + (s.pickups ? "Brut ajusté" : "Brut") + "</div></div>" +
          '<div class="score-box"><div class="v">' + esc(matchLabelFor(round)) + '</div><div class="l">' + lblG + "</div></div>" +
          '<div class="score-box"><div class="v">' + s.points + '</div><div class="l">Points Stdf.</div></div>' +
          "</div>";
      } else if (round.type === "matchplay" && round.oppScores) {
        var res = matchResult(round.scores, round.oppScores, s.course);
        var opp = playerById(round.oppId || "");
        body = '<div class="score-strip">' +
          '<div class="score-box"><div class="v">' + (s.pickups ? s.adj : s.gross) + '</div><div class="l">' + (s.pickups ? "Brut ajusté" : "Brut") + "</div></div>" +
          '<div class="score-box"><div class="v ' + (res.lead > 0 ? "neg" : res.lead < 0 ? "pos" : "") + '">' + res.text + '</div><div class="l">vs ' + esc(opp.name.split(" ")[0]) + "</div></div>" +
          '<div class="score-box"><div class="v">' + s.points + '</div><div class="l">Points Stdf.</div></div>' +
          "</div>";
      } else {
        body = '<div class="score-strip">' +
          '<div class="score-box"><div class="v">' + (s.pickups ? s.adj : s.gross) + '</div><div class="l">' + (s.pickups ? "Brut ajusté" : "Brut") + "</div></div>" +
          '<div class="score-box"><div class="v ' + (s.vsPar < 0 ? "neg" : s.vsPar > 6 ? "pos" : "") + '">' + vsParLabel(s.vsPar) + '</div><div class="l">vs Par</div></div>' +
          '<div class="score-box"><div class="v">' + s.points + '</div><div class="l">Points Stdf.</div></div>' +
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
    '<div class="post-who"><div class="post-name">' + esc(player.pseudo || player.name) + featuredBadgeHtml(player) + (player.isPro ? ' <span class="pro-badge">PRO</span>' : "") + "</div>" +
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
  if (!CONFIG.STATS_FULL) html += kpisBoardHtml(ag);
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
  { key: "match", label: "\u2694\ufe0f Match play" },
];

/* Catégories avancées : masquées par défaut (CONFIG.STATS_FULL) pour épurer la vue */
var PERF_TABS_FULL = [
  { key: "scrambling", label: "\ud83d\udedf Scrambling" },
  { key: "maitrise", label: "\ud83d\udea7 Ma\u00eetrise" },
  { key: "board", label: "\ud83d\udd0d Vue d'ensemble" },
  { key: "progression", label: "\ud83d\ude80 Ma progression" },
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
  var exclC = uiState.perfCourseExcl || [];
  html += '<div class="filter-bar">';
  html += '<div class="chips crs-chips" style="flex:1 0 100%">';
  html += '<button class="chip sm ' + (!exclC.length ? "active" : "") + '" data-action="perf-course-all" title="Réinclure tous les parcours joués">⛳ Tous</button>';
  getCourses().forEach(function (c) {
    if (!used[c.id]) return;
    var on = exclC.indexOf(c.id) === -1;
    html += '<button class="chip sm ' + (on ? "active" : "") + '" data-action="perf-course-tog" data-c="' + c.id + '" title="' + esc(c.name) + (on ? " — cliquer pour exclure" : " — cliquer pour réinclure") + '">' + (on ? "\u2713 " : "\u2717 ") + esc(c.name) + "</button>";
  });
  html += "</div>";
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

/* ==================== GROUPES : droits, inscriptions, tableaux, calendrier, documents ==================== */

/* Droits : le createur et les administrateurs nommes gerent le groupe */
function isAdminOf(g) { return !!g && (g.ownerId === state.me || (g.admins || []).indexOf(state.me) !== -1); }

var CHAMP_STATUS = [
  { key: "aorganiser", label: "À organiser" },
  { key: "inscriptions", label: "Inscriptions ouvertes" },
  { key: "encours", label: "En cours" },
  { key: "termine", label: "Terminé" },
  { key: "archive", label: "Archivé" },
];
function champStatusInfo(c) {
  return CHAMP_STATUS.filter(function (x) { return x.key === c.status; })[0] || CHAMP_STATUS[2];
}

/* ----- Formules sportives des championnats (obligatoires a la creation, verrouillables) ----- */
var FORMULAS = [
  { key: "stroke-brut", label: "Stroke Play brut", kind: "stroke", metric: "brut", asc: true, desc: "Total de coups sur les cartes compt\u00e9es : le plus bas total gagne." },
  { key: "stroke-net", label: "Stroke Play net", kind: "stroke", metric: "net", asc: true, desc: "Coups re\u00e7us (index + parcours) d\u00e9duits : le plus bas total net gagne." },
  { key: "stableford-brut", label: "Stableford brut", kind: "stableford", metric: "sfb", asc: false, desc: "Points Stableford calcul\u00e9s sur le score brut : le plus haut total gagne." },
  { key: "stableford-net", label: "Stableford net", kind: "stableford", metric: "sfn", asc: false, desc: "Points Stableford calcul\u00e9s sur le score net (coups re\u00e7us) : le plus haut total gagne." },
  { key: "match-indiv", label: "Match Play individuel", kind: "match", metric: "duel", asc: true, desc: "Rencontres \u00e0 \u00e9limination directe entre joueurs : le r\u00e9sultat est celui du duel (1 Up, 3&2\u2026), aucune statistique Stroke Play." },
  { key: "match-foursome", label: "Foursome Match Play", kind: "match", metric: "duel", asc: true, desc: "Rencontres entre \u00e9quipes de deux (une balle, coups altern\u00e9s) : r\u00e9sultat du duel, statistiques collectives jamais affect\u00e9es aux joueurs." },
];
function formulaInfo(key) { return FORMULAS.filter(function (f) { return f.key === key; })[0] || null; }
function champFormula(c) { return formulaInfo(c && c.formula) || formulaInfo("stroke-net"); }
function champFormulaLabel(c) { return champFormula(c).label; }
/* La formule est verrouillee des la premiere manche (carte comptee) ou rencontre (resultat valide) */
function champStarted(c) {
  var played = state.rounds.some(function (r) { return r.champId === c.id && r.scores && !r.planned && r.type === "competition"; });
  if (played) return true;
  if (c.bracket && (c.bracket.rounds || []).some(function (rd) { return rd.some(function (m) { return m.res && !m.res.bye; }); })) return true;
  return false;
}
function champFormulaLocked(c) { return !!c.formulaLocked || champStarted(c); }
/* ----- Eligibilite (limites d'index, conservees a l'inscription) ----- */
function champEligibility(c, p) {
  if (!p) return "joueur";
  if (c.idxMax !== null && c.idxMax !== undefined && c.idxMax !== "" && Number(c.idxMax) > 0 && p.index > Number(c.idxMax)) return "idxmax";
  if (c.idxMin !== null && c.idxMin !== undefined && c.idxMin !== "" && Number(c.idxMin) > 0 && p.index < Number(c.idxMin)) return "idxmin";
  return "ok";
}
function champEligibilityTxt(c) {
  var mn = c.idxMin !== null && c.idxMin !== undefined && c.idxMin !== "" && Number(c.idxMin) > 0 ? Number(c.idxMin) : null;
  var mx = c.idxMax !== null && c.idxMax !== undefined && c.idxMax !== "" && Number(c.idxMax) > 0 ? Number(c.idxMax) : null;
  if (mn !== null && mx !== null) return "index entre " + mn + " et " + mx;
  if (mx !== null) return "index \u2264 " + mx;
  if (mn !== null) return "index \u2265 " + mn;
  return "";
}
/* Points Stableford d'une carte (brut ou net), reutilise stablefordHole et strokesReceived */
function cardChampSf(r, net) {
  var course = courseById(r.courseId);
  if (!course || !r.scores) return 0;
  var pts = 0;
  for (var h = 0; h < course.pars.length; h++) {
    var sc = r.scores[h];
    if (!sc || sc < 1) continue;
    pts += stablefordHole(sc, course.pars[h], net ? strokesReceived(r.index || 0, course, h) : 0);
  }
  return pts;
}
function champMetricLabel(m) { return m === "brut" ? "Brut" : m === "net" ? "Net" : (m === "sfb" || m === "sfn") ? "Points" : m; }
function champMetricUnit(m) { return m === "brut" ? "coups" : m === "net" ? "net" : (m === "sfb" || m === "sfn") ? "pts" : m; }
function evoUnitTxt(m) { return m === "brut" ? "coups" : m === "net" ? "net" : "points"; }

/* ----- Series de championnat (intervalles d'index, formule propre, classements separees) ----- */
function champSeriesOf(c) { return (c.series || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }
function serieById(c, id) { return (c.series || []).filter(function (x) { return x.id === id; })[0] || null; }
function serieBounds(s) {
  return {
    mn: (s.idxMin === null || s.idxMin === undefined || s.idxMin === "") ? -Infinity : Number(s.idxMin),
    mx: (s.idxMax === null || s.idxMax === undefined || s.idxMax === "") ? Infinity : Number(s.idxMax),
  };
}
function serieForIndex(c, index) {
  var list = champSeriesOf(c);
  for (var i = 0; i < list.length; i++) {
    var b = serieBounds(list[i]);
    if (index >= b.mn && index <= b.mx) return list[i];
  }
  return null;
}
function serieFormula(c, s) { return (s && s.formula && formulaInfo(s.formula)) || champFormula(c); }
function serieIntervalTxt(s) {
  var b = serieBounds(s);
  var mn = b.mn === -Infinity ? "sans minimum" : "\u2265 " + b.mn;
  var mx = b.mx === Infinity ? "sans maximum" : "\u2264 " + b.mx;
  return (b.mn === -Infinity ? "" : mn) + (b.mn !== -Infinity && b.mx !== Infinity ? " et " : "") + (b.mx === Infinity ? (b.mn === -Infinity ? "tous index" : mx) : mx);
}
function seriesOverlap(c) {
  var list = champSeriesOf(c);
  for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
    var a = serieBounds(list[i]), b = serieBounds(list[j]);
    if (a.mn <= b.mx && b.mn <= a.mx) return true;
  }
  return false;
}
function champSerieOfReg(c, pid) {
  var rg = champRegOf(c, pid);
  if (rg && rg.serieId && serieById(c, rg.serieId)) return rg.serieId;
  var p = playerById(pid);
  var s = p ? serieForIndex(c, p.index) : null;
  return s ? s.id : null;
}
function champSerieCount(c, serieId) { return (c.regs || []).filter(function (r) { return r.status === "in" && champSerieOfReg(c, r.pid) === serieId; }).length; }
/* Reaffectation manuelle par l'administrateur, toujours tracée */
function champReassign(c, pid, serieId, note, by) {
  var rg = champRegOf(c, pid);
  var s = serieById(c, serieId);
  if (!rg || !s) return "serie";
  if (!note || !String(note).trim()) return "justification";
  if (!rg.serieLog) rg.serieLog = [];
  rg.serieLog.push({ serieId: serieId, date: Date.now(), by: by || state.me, note: String(note).trim() });
  rg.serieId = serieId;
  if (!c.seriesHistory) c.seriesHistory = [];
  var p = playerById(pid);
  c.seriesHistory.unshift({ date: Date.now(), by: by || state.me, txt: "R\u00e9affectation de " + (p ? p.name : pid) + " vers " + s.name + " \u2014 " + String(note).trim() });
  return "ok";
}
/* Modification d'une serie : libre avant le debut, correction exceptionnelle justifiee apres ; formule non modifiable une fois commencee */
function champSerieEdit(c, serieId, patch, justification, by) {
  var s = serieById(c, serieId);
  if (!s) return "serie";
  var started = champStarted(c);
  if (patch.formula !== undefined && patch.formula !== s.formula) {
    if (started) return "formuleverrouillee";
    if (!formulaInfo(patch.formula)) return "formule";
  }
  if (started && (!justification || !String(justification).trim())) return "justification";
  if (!c.seriesHistory) c.seriesHistory = [];
  var before = s.name + " (" + serieIntervalTxt(s) + ", " + serieFormula(c, s).label + ")";
  if (patch.name !== undefined && String(patch.name).trim()) s.name = String(patch.name).trim();
  if (patch.idxMin !== undefined) s.idxMin = patch.idxMin === "" || patch.idxMin === null ? null : Number(patch.idxMin);
  if (patch.idxMax !== undefined) s.idxMax = patch.idxMax === "" || patch.idxMax === null ? null : Number(patch.idxMax);
  if (patch.formula !== undefined && formulaInfo(patch.formula)) s.formula = patch.formula;
  c.seriesHistory.unshift({ date: Date.now(), by: by || state.me, txt: "S\u00e9rie " + before + " \u2192 " + s.name + " (" + serieIntervalTxt(s) + ", " + serieFormula(c, s).label + ")" + (started ? " \u2014 correction exceptionnelle : " + String(justification).trim() : "") });
  return "ok";
}
function champSerieDelete(c, serieId) {
  var s = serieById(c, serieId);
  if (!s) return "serie";
  var used = (c.regs || []).some(function (r) { return r.serieId === serieId; });
  if (used) return "occupee";
  c.series = (c.series || []).filter(function (x) { return x.id !== serieId; });
  return "ok";
}

/* ----- Competitions multiples d'un championnat (formule du championnat, jamais incompatible) ----- */
function champComps(c) { return (c.comps || []).slice().sort(function (a, b) { return a.date - b.date; }); }
function compById(c, id) { return (c.comps || []).filter(function (x) { return x.id === id; })[0] || null; }
function compCountedRounds(c, compId) {
  return state.rounds.filter(function (r) { return r.champId === c.id && r.compId === compId && r.scores && !r.planned && r.type === "competition"; });
}
function compHasResults(c, compId) { return compCountedRounds(c, compId).length > 0; }
function champCompAdd(c, comp) {
  if (champFormula(c).kind === "match") return "formule";
  if (!comp || !comp.name || !String(comp.name).trim()) return "nom";
  if (!c.comps) c.comps = [];
  c.comps.push({ id: uid("k"), name: String(comp.name).trim(), date: comp.date || Date.now(), courseId: comp.courseId || null, note: comp.note || "" });
  return "ok";
}
function champCompDelete(c, compId) {
  if (!compById(c, compId)) return "comp";
  if (compHasResults(c, compId)) return "resultats";
  c.comps = (c.comps || []).filter(function (x) { return x.id !== compId; });
  return "ok";
}

/* ----- Inscriptions aux championnats ----- */
function champRegOf(c, pid) { return (c.regs || []).filter(function (r) { return r.pid === pid; })[0] || null; }
function champRegOpen(c) {
  var now = Date.now();
  if (c.regClose && now > c.regClose) return false;
  if (c.regOpen && now < c.regOpen) return false;
  return c.status === "inscriptions" || c.status === "aorganiser" || c.status === "encours";
}
function champRegCount(c) { return (c.regs || []).filter(function (r) { return r.status === "in"; }).length; }
function champRegMaxReached(c) { return c.regMax > 0 && champRegCount(c) >= c.regMax; }
function champRegPlayers(c) { return (c.regs || []).filter(function (r) { return r.status === "in"; }).map(function (r) { return r.pid; }); }
function champRegister(c, pid, partnerPid) {
  if (!c.regs) c.regs = [];
  if (champRegOf(c, pid)) return "deja";
  var g = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
  if (!g || g.members.indexOf(pid) === -1) return "membre";
  if (!champRegOpen(c)) return "ferme";
  if (champRegMaxReached(c)) return "complet";
  var p = playerById(pid);
  var elig = champEligibility(c, p);
  if (elig !== "ok") return elig; /* "idxmin" | "idxmax" : index hors des limites du championnat */
  var fReg = champFormula(c);
  if ((c.series || []).length && !serieForIndex(c, p.index)) return "serie";
  if (partnerPid) {
    /* inscription en duo (Foursome) : les deux joueurs sont relies */
    if (fReg.key !== "match-foursome") return "formule";
    if (partnerPid === pid) return "partenaire";
    var pp = playerById(partnerPid);
    if (!pp || g.members.indexOf(partnerPid) === -1) return "membre";
    if (champRegOf(c, partnerPid)) return "partenairedeja";
    if (champEligibility(c, pp) !== "ok") return "partenaire";
    var stDuo = c.regValid === "manuel" ? "pending" : "in";
    var serieDuo = serieForIndex(c, pp.index);
    c.regs.push({ pid: partnerPid, status: stDuo, date: Date.now(), idxRef: pp.index, serieId: serieDuo ? serieDuo.id : null, serieDate: Date.now(), duo: pid, serieLog: [] });
  }
  var status = c.regValid === "manuel" ? "pending" : "in";
  var serie = serieForIndex(c, p.index);
  /* l'index de reference du joueur est conserve (trace historique de l'affectation) */
  c.regs.push({ pid: pid, status: status, date: Date.now(), idxRef: p.index, serieId: serie ? serie.id : null, serieDate: Date.now(), duo: partnerPid || null, serieLog: [] });
  return status;
}
function champUnregister(c, pid) {
  if (!c.regs) return false;
  var reg = champRegOf(c, pid);
  if (!reg || Date.now() >= c.start) return false; /* desinscription possible jusqu'au debut */
  c.regs = c.regs.filter(function (r) { return r.pid !== pid; });
  return true;
}

/* ----- Tableau Match Play a elimination directe (individuel ou Foursome par equipes de 2) ----- */
var MP_SCORES = ["1 Up", "2&1", "3&2", "4&3", "5&4", "6&5", "7&6", "8&7", "9&8", "10&9", "AS (play-off)"];
function seedOrder(size) {
  var arr = [1];
  while (arr.length < size) {
    var m = arr.length * 2 + 1, out = [];
    arr.forEach(function (x) { out.push(x, m - x); });
    arr = out;
  }
  return arr;
}
function bracketRoundLabel(nbMatches) {
  if (nbMatches <= 1) return "Finale";
  if (nbMatches === 2) return "Demi-finales";
  if (nbMatches === 4) return "Quarts de finale";
  if (nbMatches === 8) return "Huitièmes de finale";
  return "Seizièmes de finale";
}
function bracketPart(b, id) { return (b.parts || []).filter(function (p) { return p.id === id; })[0] || null; }
function bracketPartName(b, id) {
  var p = bracketPart(b, id);
  if (!p) return "—";
  var pa = playerById(p.a), pb = p.b ? playerById(p.b) : null;
  if (!pa) return "?";
  return pb ? pa.name.split(" ")[0] + " / " + pb.name.split(" ")[0] : pa.name;
}
function bracketFindMatch(c, mid) {
  var b = c.bracket; if (!b) return null;
  for (var r = 0; r < b.rounds.length; r++) {
    for (var i = 0; i < b.rounds[r].length; i++) if (b.rounds[r][i].id === mid) return { m: b.rounds[r][i], r: r, i: i };
  }
  return null;
}
/* Genere le tableau : tirage au sort (ou têtes de serie protegees), byes pour compléter la puissance de 2 */
function buildBracket(descriptors, protect) {
  var parts = descriptors.map(function (d, i) { return { id: "tp" + i, a: d.a, b: d.b || null }; });
  var list = parts.slice();
  if (!protect) {
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
  }
  var n = list.length, size = 1;
  while (size < n) size *= 2;
  var order = seedOrder(size);
  var slots = order.map(function (sn) { return sn <= n ? list[sn - 1] : null; });
  var rounds = [[]];
  for (var k = 0; k < size; k += 2) {
    rounds[0].push({ id: uid("m"), a: slots[k] ? slots[k].id : null, b: slots[k + 1] ? slots[k + 1].id : null, res: null, winner: null, bye: false });
  }
  while (rounds[rounds.length - 1].length > 1) {
    var prev = rounds[rounds.length - 1], nxt = [];
    for (var q = 0; q < prev.length; q += 2) nxt.push({ id: uid("m"), a: null, b: null, res: null, winner: null, bye: false });
    rounds.push(nxt);
  }
  var b = { kind: descriptors[0] && descriptors[0].b ? "foursome" : "indiv", parts: parts, rounds: rounds, history: [], pronoDeadline: null };
  bracketPropagate(b);
  return b;
}
/* Propagation : les exemptions (bye) qualifient sans etre des victoires ; les resultats
   des tours suivants sont conservés tant que les qualifies ne changent pas, sinon effaces. */
function bracketPropagate(b) {
  b.rounds[0].forEach(function (m) {
    if (!m.res && m.a && !m.b) { m.res = { winner: m.a, label: "Exempt", bye: true, date: Date.now() }; m.winner = m.a; m.bye = true; }
  });
  for (var r = 1; r < b.rounds.length; r++) {
    b.rounds[r].forEach(function (m, i) {
      var prev = b.rounds[r - 1];
      var wa = prev[i * 2] ? prev[i * 2].winner : null;
      var wb = prev[i * 2 + 1] ? prev[i * 2 + 1].winner : null;
      if (m.a !== wa || m.b !== wb) { m.a = wa; m.b = wb; m.res = null; m.winner = null; m.bye = false; }
      if (!m.res && m.a && !m.b) { m.res = { winner: m.a, label: "Exempt", bye: true, date: Date.now() }; m.winner = m.a; m.bye = true; }
    });
  }
}
/* Validation (ou correction) d'un resultat : propagation automatique + historique + pronostics */
function applyBracketResult(c, mid, winnerPart, label, by) {
  var found = bracketFindMatch(c, mid);
  if (!found) return "match";
  var m = found.m;
  if (!m.a || !m.b) return "incomplet";
  if (winnerPart !== m.a && winnerPart !== m.b) return "gagnant";
  var corrected = !!m.res && !m.res.bye && m.res.winner !== winnerPart;
  var oldTxt = m.res ? bracketPartName(c.bracket, m.res.winner) + " · " + m.res.label : null;
  m.res = { winner: winnerPart, label: label || "1 Up", by: by || state.me, date: Date.now(), corrected: corrected || undefined };
  m.winner = winnerPart;
  c.formulaLocked = true; /* la formule devient definitive des la premiere rencontre validee */
  bracketPropagate(c.bracket);
  c.bracket.history.unshift({ date: Date.now(), by: by || state.me, txt: (corrected ? "Correction" : "Résultat") + " · " + bracketPartName(c.bracket, m.a) + " vs " + bracketPartName(c.bracket, m.b) + " : " + bracketPartName(c.bracket, winnerPart) + " (" + (label || "1 Up") + ")" + (oldTxt ? " — anciennement " + oldTxt : "") });
  matchPronosTick(c);
  return "ok";
}
/* ----- Pronostics anonymes sur les matchs du tableau (réutilise le système existant) ----- */
function matchPronosTick(c) {
  if (!c.bracket || !state.pronos) return;
  var deadline = c.bracket.pronoDeadline || c.end;
  c.bracket.rounds.forEach(function (rd) {
    rd.forEach(function (m) {
      if (!m.a || !m.b || m.res) return;
      var exists = state.pronos.filter(function (p) { return p.targetType === "champmatch" && p.targetId === m.id; })[0];
      if (exists) return;
      var lblA = bracketPartName(c.bracket, m.a), lblB = bracketPartName(c.bracket, m.b);
      state.pronos.unshift({
        id: uid("pr"), by: state.me, targetType: "champmatch", targetId: m.id, champId: c.id, type: "match",
        choices: [
          { k: m.a, label: "Victoire de " + lblA },
          { k: m.b, label: "Victoire de " + lblB },
        ],
        deadline: deadline, audience: { mode: "groupe", groupId: c.groupId },
        hide: true, status: "open", picks: {}, created: Date.now(), settled: null, history: [],
      });
      var g = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
      (g ? g.members : []).forEach(function (mid2) {
        if (mid2 === m.a || mid2 === m.b || mid2 === state.me) return;
        var pp = playerById(mid2);
        if (pp) notify("🫆", "<b>" + esc(pp.name.split(" ")[0]) + "</b>, match de <b>" + esc(c.name) + "</b> ouvert aux pronostics (anonymes) : " + esc(lblA) + " contre " + esc(lblB) + ".", "prono");
      });
    });
  });
}
/* Validation/correction du resultat sportif -> recalcule les pronostics sans double attribution */
function matchPronosSettle(c, m) {
  if (!m.res || m.res.bye) return;
  (state.pronos || []).forEach(function (pr) {
    if (pr.targetType !== "champmatch" || pr.targetId !== m.id) return;
    var newKey = m.res.winner, newLabel = "Victoire de " + bracketPartName(c.bracket, m.res.winner) + " · " + m.res.label;
    if (pr.status === "settled" && pr.settled && pr.settled.key === newKey && pr.settled.label === newLabel) return;
    if (pr.status === "settled" && pr.settled) {
      /* correction : on retire les points de l'ancien resultat avant de recompter */
      Object.keys(pr.picks).forEach(function (pid) {
        var p = playerById(pid);
        if (!p) return;
        p.progStats = p.progStats || { played: 0, won: 0 };
        p.progStats.played = Math.max(0, (p.progStats.played || 0) - 1);
        if (pr.picks[pid] === pr.settled.key) {
          p.progPts = Math.max(0, (p.progPts || 0) - PRONO_WIN_PTS);
          p.progStats.won = Math.max(0, (p.progStats.won || 0) - 1);
          if (pid === state.me) revokeXpFor("pronostic", pr.id, pid);
        }
      });
      if (!pr.history) pr.history = [];
      pr.history.unshift({ date: Date.now(), txt: "Correction du résultat : " + pr.settled.label + " → " + newLabel });
    }
    if (pr.status === "open") pr.status = "locked";
    pronoSettle(pr, newKey, newLabel, null);
  });
}
/* ----- Documents (PDF / JPEG / PNG) attaches au groupe, a un championnat ou a un evenement ----- */
var DOC_LIMIT = 400 * 1024;
function groupDocsOf(g, kind, refId) {
  return (g.docs || []).filter(function (d) { return d.kind === kind && d.refId === refId; });
}
function docMagicOk(name, dataUrl) {
  var low = (name || "").toLowerCase();
  var okExt = /\.(pdf|jpe?g|png)$/.test(low);
  if (!okExt || typeof dataUrl !== "string" || dataUrl.indexOf("base64,") === -1) return false;
  try {
    var head = atob(dataUrl.split("base64,")[1].slice(0, 8));
    var bytes = [];
    for (var i = 0; i < head.length; i++) bytes.push(head.charCodeAt(i));
    if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return true; /* %PDF */
    if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return true; /* JPEG */
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return true; /* PNG */
  } catch (e) { return false; }
  return false;
}
function docSizeTxt(n) { return n > 1024 * 1024 ? (Math.round(n / 10485.76) / 100) + " Mo" : Math.max(1, Math.round(n / 1024)) + " Ko"; }
function docLabel(kind, refId) {
  if (kind === "event") {
    for (var i = 0; i < state.groups.length; i++) {
      var ev = (state.groups[i].events || []).filter(function (e) { return e.id === refId; })[0];
      if (ev) return "📅 " + ev.name;
    }
    return "Événement";
  }
  var c = (state.champs || []).filter(function (x) { return x.id === refId; })[0];
  return c ? "🏆 " + c.name : "Groupe";
}
function docOpen(d) {
  var a = document.createElement("a");
  a.href = d.dataUrl; a.download = d.name; a.target = "_blank"; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
}
/* ----- Calendrier du groupe ----- */
function calMonthStart(ts) { var d = new Date(ts); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
function calGridHtml(baseTs) {
  var first = new Date(baseTs);
  var start = calMonthStart(baseTs);
  var offset = (new Date(start).getDay() + 6) % 7; /* lundi = 0 */
  var daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  var g = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
  var evDays = {};
  (g ? g.events : []).forEach(function (e) {
    var d = new Date(e.date);
    if (d.getFullYear() === first.getFullYear() && d.getMonth() === first.getMonth()) evDays[d.getDate()] = 1;
  });
  var html = '<div class="cal-grid">';
  ["L", "M", "M", "J", "V", "S", "D"].forEach(function (l) { html += '<div class="cal-dow">' + l + "</div>"; });
  for (var i = 0; i < offset; i++) html += '<div class="cal-day empty"></div>';
  for (var d2 = 1; d2 <= daysInMonth; d2++) {
    var today = new Date();
    var isToday = d2 === today.getDate() && first.getMonth() === today.getMonth() && first.getFullYear() === today.getFullYear();
    html += '<div class="cal-day' + (isToday ? " today" : "") + '">' + d2 + (evDays[d2] ? '<span class="cal-dot"></span>' : "") + "</div>";
  }
  html += "</div>";
  return html;
}
/* Classement des pronostiqueurs du groupe (points virtuels, choix jamais associés publiquement) */
function pronoRankingHtml(g) {
  var rows = g.members.map(function (id) {
    var p = playerById(id);
    if (!p) return null;
    return { p: p, pts: p.progPts || 0, st: p.progStats || { played: 0, won: 0 } };
  }).filter(Boolean).sort(function (a, b) { return b.pts - a.pts; });
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title">🫆 Pronostiqueurs<span class="card-hint">points virtuels · choix toujours anonymes</span></div>';
  if (!rows.length) { html += "</div>"; return html; }
  html += '<div class="card list-card" style="margin:8px -16px -16px">';
  rows.forEach(function (row, i) {
    if (i) html += '<div class="divider"></div>';
    html += '<div class="rank-row"><div class="rank-num">' + (i + 1) + "</div>" + avatarHtml(row.p, "sm") +
      '<div class="player-who"><div class="player-name">' + esc(row.p.name) + (row.p.id === state.me ? ' <span class="pill comp">toi</span>' : "") + "</div>" +
      '<div class="player-sub">' + row.st.played + " pronostic" + (row.st.played > 1 ? "s" : "") + " · " + row.st.won + " gagné" + (row.st.won > 1 ? "s" : "") + "</div></div>" +
      '<div class="rank-pts">' + row.pts + " <small>pts</small></div></div>";
  });
  html += "</div></div>";
  return html;
}

/* ==================== CALENDRIER PERSONNEL (onglet principal) ==================== */
/* Vue consolidée : aucune donnée n'est stockée ni dupliquée. Sources uniques :
   - mes parties (state.rounds où je suis l'auteur, prévues ou jouées) ;
   - les événements des groupes dont je suis membre (g.events) ;
   - les compétitions des championnats de mes groupes où mon inscription est validée ou en attente.
   Toute modification de la source (date, annulation, désinscription) se répercute automatiquement. */
function myCalEvents() {
  var me = state.me;
  var out = [];
  (state.rounds || []).forEach(function (r) {
    if (r.userId !== me) return;
    out.push({ key: "r:" + r.id, date: r.date, time: null, title: r.name || (r.planned ? "Partie prévue" : "Partie"),
      type: "partie", course: r.courseId ? courseById(r.courseId) : null, group: null, champ: null,
      status: r.planned ? "prévue" : "jouée", desc: r.planned ? "Partie planifiée — enregistre ta carte après le jeu." : "" });
  });
  state.groups.filter(function (g) { return g.ownerId === me || g.members.indexOf(me) !== -1; }).forEach(function (g) {
    (g.events || []).forEach(function (e) {
      out.push({ key: "e:" + e.id, date: e.date, time: e.time || null, title: e.name, type: "groupe",
        course: e.courseId ? courseById(e.courseId) : null, group: g, champ: null,
        status: "membre du groupe", desc: e.desc || "", format: e.format || "" });
    });
    state.champs.filter(function (c2) { return c2.groupId === g.id; }).forEach(function (c2) {
      var reg = champRegOf(c2, me);
      if (!reg || (reg.status !== "in" && reg.status !== "pending")) return;
      champComps(c2).forEach(function (k) {
        out.push({ key: "k:" + k.id, date: k.date, time: null, title: k.name, type: "championnat",
          course: k.courseId ? courseById(k.courseId) : null, group: g, champ: c2,
          status: reg.status === "in" ? "inscrit" : "en attente", desc: k.note || "", formula: champFormulaLabel(c2) });
      });
    });
  });
  return out;
}
function calTypeLabel(t) { return t === "partie" ? "Partie" : t === "groupe" ? "Groupe" : "Championnat"; }
function calPersBase() {
  if (!uiState.calPersMonth) uiState.calPersMonth = calMonthStart(Date.now());
  return uiState.calPersMonth;
}
function calPersGridHtml(events) {
  var base = new Date(calPersBase());
  var start = calMonthStart(calPersBase());
  var offset = (new Date(start).getDay() + 6) % 7; /* lundi = 0 */
  var daysInMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  var evDays = {};
  events.forEach(function (it) {
    var d = new Date(it.date);
    if (d.getFullYear() === base.getFullYear() && d.getMonth() === base.getMonth()) {
      if (!evDays[d.getDate()]) evDays[d.getDate()] = [];
      evDays[d.getDate()].push(it);
    }
  });
  var today = new Date();
  var html = '<div class="cal-nav"><button class="btn btn-ghost btn-sm" data-action="cal-pers-prev">‹</button><b>' + base.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) + '</b><button class="btn btn-ghost btn-sm" data-action="cal-pers-next">›</button></div>';
  html += '<div class="cal-grid">';
  ["L", "M", "M", "J", "V", "S", "D"].forEach(function (l) { html += '<div class="cal-dow">' + l + "</div>"; });
  for (var i = 0; i < offset; i++) html += '<div class="cal-day empty"></div>';
  for (var d2 = 1; d2 <= daysInMonth; d2++) {
    var isToday = d2 === today.getDate() && base.getMonth() === today.getMonth() && base.getFullYear() === today.getFullYear();
    var evs = evDays[d2] || [];
    var tip = evs.length ? evs.map(function (e) { return e.title; }).join(" · ") : ""; /* aperçu au survol (ordinateur) */
    html += '<div class="cal-day clickable' + (isToday ? " today" : "") + (uiState.calPersDay === d2 ? " sel" : "") + '" data-action="cal-pers-day" data-d="' + d2 + '"' + (tip ? ' title="' + esc(tip) + '"' : "") + ">" + d2 + (evs.length ? '<span class="cal-dot"></span>' : "") + "</div>";
  }
  html += "</div>";
  return { html: html, evDays: evDays };
}
function viewCalendrier() {
  var evs = myCalEvents();
  var grid = calPersGridHtml(evs);
  var html = '<div class="hello"><h1>Calendrier</h1></div>';
  html += '<div class="player-sub" style="margin:0 2px 10px">Tes parties, les événements de tes groupes et les compétitions des championnats où tu es inscrit — réunis automatiquement au même endroit, sans doublon.</div>';
  html += '<div class="card" style="margin-bottom:12px">' + grid.html + "</div>";
  /* Panneau de détails SOUS le calendrier */
  var dSel = uiState.calPersDay;
  var evsSel = dSel ? (grid.evDays[dSel] || []) : [];
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">📅 Détails' +
    (dSel ? '<span class="card-hint">' + dSel + " " + new Date(calPersBase()).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) + "</span>" : '<span class="card-hint">sélectionne un jour</span>') + "</div>";
  if (!dSel) html += '<div class="player-sub">Touche ou clique un jour (les jours avec un point comportent des événements) pour afficher les détails ici.</div>';
  else if (!evsSel.length) html += '<div class="player-sub">Aucun événement ce jour-là.</div>';
  evsSel.forEach(function (it) {
    html += '<div class="trophy-row clickable" data-action="calev-open" data-g="' + (it.group ? it.group.id : "") + '" data-e="' + it.key + '"><div class="tr-main"><div class="tr-name">' + esc(it.title) + ' <span class="pill comp">' + calTypeLabel(it.type) + "</span></div>" +
      '<div class="tr-sub">' + (it.time ? "🕘 " + esc(it.time) + " · " : "") + (it.course ? "⛳ " + esc(it.course.name) + " · " : "") + (it.group ? "👥 " + esc(it.group.name) + " · " : "") + (it.champ ? "🏆 " + esc(it.champ.name) + " · " : "") + (it.formula ? esc(it.formula) + " · " : it.format ? esc(it.format) + " · " : "") + "participation : " + esc(it.status) + "</div>" +
      (it.desc ? '<div class="tr-sub">' + esc(it.desc) + "</div>" : "") +
      '</div><div class="rank-pts">›</div></div>';
  });
  html += "</div>";
  return html;
}

/* ==================== GROUPES & CHAMPIONNATS (Carnet) ==================== */

/* Liste des groupes + invitations reçues */
function viewGroups() {
  var html = '<div class="actions-row" style="margin:0 0 14px">' +
    '<button class="btn btn-primary btn-sm" data-action="group-create-open">+ Créer un groupe</button></div>';
  state.groups.forEach(function (g) {
    if (g.pending.indexOf(state.me) === -1 || g.ownerId === state.me) return;
    var owner = playerById(g.ownerId);
    html += '<div class="card" style="margin-bottom:12px"><div class="pending">' +
      '<span class="chip-tag tag-partie">Groupe</span>' +
      '<div class="ptext"><div class="ptitle">' + esc(owner ? owner.name : "?") + " t'invite dans le groupe</div>" +
      '<div class="psub">' + esc(g.name) + "</div></div>" +
      '<div class="pending-actions">' +
      '<button class="btn btn-primary btn-sm" data-action="group-inv-accept" data-id="' + g.id + '">Accepter</button>' +
      '<button class="btn btn-danger btn-sm" data-action="group-inv-decline" data-id="' + g.id + '">Refuser</button>' +
      "</div></div></div>";
  });
  var mine = state.groups.filter(function (g) { return g.ownerId === state.me || g.members.indexOf(state.me) !== -1; });
  if (!mine.length) {
    html += '<div class="card empty"><div class="e-ico">👥</div><div class="e-title">Aucun groupe pour le moment</div><div class="e-sub">Crée un groupe avec tes partenaires : invitations, championnats, classements brut et net.</div></div>';
    return html;
  }
  html += '<div class="card list-card">';
  mine.forEach(function (g, idx) {
    if (idx) html += '<div class="divider"></div>';
    var champs = state.champs.filter(function (c) { return c.groupId === g.id; }).length;
    var owner = playerById(g.ownerId);
    html += '<div class="rank-row clickable" data-action="group-open" data-id="' + g.id + '">' +
      '<div class="rank-num">👥</div>' +
      '<div class="player-who"><div class="player-name">' + esc(g.name) + (g.ownerId === state.me ? ' <span class="pill comp">ton groupe</span>' : "") + "</div>" +
      '<div class="player-sub">' + g.members.length + " membre" + (g.members.length > 1 ? "s" : "") + (champs ? " · " + champs + " championnat" + (champs > 1 ? "s" : "") : "") + (owner ? " · créé par " + esc(owner.name.split(" ")[0]) : "") + "</div></div>" +
      '<div class="rank-pts">›</div></div>';
  });
  html += "</div>";
  return html;
}

/* Détail d'un groupe : logo, membres, droits, championnats, calendrier, documents */

/* En-tête du groupe avec logo (cercle, image par défaut si aucun logo) */
function groupHeadHtml(g) {
  var logo = g.logo
    ? '<img class="grp-logo" src="' + g.logo + '" alt="Logo ' + esc(g.name) + '">'
    : '<div class="grp-logo grp-logo-def">⛳</div>';
  return '<div class="grp-head">' + logo +
    "<h2>" + esc(g.name) + "</h2>" +
    (isAdminOf(g) ? '<button class="btn btn-ghost btn-sm" data-action="group-logo-open" data-id="' + g.id + '" title="Logo du groupe">🖼️</button>' : "") +
    "</div>";
}

/* Calendrier du groupe : vue liste ou vue mois */
function groupCalHtml(g) {
  if (uiState.calMode === undefined) uiState.calMode = "liste";
  if (uiState.calMonth === undefined || uiState.calMonth === null) uiState.calMonth = calMonthStart(Date.now());
  var admin = isAdminOf(g);
  var html = sectionTitle("📅 Calendrier", "");
  html += '<div class="card" style="margin-bottom:12px">';
  html += '<div class="chips" style="margin:0 0 8px">' +
    '<button class="chip' + (uiState.calMode !== "mois" ? " active" : "") + '" data-action="cal-mode" data-v="liste">Liste</button>' +
    '<button class="chip' + (uiState.calMode === "mois" ? " active" : "") + '" data-action="cal-mode" data-v="mois">Mois</button>' +
    (admin ? '<button class="chip" data-action="event-create-open" data-id="' + g.id + '">+ Événement</button>' : "") +
    "</div>";
  var evs = (g.events || []).slice().sort(function (a, b) { return a.date - b.date; });
  if (uiState.calMode === "mois") {
    var base = new Date(uiState.calMonth);
    var mLbl = base.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    html += '<div class="cal-nav"><button class="btn btn-ghost btn-sm" data-action="cal-prev">‹</button><b>' + mLbl + '</b><button class="btn btn-ghost btn-sm" data-action="cal-next">›</button></div>';
    html += calGridHtml(uiState.calMonth);
    evs = evs.filter(function (e) {
      var d = new Date(e.date);
      return d.getFullYear() === base.getFullYear() && d.getMonth() === base.getMonth();
    });
  }
  if (!evs.length) {
    html += '<div class="player-sub">Aucun événement' + (uiState.calMode === "mois" ? " ce mois-ci" : "") + "." + (admin ? " Crée une sortie, une compétition ou une réunion avec l'onglet + Événement." : "") + "</div>";
  }
  evs.forEach(function (ev) {
    var course = ev.courseId ? courseById(ev.courseId) : null;
    var ch = ev.champId ? state.champs.filter(function (x) { return x.id === ev.champId; })[0] : null;
    var docs = groupDocsOf(g, "event", ev.id);
    html += '<div class="trophy-row" style="align-items:flex-start"><div class="tr-main"><div class="tr-name">' + esc(ev.name) +
      (ch ? ' <span class="pill comp">🏆 ' + esc(ch.name) + "</span>" : "") + "</div>" +
      '<div class="tr-sub">' + new Date(ev.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + (ev.time ? " · " + esc(ev.time) : "") +
      (course ? " · " + esc(course.name) : "") + (ev.format ? " · " + esc(ev.format) : "") + "</div>" +
      (ev.desc ? '<div class="tr-sub">' + esc(ev.desc) + "</div>" : "") +
      (docs.length ? '<div class="tr-sub">📎 ' + docs.length + " document" + (docs.length > 1 ? "s" : "") + "</div>" : "") +
      "</div>";
    if (admin) {
      html += '<div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" data-action="event-edit-open" data-id="' + ev.id + '">✏️</button>' +
        '<button class="tr-del" data-action="event-del" data-id="' + ev.id + '" title="Supprimer">✕</button></div>';
    }
    html += "</div>";
  });
  html += "</div>";
  return html;
}

/* Documents du groupe : vue d'ensemble (groupe, championnats, événements) */
function groupDocsSectionHtml(g) {
  var admin = isAdminOf(g);
  var html = sectionTitle("📎 Documents", "");
  html += '<div class="card" style="margin-bottom:12px">';
  if (admin) html += '<button class="btn btn-ghost btn-sm" style="margin-bottom:8px" data-action="doc-add-open" data-kind="group" data-ref="' + g.id + '">+ Ajouter un document (PDF, JPEG, PNG)</button>';
  var docs = (g.docs || []).slice().sort(function (a, b) { return b.date - a.date; });
  if (!docs.length) {
    html += '<div class="player-sub">Aucun document. Règlements, feuilles de route, convocations… ajoutés par l\'administrateur, consultables par tous les membres.</div>';
  }
  docs.forEach(function (d) {
    var who = playerById(d.by);
    html += '<div class="doc-row"><div class="tr-main"><div class="tr-name">📄 ' + esc(d.name) + "</div>" +
      '<div class="tr-sub">' + esc(docLabel(d.kind, d.refId)) + " · " + docSizeTxt(d.size) + (d.comment ? " · " + esc(d.comment) : "") + (who ? " · " + esc(who.name.split(" ")[0]) : "") + "</div></div>" +
      '<div style="display:flex;gap:6px">' +
      '<button class="btn btn-ghost btn-sm" data-action="doc-open" data-id="' + d.id + '">Ouvrir</button>' +
      (admin ? '<button class="btn btn-ghost btn-sm" data-action="doc-replace-open" data-id="' + d.id + '" title="Remplacer">↻</button>' +
        '<button class="tr-del" data-action="doc-del" data-id="' + d.id + '" title="Supprimer">✕</button>' : "") +
      "</div></div>";
  });
  html += "</div>";
  return html;
}

function viewGroupDetail() {
  var g = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
  if (!g) { uiState.groupView = null; return viewGroups(); }
  var admin = isAdminOf(g);
  var html = '<div class="backbar"><button class="btn-back" data-action="group-back">' + ico("back") + "</button></div>";
  html += groupHeadHtml(g);
  if (g.desc) html += '<div class="player-sub" style="margin:-6px 2px 12px;white-space:pre-wrap">' + esc(g.desc) + "</div>";
  /* Boutons principaux de la page groupe : Modifier le groupe, Membres, Créer un championnat, Mes championnats */
  html += '<div class="actions-row" style="margin:0 0 14px;flex-wrap:wrap">';
  if (admin) html += '<button class="btn btn-ghost btn-sm" data-action="group-rename" data-id="' + g.id + '">✏️ Modifier le groupe</button>';
  html += '<button class="btn btn-ghost btn-sm" data-action="group-panel">👥 Membres</button>';
  if (admin) html += '<button class="btn btn-primary btn-sm" data-action="champ-create-open" data-id="' + g.id + '">🏆 Créer un championnat</button>';
  html += '<button class="btn btn-primary btn-sm" data-action="champ-scroll" data-target="sec-champs">🏆 Mes championnats (' + state.champs.filter(function (cG) { return cG.groupId === g.id; }).length + ')</button></div>';
  html += '<div class="actions-row" style="margin:0 0 14px">' +
    '<button class="btn btn-ghost btn-sm" data-action="champ-scroll" data-target="sec-cal">📅 Calendrier</button>' +
    '<button class="btn btn-ghost btn-sm" data-action="champ-scroll" data-target="sec-docs">📎 Documents</button></div>';

  if (uiState.groupPanel === "membres") {
  html += (admin ? '<div class="actions-row" style="margin:0 0 14px"><button class="btn btn-ghost btn-sm" data-action="group-invite-open" data-id="' + g.id + '">+ Inviter</button></div>' : "");
  html += sectionTitle("Membres (" + g.members.length + ")", "le créateur et les administrateurs gèrent le groupe · quitter le groupe ne supprime jamais tes cartes ni tes résultats");
  html += '<div class="card list-card">';
  g.members.forEach(function (id, idx) {
    var p = playerById(id);
    if (!p) return;
    if (idx) html += '<div class="divider"></div>';
    var isAdm = isAdminOf(g) && g.ownerId !== id;
    html += '<div class="rank-row clickable" data-action="player-open" data-id="' + p.id + '">' + avatarHtml(p, "sm") +
      '<div class="player-who"><div class="player-name">' + esc(p.name) + (p.id === state.me ? ' <span class="pill comp">toi</span>' : "") +
      (g.ownerId === p.id ? ' <span class="pill">créateur</span>' : isAdm ? ' <span class="pill comp">admin</span>' : "") + "</div>" +
      '<div class="player-sub">Index ' + p.index.toFixed(1) + "</div></div>";
    if (g.ownerId === state.me && p.id !== state.me) {
      var wasAdm = (g.admins || []).indexOf(p.id) !== -1;
      html += '<button class="btn btn-ghost btn-sm" data-action="group-admin-tog" data-id="' + p.id + '">' + (wasAdm ? "Retirer admin" : "+ admin") + "</button>";
    }
    if (admin && p.id !== state.me && p.id !== g.ownerId) {
      html += '<button class="tr-del" data-action="group-member-remove" data-id="' + p.id + '" title="Retirer du groupe (historique conservé)">✕</button>';
    }
    html += "</div>";
  });
  html += "</div>";
  if (g.pending.length) {
    html += sectionTitle("Invitations en attente (" + g.pending.length + ")");
    html += '<div class="card list-card">';
    g.pending.forEach(function (id) {
      var p = playerById(id);
      if (!p) return;
      html += '<div class="rank-row">' + avatarHtml(p, "sm") +
        '<div class="player-who"><div class="player-name">' + esc(p.name) + '</div><div class="player-sub">📨 invitation envoyée</div></div></div>';
    });
    html += "</div>";
  }
  if (!admin) {
    html += '<div class="actions-row" style="margin:0 0 14px"><button class="btn btn-danger btn-sm" data-action="group-leave" data-id="' + g.id + '">Quitter le groupe</button></div>';
  }
  }
  var champs = state.champs.filter(function (c) { return c.groupId === g.id; });
  html += '<span id="sec-champs"></span>';
  html += sectionTitle("Championnats (" + champs.length + ")");
  if (!champs.length) {
    html += '<div class="card empty"><div class="e-ico">🏆</div><div class="e-title">Aucun championnat</div><div class="e-sub">' + (admin ? "Crée un championnat : inscriptions, classements brut et net, tableau Match Play, pronostics anonymes." : "L'administrateur du groupe peut lancer un championnat.") + "</div></div>";
  } else {
    html += '<div class="card list-card">';
    champs.forEach(function (c, idx) {
      if (idx) html += '<div class="divider"></div>';
      var stc = champStatusInfo(c);
      html += '<div class="rank-row clickable" data-action="champ-open" data-id="' + c.id + '">' +
        '<div class="rank-num">🏆</div>' +
        '<div class="player-who"><div class="player-name">' + esc(c.name) + "</div>" +
        '<div class="player-sub">' + new Date(c.start).toLocaleDateString("fr-FR") + " \u2192 " + new Date(c.end).toLocaleDateString("fr-FR") + " \u00b7 " + esc(champFormulaLabel(c)) + (champFormulaLocked(c) ? " \ud83d\udd12" : "") + " \u00b7 " + esc(stc.label) + "</div></div>" +
        '<div class="rank-pts">›</div></div>';
    });
    html += "</div>";
  }
  html += '<span id="sec-cal"></span>';
  html += groupCalHtml(g);
  html += '<span id="sec-docs"></span>';
  html += groupDocsSectionHtml(g);
  html += pronoRankingHtml(g);
  if (g.ownerId === state.me) {
    html += '<div style="padding:0 2px 4px"><button class="btn btn-danger btn-sm" data-action="group-del" data-id="' + g.id + '">Supprimer le groupe</button></div>';
  }
  return html;
}

/* Brut / net d'une carte pour un championnat (coups reçus selon l'index et le parcours) */
function cardChampVals(r) {
  var course = courseById(r.courseId);
  if (!course) return null;
  var sc = 0;
  r.scores.forEach(function (s) { sc += s; });
  var cr = 0;
  for (var h = 0; h < course.pars.length; h++) cr += strokesReceived(r.index || 0, course, h);
  return { brut: sc, net: sc - cr };
}

var CHAMP_CATS = [
  { key: "brut", label: "Brut", note: "Classement Brut : total de coups sans ajustement, le plus bas gagne." },
  { key: "net", label: "Net", note: "Classement Net : coups re\u00e7us d\u00e9duits (index + parcours), le plus bas total gagne." },
  { key: "birdies", label: "Birdies", note: "Plus grand nombre de birdies cumul\u00e9s sur les cartes compt\u00e9es." },
  { key: "pars", label: "Pars", note: "Plus grand nombre de pars cumul\u00e9s sur les cartes compt\u00e9es." },
  { key: "eagles", label: "Eagles", note: "Plus grand nombre d\u2019eagles (et mieux) cumul\u00e9s." },
  { key: "regul", label: "R\u00e9gularit\u00e9", note: "R\u00e9gularit\u00e9 : \u00e9cart-type des scores vs par \u2014 plus c\u2019est bas, plus c\u2019est r\u00e9gulier (2 cartes minimum)." },
  { key: "fir", label: "Fairways", note: "Meilleur taux de fairways touch\u00e9s (FIR) cumul\u00e9 sur le championnat." },
  { key: "gir", label: "GIR", note: "Meilleur taux de greens en r\u00e9gulation (GIR) cumul\u00e9." },
  { key: "parts", label: "Cartes", note: "Le plus grand nombre de cartes termin\u00e9es compt\u00e9es dans le championnat." },
  { key: "progress", label: "Progression", note: "Meilleure progression : moyenne vs par du championnat compar\u00e9e \u00e0 la moyenne habituelle du joueur avant le championnat." },
];
function champCatTxt(row, cat) {
  if (cat === "regul") return row.regul === null ? "\u2014" : "\u00b1" + String(Math.round(row.regul * 10) / 10).replace(".", ",");
  if (cat === "fir" || cat === "gir") return row[cat] === null ? "\u2014" : Math.round(row[cat]) + "%";
  var v = row[cat];
  return (v === null || v === undefined) ? "\u2014" : v;
}
function champStandings(c, opt) {
  opt = opt || {};
  var f = champFormula(c);
  if (opt.serieId) {
    var sr = serieById(c, opt.serieId);
    if (sr && sr.formula && formulaInfo(sr.formula)) f = formulaInfo(sr.formula);
  }
  /* metric : fixee par la formule (ou la serie) ; sans serie ni competition, les chips existantes restent disponibles */
  var metric = opt.metric || f.metric;
  if (!opt.serieId && !opt.compId && opt.metric === undefined && (f.kind === "stroke")) {
    var cat = CHAMP_CATS.some(function (x) { return x.key === uiState.champSort; }) ? uiState.champSort : null;
    if (cat) metric = cat;
  }
  var g = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
  var members = (g ? g.members : []).slice();
  if (opt.serieId) members = members.filter(function (id) { return champSerieOfReg(c, id) === opt.serieId; });
  var rows = members.map(function (id) {
    var rs = state.rounds.filter(function (r) {
      return r.userId === id && r.champId === c.id && r.scores && !r.planned && r.type === "competition" && (!opt.compId || r.compId === opt.compId);
    });
    var brut = 0, net = 0, n = 0, sfb = 0, sfn = 0, birdies = 0, pars = 0, eagles = 0;
    var vsPars = [], firE = 0, firH = 0, girE = 0, girH = 0;
    rs.forEach(function (r) {
      var v = cardChampVals(r);
      if (!v) return;
      brut += v.brut; net += v.net; n++;
      sfb += cardChampSf(r, false); sfn += cardChampSf(r, true);
      var d = roundDetail(r);
      birdies += d.dist.birdie; pars += d.dist.par; eagles += d.dist.eagle + d.dist.albatros;
      vsPars.push(d.vsPar);
      if (d.firEligible) { firE += d.firHit + d.firLeft + d.firRight; firH += d.firHit; }
      if (d.girHoles) { girE += d.girHoles; girH += d.gir; }
    });
    var regul = null;
    if (vsPars.length >= 2) {
      var mean = vsPars.reduce(function (x, y) { return x + y; }, 0) / vsPars.length;
      var vv = 0;
      vsPars.forEach(function (x) { vv += (x - mean) * (x - mean); });
      regul = Math.sqrt(vv / vsPars.length);
    }
    /* progression : moyenne vs par habituelle (cartes avant le championnat) vs championnat */
    var before = state.rounds.filter(function (r) {
      return r.userId === id && r.scores && !r.planned && r.date < c.start && (!c.end || r.date < c.start);
    }).map(function (r) { return roundDetail(r).vsPar; });
    var champMean = vsPars.length ? vsPars.reduce(function (x, y) { return x + y; }, 0) / vsPars.length : null;
    var beforeMean = before.length ? before.reduce(function (x, y) { return x + y; }, 0) / before.length : null;
    var progress = (beforeMean !== null && champMean !== null) ? beforeMean - champMean : null;
    return { player: playerById(id), n: n, brut: brut, net: net, sfb: sfb, sfn: sfn, birdies: birdies, pars: pars, eagles: eagles,
      regul: regul, fir: firE ? 100 * firH / firE : null, gir: girE ? 100 * girH / girE : null, progress: progress };
  }).filter(function (row) { return row.player && row.n > 0; });
  var asc = metric === "brut" || metric === "net" || metric === "regul";
  rows.sort(function (a, b) {
    var va = a[metric], vb = b[metric];
    if (va === null && vb === null) return b.n - a.n;
    if (va === null) return 1;
    if (vb === null) return -1;
    return asc ? va - vb : vb - va;
  });
  return rows;
}

/* Évolution du classement d'un championnat, compétition par compétition (Lot 3) */
function champEvolutionData(c, opt) {
  opt = opt || {};
  var fE = champFormula(c);
  var metric;
  if (opt.serieId) metric = serieFormula(c, serieById(c, opt.serieId)).metric;
  else if (fE.metric === "sfb" || fE.metric === "sfn") metric = fE.metric;
  else metric = uiState.champSort === "brut" ? "brut" : "net";
  var compRounds = state.rounds.filter(function (r) {
    return r.champId === c.id && r.scores && !r.planned && r.type === "competition";
  }).sort(function (a, b) { return a.date - b.date; });
  /* une compétition = un jour de cartes (plusieurs cartes le même jour sont regroupées) */
  var days = [];
  compRounds.forEach(function (r) {
    var key = new Date(r.date).toISOString().slice(0, 10);
    var last = days[days.length - 1];
    if (last && last.key === key) { last.roundIds.push(r.id); if (!last.named && r.name) { last.name = r.name; last.named = true; } return; }
    days.push({ key: key, date: r.date, name: r.name || (courseById(r.courseId) || {}).name || "Compétition", named: !!r.name, roundIds: [r.id] });
  });
  var ids = [];
  compRounds.forEach(function (r) { if (ids.indexOf(r.userId) === -1) ids.push(r.userId); });
  var cum = {}, played = {};
  ids.forEach(function (id) { cum[id] = 0; played[id] = false; });
  var snapshots = [];
  days.forEach(function (day, di) {
    compRounds.forEach(function (r) {
      if (new Date(r.date).toISOString().slice(0, 10) !== day.key) return;
      var v = cardChampVals(r);
      if (!v) return;
      cum[r.userId] += metric === "brut" ? v.brut : (metric === "sfb" || metric === "sfn") ? cardChampSf(r, metric === "sfn") : v.net;
      played[r.userId] = true;
    });
    var actifs = ids.filter(function (id) { return played[id]; })
      .map(function (id) { return { id: id, val: cum[id] }; })
      .sort(function (a, b) { return (metric === "brut" || metric === "net") ? a.val - b.val : b.val - a.val; }); /* le plus bas total gagne (net/brut), le plus haut aux points */
    var positions = {}, lastVal = null, lastPos = 0;
    actifs.forEach(function (row, i) {
      if (row.val !== lastVal) { lastPos = i + 1; lastVal = row.val; }
      positions[row.id] = lastPos;
    });
    snapshots.push({ day: day, rows: actifs.map(function (row) { return { id: row.id, val: row.val, pos: positions[row.id] }; }), positions: positions });
  });
  return {
    metric: metric,
    asc: metric === "brut" || metric === "net",
    days: days,
    ids: ids,
    series: ids.map(function (id) {
      return { id: id, player: playerById(id), values: snapshots.map(function (sn) { return sn.positions[id] === undefined ? null : sn.positions[id]; }) };
    }),
    snapshots: snapshots,
  };
}

function champEvoVisibleIds(ev) {
  var finalOrder = ev.ids.slice();
  if (uiState.champEvoHide === null || uiState.champEvoHide === undefined) {
    if (ev.series.length <= 8) return ev.ids.slice();
    return finalOrder.slice(0, 8); /* au-delà de 8 joueurs : top 8 du classement final par défaut */
  }
  return ev.ids.filter(function (id) { return uiState.champEvoHide.indexOf(id) === -1; });
}

function champEvoChartHtml(ev) {
  var vis = champEvoVisibleIds(ev);
  var maxPos = 1;
  ev.series.forEach(function (s) { s.values.forEach(function (v) { if (v !== null && v > maxPos) maxPos = v; }); });
  var W = 340, H = 170, padL = 26, padR = 12, padY = 18;
  var n = ev.days.length;
  var xOf = function (di) { return padL + ((W - padL - padR) * di) / (n - 1); };
  var yOf = function (p) { return maxPos === 1 ? (H - padY) / 2 + padY / 2 : padY + ((H - 2 * padY) * (p - 1)) / (maxPos - 1); };
  var out = "";
  for (var p = 1; p <= maxPos; p++) {
    var gy = yOf(p).toFixed(1);
    out += '<line class="ce-grid" x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '"/>';
    out += '<text class="ce-poslbl" x="' + (padL - 6) + '" y="' + (Number(gy) + 3) + '" text-anchor="end">' + p + "</text>";
  }
  ev.series.forEach(function (s, si) {
    if (vis.indexOf(s.id) === -1) return;
    var col = TAB_COLORS[si % TAB_COLORS.length];
    var pts = [], dots = "";
    s.values.forEach(function (v, di) {
      if (v === null) return;
      var x = xOf(di).toFixed(1), y = yOf(v).toFixed(1);
      pts.push(x + "," + y);
      dots += '<circle class="ce-dot" cx="' + x + '" cy="' + y + '" r="4" fill="' + col + '" data-action="champ-evo-point" data-p="' + s.id + '" data-d="' + di + '" style="cursor:pointer"/>';
    });
    if (pts.length >= 2) out += '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + pts.join(" ") + '"/>';
    out += dots;
  });
  return '<div class="line-chart champ-evo-chart"><svg viewBox="0 0 ' + W + " " + H + '">' + out + "</svg>" +
    '<div class="chart-axes"><span>Axe horizontal : compétitions du championnat (' + n + ")</span><span>Axe vertical : position au classement " + (ev.metric === "brut" ? "brut" : ev.metric === "net" ? "net" : "points") + " (1 = premier)</span></div></div>";
}

function champEvoLegendHtml(ev) {
  var vis = champEvoVisibleIds(ev);
  return '<div class="chips evo-legend">' + ev.series.map(function (s, si) {
    var col = TAB_COLORS[si % TAB_COLORS.length];
    var on = vis.indexOf(s.id) !== -1;
    return '<button class="chip' + (on ? " active" : "") + '" data-action="champ-evo-tog" data-id="' + s.id + '">' +
      '<span class="dot" style="background:' + col + '"></span> ' + esc(s.player.name) + "</button>";
  }).join("") + "</div>";
}

function champEvoInfoCardHtml(ev) {
  if (!uiState.champEvoInfo) return "";
  var pId = uiState.champEvoInfo.p, dIdx = uiState.champEvoInfo.d;
  var sn = ev.snapshots[dIdx];
  var s = ev.series.filter(function (x) { return x.id === pId; })[0];
  if (!sn || !s || s.values[dIdx] === null) return "";
  var pos = s.values[dIdx];
  var html = '<div class="card" style="margin-bottom:12px"><div class="card-title"><span class="dot" style="background:' + TAB_COLORS[ev.series.indexOf(s) % TAB_COLORS.length] + '"></span> ' + esc(s.player.name) +
    '<button class="tr-del" style="margin-left:auto" data-action="champ-evo-close" title="Fermer">✕</button></div>' +
    '<div class="player-sub">' + esc(sn.day.name) + " · " + new Date(sn.day.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + "</div>" +
    '<div style="margin:8px 0"><b style="font-size:17px">' + pos + (pos === 1 ? "<small>er</small>" : "<small>e</small>") + "</b> <span class=\"player-sub\">position apr\u00e8s cette comp\u00e9tition (classement " + (ev.metric === "brut" ? "brut" : ev.metric === "net" ? "net" : "points") + ", total " + (sn.rows.filter(function (r) { return r.id === pId; })[0] || {}).val + ")</span></div>";
  html += '<div class="divider"></div><div class="player-sub" style="margin-bottom:4px">Classement général après cette compétition :</div>';
  sn.rows.slice(0, 5).forEach(function (row) {
    html += '<div class="rank-row"><div class="rank-num">' + row.pos + "</div>" + avatarHtml(playerById(row.id), "xs") +
      '<div class="player-who"><div class="player-name">' + esc(playerById(row.id).name) + "</div></div>" +
      '<div class="rank-pts">' + row.val + " <small>" + evoUnitTxt(ev.metric) + "</small></div></div>";
  });
  var meRow = sn.rows.filter(function (r) { return r.id === pId; })[0];
  if (meRow && meRow.pos > 5) {
    html += '<div class="rank-row"><div class="rank-num">' + meRow.pos + "</div>" + avatarHtml(playerById(meRow.id), "xs") +
      '<div class="player-who"><div class="player-name">' + esc(playerById(meRow.id).name) + "</div></div>" +
      '<div class="rank-pts">' + meRow.val + " <small>" + evoUnitTxt(ev.metric) + "</small></div></div>";
  }
  return html + "</div>";
}

/* Détail d'un championnat */
/* Carte des inscriptions au championnat */
function champRegsHtml(c, g, admin) {
  var html = sectionTitle("📋 Inscriptions", "");
  html += '<div class="card" style="margin-bottom:12px">';
  html += '<div class="player-sub">' + (c.regMode === "invitation" ? "Sur invitation de l'administrateur" : "Ouvertes à tous les membres du groupe") +
    " · validation " + (c.regValid === "manuel" ? "manuelle" : "automatique") +
    (c.regClose ? " · jusqu'au " + new Date(c.regClose).toLocaleDateString("fr-FR") : "") +
    (c.regMax ? " · maximum " + c.regMax + " joueurs" : "") + "</div>";
  var eligTxtR = champEligibilityTxt(c);
  if (eligTxtR) html += '<div class="player-sub" style="margin-bottom:4px">\u2693 \u00c9ligibilit\u00e9 : ' + esc(eligTxtR) + " \u2014 v\u00e9rifi\u00e9e \u00e0 l\u2019inscription, l\u2019index de r\u00e9f\u00e9rence du joueur est conserv\u00e9.</div>";
  var regs = (c.regs || []).slice().sort(function (a, b) { return a.date - b.date; });
  var nIn = regs.filter(function (r) { return r.status === "in"; }).length;
  var nPend = regs.filter(function (r) { return r.status === "pending"; }).length;
  html += '<div class="player-sub" style="margin:6px 0"><b>' + nIn + "</b> inscrit" + (nIn > 1 ? "s" : "") + (c.regMax ? " / " + c.regMax : "") + (nPend ? " · " + nPend + " en attente de validation" : "") + "</div>";
  regs.forEach(function (reg) {
    var p = playerById(reg.pid);
    if (!p) return;
    var pill = reg.status === "in" ? '<span class="pill">inscrit</span>' : reg.status === "pending" ? '<span class="pill comp">en attente</span>' : '<span class="pill">refusé</span>';
    var serieReg = (c.series || []).length ? serieById(c, reg.serieId) : null;
    var subReg = new Date(reg.date).toLocaleDateString("fr-FR") +
      (serieReg ? " \u00b7 " + esc(serieReg.name) + " (index r\u00e9f. " + (reg.idxRef !== null && reg.idxRef !== undefined ? Number(reg.idxRef).toFixed(1) : "?") + ")" : "") +
      (reg.duo ? " \u00b7 en duo avec " + esc((playerById(reg.duo) || {}).name || "?") : "");
    html += '<div class="rank-row">' + avatarHtml(p, "sm") +
      '<div class="player-who"><div class="player-name">' + esc(p.name) + (reg.pid === state.me ? ' <span class="pill comp">toi</span>' : "") + " " + pill + "</div>" +
      '<div class="player-sub">' + subReg + "</div></div>";
    if (admin && reg.status === "pending") {
      html += '<div style="display:flex;gap:6px"><button class="btn btn-primary btn-sm" data-action="reg-validate" data-id="' + reg.pid + '">Valider</button>' +
        '<button class="tr-del" data-action="reg-refuse" data-id="' + reg.pid + '" title="Refuser">✕</button></div>';
    } else if (admin) {
      html += '<button class="tr-del" data-action="reg-remove" data-id="' + reg.pid + '" title="Retirer des inscrits">✕</button>';
    }
    html += "</div>";
  });
  var mine = champRegOf(c, state.me);
  if (!mine && g.members.indexOf(state.me) !== -1 && champRegOpen(c) && !champRegMaxReached(c) && (c.regMode === "ouvert" || admin)) {
    html += '<button class="btn btn-primary btn-block" style="margin-top:8px" data-action="reg-join">' + (c.regValid === "manuel" ? "Demander mon inscription" : "M'inscrire") + "</button>";
    if (champFormula(c).key === "match-foursome") html += '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="duo-open">\ud83d\udc65 M\u2019inscrire en duo (avec un partenaire)</button>';
  } else if (mine && mine.status !== "refuse" && Date.now() < c.start) {
    html += '<button class="btn btn-danger btn-block" style="margin-top:8px" data-action="reg-leave">Me désinscrire</button>';
  } else if (mine && mine.status === "pending") {
    html += '<div class="player-sub" style="margin-top:6px">Ta demande d\'inscription est en attente de validation.</div>';
  }
  if (admin) html += '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="reg-add-open">+ Ajouter un membre</button>';
  html += "</div>";
  return html;
}

/* Carte du tableau Match Play : rounds, exempts, vainqueur, corrections, historique */
function champBracketHtml(c, admin) {
  var b = c.bracket;
  var html = sectionTitle("\ud83c\udfc1 Tableau Match Play", "");
  if (!b) {
    if (champFormula(c).kind !== "match") return ""; /* pas de tableau pour les formules de cartes (Stroke/Stableford) */
    html += '<div class="card" style="margin-bottom:12px"><div class="player-sub">Tableau à élimination directe — individuel ou Foursome par équipes de 2 (une balle, coups alternés). ' +
      (admin ? "Crée-le à partir des inscrits : tirage au sort ou têtes de série protégées, exemptions automatiques." : "L'administrateur du groupe le créera à partir des inscrits.") + "</div>";
    if (admin) html += '<button class="btn btn-primary btn-sm" style="margin-top:8px" data-action="bracket-create-open">🏁 Créer le tableau</button>';
    html += "</div>";
    return html;
  }
  var finale = b.rounds[b.rounds.length - 1][0];
  if (finale.winner) {
    html += '<div class="card" style="margin-bottom:10px"><div class="card-title">🏆 Vainqueur</div><div class="player-name" style="font-size:17px">' + esc(bracketPartName(b, finale.winner)) + "</div></div>";
  }
  b.rounds.forEach(function (rd, r) {
    html += '<div class="card" style="margin-bottom:10px"><div class="card-title">' + bracketRoundLabel(rd.length) + "</div>";
    rd.forEach(function (m) {
      if (!m.a && !m.b) return;
      var resA = m.res && m.res.winner === m.a ? esc(m.res.label) : "";
      var resB = m.res && m.res.winner === m.b ? esc(m.res.label) : "";
      html += '<div class="brk-match">' +
        '<div class="brk-side' + (m.winner === m.a ? " win" : "") + '"><span class="brk-name">' + esc(bracketPartName(b, m.a)) + '</span><span class="brk-score">' + resA + "</span></div>" +
        '<div class="brk-vs">vs</div>' +
        '<div class="brk-side' + (m.winner === m.b ? " win" : "") + '"><span class="brk-name">' + esc(m.b ? bracketPartName(b, m.b) : "Exempt") + '</span><span class="brk-score">' + resB + "</span></div>" +
        (admin && m.a && m.b ? '<button class="btn btn-ghost btn-sm" data-action="bracket-res-open" data-id="' + m.id + '">' + (m.res && !m.res.bye ? "✏️" : "🏁") + "</button>" : "") +
        "</div>";
    });
    html += "</div>";
  });
  html += '<div class="player-sub" style="margin:-4px 4px 10px">' + (b.kind === "foursome" ? "Foursome : une balle par équipe de deux, coups alternés — cartes et statistiques individuelles non affectées. " : "") +
    (CONFIG.SHOW_PRONOS ? "\ud83e\udec6 Pronostics anonymes ouverts sur chaque match · clôture " + fmtFuture(b.pronoDeadline || c.end) + " · " : "") + "les exemptions ne comptent pas comme des victoires.</div>";
  if ((b.history || []).length) {
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🗒️ Historique des résultats</div>';
    b.history.slice(0, 6).forEach(function (h) {
      html += '<div class="player-sub" style="margin:4px 0">' + new Date(h.date).toLocaleDateString("fr-FR") + " · " + esc(h.txt) + "</div>";
    });
    html += "</div>";
  }
  if (admin) html += '<div style="padding:0 2px 4px"><button class="btn btn-danger btn-sm" data-action="bracket-del">Supprimer le tableau</button></div>';
  return html;
}

/* Onglets du detail championnat : General / Competitions / Series / Classements */
function champTabsOf(c) {
  var f = champFormula(c);
  var tabs = [{ key: "general", label: "G\u00e9n\u00e9ral" }];
  if (f.kind !== "match") tabs.push({ key: "comps", label: "Comp\u00e9titions" });
  if ((c.series || []).length) tabs.push({ key: "series", label: "S\u00e9ries" });
  tabs.push({ key: "classements", label: "Classements" });
  return tabs;
}
function champDefaultTab(c) { return "general"; /* ouverture par défaut sur la synthèse Général */ }
/* Liste de classement reutilisable (championnat, competition, serie) */
function champRowsHtml(c, rows, metric) {
  var order = ["first", "second", "third"];
  var unit = champMetricUnit(metric);
  var html = '<div class="card list-card">';
  rows.forEach(function (row, i) {
    html += '<div class="rank-row ' + (i < 3 ? order[i] : "") + ' clickable" data-action="player-open" data-id="' + row.player.id + '">' +
      '<div class="rank-num">' + (i + 1) + "</div>" +
      avatarHtml(row.player, "sm") +
      '<div class="player-who"><div class="player-name">' + esc(row.player.name) + (row.player.id === state.me ? ' <span class="pill comp">toi</span>' : "") + "</div>" +
      '<div class="player-sub">' + row.n + " carte" + (row.n > 1 ? "s" : "") + "</div></div>" +
      '<div class="champ-vals"><div class="cv"><b>' + champCatTxt(row, metric) + "</b><small>" + unit + "</small></div></div></div>";
  });
  return html + "</div>";
}

function viewChampDetail() {
  var c = state.champs.filter(function (x) { return x.id === uiState.champId; })[0];
  if (!c) { uiState.champId = null; return viewGroups(); }
  var g = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
  var f = champFormula(c);
  var locked = champFormulaLocked(c);
  var hasSeries = (c.series || []).length > 0;
  var html = '<div class="backbar"><button class="btn-back" data-action="champ-back">' + ico("back") + "</button>" +
    "<h2>" + esc(c.name) + "</h2></div>";
  html += '<p class="player-sub" style="margin:0 4px 10px">' + new Date(c.start).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " \u2192 " + new Date(c.end).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) +
    (g ? " \u00b7 " + esc(g.name) : "") + " \u00b7 " + esc(f.label) + "</p>";

  /* Bandeau formule sportive (modifiable avant le debut, verrouillee ensuite) */
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">\u26f3 ' + esc(f.label) + '<span class="card-hint">' + (locked ? "\ud83d\udd12 verrouill\u00e9e" : "modifiable") + "</span></div>" +
    '<div class="player-sub">' + esc(f.desc) + (locked
      ? " Formule d\u00e9finitive : la premi\u00e8re manche ou rencontre a commenc\u00e9, aucun administrateur ne peut la modifier."
      : " Modifiable tant qu\u2019aucune manche ou rencontre n\u2019a commenc\u00e9.") + "</div></div>";

  /* Navigation : General / Competitions / Series / Classements */
  var tab = uiState.champTab || champDefaultTab(c);
  html += '<div class="chips" style="margin:0 2px 12px">';
  champTabsOf(c).forEach(function (t) {
    html += '<button class="chip' + (tab === t.key ? " active" : "") + '" data-action="champ-tab" data-v="' + t.key + '">' + t.label + "</button>";
  });
  html += "</div>";

  var admin = isAdminOf(g);
  var stc = champStatusInfo(c);

  if (tab === "general") {
    var parts2 = {};
    state.rounds.filter(function (r) { return r.champId === c.id && r.scores && !r.planned && r.type === "competition"; }).forEach(function (r) { parts2[r.userId] = 1; });
    var nParts2 = Object.keys(parts2).length;
    html += '<p class="player-sub" style="margin:0 4px 10px">\ud83d\udc65 ' + nParts2 + " participant" + (nParts2 > 1 ? "s" : "") + " \u00b7 " + (nParts2 >= 15 ? "palier Grandes L\u00e9gendes atteint \ud83d\udc8e" : "15 participants requis pour les badges Grandes L\u00e9gendes") + "</p>";

    /* Statut et parametres du championnat */
    var coursesTxt = (c.courses || []).map(function (cid) { var cc = courseById(cid); return cc ? cc.name : null; }).filter(Boolean).join(" \u00b7 ");
    var eligTxt2 = champEligibilityTxt(c);
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">\u2139\ufe0f Le championnat<span class="card-hint">' + esc(stc.label) + "</span></div>";
    if (c.desc) html += '<div class="player-sub" style="margin-bottom:4px">' + esc(c.desc) + "</div>";
    html += '<div class="player-sub" style="margin-bottom:4px">\u26f3 Formule : ' + esc(f.label) + (locked ? " \ud83d\udd12" : "") + (eligTxt2 ? " \u00b7 \u00e9ligibilit\u00e9 : " + esc(eligTxt2) : "") + "</div>";
    html += '<div class="player-sub" style="margin-bottom:4px">du ' + new Date(c.start).toLocaleDateString("fr-FR") + " au " + new Date(c.end).toLocaleDateString("fr-FR") + "</div>";
    if (coursesTxt) html += '<div class="player-sub" style="margin-bottom:4px">\ud83d\uddfa\ufe0f Parcours : ' + esc(coursesTxt) + "</div>";
    if (c.rules) html += '<div class="player-sub" style="margin-bottom:4px">\ud83d\udcdc R\u00e8glement : ' + esc(c.rules) + "</div>";
    if (hasSeries) html += '<div class="player-sub" style="margin-bottom:4px">\ud83c\udfc1 S\u00e9ries : ' + esc(champSeriesOf(c).map(function (sx) { return sx.name; }).join(" \u00b7 ")) + " (r\u00e8gle : " + (c.seriesMode === "reevalue" ? "r\u00e9\u00e9valu\u00e9e \u00e0 chaque comp\u00e9tition" : "fixe sur la saison") + ")</div>";
    if (admin) {
      html += '<div class="chips" style="margin:8px 0 0">';
      CHAMP_STATUS.forEach(function (stx) {
        html += '<button class="chip' + (c.status === stx.key ? " active" : "") + '" data-action="champ-status" data-v="' + stx.key + '">' + stx.label + "</button>";
      });
      html += "</div>";
      html += '<button class="btn btn-ghost btn-sm" style="margin-top:8px" data-action="champ-edit-open">\u270f\ufe0f Modifier les param\u00e8tres</button>';
    }
    html += "</div>";

    /* Inscriptions */
    html += champRegsHtml(c, g, admin);

    /* Liste chronologique des événements du championnat : même source de données que le calendrier du groupe */
    var gChEv = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
    var evChampList = champComps(c).map(function (k) { return { kind: "comp", date: k.date, name: k.name, id: k.id }; })
      .concat((gChEv ? (gChEv.events || []) : []).filter(function (e) { return e.champId === c.id; }).map(function (e) { return { kind: "ev", date: e.date, name: e.name, id: e.id }; }))
      .sort(function (a, b) { return a.date - b.date; });
    html += sectionTitle("📅 Événements", "liste chronologique — créés ici, visibles aussi dans le calendrier du groupe et le calendrier personnel des inscrits");
    html += '<div class="card" style="margin-bottom:12px">';
    if (admin && gChEv) html += '<button class="btn btn-ghost btn-sm" style="margin-bottom:8px" data-action="event-create-open" data-id="' + gChEv.id + '" data-champ="' + c.id + '">+ Créer un événement du championnat</button>';
    if (!evChampList.length) html += '<div class="player-sub">Aucune compétition ni événement programmé pour le moment.</div>';
    evChampList.forEach(function (it) {
      html += '<div class="trophy-row clickable" data-action="' + (it.kind === "comp" ? "champ-ev-comp" : "calev-open") + '" ' + (it.kind === "comp" ? "" : 'data-g="' + c.groupId + '" data-e="' + it.id + '"') + '><div class="tr-main"><div class="tr-name">' + esc(it.name) + '</div><div class="tr-sub">' + new Date(it.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) + " · " + (it.kind === "comp" ? "🏆 compétition" : "📅 événement") + '</div></div><div class="rank-pts">›</div></div>';
    });
    html += "</div>";

    /* Tableau Match Play (formules Match Play uniquement, ou tableau existant) */
    if (c.bracket || f.kind === "match") html += champBracketHtml(c, admin);

    /* Documents du championnat */
    var cdocs = g ? groupDocsOf(g, "champ", c.id) : [];
    html += sectionTitle("\ud83d\udcce Documents", "");
    html += '<div class="card" style="margin-bottom:12px">';
    if (admin && g) html += '<button class="btn btn-ghost btn-sm" style="margin-bottom:8px" data-action="doc-add-open" data-kind="champ" data-ref="' + c.id + '">+ Ajouter un document (PDF, JPEG, PNG)</button>';
    if (!cdocs.length) html += '<div class="player-sub">Aucun document attach\u00e9 \u00e0 ce championnat.</div>';
    cdocs.forEach(function (d) {
      html += '<div class="doc-row"><div class="tr-main"><div class="tr-name">\ud83d\udcc4 ' + esc(d.name) + '</div><div class="tr-sub">' + docSizeTxt(d.size) + (d.comment ? " \u00b7 " + esc(d.comment) : "") + "</div></div>" +
        '<div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" data-action="doc-open" data-id="' + d.id + '">Ouvrir</button>' +
        (admin ? '<button class="tr-del" data-action="doc-del" data-id="' + d.id + '">\u2715</button>' : "") + "</div></div>";
    });
    html += "</div>";

    /* Gestion des cartes (administrateur du groupe) */
    var isOwner2 = g && g.ownerId === state.me;
    if (isOwner2) {
      var counted = state.rounds.filter(function (r) { return r.champId === c.id && r.scores && !r.planned && r.type === "competition"; })
        .sort(function (a, b) { return b.date - a.date; });
      var compsG = champComps(c);
      html += '<div class="card" style="margin-bottom:12px"><div class="card-title">\ud83d\udee0\ufe0f Gestion des cartes<span class="card-hint">administrateur du groupe</span></div>';
      if (!counted.length) html += '<div class="player-sub">Aucune carte comptabilis\u00e9e pour le moment.</div>';
      counted.forEach(function (r) {
        var p = playerById(r.userId);
        var v = cardChampVals(r);
        if (!p || !v) return;
        html += '<div class="trophy-row"><div class="tr-main"><div class="tr-name">' + esc(p.name) + "</div>" +
          '<div class="tr-sub">' + new Date(r.date).toLocaleDateString("fr-FR") + " \u00b7 brut " + v.brut + " \u00b7 net " + v.net + (r.compId && compById(c, r.compId) ? " \u00b7 " + esc(compById(c, r.compId).name) : "") + "</div></div>" +
          '<button class="tr-del" data-action="champ-card-remove" data-id="' + r.id + '" title="Retirer du championnat">\u2715</button></div>';
        if (compsG.length) {
          html += '<div style="margin:-4px 0 8px"><select class="filter-select" id="cardComp" data-rid="' + r.id + '" style="width:100%;font-size:11.5px;padding:6px 8px">' +
            '<option value="">\u2014 rattach\u00e9e au classement g\u00e9n\u00e9ral \u2014</option>' +
            compsG.map(function (k) { return '<option value="' + k.id + '"' + (r.compId === k.id ? " selected" : "") + ">" + esc(k.name) + "</option>"; }).join("") + "</select></div>";
        }
      });
      html += '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="champ-manage">' + (uiState.champManage ? "Fermer" : "+ Ajouter une carte de membre") + "</button>";
      if (uiState.champManage) {
        var cands = state.rounds.filter(function (r) {
          return r.scores && !r.planned && r.type === "competition" && r.champId !== c.id && g.members.indexOf(r.userId) !== -1;
        }).sort(function (a, b) { return b.date - a.date; });
        if (!cands.length) html += '<div class="player-sub" style="margin-top:8px">Aucune autre carte en comp\u00e9tition de membre \u00e0 ajouter.</div>';
        cands.forEach(function (r) {
          var p = playerById(r.userId);
          var v = cardChampVals(r);
          if (!p || !v) return;
          html += '<div class="trophy-row"><div class="tr-main"><div class="tr-name">' + esc(p.name) + "</div>" +
            '<div class="tr-sub">' + new Date(r.date).toLocaleDateString("fr-FR") + " \u00b7 brut " + v.brut + " \u00b7 net " + v.net + "</div></div>" +
            '<button class="btn btn-ghost btn-sm" data-action="champ-card-add" data-id="' + r.id + '">+ Compter</button></div>';
        });
      }
      html += "</div>";
    }
  } else if (tab === "comps" && f.kind !== "match") {
    /* Competitions multiples (formule du championnat, jamais incompatible) */
    var comps = champComps(c);
    if (admin) html += '<button class="btn btn-primary btn-block" style="margin:0 2px 12px" data-action="comp-add-open">+ Ajouter une comp\u00e9tition</button>';
    if (!comps.length) {
      html += '<div class="card empty"><div class="e-ico">\ud83c\udfc6</div><div class="e-title">Aucune comp\u00e9tition d\u00e9taill\u00e9e</div><div class="e-sub">' + (admin ? "Ajoute une comp\u00e9tition (nom, date, parcours) : elle reprend la formule du championnat, et les cartes rattach\u00e9es alimentent son classement puis le g\u00e9n\u00e9ral." : "L\u2019administrateur peut d\u00e9tailler les comp\u00e9titions de la saison (nom, date, parcours). Sans comp\u00e9tition d\u00e9taill\u00e9e, toutes les cartes compt\u00e9es alimentent directement le classement g\u00e9n\u00e9ral.") + "</div></div>";
    }
    comps.forEach(function (k) {
      var cc = k.courseId ? courseById(k.courseId) : null;
      var nR = compCountedRounds(c, k.id).length;
      html += '<div class="card" style="margin-bottom:12px"><div class="card-title">\ud83c\udfc6 ' + esc(k.name) + '<span class="card-hint">' + new Date(k.date).toLocaleDateString("fr-FR") + "</span></div>";
      html += '<div class="player-sub" style="margin-bottom:6px">' + (cc ? "\u26f3 " + esc(cc.name) + " \u00b7 " : "") + esc(f.label) + " \u00b7 " + nR + " carte" + (nR > 1 ? "s" : "") + (k.note ? " \u00b7 " + esc(k.note) : "") + "</div>";
      /* Statut de la compétition + inscription directement depuis sa page (terminée = résultats seulement) */
      var dKs = new Date(k.date); dKs.setHours(23, 59, 59, 999);
      var dK0 = new Date(k.date); dK0.setHours(0, 0, 0, 0);
      var nowK = new Date();
      var stK = dKs < nowK ? "Terminée" : (dK0 <= nowK ? "En cours" : "À venir");
      var regMeK = champRegOf(c, state.me);
      var regTxtK = "Statut : " + stK;
      if (stK === "Terminée") regTxtK += " · résultats ci-dessous";
      else if (regMeK && (regMeK.status === "in" || regMeK.status === "pending")) regTxtK += " · tu es inscrit ✓";
      else if (c.status === "inscriptions") regTxtK += ' · <button class="btn btn-primary btn-sm" data-action="reg-join">' + (c.regValid === "manuel" ? "Demander mon inscription" : "M'inscrire") + "</button>";
      else regTxtK += " · " + esc(champStatusInfo(c).label);
      html += '<div class="player-sub" style="margin-bottom:6px">' + regTxtK + "</div>";
      var rowsK = champStandings(c, { compId: k.id, metric: f.metric });
      if (rowsK.length) html += champRowsHtml(c, rowsK, f.metric);
      else html += '<div class="player-sub">Aucune carte rattach\u00e9e : assigne les cartes depuis l\u2019onglet G\u00e9n\u00e9ral (gestion des cartes).</div>';
      if (admin) html += '<button class="btn btn-ghost btn-sm" style="margin-top:6px" data-action="comp-del" data-id="' + k.id + '">Supprimer cette comp\u00e9tition</button>';
      html += "</div>";
    });
  } else if (tab === "series" && hasSeries) {
    /* Series : intervalles d'index, formule propre, participants, reaffectation */
    champSeriesOf(c).forEach(function (s) {
      var fs = serieFormula(c, s);
      var regsS = (c.regs || []).filter(function (r) { return r.status === "in" && champSerieOfReg(c, r.pid) === s.id; });
      html += '<div class="card" style="margin-bottom:12px"><div class="card-title">\ud83c\udfc1 ' + esc(s.name) + '<span class="card-hint">' + esc(fs.label) + "</span></div>";
      html += '<div class="player-sub" style="margin-bottom:6px">Index : ' + esc(serieIntervalTxt(s)) + " \u00b7 " + regsS.length + " inscrit" + (regsS.length > 1 ? "s" : "") + " \u00b7 classement aux " + (fs.metric === "brut" || fs.metric === "net" ? "coups (" + fs.metric + ")" : "points Stableford") + "</div>";
      regsS.forEach(function (rg) {
        var p = playerById(rg.pid);
        if (!p) return;
        html += '<div class="rank-row">' + avatarHtml(p, "xs") +
          '<div class="player-who"><div class="player-name">' + esc(p.name) + (rg.pid === state.me ? ' <span class="pill comp">toi</span>' : "") + "</div>" +
          '<div class="player-sub">index r\u00e9f. ' + (rg.idxRef !== null && rg.idxRef !== undefined ? Number(rg.idxRef).toFixed(1) : "\u2014") + (rg.duo ? " \u00b7 en duo" : "") + "</div></div>" +
          (admin ? '<button class="btn btn-ghost btn-sm" data-action="serie-reassign-open" data-id="' + rg.pid + '" title="R\u00e9affecter">\u2194\ufe0f</button>' : "") + "</div>";
      });
      if (admin) html += '<div class="actions-row" style="margin-top:6px"><button class="btn btn-ghost btn-sm" data-action="serie-edit-open" data-id="' + s.id + '">\u270f\ufe0f Modifier</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="serie-del" data-id="' + s.id + '">Supprimer</button></div>';
      html += "</div>";
    });
    if (admin) {
      if (!champFormulaLocked(c)) html += '<button class="btn btn-primary btn-block" style="margin:0 2px 12px" data-action="serie-add-open">+ Ajouter une s\u00e9rie</button>';
      else html += '<div class="player-sub" style="margin:0 4px 10px">\ud83d\udd12 Les s\u00e9ries sont verrouill\u00e9es depuis le d\u00e9but du championnat : toute correction exceptionnelle se fait via \u00ab Modifier \u00bb avec justification, et reste trac\u00e9e dans l\u2019historique.</div>';
    }
    if ((c.seriesHistory || []).length) {
      html += '<div class="card" style="margin-bottom:12px"><div class="card-title">\ud83d\uddd2\ufe0f Historique des s\u00e9ries</div>';
      c.seriesHistory.slice(0, 6).forEach(function (h) {
        html += '<div class="player-sub" style="margin:4px 0">' + new Date(h.date).toLocaleDateString("fr-FR") + " \u00b7 " + esc(h.txt) + "</div>";
      });
      html += "</div>";
    }
  } else {
    /* Classements (par serie ou generaux, jamais de melange coups/points) */
    if (f.kind === "match") {
      html += '<div class="card" style="margin-bottom:12px"><div class="player-sub">Championnat en ' + esc(f.label) + " : le r\u00e9sultat sportif est celui des duels du tableau (1 Up, 3&2\u2026). Consulte l\u2019onglet G\u00e9n\u00e9ral pour le tableau, les rencontres et les pronostics \u2014 aucun score brut, net ni point Stableford n\u2019est calcul\u00e9 ici.</div></div>";
      if (c.bracket) {
        var finM = c.bracket.rounds[c.bracket.rounds.length - 1][0];
        if (finM.winner) html += '<div class="card" style="margin-bottom:12px"><div class="card-title">\ud83c\udfc6 Vainqueur</div><div class="player-name" style="font-size:17px">' + esc(bracketPartName(c.bracket, finM.winner)) + "</div></div>";
      }
    } else if (hasSeries) {
      champSeriesOf(c).forEach(function (s) {
        var fs = serieFormula(c, s);
        html += sectionTitle("\ud83c\udfc1 " + s.name, fs.label + " \u00b7 index " + serieIntervalTxt(s));
        var rowsS = champStandings(c, { serieId: s.id });
        if (!rowsS.length) html += '<div class="card" style="margin-bottom:10px"><div class="player-sub">Aucune carte comptabilis\u00e9e dans cette s\u00e9rie.</div></div>';
        else html += champRowsHtml(c, rowsS, fs.metric);
        var evS = champEvolutionData(c, { serieId: s.id });
        if (evS.days.length >= 2) html += champEvoChartHtml(evS) + champEvoLegendHtml(evS);
      });
      html += '<p style="font-size:11.5px;color:var(--ink-faint);margin:10px 4px;line-height:1.5">Chaque s\u00e9rie poss\u00e8de son propre classement, calcul\u00e9 selon sa formule : les coups (Stroke Play) et les points (Stableford) ne sont jamais m\u00e9lang\u00e9s.</p>';
    } else {
      var metricG = f.metric;
      if (f.kind === "stroke") {
        var cat = CHAMP_CATS.some(function (x) { return x.key === uiState.champSort; }) ? uiState.champSort : "net";
        var catDef = CHAMP_CATS.filter(function (x) { return x.key === cat; })[0];
        html += '<div class="chips" style="margin:0 2px 12px">';
        CHAMP_CATS.forEach(function (cc2) {
          html += '<button class="chip' + (cat === cc2.key ? " active" : "") + '" data-action="champ-sort" data-v="' + cc2.key + '">' + cc2.label + "</button>";
        });
        html += "</div>";
        html += '<p style="font-size:11.5px;color:var(--ink-faint);margin:0 4px 10px;line-height:1.5">' + esc(catDef.note) + " R\u00e8gles identiques pour tous : seules les cartes en comp\u00e9tition compt\u00e9es dans ce championnat entrent dans les calculs.</p>";
        metricG = cat;
      } else {
        html += '<p style="font-size:11.5px;color:var(--ink-faint);margin:0 4px 10px;line-height:1.5">Classement aux points Stableford (' + esc(f.label) + ") : le plus haut total gagne. Seules les cartes en comp\u00e9tition compt\u00e9es dans ce championnat entrent dans les calculs.</p>";
      }
      var rows = champStandings(c);
      var isOwner = g && g.ownerId === state.me;
      if (!rows.length) {
        html += '<div class="card empty"><div class="e-ico">\ud83d\udcca</div><div class="e-title">Aucune carte comptabilis\u00e9e</div><div class="e-sub">' + (isOwner ? "Ajoute les cartes en comp\u00e9tition des membres depuis l\u2019onglet G\u00e9n\u00e9ral, ou laisse chaque joueur compter sa carte \u00e0 l\u2019enregistrement." : "Les cartes en comp\u00e9tition compt\u00e9es par les membres alimentent le classement selon la formule du championnat.") + "</div></div>";
      } else {
        html += champRowsHtml(c, rows, metricG);
      }
      if (f.kind === "stroke") html += '<p style="font-size:11.5px;color:var(--ink-faint);margin:10px 4px;line-height:1.5">Brut = total de coups \u00b7 Net = coups re\u00e7us d\u00e9duits (index + parcours) \u00b7 le meilleur total gagne.</p>';

      /* Evolution du classement, competition par competition (resultats reels uniquement) */
      var ev = champEvolutionData(c);
      html += sectionTitle("\ud83d\udcc8 \u00c9volution du classement", "");
      if (ev.days.length < 2) {
        html += '<div class="card" style="margin-bottom:12px"><div class="player-sub">L\u2019\u00e9volution du classement comp\u00e9tition par comp\u00e9tition appara\u00eetra ici d\u00e8s que <b>2 comp\u00e9titions</b> compt\u00e9es seront enregistr\u00e9es (' + ev.days.length + " pour le moment).</div></div>";
      } else {
        html += champEvoChartHtml(ev);
        html += champEvoLegendHtml(ev);
        html += '<div class="player-sub" style="margin:6px 4px 10px">Touche une courbe de la l\u00e9gende pour l\u2019afficher ou la masquer \u00b7 touche un point pour voir la comp\u00e9tition, la date, la position et le classement g\u00e9n\u00e9ral \u00e0 ce moment.</div>';
        html += champEvoInfoCardHtml(ev);
      }
    }
  }

  return html;
}

/* Modale de création de groupe */
function openGroupCreateModal() {
  var friends = state.friendIds.map(playerById).filter(Boolean);
  var html = '<div class="sheet-title">Créer un groupe</div><div class="form-grid">' +
    '<div class="field"><label>Nom du groupe</label><input id="grName" placeholder="Ex. Les Aiglons du dimanche"></div>';
  if (friends.length) {
    html += '<div class="field"><label>Inviter des partenaires</label>';
    friends.forEach(function (f) {
      html += '<label class="gr-row"><input type="checkbox" class="gr-chk" value="' + f.id + '">' + avatarHtml(f, "xs") + "<span>" + esc(f.name) + "</span></label>";
    });
    html += "</div>";
  }
  html += '<button class="btn btn-primary btn-lg btn-block" data-action="group-create-save">📨 Créer et inviter</button></div>';
  openModal(html);
}

/* Modale « Modifier le groupe » : nom + présentation (le logo garde son bouton dédié, les documents leur section) */
function openGroupRenameModal(g) {
  openModal('<div class="sheet-title">Modifier le groupe</div><div class="form-grid">' +
    '<div class="field"><label>Nom du groupe</label><input id="grRename" value="' + esc(g.name) + '"></div>' +
    '<div class="field"><label>Présentation / informations générales</label><textarea id="grDesc" rows="3">' + esc(g.desc || "") + "</textarea></div>" +
    '<button class="btn btn-primary btn-lg btn-block" data-action="group-rename-save" data-id="' + g.id + '">Enregistrer</button></div>');
}

/* Modale d'invitation complémentaire */
function openGroupInviteModal(g) {
  var friends = state.friendIds.map(playerById).filter(function (f) {
    return f && g.members.indexOf(f.id) === -1 && g.pending.indexOf(f.id) === -1;
  });
  if (!friends.length) { toast("Tous tes amis font déjà partie du groupe"); return; }
  var html = '<div class="sheet-title">Inviter dans ' + esc(g.name) + '</div><div class="form-grid">';
  friends.forEach(function (f) {
    html += '<label class="gr-row"><input type="checkbox" class="gr-chk2" value="' + f.id + '">' + avatarHtml(f, "xs") + "<span>" + esc(f.name) + "</span></label>";
  });
  html += '<button class="btn btn-primary btn-lg btn-block" data-action="group-invite-save" data-id="' + g.id + '">📨 Envoyer les invitations</button></div>';
  openModal(html);
}

/* Modale de création de championnat (paramètres essentiels, le reste est modifiable ensuite) */
/* ----- Assistant de creation de championnat : 7 etapes, formule obligatoire, recapitulatif ----- */
function champWizSteps() { return ["Nom", "Formule", "Param\u00e8tres", "Handicaps", "Dates", "Inscriptions", "R\u00e9capitulatif"]; }
function openChampCreateModal(g) {
  var end = new Date(Date.now() + 90 * 864e5);
  var endISO = end.getFullYear() + "-" + String(end.getMonth() + 1).padStart(2, "0") + "-" + String(end.getDate()).padStart(2, "0");
  uiState.champWiz = { step: 1, groupId: g.id, name: "", desc: "", formula: null, series: [], seriesMode: "fixe", idxMin: "", idxMax: "", start: todayISO(), end: endISO, courses: [], regMode: "ouvert", regValid: "auto", regOpen: "", regClose: "", regMax: "" };
  champWizDraw();
}
/* relit les champs visibles dans l'assistant avant toute navigation */
function champWizSync() {
  var wz = uiState.champWiz;
  if (!wz) return;
  var gv = function (id) { var e2 = document.getElementById(id); return e2 ? e2.value : null; };
  if (wz.step === 1) {
    var nm = gv("cwName"); if (nm !== null) wz.name = nm;
    var ds = gv("cwDesc"); if (ds !== null) wz.desc = ds;
  } else if (wz.step === 3) {
    var sm = gv("cwSeriesMode"); if (sm !== null) wz.seriesMode = sm;
    wz.series.forEach(function (sx, i) {
      var v;
      v = gv("cwSerName" + i); if (v !== null) sx.name = v;
      v = gv("cwSerMin" + i); if (v !== null) sx.idxMin = v;
      v = gv("cwSerMax" + i); if (v !== null) sx.idxMax = v;
      v = gv("cwSerForm" + i); if (v !== null) sx.formula = v;
    });
  } else if (wz.step === 4) {
    var mn = gv("cwIdxMin"); if (mn !== null) wz.idxMin = mn;
    var mx = gv("cwIdxMax"); if (mx !== null) wz.idxMax = mx;
  } else if (wz.step === 5) {
    var st = gv("cwStart"); if (st) wz.start = st;
    var en = gv("cwEnd"); if (en) wz.end = en;
    var cs = [];
    document.querySelectorAll(".cw-course").forEach(function (cb) { if (cb.checked) cs.push(cb.value); });
    wz.courses = cs;
  } else if (wz.step === 6) {
    var rm = gv("cwRegMode"); if (rm !== null) wz.regMode = rm;
    var rv = gv("cwRegValid"); if (rv !== null) wz.regValid = rv;
    var ro = gv("cwRegOpen"); if (ro !== null) wz.regOpen = ro;
    var rc = gv("cwRegClose"); if (rc !== null) wz.regClose = rc;
    var rx = gv("cwRegMax"); if (rx !== null) wz.regMax = rx;
  }
}
function cwRecapRow(k, v) { return '<div class="cw-rec-row"><span>' + esc(k) + "</span><b>" + esc(v) + "</b></div>"; }
function champWizDraw() {
  var wz = uiState.champWiz;
  if (!wz) return;
  var steps = champWizSteps();
  var html = '<div class="sheet-title">Cr\u00e9er un championnat</div>';
  html += '<div class="cw-steps">' + steps.map(function (s2, i) { return '<span class="cw-step' + (i + 1 === wz.step ? " on" : "") + '">' + (i + 1) + ". " + s2 + "</span>"; }).join("") + "</div>";
  html += '<div class="form-grid">';
  if (wz.step === 1) {
    html += '<div class="field"><label>Nom du championnat *</label><input id="cwName" value="' + esc(wz.name) + '" placeholder="Ex. Championnat annuel du groupe"></div>';
    html += '<div class="field"><label>Description</label><input id="cwDesc" value="' + esc(wz.desc) + '" placeholder="Ex. 5 cartes compt\u00e9es, tous pars"></div>';
  } else if (wz.step === 2) {
    html += '<div class="field"><label>Formule sportive * (obligatoire, d\u00e9finitive d\u00e8s la premi\u00e8re manche ou rencontre)</label><div class="chips">';
    FORMULAS.forEach(function (f) {
      html += '<button class="chip' + (wz.formula === f.key ? " active" : "") + '" data-action="champ-wiz-formula" data-v="' + f.key + '">' + f.label + "</button>";
    });
    html += "</div></div>";
    var fsel = formulaInfo(wz.formula);
    if (fsel) html += '<p class="player-sub" style="margin:0 4px 10px">' + esc(fsel.desc) + "</p>";
    else html += '<p class="player-sub" style="margin:0 4px 10px">La formule d\u00e9termine les r\u00e9sultats, les classements et les fonctionnalit\u00e9s : elle sera verrouill\u00e9e d\u00e8s le d\u00e9but de la premi\u00e8re manche ou rencontre, et aucun m\u00e9lange de formules n\u2019est possible au sein du championnat.</p>';
  } else if (wz.step === 3) {
    if (wz.formula === "match-indiv" || wz.formula === "match-foursome") {
      html += '<p class="player-sub" style="margin:0 4px 10px">' + (wz.formula === "match-foursome"
        ? "Rencontres entre \u00e9quipes de deux (une balle, coups altern\u00e9s). Inscription en duo ou individuelle avec association ult\u00e9rieure ; le tableau est g\u00e9n\u00e9r\u00e9 apr\u00e8s les inscriptions."
        : "Rencontres \u00e0 \u00e9limination directe entre joueurs. Le tableau est g\u00e9n\u00e9r\u00e9 apr\u00e8s les inscriptions (tirage au sort ou t\u00eates de s\u00e9rie) ; le r\u00e9sultat est celui du duel (1 Up, 3&2\u2026), sans statistique Stroke Play.") + "</p>";
    } else {
      html += '<p class="player-sub" style="margin:0 4px 10px">Ce championnat peut comprendre plusieurs comp\u00e9titions (parcours et dates diff\u00e9rents) : chacune respecte la formule du championnat et alimente le classement g\u00e9n\u00e9ral.</p>';
      html += '<div class="field"><label>Gestion des s\u00e9ries (facultatif \u2014 classements s\u00e9par\u00e9s par niveau d\u2019index)</label>';
      if (!wz.series.length) html += '<div class="player-sub" style="margin:4px 0">Aucune s\u00e9rie : un classement unique pour tous les participants.</div>';
      wz.series.forEach(function (sx, i) {
        html += '<div class="cw-ser-row"><div style="display:flex;gap:6px;align-items:center">' +
          '<input id="cwSerName' + i + '" value="' + esc(sx.name) + '" placeholder="Nom de la s\u00e9rie" style="flex:1">' +
          '<button class="tr-del" data-action="champ-wiz-serie-del" data-i="' + i + '" title="Supprimer la s\u00e9rie">\u2715</button></div>' +
          '<div style="display:flex;gap:6px;margin-top:6px">' +
          '<input type="number" id="cwSerMin' + i + '" value="' + (sx.idxMin === null || sx.idxMin === undefined ? "" : sx.idxMin) + '" placeholder="Index min" step="0.1" style="width:30%">' +
          '<input type="number" id="cwSerMax' + i + '" value="' + (sx.idxMax === null || sx.idxMax === undefined ? "" : sx.idxMax) + '" placeholder="Index max" step="0.1" style="width:30%">' +
          '<select id="cwSerForm' + i + '" style="flex:1">' +
          FORMULAS.filter(function (ff) { return ff.kind !== "match"; }).map(function (ff) { return '<option value="' + ff.key + '"' + (sx.formula === ff.key ? " selected" : "") + ">" + ff.label + "</option>"; }).join("") +
          "</select></div></div>";
      });
      html += '<button class="btn btn-ghost btn-sm" data-action="champ-wiz-serie-add">+ Ajouter une s\u00e9rie</button></div>';
      if (wz.series.length) {
        html += '<div class="field"><label>R\u00e8gle des s\u00e9ries</label><select id="cwSeriesMode">' +
          '<option value="fixe"' + (wz.seriesMode !== "reevalue" ? " selected" : "") + ">S\u00e9rie fixe sur toute la saison (index de r\u00e9f\u00e9rence \u00e0 l\u2019inscription)</option>" +
          '<option value="reevalue"' + (wz.seriesMode === "reevalue" ? " selected" : "") + ">S\u00e9rie r\u00e9\u00e9valu\u00e9e \u00e0 chaque comp\u00e9tition</option></select></div>";
      }
    }
  } else if (wz.step === 4) {
    html += '<div class="field"><label>Index minimum autoris\u00e9 (facultatif)</label><input type="number" id="cwIdxMin" step="0.1" value="' + (wz.idxMin || "") + '" placeholder="Ex. 4 \u2014 laisse vide pour ne pas limiter"></div>';
    html += '<div class="field"><label>Index maximum autoris\u00e9 (facultatif)</label><input type="number" id="cwIdxMax" step="0.1" value="' + (wz.idxMax || "") + '" placeholder="Ex. 24 \u2014 laisse vide pour ne pas limiter"></div>';
    html += '<p class="player-sub" style="margin:0 4px 10px">L\u2019\u00e9ligibilit\u00e9 est v\u00e9rifi\u00e9e \u00e0 l\u2019inscription : l\u2019index de r\u00e9f\u00e9rence du joueur est alors conserv\u00e9 dans l\u2019historique du championnat. Ces limites ne changent rien au calcul des coups re\u00e7us pendant la partie, qui suit les r\u00e8gles de la formule et du parcours.</p>';
  } else if (wz.step === 5) {
    html += '<div class="field"><label>D\u00e9but</label><input type="date" id="cwStart" value="' + wz.start + '"></div>';
    html += '<div class="field"><label>Fin</label><input type="date" id="cwEnd" value="' + wz.end + '"></div>';
    html += '<div class="field"><label>Parcours concern\u00e9s</label>' + getCourses().map(function (cc) {
      return '<label class="gr-row"><input type="checkbox" class="cw-course" value="' + cc.id + '"' + (wz.courses.indexOf(cc.id) !== -1 ? " checked" : "") + ">\u26f3 " + esc(cc.name) + "</label>";
    }).join("") + "</div>";
  } else if (wz.step === 6) {
    html += '<div class="field"><label>Inscriptions</label><select id="cwRegMode"><option value="ouvert"' + (wz.regMode !== "invitation" ? " selected" : "") + '>Ouvertes \u00e0 tous les membres</option><option value="invitation"' + (wz.regMode === "invitation" ? " selected" : "") + '>Sur invitation (administrateur)</option></select></div>';
    html += '<div class="field"><label>Validation des inscriptions</label><select id="cwRegValid"><option value="auto"' + (wz.regValid !== "manuel" ? " selected" : "") + '>Automatique</option><option value="manuel"' + (wz.regValid === "manuel" ? " selected" : "") + '>Manuelle (l\u2019admin valide)</option></select></div>';
    html += '<div class="field"><label>Ouverture des inscriptions (facultatif)</label><input type="date" id="cwRegOpen" value="' + wz.regOpen + '"></div>';
    html += '<div class="field"><label>Cl\u00f4ture des inscriptions (facultatif)</label><input type="date" id="cwRegClose" value="' + wz.regClose + '"></div>';
    html += '<div class="field"><label>Nombre maximal de participants (vide = illimit\u00e9)</label><input type="number" id="cwRegMax" min="0" max="128" value="' + wz.regMax + '"></div>';
  } else {
    var fw2 = formulaInfo(wz.formula);
    html += '<div class="field"><label>R\u00e9capitulatif avant cr\u00e9ation</label><div class="cw-recap">' +
      cwRecapRow("Nom", wz.name) +
      cwRecapRow("Description", wz.desc || "\u2014") +
      cwRecapRow("Formule", fw2 ? fw2.label : "\u2014") +
      cwRecapRow("S\u00e9ries", wz.series.length
        ? wz.series.map(function (sx) { return sx.name + " (" + (sx.idxMin === "" || sx.idxMin === null ? "sans min" : "\u2265 " + sx.idxMin) + ", " + (sx.idxMax === "" || sx.idxMax === null ? "sans max" : "\u2264 " + sx.idxMax) + ", " + ((formulaInfo(sx.formula) || {}).label || "?") + ")"; }).join(" \u00b7 ") + " \u00b7 r\u00e8gle : " + (wz.seriesMode === "reevalue" ? "r\u00e9\u00e9valu\u00e9e \u00e0 chaque comp\u00e9tition" : "fixe")
        : "aucune (classement unique)") +
      cwRecapRow("Index autoris\u00e9s", (wz.idxMin ? "\u2265 " + wz.idxMin : "sans minimum") + " \u00b7 " + (wz.idxMax ? "\u2264 " + wz.idxMax : "sans maximum")) +
      cwRecapRow("Dates", wz.start + " \u2192 " + wz.end) +
      cwRecapRow("Parcours", wz.courses.length ? wz.courses.map(function (cid) { var cc = courseById(cid); return cc ? cc.name : cid; }).join(" \u00b7 ") : "\u2014") +
      cwRecapRow("Inscriptions", (wz.regMode === "invitation" ? "sur invitation" : "ouvertes \u00e0 tous") + ", validation " + (wz.regValid === "manuel" ? "manuelle" : "automatique") + (Number(wz.regMax) > 0 ? ", max " + wz.regMax : "")) +
      "</div></div>";
    html += '<button class="btn btn-primary btn-lg btn-block" data-action="champ-wiz-create">\ud83c\udfc6 Cr\u00e9er le championnat</button></div>';
    openModal(html);
    return;
  }
  html += '<div class="actions-row" style="margin-top:10px">' +
    (wz.step > 1 ? '<button class="btn btn-ghost" data-action="champ-wiz-back">Retour</button>' : "") +
    '<button class="btn btn-primary" data-action="champ-wiz-next">Continuer</button></div></div>';
  openModal(html);
}
function champWizCreate() {
  var wz = uiState.champWiz;
  if (!wz) return;
  if (!wz.name || !String(wz.name).trim()) { toast("Donne un nom \u00e0 ton championnat"); wz.step = 1; champWizDraw(); return; }
  var f = formulaInfo(wz.formula);
  if (!f) { toast("Choisis la formule sportive (\u00e9tape 2)"); wz.step = 2; champWizDraw(); return; }
  if (wz.idxMin !== "" && wz.idxMin !== null && wz.idxMax !== "" && wz.idxMax !== null && Number(wz.idxMin) > Number(wz.idxMax)) { toast("L\u2019index minimum doit \u00eatre inf\u00e9rieur au maximum"); wz.step = 4; champWizDraw(); return; }
  var serieChk = { series: wz.series.map(function (sx, i) { return { id: i, order: i, idxMin: sx.idxMin === "" || sx.idxMin === null ? null : Number(sx.idxMin), idxMax: sx.idxMax === "" || sx.idxMax === null ? null : Number(sx.idxMax) }; }) };
  if (seriesOverlap(serieChk)) { toast("Les intervalles de s\u00e9ries se chevauchent"); wz.step = 3; champWizDraw(); return; }
  var sTs = wz.start ? new Date(wz.start + "T00:00").getTime() : Date.now();
  var eTs = wz.end ? new Date(wz.end + "T23:59").getTime() : sTs + 90 * 864e5;
  if (eTs < sTs) { toast("La fin doit \u00eatre apr\u00e8s le d\u00e9but"); wz.step = 5; champWizDraw(); return; }
  state.champs.unshift({
    id: uid("ch"), groupId: wz.groupId, name: String(wz.name).trim(), start: sTs, end: eTs,
    desc: wz.desc || "", format: f.label, formula: f.key, formulaLocked: false,
    rules: "", courses: wz.courses.slice(),
    idxMin: wz.idxMin === "" || wz.idxMin === null ? null : Number(wz.idxMin),
    idxMax: wz.idxMax === "" || wz.idxMax === null ? null : Number(wz.idxMax),
    series: wz.series.map(function (sx, i) {
      return { id: uid("sr"), name: sx.name || "S\u00e9rie " + (i + 1), idxMin: sx.idxMin === "" || sx.idxMin === null ? null : Number(sx.idxMin), idxMax: sx.idxMax === "" || sx.idxMax === null ? null : Number(sx.idxMax), formula: sx.formula || f.key, order: i };
    }),
    seriesMode: wz.series.length ? (wz.seriesMode === "reevalue" ? "reevalue" : "fixe") : "fixe",
    seriesHistory: [], comps: [],
    status: "inscriptions", regMode: wz.regMode || "ouvert", regValid: wz.regValid || "auto",
    regOpen: wz.regOpen ? new Date(wz.regOpen + "T00:00").getTime() : null,
    regClose: wz.regClose ? new Date(wz.regClose + "T23:59").getTime() : null,
    regMax: Math.max(0, Number(wz.regMax) || 0), regs: [], bracket: null,
  });
  saveState();
  uiState.champWiz = null;
  closeModal();
  toast("Championnat cr\u00e9\u00e9 \ud83c\udfc6 \u2014 formule : " + f.label);
  render();
}

/* Modale de modification des paramètres (administrateur) */
function openChampEditModal(c) {
  var g = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
  var courses = getCourses();
  var fCur = champFormula(c);
  var lockF = champFormulaLocked(c);
  var dISO = function (ts) { if (!ts) return ""; var d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var html = '<div class="sheet-title">Modifier le championnat</div><div class="form-grid">' +
    '<div class="field"><label>Nom</label><input id="ceName" value="' + esc(c.name) + '"></div>' +
    '<div class="field"><label>Description</label><input id="ceDesc" value="' + esc(c.desc || "") + '"></div>' +
    (lockF
      ? '<div class="field"><label>Formule sportive</label><div class="player-sub">' + esc(fCur.label) + " \ud83d\udd12 verrouill\u00e9e \u2014 le championnat a commenc\u00e9, aucun administrateur ne peut changer la formule.</div></div>"
      : '<div class="field"><label>Formule sportive</label><select id="ceFormula">' +
        FORMULAS.map(function (ff) { return '<option value="' + ff.key + '"' + (fCur.key === ff.key ? " selected" : "") + ">" + ff.label + "</option>"; }).join("") + "</select></div>") +
    '<div class="field"><label>Index minimum autoris\u00e9 (facultatif)</label><input type="number" id="ceIdxMin" step="0.1" value="' + (c.idxMin !== null && c.idxMin !== undefined ? c.idxMin : "") + '"></div>' +
    '<div class="field"><label>Index maximum autoris\u00e9 (facultatif)</label><input type="number" id="ceIdxMax" step="0.1" value="' + (c.idxMax !== null && c.idxMax !== undefined ? c.idxMax : "") + '"></div>' +
    ((c.series || []).length
      ? '<div class="field"><label>R\u00e8gle des s\u00e9ries</label><select id="ceSeriesMode"' + (champStarted(c) ? " disabled" : "") + '>' +
        '<option value="fixe"' + (c.seriesMode !== "reevalue" ? " selected" : "") + '>S\u00e9rie fixe sur toute la saison</option>' +
        '<option value="reevalue"' + (c.seriesMode === "reevalue" ? " selected" : "") + '>R\u00e9\u00e9valu\u00e9e \u00e0 chaque comp\u00e9tition</option></select>' +
        (champStarted(c) ? '<div class="player-sub">Verrouill\u00e9e depuis le d\u00e9but du championnat.</div>' : "") + "</div>"
      : "") +
    '<div class="field"><label>Début</label><input type="date" id="ceStart" value="' + dISO(c.start) + '"></div>' +
    '<div class="field"><label>Fin</label><input type="date" id="ceEnd" value="' + dISO(c.end) + '"></div>' +
    '<div class="field"><label>Statut</label><select id="ceStatus">' +
    CHAMP_STATUS.map(function (st) { return '<option value="' + st.key + '"' + (c.status === st.key ? " selected" : "") + ">" + st.label + "</option>"; }).join("") + "</select></div>" +
    '<div class="field"><label>Parcours concernés</label>' +
    courses.map(function (cc) { return '<label class="gr-row"><input type="checkbox" class="ce-course" value="' + cc.id + '"' + ((c.courses || []).indexOf(cc.id) !== -1 ? " checked" : "") + ">⛳ " + esc(cc.name) + "</label>"; }).join("") + "</div>" +
    '<div class="field"><label>Règlement et informations</label><textarea id="ceRules" rows="3" placeholder="Ex. départ canon 8h30, 5 cartes comptées…">' + esc(c.rules || "") + "</textarea></div>" +
    '<div class="field"><label>Inscriptions</label><select id="ceRegMode">' +
    '<option value="ouvert"' + (c.regMode !== "invitation" ? " selected" : "") + '>Ouvertes à tous les membres</option>' +
    '<option value="invitation"' + (c.regMode === "invitation" ? " selected" : "") + '>Sur invitation (administrateur)</option></select></div>' +
    '<div class="field"><label>Validation</label><select id="ceRegValid">' +
    '<option value="auto"' + (c.regValid !== "manuel" ? " selected" : "") + '>Automatique</option>' +
    '<option value="manuel"' + (c.regValid === "manuel" ? " selected" : "") + '>Manuelle</option></select></div>' +
    '<div class="field"><label>Ouverture des inscriptions (facultatif)</label><input type="date" id="ceRegOpen" value="' + dISO(c.regOpen) + '"></div>' +
    '<div class="field"><label>Clôture des inscriptions (facultatif)</label><input type="date" id="ceRegClose" value="' + dISO(c.regClose) + '"></div>' +
    '<div class="field"><label>Nombre maximal de participants (0 = illimité)</label><input type="number" id="ceRegMax" min="0" max="128" value="' + (c.regMax || 0) + '"></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="champ-edit-save" data-id="' + c.id + '">Enregistrer</button></div>';
  openModal(html);
}

/* Modale de creation de competition (formule du championnat, non modifiable) */
function openCompModal(c) {
  if (champFormula(c).kind === "match") { toast("Un championnat Match Play organise des rencontres, pas des comp\u00e9titions de cartes"); return; }
  var courses = getCourses();
  var html = '<div class="sheet-title">Nouvelle comp\u00e9tition</div><div class="form-grid">' +
    '<div class="field"><label>Nom de la comp\u00e9tition *</label><input id="cpName" placeholder="Ex. Troph\u00e9e de printemps"></div>' +
    '<div class="field"><label>Date</label><input type="date" id="cpDate" value="' + todayISO() + '"></div>' +
    '<div class="field"><label>Parcours</label><select id="cpCourse"><option value="">\u2014</option>' + courses.map(function (cc) { return '<option value="' + cc.id + '">' + esc(cc.name) + "</option>"; }).join("") + "</select></div>" +
    '<div class="field"><label>Commentaire (facultatif)</label><input id="cpNote" placeholder="Ex. d\u00e9part canon 8h30"></div>' +
    '<p class="player-sub" style="margin:0 4px 10px">Formule : ' + esc(champFormula(c).label) + " (celle du championnat, non modifiable). Les cartes rattach\u00e9es \u00e0 cette comp\u00e9tition alimentent son classement puis le classement g\u00e9n\u00e9ral.</p>" +
    '<button class="btn btn-primary btn-lg btn-block" data-action="comp-add-save" data-id="' + c.id + '">Ajouter la comp\u00e9tition</button></div>';
  openModal(html);
}

/* Modale de creation / modification de serie */
function openSerieModal(c, s) {
  if (champFormula(c).kind === "match") { toast("Les s\u00e9ries ne s\u2019appliquent pas aux championnats Match Play"); return; }
  var isEdit = !!s;
  var started = champStarted(c);
  var html = '<div class="sheet-title">' + (isEdit ? "Modifier la s\u00e9rie" : "Nouvelle s\u00e9rie") + '</div><div class="form-grid">' +
    '<div class="field"><label>Nom de la s\u00e9rie *</label><input id="seName" value="' + esc(s ? s.name : "") + '" placeholder="Ex. 1re s\u00e9rie"></div>' +
    '<div class="field"><label>Index minimum (vide = aucun)</label><input type="number" id="seIdxMin" step="0.1" value="' + (s && s.idxMin !== null && s.idxMin !== undefined ? s.idxMin : "") + '"></div>' +
    '<div class="field"><label>Index maximum (vide = aucun)</label><input type="number" id="seIdxMax" step="0.1" value="' + (s && s.idxMax !== null && s.idxMax !== undefined ? s.idxMax : "") + '"></div>' +
    '<div class="field"><label>Formule de la s\u00e9rie</label><select id="seForm"' + (started ? " disabled" : "") + '>' +
    FORMULAS.filter(function (ff) { return ff.kind !== "match"; }).map(function (ff) {
      return '<option value="' + ff.key + '"' + ((s ? s.formula : champFormula(c).key) === ff.key ? " selected" : "") + ">" + ff.label + "</option>";
    }).join("") + "</select></div>" +
    (started
      ? '<div class="field"><label>Justification * (championnat commenc\u00e9 \u2014 correction exceptionnelle conserv\u00e9e dans l\u2019historique)</label><textarea id="seJustif" rows="2" placeholder="Ex. erreur de saisie valid\u00e9e par le comit\u00e9"></textarea></div>' +
        '<p class="player-sub" style="margin:0 4px 10px">La formule d\u2019une s\u00e9rie commenc\u00e9e ne peut plus \u00eatre chang\u00e9e ; seuls le nom et les limites d\u2019index peuvent \u00eatre corrig\u00e9s, avec justification.</p>'
      : "") +
    '<button class="btn btn-primary btn-lg btn-block" data-action="serie-save" data-id="' + c.id + '"' + (isEdit ? ' data-sid="' + s.id + '"' : "") + ">" + (isEdit ? "Enregistrer" : "Ajouter la s\u00e9rie") + "</button></div>";
  openModal(html);
}

/* Modale de reaffectation manuelle d'un joueur vers une autre serie (tracee) */
function openReassignModal(c, pid) {
  var p = playerById(pid);
  var rg = champRegOf(c, pid);
  if (!p || !rg) return;
  var html = '<div class="sheet-title">R\u00e9affecter ' + esc(p.name) + '</div><div class="form-grid">' +
    '<div class="field"><label>S\u00e9rie actuelle</label><div class="player-sub">' + esc((serieById(c, rg.serieId) || {}).name || "aucune") +
    " \u00b7 index de r\u00e9f\u00e9rence : " + (rg.idxRef !== null && rg.idxRef !== undefined ? Number(rg.idxRef).toFixed(1) : p.index.toFixed(1)) + "</div></div>" +
    '<div class="field"><label>Nouvelle s\u00e9rie</label><select id="raSerie">' + champSeriesOf(c).map(function (s) {
      return '<option value="' + s.id + '"' + (rg.serieId === s.id ? " selected" : "") + ">" + esc(s.name) + " (" + esc(serieIntervalTxt(s)) + ")</option>";
    }).join("") + "</select></div>" +
    '<div class="field"><label>Justification * (conserv\u00e9e dans l\u2019historique du championnat)</label><input id="raNote" placeholder="Ex. sur d\u00e9cision du comit\u00e9"></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="serie-reassign-save" data-id="' + c.id + '" data-pid="' + pid + '">R\u00e9affecter</button></div>';
  openModal(html);
}

/* Modale d'inscription en duo (Foursome) */
function openDuoModal(c) {
  var g = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
  if (!g) return;
  var cands = g.members.filter(function (id) { return id !== state.me && !champRegOf(c, id) && champEligibility(c, playerById(id)) === "ok"; });
  var html = '<div class="sheet-title">Inscription en duo (Foursome)</div><div class="form-grid">' +
    '<div class="field"><label>Choisis ton partenaire</label>' + (cands.length
      ? '<select id="duoPartner">' + cands.map(function (id) { var p = playerById(id); return '<option value="' + id + '">' + esc(p ? p.name : id) + " \u00b7 index " + (p ? p.index.toFixed(1) : "?") + "</option>"; }).join("") + "</select>"
      : '<div class="player-sub">Aucun membre \u00e9ligible disponible pour un duo.</div>') + "</div>" +
    '<p class="player-sub" style="margin:0 4px 10px">Vous serez inscrits ensemble et reli\u00e9s dans la m\u00eame \u00e9quipe ; l\u2019index de r\u00e9f\u00e9rence de chacun est conserv\u00e9. Un joueur seul peut aussi s\u2019inscrire individuellement et \u00eatre associ\u00e9 plus tard \u00e0 un partenaire par l\u2019administrateur.</p>' +
    (cands.length ? '<button class="btn btn-primary btn-lg btn-block" data-action="reg-join-duo">S\u2019inscrire en duo</button>' : "") + "</div>";
  openModal(html);
}

/* Modale de création du tableau Match Play */
function openBracketCreateModal(c, g) {
  uiState.bracketKind = "indiv";
  uiState.bracketProtect = false;
  var ins = champRegPlayers(c);
  var pool = ins.length ? ins : g.members.slice();
  var dISO = function (ts) { var d = new Date(ts || c.end); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var html = '<div class="sheet-title">Créer le tableau Match Play</div><div class="form-grid">' +
    '<div class="field"><label>Format du tableau</label><div class="chips">' +
    '<button class="chip active" data-action="bracket-kind" data-v="indiv">Individuel</button>' +
    '<button class="chip" data-action="bracket-kind" data-v="foursome">Foursome (équipes de 2)</button></div></div>' +
    '<div id="btIndiv"><div class="field"><label>Participants (' + pool.length + ')</label>' +
    pool.map(function (pid) {
      var p = playerById(pid);
      return '<label class="gr-row"><input type="checkbox" class="bt-chk" value="' + pid + '" checked>' + avatarHtml(p, "xs") + "<span>" + esc(p ? p.name : "?") + "</span></label>";
    }).join("") + "</div></div>" +
    '<div id="btTeams" style="display:none">' +
    '<div class="field"><label>Équipes (2 joueurs par équipe)</label><div id="btTeamRows"></div>' +
    '<button class="btn btn-ghost btn-sm" style="margin-top:6px" data-action="bracket-team-row-add">+ Ajouter une équipe</button></div></div>' +
    '<div class="field"><label>Tirage</label><div class="chips">' +
    '<button class="chip" data-action="bracket-protect" data-v="0">🎲 Tirage au sort</button>' +
    '<button class="chip" data-action="bracket-protect" data-v="1">🛡️ Têtes de série protégées</button></div></div>' +
    '<div class="field"><label>Clôture des pronostics anonymes</label><input type="date" id="btDeadline" value="' + dISO(c.end) + '"></div>' +
    '<p class="player-sub" style="margin:0 4px 10px">Les exemptions (byes) qualifient directement sans compter comme une victoire. Un pronostic anonyme est créé pour chaque match ; les membres du groupe peuvent participer, conflit d\u2019intérêts exclu pour les joueurs du match.</p>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="bracket-create-save">🏁 Générer le tableau</button></div>';
  openModal(html);
  bracketTeamRowAdd(); bracketTeamRowAdd();
}
function bracketTeamRowAdd() {
  var g = state.groups.filter(function (x) { return x.id === uiState.groupView; })[0];
  if (!g) return;
  var opts = function (cls) {
    return '<option value="">— joueur —</option>' + g.members.map(function (pid) {
      var p = playerById(pid);
      return '<option value="' + pid + '">' + esc(p ? p.name : "?") + "</option>";
    }).join("");
  };
  var div = document.getElementById("btTeamRows");
  if (!div) return;
  var row = document.createElement("div");
  row.className = "bt-row";
  row.innerHTML = '<div class="bt-row-2"><select class="bt-a">' + opts() + '</select><span> / </span><select class="bt-b">' + opts() + "</select>" +
    '<button class="tr-del" data-action="bracket-team-row-del" title="Retirer">✕</button></div>';
  div.appendChild(row);
}

/* Modale de saisie / correction d'un résultat de match */
function openMatchResultModal(c, mid) {
  var f = bracketFindMatch(c, mid);
  if (!f || !f.m.a || !f.m.b) return;
  var m = f.m, b = c.bracket;
  uiState.mpWinner = m.res && m.res.winner ? m.res.winner : null;
  var curScore = m.res && m.res.label && !m.res.bye ? m.res.label : "1 Up";
  openModal('<div class="sheet-title">Résultat · ' + bracketRoundLabel(b.rounds[f.r].length) + '</div><div class="form-grid">' +
    '<div class="field"><label>Vainqueur</label><div class="chips" id="mpWinners">' +
    '<button class="chip' + (uiState.mpWinner === m.a ? " active" : "") + '" data-action="bracket-res-winner" data-v="' + m.a + '">' + esc(bracketPartName(b, m.a)) + "</button>" +
    '<button class="chip' + (uiState.mpWinner === m.b ? " active" : "") + '" data-action="bracket-res-winner" data-v="' + m.b + '">' + esc(bracketPartName(b, m.b)) + "</button></div></div>" +
    '<div class="field"><label>Score (Match Play)</label><select id="mpScore">' +
    MP_SCORES.map(function (sc) { return '<option value="' + esc(sc) + '"' + (sc === curScore ? " selected" : "") + ">" + esc(sc) + "</option>"; }).join("") + "</select></div>" +
    (m.res && !m.res.bye ? '<p class="player-sub" style="margin:0 4px 10px">Correction : les tours suivants et les pronostics sont recalculés, l\u2019historique conserve la trace.</p>' : "") +
    '<button class="btn btn-primary btn-lg btn-block" data-action="bracket-res-save" data-id="' + mid + '">Valider le résultat</button></div>');
}

/* Modale d'événement du calendrier */
function openEventModal(g, ev, defaultChampId) {
  var courses = getCourses();
  var champs = state.champs.filter(function (x) { return x.groupId === g.id; });
  var dISO = function (ts) { if (!ts) return todayISO(); var d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  uiState.eventEditId = ev ? ev.id : null;
  openModal('<div class="sheet-title">' + (ev ? "Modifier l'événement" : "Nouvel événement") + '</div><div class="form-grid">' +
    '<div class="field"><label>Nom de l\u2019événement</label><input id="evName" value="' + (ev ? esc(ev.name) : "") + '" placeholder="Ex. Sortie du dimanche"></div>' +
    '<div class="field"><label>Date</label><input type="date" id="evDate" value="' + dISO(ev ? ev.date : null) + '"></div>' +
    '<div class="field"><label>Heure</label><input type="time" id="evTime" value="' + (ev && ev.time ? esc(ev.time) : "09:00") + '"></div>' +
    '<div class="field"><label>Parcours</label><select id="evCourse"><option value="">— aucun —</option>' +
    courses.map(function (cc) { return '<option value="' + cc.id + '"' + (ev && ev.courseId === cc.id ? " selected" : "") + ">" + esc(cc.name) + "</option>"; }).join("") + "</select></div>" +
    '<div class="field"><label>Formule de jeu</label><input id="evFormat" value="' + (ev ? esc(ev.format || "") : "") + '" placeholder="Ex. Stableford · Scramble · Match play"></div>' +
    '<div class="field"><label>Description / commentaires</label><textarea id="evDesc" rows="2">' + (ev ? esc(ev.desc || "") : "") + "</textarea></div>" +
    '<div class="field"><label>Associer à un championnat (facultatif)</label><select id="evChamp"><option value="">— événement indépendant —</option>' +
    champs.map(function (cc) { return '<option value="' + cc.id + '"' + ((ev ? ev.champId === cc.id : defaultChampId === cc.id) ? " selected" : "") + ">" + esc(cc.name) + "</option>"; }).join("") + "</select></div>" +
    '<button class="btn btn-primary btn-lg btn-block" data-action="event-save" data-id="' + g.id + '">' + (ev ? "Enregistrer" : "📅 Créer l'événement") + "</button></div>");
}

/* Modale document (PDF / JPEG / PNG) */
function openDocModal(g, kind, refId, editDoc) {
  uiState.docTmp = null;
  uiState.docEditId = editDoc ? editDoc.id : null;
  openModal('<div class="sheet-title">' + (editDoc ? "Remplacer le document" : "Ajouter un document") + '</div><div class="form-grid">' +
    '<div class="field"><label>Fichier (PDF, JPEG ou PNG · max ' + docSizeTxt(DOC_LIMIT) + ')</label>' +
    '<input type="file" id="docFile" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png">' +
    (editDoc ? '<div class="player-sub">Fichier actuel : ' + esc(editDoc.name) + "</div>" : "") + "</div>" +
    '<div class="field"><label>Commentaire</label><input id="docComment" value="' + (editDoc ? esc(editDoc.comment || "") : "") + '" placeholder="Ex. Règlement 2026"></div>' +
    '<button class="btn btn-primary btn-lg btn-block" data-action="doc-save" data-kind="' + kind + '" data-ref="' + refId + '">' + (editDoc ? "↻ Remplacer" : "Enregistrer le document") + "</button></div>");
}

/* Modale logo du groupe */
function openLogoModal(g) {
  uiState.logoTmp = null;
  openModal('<div class="sheet-title">Logo du groupe</div><div class="form-grid">' +
    '<div class="field"><label>Image (JPEG, PNG, WebP · recadrée en carré 200×200)</label>' +
    '<input type="file" id="logoFile" accept="image/jpeg,image/png,image/webp">' +
    (g.logo ? '<div class="player-sub">Un logo existe déjà ; il sera remplacé.</div>' : '<div class="player-sub">Sans logo, un pictogramme par défaut est affiché.</div>') + "</div>" +
    '<button class="btn btn-primary btn-lg btn-block" data-action="group-logo-save" data-id="' + g.id + '">Enregistrer le logo</button></div>');
}

/* Modale : ajouter des membres aux inscrits (administrateur) */
function openRegAddModal(c, g) {
  var notIn = g.members.filter(function (pid) { return !champRegOf(c, pid); });
  if (!notIn.length) { toast("Tous les membres sont déjà inscrits ou en attente"); return; }
  openModal('<div class="sheet-title">Ajouter des inscrits</div><div class="form-grid">' +
    notIn.map(function (pid) {
      var p = playerById(pid);
      return '<label class="gr-row"><input type="checkbox" class="ra-chk" value="' + pid + '">' + avatarHtml(p, "xs") + "<span>" + esc(p ? p.name : "?") + "</span></label>";
    }).join("") +
    '<button class="btn btn-primary btn-lg btn-block" data-action="reg-add-save">Inscrire</button></div>');
}

/* Contenu de l'onglet Classement (Carnet et onglet Groupes) */
function viewClassementHtml() {
  var html = rankCatsHtml();
  /* Sélecteur de championnat : consulter un classement sans quitter la rubrique */
  var myChamps = (state.champs || []).filter(function (c) {
    var g = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
    return g && (g.members.indexOf(state.me) !== -1 || g.ownerId === state.me);
  });
  if (myChamps.length) {
    if (!uiState.classementChamp || !myChamps.some(function (c) { return c.id === uiState.classementChamp; })) uiState.classementChamp = myChamps[0].id;
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🏆 Classement de championnat</div>' +
      '<select id="classementChamp" class="filter-select" style="width:100%;margin-bottom:8px">' +
      myChamps.map(function (c) { return '<option value="' + c.id + '"' + (uiState.classementChamp === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") +
      "</select>";
    var cSel = myChamps.filter(function (c) { return c.id === uiState.classementChamp; })[0];
    if (uiState.classementChamp === "@none@") {
      html += '<div class="player-sub">Sélectionne un championnat pour afficher son classement.</div>';
    } else {
      var rowsC = champStandings(cSel);
      if (!rowsC.length) {
        html += '<div class="player-sub">Aucune carte comptabilisée pour l’instant dans ce championnat.</div>';
      } else {
        html += '<div class="card list-card" style="margin:0 0 8px">';
        var ordC = ["first", "second", "third"];
        rowsC.forEach(function (row, i) {
          html += '<div class="rank-row ' + (i < 3 ? ordC[i] : "") + ' clickable" data-action="player-open" data-id="' + row.player.id + '">' +
            '<div class="rank-num">' + (i + 1) + "</div>" +
            avatarHtml(row.player, "sm") +
            '<div class="player-who"><div class="player-name">' + esc(row.player.name) + (row.player.id === state.me ? ' <span class="pill comp">toi</span>' : "") + "</div>" +
            '<div class="player-sub">' + row.n + " carte" + (row.n > 1 ? "s" : "") + "</div></div>" +
            '<div class="rank-pts">' + champCatTxt(row, "net") + " <small>net</small></div></div>";
        });
        html += "</div>";
      }
      html += '<div class="player-sub" style="margin-bottom:2px">Classement Net · détail complet, brut et autres catégories dans l’onglet <b>Groupes</b> › ' + esc(cSel.name) + ".</div>";
    }
    html += "</div>";
  } else {
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🏆 Classements de championnat</div><div class="player-sub">Tu ne participes à aucun championnat pour le moment. Crée un groupe dans l’onglet <b>Groupes</b>, lance un championnat, et ton classement apparaîtra ici automatiquement.</div></div>';
  }
  if (uiState.rankCat === "points") {
    var rows = leaderboard();
    html += '<div class="card list-card">';
    if (!rows.length) html += '<div class="empty">Aucun joueur</div>';
    var order = ["first", "second", "third"];
    rows.forEach(function (row, i) {
      html += '<div class="rank-row ' + (i < 3 ? order[i] : "") + ' clickable" data-action="player-open" data-id="' + row.player.id + '">' +
        '<div class="rank-num">' + (i + 1) + "</div>" +
        avatarHtml(row.player, "sm") +
        '<div class="player-who"><div class="player-name">' + esc(row.player.name) + (row.player.isPro ? ' <span class="pro-badge">PRO</span>' : "") + (row.player.id === state.me ? ' <span class="pill comp">toi</span>' : "") + '</div>' +
        '<div class="player-sub">Index ' + row.player.index.toFixed(1) + " · " + row.rounds + " partie" + (row.rounds > 1 ? "s" : "") + "</div></div>" +
        '<div class="rank-pts">' + row.points + " <small>pts</small></div></div>";
    });
    html += '</div><p style="font-size:11.5px;color:var(--ink-faint);margin:10px 4px;line-height:1.5">Compétition = points Stableford · Amical = 1 pt · Match-play gagné = 3 pts</p>';
  } else {
    var rrows = rankRowsFor(uiState.rankCat);
    html += '<div class="card list-card">';
    if (!rrows.length) html += '<div class="empty">Pas encore de données pour cette catégorie</div>';
    var order2 = ["first", "second", "third"];
    rrows.forEach(function (row, i) {
      html += '<div class="rank-row ' + (i < 3 ? order2[i] : "") + ' clickable" data-action="player-open" data-id="' + row.player.id + '">' +
        '<div class="rank-num">' + (i + 1) + "</div>" +
        avatarHtml(row.player, "sm") +
        '<div class="player-who"><div class="player-name">' + esc(row.player.name) + (row.player.id === state.me ? ' <span class="pill comp">toi</span>' : "") + "</div>" +
        '<div class="player-sub">' + esc(row.sub) + "</div></div>" +
        '<div class="rank-pts">' + rankValTxt(uiState.rankCat, row.val) + "</div></div>";
    });
    html += "</div>" + rankCatNote(uiState.rankCat);
  }
  return html;
}

/* Nouvel onglet principal Groupes : gestion des groupes et classements */
function viewGroupsPage() {
  if (uiState.groupsPageTab === undefined) uiState.groupsPageTab = "groupes";
  var html = '<div class="hello"><h1>Groupes</h1><p>Tes groupes, championnats et classements</p></div>';
  html += '<div class="segments">' +
    '<button class="segment ' + (uiState.groupsPageTab !== "classement" ? "active" : "") + '" data-action="groups-page" data-v="groupes">👥 Groupes</button>' +
    '<button class="segment ' + (uiState.groupsPageTab === "classement" ? "active" : "") + '" data-action="groups-page" data-v="classement">🏆 Classement</button>' +
    "</div>";
  if (uiState.groupsPageTab === "classement") return html + viewClassementHtml();
  if (uiState.champId) return html + viewChampDetail();
  if (uiState.groupView) return html + viewGroupDetail();
  return html + viewGroups();
}

function viewStats() {
  var html = '<div class="hello"><h1>Statistiques</h1><p>Ton centre de performance</p></div>';
  html += '<div class="segments">' +
    '<button class="segment ' + (uiState.statsTab === "cartes" ? "active" : "") + '" data-action="stats-tab" data-tab="cartes">Cartes</button>' +
    '<button class="segment ' + (uiState.statsTab === "stats" ? "active" : "") + '" data-action="stats-tab" data-tab="stats">Statistiques</button>' +
    "</div>";

  if (uiState.statsTab === "cartes") {
    var myCards = state.rounds.filter(function (r) { return r.userId === state.me; });
    if (!state.folders) state.folders = [];
    if (uiState.folderFilter === undefined) uiState.folderFilter = "all";
    if (uiState.folderFilter !== "all") {
      myCards = myCards.filter(function (r) { return uiState.folderFilter === "none" ? !r.folderId : r.folderId === uiState.folderFilter; });
    }
    html += '<div class="chips" style="margin:0 4px 12px"><button class="chip' + (uiState.folderFilter === "all" ? " active" : "") + '" data-action="folder-filter" data-v="all">Toutes</button>' +
      state.folders.map(function (fd) {
        return '<button class="chip' + (uiState.folderFilter === fd.id ? " active" : "") + '" data-action="folder-filter" data-v="' + fd.id + '">📁 ' + esc(fd.name) + "</button>";
      }).join("") +
      '<button class="chip' + (uiState.folderFilter === "none" ? " active" : "") + '" data-action="folder-filter" data-v="none">Sans dossier</button></div>';
    html += '<p style="font-size:12.5px;color:var(--ink-faint);margin:2px 4px 12px">Toutes tes cartes de score, de la plus récente à la plus ancienne.</p>';
    if (!myCards.length) {
      html += '<div class="card empty"><div class="e-ico">⛳</div><div class="e-title">Aucune carte enregistrée</div><div class="e-sub">Tes parties apparaîtront ici après ton premier départ.</div></div>';
      return html;
    }
    html += '<div class="card list-card">';
    myCards.forEach(function (r, i) {
      if (i) html += '<div class="divider"></div>';
      html += roundItemHtml(r);
    });
    html += "</div>";
    return html;
  }

  /* Le classement (dont classements de championnats) vit uniquement dans l'onglet Groupes. */
  if (uiState.statsTab === "classement") uiState.statsTab = "stats";

  var myRounds = state.rounds.filter(function (r) { return r.userId === state.me; });
  if (!myRounds.length) {
    html += '<div class="card empty"><div class="e-ico">📊</div><div class="e-title">Pas encore de statistiques</div><div class="e-sub">Enregistre ta première partie pour voir apparaître ton centre de performance.</div></div>';
    return html;
  }

  /* Zone 1 — sélection des parties utilisées pour les calculs */
  var fLbl = uiState.statSelIds ? uiState.statSelIds.length + " partie(s) sélectionnée(s)" : ({ "5": "5 dernières", "10": "10 dernières", "20": "20 dernières", season: "Saison", all: "Toutes" })[uiState.perfPeriod] || "Toutes";
  html += '<div class="filters-zone"><div class="zone-title">🎛️ Filtre \u2014 Parties analys\u00e9es<span class="card-hint">' + fLbl + '</span><button class="chip sm" style="margin-left:auto" data-action="stat-filters-toggle">' + (uiState.statFiltersOpen ? "Masquer" : "Modifier") + "</button></div>";
  if (uiState.statFiltersOpen) html += statsFiltersHtml(myRounds);
  html += "</div>";
  /* Zone 2 — navigation entre les catégories statistiques */
  html += '<div class="cat-zone"><div class="zone-title">📊 Catégories statistiques</div><div class="chips perf-tabs">';
  var tabsVis = CONFIG.STATS_FULL ? PERF_TABS.concat(PERF_TABS_FULL) : PERF_TABS;
  tabsVis.forEach(function (t) {
    html += '<button class="chip ' + (uiState.perfTab === t.key ? "active" : "") + '" data-action="perf-tab" data-tab="' + t.key + '">' + t.label + "</button>";
  });
  html += "</div></div>";

  var rounds = filterRounds(myRounds, {
    period: uiState.statSelIds ? null : uiState.perfPeriod,
    courseId: uiState.perfCourse,
    courseExcl: uiState.perfCourseExcl || [],
    format: uiState.perfFormat,
    type: uiState.perfType,
    champ: uiState.perfChamp,
    ids: uiState.statSelIds || null,
  });
  if (uiState.statSelIds) html += '<div class="note">☑ Sélection manuelle active : ' + uiState.statSelIds.length + ' partie' + (uiState.statSelIds.length > 1 ? "s" : "") + ' analysée' + (uiState.statSelIds.length > 1 ? "s" : "") + ' (remplace le filtre « 5 / 10 / 20 dernières »). <button class="chip sm" style="display:inline-flex;padding:1px 8px" data-action="stat-sel-reset">Réinitialiser</button></div>';
  if (!rounds.length) {
    html += '<div class="card empty"><div class="e-ico">🔎</div><div class="e-title">Aucune partie</div><div class="e-sub">Aucune partie ne correspond à ces filtres.</div></div>';
    return html;
  }
  var ag = aggregateStats(rounds);

  if (uiState.perfTab === "tableau") html += statsTableauHtml(rounds, myRounds);
  else if (uiState.perfTab === "evolution") html += statsEvolution(ag);
  else if (uiState.perfTab === "depart") html += statsDepart(ag, rounds);
  else if (uiState.perfTab === "approches") html += statsApproches(ag);
  else if (uiState.perfTab === "putt") html += statsPutt(ag);
  else if (uiState.perfTab === "scrambling") html += statsScrambling(ag);
  else if (uiState.perfTab === "maitrise") html += statsMaitrise(ag);
  else if (uiState.perfTab === "board") html += statsBoard(ag, rounds);
  else if (uiState.perfTab === "match") html += statsMatch(rounds);
  else {
    html += statsProgression(ag);
    html += progressionSectionHtml(state.rounds.filter(function (r) { return r.userId === state.me; }));
  }
  return html;
}

function sgVal(v, label) {
  return '<div class="sg-val ' + (v >= 0 ? "pos" : "neg") + '"><div class="v">' + (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + '</div><div class="l">' + label + "</div></div>";
}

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
function kpisBoardHtml(ag) {
  return '<div class="stat-grid">' +
    statCard(ag.count, "Parties") +
    statCard(ag.holesPlayed, "Trous joués") +
    statCard(signed(ag.avgVsPar), "Score moyen vs par") +
    statCard(signed(ag.avgVsParPerHole), "vs par / trou") +
    statCard(ag.best ? ag.best.points + " <small>pts</small>" : "–", "Meilleure carte") +
    statCard(fmtNum(ag.avgPoints) + " <small>pts</small>", "Moyenne Stableford") +
    "</div>" +
    '<div class="gauge-row">' +
    gaugeHtml(ag.girPct, "GIR", "#0e8a63") +
    gaugeHtml(ag.firPct, "FIR", "#3d51b5") +
    gaugeHtml(ag.parOrBetter, "Par ou mieux", "#d9a441") +
    "</div>";
}

function statsBoard(ag, rounds) {
  var html = kpisBoardHtml(ag);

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
function statsDepart(ag, rounds) {
  var dates = ag.series.map(function (x) { return x.date; });
  var html = '<div class="stat-grid">' +
    statCard(ag.firPct === null ? "–" : ag.firPct + "<small>%</small>", "Fairways touchés") +
    statCard(ag.firRecorded + "/" + ag.firEligible, "Départs renseignés") +
    statCard(ag.firLeft + ag.firRight, "Fairways ratés") +
    "</div>";
  /* Dispersion des départs trou par trou (gauche / fairway / droite) — module js/dispersion.js */
  var dspC = [];
  (rounds || []).forEach(function (r) { if (r.details && r.details.length && dspC.indexOf(r.courseId) === -1) dspC.push(r.courseId); });
  if (dspC.length) {
    if (!uiState.dispCourse || dspC.indexOf(uiState.dispCourse) === -1) uiState.dispCourse = dspC[0];
    var crsD = courseById(uiState.dispCourse);
    var roundsD = rounds.filter(function (r) { return r.courseId === uiState.dispCourse && r.details; });
    html += '<div class="stat-card wide"><div class="card-title">\ud83c\udfaf Dispersion des d\u00e9parts<span class="card-hint">gauche \u00b7 fairway \u00b7 droite</span></div>';
    if (dspC.length > 1) {
      html += '<div class="chips" style="margin-bottom:6px">' + dspC.map(function (cid) {
        var cc = courseById(cid);
        return '<button class="chip sm ' + (cid === uiState.dispCourse ? "active" : "") + '" data-action="disp-course" data-c="' + cid + '">' + esc(cc ? cc.name : "Parcours") + "</button>";
      }).join("") + "</div>";
    }
    html += '<div id="dsp-host"></div></div>';
    viewPostRender = function () {
      var host = document.getElementById("dsp-host");
      if (host && typeof renderDispersion === "function") renderDispersion(host, roundsD, crsD ? crsD.pars : []);
    };
  }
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
  var html = '<div class="hello"><h1>Partenaires</h1><p>Ta communauté Pitcher</p></div>';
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
  if (!CONFIG.SHOW_REWARDS) PTABS = PTABS.filter(function (t) { return t.k !== "recompenses"; });
  html += '<div class="tiles">' + PTABS.map(function (t) {
    return '<button class="tile' + (curTab === t.k ? " on" : "") + '" data-action="profil-tab" data-v="' + t.k + '"><span class="tile-ico">' + t.ico + "</span>" + t.label + "</button>";
  }).join("") + "</div>";

  if (curTab === "profil") {
  html += '<div class="actions-row" style="margin:0 0 14px">' +
    '<button class="btn btn-ghost btn-block" data-action="edit-profile">' + ico("user") + " Modifier le profil</button></div>";
  if (CONFIG.SHOW_REWARDS) {
    /* XP & niveau — progression centrale du joueur */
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
  } else if (curTab === "recompenses") {
  if (!CONFIG.SHOW_REWARDS) {
    html += '<div class="card empty"><div class="e-ico">🏆</div><div class="e-title">Les récompenses sont en pause</div><div class="e-sub">Badges, XP et parrainage font une petite pause pendant la version de test — ils reviendront très bientôt ! 🌴</div></div>';
  } else {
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
  }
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
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">💬 Donner mon avis</div><div class="player-sub">Deux minutes pour dire ce qui va, ce qui bloque et ce qui manque — c’est le plus utile pour améliorer l’app.</div><div style="margin-top:8px"><button class="btn btn-primary btn-sm" data-action="feedback-open">Ouvrir le formulaire</button></div></div>';
  html += '<div class="card">' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Notifications</div><div class="player-sub">Défis, demandes de partie et réactions</div></div>' +
    '<div class="switch ' + (state.settings.notifsEnabled ? "on" : "") + '" data-action="toggle-notifs"></div></div>' +
    '<div class="divider" style="margin:8px 2px"></div>' +
    '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Exploits des amis</div><div class="player-sub">Badges, objectifs et r\u00e9ussites de tes partenaires</div></div>' +
    '<div class="switch ' + (state.settings.socialNotifs !== false ? "on" : "") + '" data-action="toggle-social"></div></div>' +
    '<div class="divider" style="margin:8px 2px"></div>' +
    (CONFIG.SHOW_REWARDS ? '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Badges &amp; niveau</div><div class="player-sub">Nouveaux badges, distinctions et XP</div></div>' +
    '<div class="switch ' + (!(state.settings.notifPrefs && state.settings.notifPrefs.badge === false) ? "on" : "") + '" data-action="notif-pref" data-t="badge"></div></div>' : "") +
    (CONFIG.SHOW_PRONOS ? '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Pronostics</div><div class="player-sub">Résultats et rappels de pronostics</div></div>' +
    '<div class="switch ' + (!(state.settings.notifPrefs && state.settings.notifPrefs.prono === false) ? "on" : "") + '" data-action="notif-pref" data-t="prono"></div></div>' : "") +
    (CONFIG.SHOW_REWARDS ? '<div class="opp-toggle" style="border:none;padding:6px 2px;margin:0">' +
    '<div><div class="player-name">Parrainage</div><div class="player-sub">Validations et distinctions de parrain</div></div>' +
    '<div class="switch ' + (!(state.settings.notifPrefs && state.settings.notifPrefs.parrain === false) ? "on" : "") + '" data-action="notif-pref" data-t="parrain"></div></div>' : "") +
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
  if (CONFIG.SHOW_REWARDS && pbEarned.length) {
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
    var ag = aggregateStats(st.rounds);
    var badges = evaluateBadges(ag);
    var earnedN = badges.filter(function (b) { return b.earned; }).length;
    html += sectionTitle("Mérites", '<span style="font-size:11.5px;color:var(--ink-faint)">' + earnedN + "/" + badges.length + "</span>");
    html += '<div class="badge-grid">';
    badges.forEach(function (b) {
      html += '<div class="badge ' + (b.earned ? "earned" : "locked") + '"><div class="b-emoji">' + b.emoji + '</div><div class="b-name">' + esc(b.name) + '</div><div class="b-desc">' + esc(b.desc) + "</div></div>";
    });
    html += "</div>";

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
    var wizCourses = coursesSorted();
    var favCount = wizCourses.filter(function (c) { return isFav(c.id); }).length;
    html += '<div class="chips">' +
      '<button class="chip ' + (uiState.wizCourseFilter !== "fav" ? "active" : "") + '" data-action="wiz-cf" data-f="all">Tous (' + wizCourses.length + ')</button>' +
      '<button class="chip ' + (uiState.wizCourseFilter === "fav" ? "active" : "") + '" data-action="wiz-cf" data-f="fav">★ Favoris (' + favCount + ')</button>' +
      "</div>";
    wizCourses.forEach(function (c) {
      if (uiState.wizCourseFilter === "fav" && !isFav(c.id)) return;
      var sel = wizard.courseId === c.id;
      var rating = c.cr ? " · CR " + c.cr + " / Slope " + c.slope : "";
      html += '<div class="card course-card ' + (sel ? "selected" : "") + '" data-action="wiz-course" data-id="' + c.id + '">' +
        '<div class="course-ico">' + ico("flag") + "</div>" +
        '<div class="course-info"><div class="course-name">' + esc(c.name) + '</div>' +
        '<div class="course-sub">Par ' + coursePar(c) + " · " + c.pars.length + " trous" + rating + '</div>' +
        '<div class="course-sub">' + esc(c.city) + "</div></div>" +
        favBtnHtml(c) +
        '<div class="check">' + ico("flag") + "</div></div>";
    });
    html += '<div class="wiz-confirm"><div class="wc-info"><span class="wc-lbl">Parcours sélectionné</span><span class="wc-name">' + esc(courseById(wizard.courseId).name) + '</span></div>' +
      '<button class="btn btn-primary" data-action="wiz-next">Continuer →</button></div>';
    return html;
  }

  if (wizard.step === 2) {
    var isMulti = wizard.category === "multi";
    html = '<div class="backbar"><button class="btn-back" data-action="wiz-back">' + ico("back") + "</button>" +
      '<div><h2>' + esc(course.name) + '</h2><div class="sub">Étape 2 sur 3 · Format de jeu</div></div></div>' +
      '<div class="steps">' +
      '<div class="step-dot done">' + ico("check") + '</div><div class="step-line"></div><div class="step-dot active">2</div><div class="step-line"></div><div class="step-dot">3</div></div>' +
      '<div class="card"><div class="form-grid">' +
      '<div class="field"><label>Catégorie</label><div class="formats">' +
      '<button class="format-btn ' + (!isMulti ? "selected" : "") + '" data-action="wiz-cat" data-id="solo"><div class="f-ico">🏌️</div><div class="f-name">Carte individuelle</div></button>' +
      '<button class="format-btn ' + (isMulti ? "selected" : "") + '" data-action="wiz-cat" data-id="multi"><div class="f-ico">👥</div><div class="f-name">Multijoueur</div></button>' +
      '</div></div>' +
      '<div class="field"><label>Format de jeu</label><div class="formats">';
    var wizFormats = isMulti
      ? [["multi", "Partie amicale", "🤝"], ["matchplay", "Match-play", "⚔️"], ["chouette", "La chouette", "🦊"], ["leloup", "Le Loup", "🐺"], ["lapin", "Le Lapin", "🐇"], ["skins", "Skin Game", "🪙"], ["banquier", "Banquier", "🏦"], ["shamble", "Shamble", "⛳"]]
      : [["amical", "Amical", "⛳"], ["competition", "Compétition", "🏆"], ["doublebogey", "Double Bogey Net", "📏"]]
    wizFormats.forEach(function (t) {
      html += '<button class="format-btn ' + (wizard.type === t[0] ? "selected" : "") + '" data-action="wiz-format" data-id="' + t[0] + '">' +
        '<div class="f-ico">' + t[2] + '</div><div class="f-name">' + t[1] + "</div></button>";
    });
    var friendOptsAll = function (cur) {
      var out = "";
      state.friendIds.forEach(function (fid) {
        var fp = playerById(fid);
        out += '<option value="' + fid + '"' + (cur === fid ? " selected" : "") + ">" + esc(fp.name) + " (" + fp.index.toFixed(1) + ")</option>";
      });
      return out;
    };
    var fmtInfo = WIZ_FORMAT_INFO[wizard.type];
    html += '</div>' + (fmtInfo ? '<div class="net-hint" style="margin-top:8px">' + fmtInfo + "</div>" : "") + '</div>' +
      '<div class="field"><label>Date de la partie</label><input type="date" id="wizDate" value="' + (wizard.date || todayISO()) + '"></div>' +
      '<div class="field"><label>Nom de la partie (optionnel)</label><input type="text" id="wizName" value="' + esc(wizard.name || "") + '" placeholder="Ex : Sortie du club, défi du dimanche…"></div>';

    if (!isMulti && wizard.type === "competition") {
      var myChamps = state.champs.filter(function (c) {
        var cg = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
        return cg && (cg.ownerId === state.me || cg.members.indexOf(state.me) !== -1);
      });
      if (myChamps.length) {
        html += '<div class="field"><label>Compter dans un championnat (optionnel)</label><select id="wizChamp"><option value="">— Aucun —</option>';
        myChamps.forEach(function (c) {
          var cg = state.groups.filter(function (x) { return x.id === c.groupId; })[0];
          html += '<option value="' + c.id + '"' + (wizard.champId === c.id ? " selected" : "") + '>' + esc(c.name) + " · " + esc(cg ? cg.name : "") + "</option>";
        });
        html += "</select></div>";
      }
    }
    if (isMulti && wizard.type === "multi") {
      html += '<div class="field"><label>Partenaires de jeu</label>';
      state.friendIds.forEach(function (fid) {
        var mp = playerById(fid);
        var on = wizard.mates.indexOf(fid) !== -1;
        html += '<div class="player-row ' + (on ? "selected" : "") + '" data-action="wiz-mate" data-id="' + fid + '">' +
          avatarHtml(mp, "sm") +
          '<div class="player-who"><div class="player-name">' + esc(mp.name) + '</div><div class="player-sub">Index ' + mp.index.toFixed(1) + "</div></div>" +
          '<div class="check">' + ico("flag") + "</div></div>";
      });
      html += "</div>";
    }

    if (isMulti && wizard.type === "matchplay") {
      html += '<div class="field"><label>Formule</label><div class="chips">' +
        '<button class="chip ' + (wizard.team === "solo" ? "active" : "") + '" data-action="wiz-team" data-v="solo">Simple</button>' +
        '<button class="chip ' + (wizard.team === "foursome" ? "active" : "") + '" data-action="wiz-team" data-v="foursome">Foursome</button>' +
        '<button class="chip ' + (wizard.team === "fourball" ? "active" : "") + '" data-action="wiz-team" data-v="fourball">4 Balles</button></div>' +
        '<div class="net-hint">' + (wizard.team === "foursome" ? "Foursome : 2 contre 2, une seule balle par équipe, coups alternés." : wizard.team === "fourball" ? "Quatre balles meilleure balle : chacun joue sa balle, la meilleure balle nette de chaque équipe compte." : "Match-play simple, trou par trou contre l\u2019adversaire.") + '</div></div>';
      if (wizard.team === "foursome") {
        html += '<div class="field"><label>Mode du Foursome</label><div class="chips">' +
          '<button class="chip ' + (wizard.foursomeMode !== "stroke" ? "active" : "") + '" data-action="wiz-fmode" data-v="match">Match-play</button>' +
          '<button class="chip ' + (wizard.foursomeMode === "stroke" ? "active" : "") + '" data-action="wiz-fmode" data-v="stroke">Stroke Play</button></div>' +
          '<div class="net-hint">' + (wizard.foursomeMode === "stroke" ? "Foursome Stroke Play : additionne les coups de ton équipe sur tous les trous ; le total le plus faible gagne." : "Foursome Match-play : compare les scores des équipes trou par trou ; l’équipe qui gagne le plus de trous remporte le match.") + "</div></div>";
      }
      html += '<div class="field"><label>Comptage</label><div class="chips">' +
        '<button class="chip ' + (!wizard.net ? "active" : "") + '" data-action="wiz-net" data-v="gross">Brut</button>' +
        '<button class="chip ' + (wizard.net ? "active" : "") + '" data-action="wiz-net" data-v="net">Net · coups rendus</button></div></div>';
      if (wizard.net) {
        var pct = wizard.netPct || 100;
        var crField = function (id, label, val) {
          return '<div class="cr-item"><label>' + label + '</label><input type="number" id="' + id + '" value="' + (val || 0) + '" min="0" max="60"></div>';
        };
        html += '<div class="field net-field"><label>Coups reçus (selon les boules de départ)</label><div class="cr-grid">';
        if (wizard.team === "fourball") {
          html += crField("crMe", "Toi", wizard.crs.me) + crField("crPart", "Partenaire", wizard.crs.part) +
            crField("crOpp", "Adversaire", wizard.crs.opp) + crField("crOpp2", "Part. adverse", wizard.crs.opp2);
        } else {
          var lblA = wizard.team === "foursome" ? "Ton équipe" : "Toi";
          var lblB = wizard.team === "foursome" ? "Équipe adverse" : "Adversaire";
          html += crField("crMe", lblA, wizard.crs.me) + crField("crOpp", lblB, wizard.crs.opp);
        }
        html += '</div><label style="display:block;margin-top:10px">% de différence appliquée</label>' +
          '<input type="number" id="netPct" value="' + pct + '" min="0" max="100" step="5">' +
          '<div class="net-hint">Les totaux de coups reçus sont répartis sur les trous par ordre de difficulté (SI 1 → ' + course.pars.length + '). Le joueur (ou l\u2019équipe) le plus indexé reçoit ensuite ce pourcentage de la différence.</div>' +
          '<div class="net-info">' + netInfoHtml(wizard, course, pct) + "</div></div>";
      }
      html += '<div class="field"><label>Adversaire</label>';
      var opps = state.friendIds.map(playerById);
      opps.forEach(function (p) {
        html += '<div class="player-row ' + (wizard.oppId === p.id ? "selected" : "") + '" data-action="wiz-opp" data-id="' + p.id + '">' +
          avatarHtml(p, "sm") +
          '<div class="player-who"><div class="player-name">' + esc(p.name) + '</div><div class="player-sub">Index ' + p.index.toFixed(1) + "</div></div>" +
          '<div class="check">' + ico("flag") + "</div></div>";
      });
      html += "</div>";
      if (wizard.oppId && wizard.team !== "solo") {
        var friendOpts = function (excludeIds, cur) {
          var out = "";
          state.friendIds.forEach(function (fid) {
            if (excludeIds.indexOf(fid) >= 0) return;
            var fp = playerById(fid);
            out += '<option value="' + fid + '"' + (cur === fid ? " selected" : "") + ">" + esc(fp.name) + " (" + fp.index.toFixed(1) + ")</option>";
          });
          return out;
        };
        html += '<div class="field"><label>Ton partenaire</label><select id="wizPartner"><option value="">— Choisir —</option>' + friendOpts([wizard.oppId], wizard.partnerId) + "</select></div>" +
          '<div class="field"><label>Partenaire adverse</label><select id="wizOpp2"><option value="">— Choisir —</option>' + friendOpts([wizard.oppId, wizard.partnerId], wizard.opp2Id) + "</select></div>";
      }
      if (wizard.cardLater) {
        html += '<div class="field"><label>Saisie</label><div class="chips">' +
          '<button class="chip ' + (!wizard.quick ? "active" : "") + '" data-action="wiz-entry" data-v="card">Carte trou par trou</button>' +
          '<button class="chip ' + (wizard.quick ? "active" : "") + '" data-action="wiz-entry" data-v="quick">Résultat final seulement</button></div>' +
          '<div class="net-hint">' + (wizard.quick ? "Note juste le résultat final (ex : 3&2), sans détailler chaque trou." : "Saisie complète trou par trou avec suivi du match en direct.") + "</div></div>";
      }
      if (CONFIG.SHOW_PRONOS) {
      html += '<div class="field"><label>⚽ Pronostiques (points virtuels)</label><div class="chips">' +
        '<button class="chip ' + (!wizard.pronoOn ? "active" : "") + '" data-action="wiz-prono" data-v="off">Fermer</button>' +
        '<button class="chip ' + (wizard.pronoOn ? "active" : "") + '" data-action="wiz-prono" data-v="on">Ouvrir aux pronostiques</button></div>' +
        '<div class="net-hint">Les spectateurs pourront parier sur le résultat du match avec des points virtuels (aucun argent). Pronostics verrouillés au début de la rencontre.</div></div>';
      if (wizard.pronoOn) {
        html += '<div class="field"><label>Qui peut pronostiquer ?</label><div class="chips">' +
          [["public", "Tout le monde"], ["amis", "Mes amis"], ["groupes", "Mes groupes"]].map(function (aa) {
            return '<button class="chip ' + ((wizard.pronoAud || "public") === aa[0] ? "active" : "") + '" data-action="wiz-prono-aud" data-v="' + aa[0] + '">' + aa[1] + "</button>";
          }).join("") + "</div></div>";
        if ((wizard.pronoAud || "public") === "groupes") {
          var myGrps = state.groups.filter(function (g) { return (g.members || []).indexOf(state.me) !== -1; });
          html += '<div class="field"><label>Groupes concernés (plusieurs choix possibles)</label>' +
            (myGrps.length ? myGrps.map(function (g) {
              return '<label style="display:flex;align-items:center;gap:8px;padding:6px 0"><input type="checkbox" class="wz-prono-grp" value="' + g.id + '"' + ((wizard.pronoGroups || []).indexOf(g.id) !== -1 ? " checked" : "") + "> " + esc(g.name) + "</label>";
            }).join("") : '<div class="net-hint">Tu n’appartiens à aucun groupe pour l’instant.</div>') + "</div>";
        }
      }
      }
    }

    if (isMulti && wizard.type === "chouette") {
      html += '<div class="field"><label>Les deux autres joueurs</label>' +
        '<select id="chou1" style="margin-bottom:8px"><option value="">— Joueur 1 : choisir —</option>' + friendOptsAll(wizard.chou1) + "</select>" +
        '<select id="chou2"><option value="">— Joueur 2 : choisir —</option>' + friendOptsAll(wizard.chou2) + "</select>" +
        '<div class="net-hint">La chouette 🦊 : 3 joueurs, 6 points en jeu à chaque trou — scores différents : 4-2-0 · deux ex æquo : 3-3-0 · triple égalité : 2-2-2. Les croix (X) comptent comme le pire score.</div></div>';
    }

    if (isMulti && wizard.type === "leloup") {
      html += '<div class="field" style="margin-top:10px"><label>Comptage</label><div class="chips">' +
        '<button class="chip ' + (wizard.wolfNet ? "active" : "") + '" data-action="wiz-wnet" data-v="net">Net · coups rendus</button>' +
        '<button class="chip ' + (!wizard.wolfNet ? "active" : "") + '" data-action="wiz-wnet" data-v="gross">Brut</button></div>' +
        '<div class="net-hint">' + (wizard.wolfNet ? "Les coups reçus de chaque joueur (selon son index et les boules de départ) sont appliqués à chaque trou pour équilibrer les niveaux." : "Les scores bruts sont comparés, sans coups reçus.") + "</div></div>";
      html += '<div class="field"><label>Les trois autres joueurs</label>' +
        '<select id="chou1" style="margin-bottom:8px"><option value="">— Joueur 1 : choisir —</option>' + friendOptsAll(wizard.chou1) + "</select>" +
        '<select id="chou2" style="margin-bottom:8px"><option value="">— Joueur 2 : choisir —</option>' + friendOptsAll(wizard.chou2) + "</select>" +
        '<select id="chou3"><option value="">— Joueur 3 : choisir —</option>' + friendOptsAll(wizard.chou3) + "</select>" +
        '<div class="net-hint">Le Loup 🐺 : 4 joueurs, le loup tourne à chaque trou (Moi → joueur 1 → joueur 2 → joueur 3). Il choisit un allié (2 pts chacun en 2 contre 2), joue seul (3 pts) ou annonce « aveugle » avant les départs (4 pts, ou 1 pt à chacun des 3 s’il perd).</div></div>';
    }
    if (isMulti && (wizard.type === "lapin" || wizard.type === "skins" || wizard.type === "banquier" || wizard.type === "shamble")) {
      var gk = wizard.type;
      var need2 = gk !== "shamble";
      var grpLbl = gk === "shamble" ? "Les membres de l’équipe" : "Les autres joueurs";
      if (gk !== "banquier") {
        html += '<div class="field"><label>Comptage</label><div class="chips">' +
          '<button class="chip ' + (wizard.grpNet === false ? "active" : "") + '" data-action="wiz-grp-net" data-v="gross">Brut</button>' +
          '<button class="chip ' + (wizard.grpNet !== false ? "active" : "") + '" data-action="wiz-grp-net" data-v="net">Net · coups rendus</button></div>' +
          '<div class="net-hint">' + (wizard.grpNet !== false ? "Les coups reçus de chaque joueur (selon son index et les boules de départ) sont appliqués à chaque trou." : "Les scores bruts sont comparés, sans coups reçus.") + "</div></div>";
      }
      html += '<div class="field"><label>' + grpLbl + '</label>' +
        '<select id="chou1" style="margin-bottom:8px"><option value="">— ' + (need2 ? "Joueur 1 : choisir" : "Partenaire (optionnel)") + ' —</option>' + friendOptsAll(wizard.chou1) + "</select>";
      if (need2) html += '<select id="chou2" style="margin-bottom:8px"><option value="">— Joueur 2 : choisir —</option>' + friendOptsAll(wizard.chou2) + "</select>";
      html += '<select id="chou3"><option value="">— Joueur 3 (optionnel) : choisir —</option>' + friendOptsAll(wizard.chou3) + "</select>" +
        '<div class="net-hint">' + (gk === "lapin"
          ? "Le Lapin 🐇 : à chaque trou, 1 point par adversaire strictement battu (score net). Le lapin repart de zéro à chaque trou : à 4 joueurs, seul en tête = 3 pts, deux ex æquo = 2 pts chacun, trois = 1 pt, quatre = 0."
          : gk === "skins"
          ? "Skin Game 🪙 : un skin en jeu à chaque trou, remporté seulement avec le meilleur score net en solo. En cas d’égalité, le skin se reporte et grossit au trou suivant."
          : gk === "banquier"
          ? "Banquier 🏦 : 3 ou 4 joueurs, la banque tourne. Chaque attaquant mise (il peut doubler avant le trou) ; le meilleur score net du duel emporte la mise. Le solde final le plus élevé gagne."
          : "Shamble ⛳ : tous jouent leur départ, l’équipe garde le meilleur, puis chacun termine sa propre balle. Les N meilleurs scores de l’équipe sont retenus à chaque trou.") + '</div></div>';
      if (gk === "skins") {
        html += '<div class="field"><label>Clôture des skins non remportés</label><div class="chips">' +
          '<button class="chip ' + (wizard.skinsClose !== "share" ? "active" : "") + '" data-action="wiz-skins-close" data-v="none">Non attribués</button>' +
          '<button class="chip ' + (wizard.skinsClose === "share" ? "active" : "") + '" data-action="wiz-skins-close" data-v="share">Partagés</button></div>' +
          '<div class="net-hint">' + (wizard.skinsClose === "share" ? "Les skins restants à la fin du parcours sont partagés entre tous les participants." : "Les skins non remportés à la fin du parcours ne sont attribués à personne.") + "</div></div>";
      }
      if (gk === "banquier") {
        html += '<div class="field"><label>Réserve initiale de chaque joueur</label><input type="number" id="banqReserve" value="' + (wizard.banqReserve || 100) + '" min="10" step="10">' +
          '<label style="margin-top:8px">Mise de base par duel</label><input type="number" id="banqStake" value="' + (wizard.banqStake || 1) + '" min="1" step="1">' +
          '<label style="margin-top:8px">Premier banquier</label><select id="banqBanker">' +
          '<option value="me"' + (wizard.banqBanker !== "p1" && wizard.banqBanker !== "p2" && wizard.banqBanker !== "p3" ? " selected" : "") + '>Toi</option>' +
          '<option value="p1"' + (wizard.banqBanker === "p1" ? " selected" : "") + '>Joueur 1</option>' +
          '<option value="p2"' + (wizard.banqBanker === "p2" ? " selected" : "") + '>Joueur 2</option>' +
          '<option value="p3"' + (wizard.banqBanker === "p3" ? " selected" : "") + '>Joueur 3</option></select>' +
          '<div class="net-hint">Réserve minimale : 10 points. Le banquier doit pouvoir couvrir les mises ; la banque change de main quand un attaquant la bat avec le meilleur score net du trou.</div></div>';
      }
      if (gk === "shamble") {
        html += '<div class="field"><label>Scores retenus par trou</label><div class="chips">' +
          [1, 2, 3, 4].map(function (nn) {
            return '<button class="chip ' + ((wizard.shamRetain || 2) === nn ? "active" : "") + '" data-action="wiz-sham-retain" data-v="' + nn + '">' + nn + "</button>";
          }).join("") + '</div><div class="net-hint">Nombre de meilleurs scores de l’équipe comptés à chaque trou (sans dépasser le nombre de joueurs).</div></div>';
      }
    }


    if (isMulti) {
      html += '<div class="net-hint">' + (wizard.cardLater
        ? "✍️ Tu saisis la carte de cette partie invitée. Les partenaires reçoivent un rappel la veille à 19h."
        : "📨 À la validation : <b>invitation envoyée aux partenaires</b> + rappel automatique la veille à 19h. La carte de score pourra être saisie plus tard, au moment de ton choix.") + "</div>";
    }

    var nextLbl = isMulti && !wizard.cardLater ? "📨 Envoyer l\u2019invitation" : "Continuer";
    html += "</div></div>" +
      '<div style="margin-top:16px"><button class="btn btn-primary btn-lg btn-block" data-action="wiz-next">' + nextLbl + "</button></div>";
    return html;
  }

  /* Étape 3 : carte de score (création ou modification d'une carte enregistrée) */
  var isEdit = !!wizard.editId;
  var isMatch = wizard.type === "matchplay";
  var isChou = wizard.type === "chouette";
  var isLoup = wizard.type === "leloup";
  var isFour = isMatch && wizard.team === "fourball";
  var ovKey = oppViewNow();
  var oppView = ovKey !== false;
  var opp = isMatch && wizard.oppId ? playerById(wizard.oppId) : null;
  html = '<div class="backbar"><button class="btn-back" data-action="' + (isEdit && !wizard.cardLater ? "round-edit-cancel" : "wiz-back") + '">' + ico("back") + "</button>" +
    '<div><h2>' + (isEdit ? "Modifier la carte" : esc(course.name)) + '</h2><div class="sub">' +
    (isEdit ? esc(course.name) + " · corrige score, putts, GIR…" : "Étape 3 sur 3 · Ta carte de score · Par " + coursePar(course)) + "</div></div></div>";
  if (!isEdit) {
    html += '<div class="steps">' +
      '<div class="step-dot done">' + ico("check") + '</div><div class="step-line"></div><div class="step-dot done">' + ico("check") + '</div><div class="step-line"></div><div class="step-dot active">3</div></div>';
  }

  var chouLbl1 = "", chouLbl2 = "", chouLbl3 = "";

  /* Match-play : résultat final seulement, sans carte trou par trou */
  if (isMatch && wizard.quick) {
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Résultat final du match</div>' +
      '<div class="field"><label>Vainqueur</label><div class="chips">' +
      '<button class="chip ' + (wizard.quickWinner === "me" ? "active" : "") + '" data-action="quick-w" data-v="me">Moi</button>' +
      (opp ? '<button class="chip ' + (wizard.quickWinner === "opp" ? "active" : "") + '" data-action="quick-w" data-v="opp">' + esc(opp.name.split(" ")[0]) + '</button>' : "") +
      '<button class="chip ' + (wizard.quickWinner === "even" ? "active" : "") + '" data-action="quick-w" data-v="even">Égalité</button></div></div>' +
      '<div class="field"><label>Score du match (notation golf)</label><input type="text" id="quickScore" value="' + esc(wizard.quickScore || "") + '" placeholder="Ex : 3&2, 5&4, 2 up"></div>' +
      '<div class="net-hint" style="margin-bottom:10px">Notation golf : le premier chiffre est l\u2019écart final, le second le nombre de trous restants (5&4 = victoire 5 up avec 4 trous restants ; « 2 up » = victoire de 2 au dernier trou).</div>' +
      '<button class="btn btn-primary btn-lg btn-block" data-action="wiz-save">Enregistrer le résultat</button></div>';
    return html;
  }

  /* Formules de groupe : chouette, loup, lapin, skins, banquier, shamble */
  var isGrp = isChou || isLoup || wizard.type === "lapin" || wizard.type === "skins" || wizard.type === "banquier" || wizard.type === "shamble";
  if (isGrp) {
    var isSham = wizard.type === "shamble";
    var isBanq = wizard.type === "banquier";
    var cP1 = playerById(wizard.chou1), cP2 = playerById(wizard.chou2), cP3 = playerById(wizard.chou3);
    chouLbl1 = cP1 ? cP1.name.split(" ")[0] : "Joueur 1";
    chouLbl2 = cP2 ? cP2.name.split(" ")[0] : "Joueur 2";
    chouLbl3 = cP3 ? cP3.name.split(" ")[0] : "Joueur 3";
    var gArrsC = grpArrsOf(wizard);
    var gRecsC = grpRecsOf(wizard, course);
    var gSlotsC = ["me", "p1", "p2", "p3"].slice(0, gArrsC.length);
    var gNamesC = gSlotsC.map(function (sl, i) { var pp = [me, cP1, cP2, cP3][i]; return pp ? pp.name.split(" ")[0] : "?"; });
    var pResC;
    if (isLoup) {
      var wRecC = wizard.wolfNet
        ? { me: course.pars.map(function (_, h) { return strokesReceived(me.index, course, h); }),
            p1: course.pars.map(function (_, h) { var p = cP1; return p ? strokesReceived(p.index, course, h) : 0; }),
            p2: course.pars.map(function (_, h) { var p = cP2; return p ? strokesReceived(p.index, course, h) : 0; }),
            p3: course.pars.map(function (_, h) { var p = cP3; return p ? strokesReceived(p.index, course, h) : 0; }) }
        : null;
      pResC = wolfPoints({ me: wizard.scores, p1: wizard.partnerScores, p2: wizard.opp2Scores, p3: wizard.p3Scores }, wizard.wolfTeams || [], wRecC);
    }
    else if (isChou) pResC = chouettePoints(wizard.scores, wizard.partnerScores, wizard.opp2Scores);
    else if (wizard.type === "lapin") pResC = lapinPoints(gArrsC, gRecsC);
    else if (wizard.type === "skins") pResC = skinsPoints(gArrsC, gRecsC, wizard.skinsClose === "share" ? "share" : "none");
    else if (isSham) {
      var rkC = ["me", "p1", "p2", "p3"], shamTotC = 0;
      course.pars.forEach(function (par, h) {
        shamTotC += shambleHole(gArrsC.map(function (aa) { return aa[h]; }),
          gArrsC.map(function (_, i) { return gRecsC && gRecsC[rkC[i]] ? gRecsC[rkC[i]][h] : 0; }),
          Math.min(wizard.shamRetain || 2, gArrsC.length), par);
      });
      pResC = { tot: [shamTotC] };
    }
    else {
      var bqC = banquierSimulate(gArrsC, gRecsC, { reserve: wizard.banqReserve || 100, stake: wizard.banqStake || 1, banker0: wizard.banqBanker || "me", doubles: wizard.banqDoubles || {} });
      pResC = { tot: gSlotsC.map(function (s) { return bqC.balances[s]; }), bq: bqC };
    }
    var winC = 0;
    for (var wci = 1; wci < pResC.tot.length; wci++) if (pResC.tot[wci] > pResC.tot[winC]) winC = wci;
    var tieTopC = pResC.tot.filter(function (t) { return t === pResC.tot[winC]; }).length > 1;
    var myLeadC = winC === 0 && !tieTopC;
    var completeC = true;
    gArrsC.forEach(function (aa) { aa.forEach(function (v) { if (!v || v < 1) completeC = false; }); });
    var gRuleC = isLoup ? "🐺 Le Loup · allié 2 pts chacun, solo 3 pts, aveugle 4 pts (1 pt à chacun des 3 s’il perd)" + (wizard.wolfNet ? " · net (coups rendus)" : "")
      : isChou ? "🦊 chouette · 6 points par trou : 4-2-0, 3-3-0 à deux, 2-2-2 si égalité"
      : wizard.type === "lapin" ? "🐇 Le Lapin · 1 pt par adversaire battu à chaque trou, lapin remis en jeu à chaque départ" + (wizard.grpNet !== false ? " · net" : " · brut")
      : wizard.type === "skins" ? "🪙 Skin Game · 1 skin par trou, reporté en cas d’égalité" + (wizard.skinsClose === "share" ? " · restants partagés" : " · restants non attribués")
      : isBanq ? "🏦 Banquier · mises et duels contre la banque, solde final le plus élevé gagne"
      : "⛳ Shamble · " + Math.min(wizard.shamRetain || 2, gArrsC.length) + " meilleurs scores retenus par trou" + (wizard.grpNet !== false ? " · net" : " · brut");
    var liveTxtC = isSham
      ? "Total d’équipe retenu : " + pResC.tot[0] + " · " + gNamesC.join(" · ")
      : (tieTopC ? "Égalité en tête à " + pResC.tot[winC] : (winC === 0 ? "Tu mènes " : gNamesC[winC] + " mène ") + pResC.tot[winC] + (isBanq ? " pts" : "")) +
        " · " + pResC.tot.map(function (t, i) { return gNamesC[i] + " " + t; }).join(" · ");
    html += '<div class="match-live ' + (tieTopC && !isSham ? "even" : myLeadC ? "up" : "down") + '"><span class="ml-val">' + esc(liveTxtC) + "</span>" +
      '<span class="ml-sub">' + gRuleC + (completeC ? " · partie terminée" : " · provisoire") + "</span></div>";
    if (completeC && !tieTopC && !isSham) {
      html += victoryBannerHtml({ txt: pResC.tot[winC] + (isBanq ? " pts" : ""), decidedHole: null },
        (winC === 0 ? "Tu gagnes " : gNamesC[winC] + " gagne ") + (isChou ? "la chouette" : isLoup ? "le Loup" : wizard.type === "lapin" ? "le Lapin" : wizard.type === "skins" ? "le Skin Game" : "la partie"), !myLeadC);
    }
    if (isBanq) {
      var bH = pResC.bq.bankers[wizard.selHole] || "me";
      var bDbl = (wizard.banqDoubles && wizard.banqDoubles[wizard.selHole]) || {};
      html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🏦 Banquier du trou ' + (wizard.selHole + 1) + " : " + esc(gNamesC[gSlotsC.indexOf(bH)] || "?") + "</div>" +
        '<div class="net-hint">Chaque attaquant peut doubler sa mise avant de jouer le trou (mise ×2, plafonnée au solde disponible).</div><div class="chips">' +
        gSlotsC.filter(function (s) { return s !== bH; }).map(function (s) {
          return '<button class="chip ' + (bDbl[s] ? "active" : "") + '" data-action="banq-double" data-slot="' + s + '">×2 ' + esc(gNamesC[gSlotsC.indexOf(s)]) + "</button>";
        }).join("") + "</div></div>";
    }
    html += '<div class="card-tabs">' +
      '<button class="ctab ' + (wizard.cardView === "me" ? "active" : "") + '" data-action="wiz-card" data-v="me">Ma carte</button>' +
      '<button class="ctab ' + (wizard.cardView === "p1" ? "active" : "") + '" data-action="wiz-card" data-v="p1">' + esc(chouLbl1) + '</button>' +
      '<button class="ctab ' + (wizard.cardView === "p2" ? "active" : "") + '" data-action="wiz-card" data-v="p2">' + esc(chouLbl2) + "</button>" +
      (gArrsC.length > 3 ? '<button class="ctab ' + (wizard.cardView === "p3" ? "active" : "") + '" data-action="wiz-card" data-v="p3">' + esc(chouLbl3) + "</button>" : "") +
      "</div>";
    if (isLoup) {
      var wH = wizard.wolfTeams[wizard.selHole] || { mode: "solo", partner: null };
      var wSlots = ["me", "p1", "p2", "p3"];
      var slotName = function (s) { return s === "me" ? "Moi" : s === "p1" ? chouLbl1 : s === "p2" ? chouLbl2 : chouLbl3; };
      var wolfSlot = wSlots[wizard.selHole % 4];
      var wolfName = slotName(wolfSlot);
      html += '<div class="card" style="margin-bottom:12px"><div class="card-title">🐺 Loup du trou ' + (wizard.selHole + 1) + " : " + esc(wolfName) + "</div>" +
        '<div class="field"><label>' + (wolfSlot === "me" ? "Ta décision" : "Décision de " + esc(wolfName)) + '</label><div class="chips">' +
        wSlots.filter(function (s) { return s !== wolfSlot; }).map(function (s) {
          return '<button class="chip ' + (wH.mode === "pair" && wH.partner === s ? "active" : "") + '" data-action="wolf-mode" data-mode="pair" data-partner="' + s + '">' + esc(slotName(s)) + " allié</button>";
        }).join("") +
        '<button class="chip ' + (wH.mode === "solo" ? "active" : "") + '" data-action="wolf-mode" data-mode="solo">Seul (3 pts)</button>' +
        '<button class="chip ' + (wH.mode === "double" ? "active" : "") + '" data-action="wolf-mode" data-mode="double">Aveugle (4 pts)</button></div></div>';
      var campA = wH.mode === "pair" ? [wolfSlot, wH.partner || "p1"] : [wolfSlot];
      var campB = wSlots.filter(function (s) { return campA.indexOf(s) === -1; });
      html += '<div class="net-hint">' + esc(campA.map(slotName).join(" + ")) + " contre " + esc(campB.map(slotName).join(" + ")) +
        " · meilleure balle de chaque camp · " + (wH.mode === "pair" ? "2 pts pour chaque joueur du camp gagnant, 1 pt aux adversaires" : wH.mode === "double" ? "4 pts s’il gagne, 1 pt à chacun des 3 s’il perd (annoncé avant les départs)" : "3 pts s’il gagne, 1 pt à chacun des 3 s’il perd") + ".</div></div>";
    }
  }

  if (isMatch) {
    html += '<div class="opp-toggle">' +
      '<div><div class="player-name">' + (wizard.team === "fourball" ? "Scores des adversaires" : wizard.team === "foursome" ? "Score de l\u2019équipe adverse" : "Score de l\u2019adversaire") + '</div><div class="player-sub">' + (opp ? "Marque aussi les coups de " + esc(opp.name.split(" ")[0]) : "") + "</div></div>" +
      '<div class="switch ' + (wizard.includeOpp ? "on" : "") + '" data-action="wiz-opp-toggle"></div></div>';
    if (wizard.includeOpp && opp) {
      var mpL = matchPlayHoles({ team: wizard.team || "solo", scores: wizard.scores, partnerScores: wizard.partnerScores, oppScores: wizard.oppScores, opp2Scores: wizard.opp2Scores, crs: [wizard.crs.me, wizard.crs.part || 0, wizard.crs.opp, wizard.crs.opp2 || 0], pct: wizard.netPct, net: wizard.net, course: course });
      var msc = matchScoreLabel(mpL.a, mpL.b);
      var oppFirst = opp && opp.name ? opp.name.split(" ")[0] : "L'adversaire";
      var formTag = wizard.team === "foursome" ? " · foursome" : wizard.team === "fourball" ? " · 4 balles" : "";
      var liveCls = msc.lead > 0 ? "up" : msc.lead < 0 ? "down" : "even";
      var liveTxt = msc.lead > 0 ? (wizard.team && wizard.team !== "solo" ? "Ton équipe gagne " : "Tu gagnes ") + msc.txt : msc.lead < 0 ? oppFirst + " gagne " + msc.txt : "À égalité";
      html += '<div class="match-live ' + liveCls + '"><span class="ml-val">' + liveTxt + "</span>" +
        '<span class="ml-sub">' + (msc.lead !== 0 ? "match terminé · tu peux valider la carte" : "provisoire · trous non saisis comptés égaux") + formTag + (wizard.net ? " · net " + (wizard.netPct || 100) + "%" : "") + "</span></div>";
      if (msc.lead !== 0) {
        html += msc.lead > 0
          ? victoryBannerHtml(msc, wizard.team && wizard.team !== "solo" ? "Victoire de ton équipe" : "Victoire !", false)
          : victoryBannerHtml(msc, oppFirst + " gagne le match", true);
      }
    }
  }

  if (isMatch && wizard.includeOpp) {
    html += '<div class="card-tabs">' +
      '<button class="ctab ' + (!oppView ? "active" : "") + '" data-action="wiz-card" data-v="me">Ma carte</button>' +
      '<button class="ctab ' + (oppView ? "active" : "") + '" data-action="wiz-card" data-v="opp">Carte adversaire</button></div>';
  }

  html += '<div class="opp-toggle"><div><div class="player-name">Détails avancés par trou</div><div class="player-sub">Ajoute les lignes Départ, Pénalités et Bunkers dans la grille</div></div>' +
    '<div class="switch ' + (wizard.detail ? "on" : "") + '" data-action="wiz-detail-toggle"></div></div>';

  /* Grille de score : 3 lignes (score / GIR / putts), saisie de tous les trous à la suite */
  html += scoreGridHtml(course);

  /* Pavé de saisie ergonomique du trou sélectionné (cible score ou putts) */
  var sh = wizard.selHole, shPar = course.pars[sh], shRec = strokesReceived(me.index, course, sh);
  var inPutts = wizard.entryTarget === "putts" && !oppView;
  var shPutts = wizard.details[sh].p;
  html += '<div class="sg-pad">' +
    '<div class="sg-pad-head"><span class="sg-hole-lbl">Trou ' + (sh + 1) + '</span><span class="sg-par-lbl">Par ' + shPar +
    (course.hcp && course.hcp[sh] ? " · Hcp " + course.hcp[sh] : "") +
    (shRec ? " · +" + shRec + " coup" + (shRec > 1 ? "s" : "") + " reçus" : "") + "</span>" +
    '<div class="entry-tabs">' +
    '<button class="etab ' + (wizard.entryTarget === "score" ? "active" : "") + '" data-action="entry-target" data-t="score">Score</button>' +
    (isFour && !oppView ? '<button class="etab ' + (wizard.entryTarget === "partner" ? "active" : "") + '" data-action="entry-target" data-t="partner">Part.</button>' : "") +
    (!oppView ? '<button class="etab ' + (inPutts ? "active" : "") + '" data-action="entry-target" data-t="putts">Putts</button>' : "") + '</div></div>' +
    '<div class="sg-pad-main">' +
    '<button class="pad-btn" data-action="pad" data-dir="-1">−</button>' +
    '<div class="pad-num">' + (oppView ? xLbl(wizard.oppScores[sh]) : inPutts ? (shPutts === null ? "–" : shPutts) : wizard.entryTarget === "partner" ? xLbl(wizard.partnerScores[sh]) : xLbl(wizard.scores[sh])) + "</div>" +
    '<button class="pad-btn" data-action="pad" data-dir="1">+</button></div>' +
    keypadHtml(inPutts) +
    '<div class="kbd-hint">⌨ Clavier : chiffres = ' + (inPutts ? "putts" : oppView ? "score adverse" : wizard.entryTarget === "partner" ? "partenaire" : "score") + " · P = par" + (inPutts ? "" : " · X = croix") + " · G = GIR · T = putts · ← → = trou</div>" +
    (isFour && !oppView
      ? '<div class="sg-pad-opp"><span>Part.</span>' +
        '<button class="pad-btn sm" data-action="pad" data-dir="-1" data-opp="p">−</button>' +
        '<div class="pad-num sm">' + xLbl(wizard.partnerScores[sh]) + "</div>" +
        '<button class="pad-btn sm" data-action="pad" data-dir="1" data-opp="p">+</button></div>'
      : "") +
    (isMatch && wizard.includeOpp && !oppView
      ? '<div class="sg-pad-opp"><span>' + esc(opp.name.split(" ")[0]) + "</span>" +
        '<button class="pad-btn sm" data-action="pad" data-dir="-1" data-opp="1">−</button>' +
        '<div class="pad-num sm">' + xLbl(wizard.oppScores[sh]) + "</div>" +
        '<button class="pad-btn sm" data-action="pad" data-dir="1" data-opp="1">+</button></div>'
      : "") +
    (isFour && wizard.includeOpp
      ? '<div class="sg-pad-opp"><span>Adv. 2</span>' +
        '<button class="pad-btn sm" data-action="pad" data-dir="-1" data-opp="2">−</button>' +
        '<div class="pad-num sm">' + xLbl(wizard.opp2Scores[sh]) + "</div>" +
        '<button class="pad-btn sm" data-action="pad" data-dir="1" data-opp="2">+</button></div>'
      : "") +
    (isGrp
      ? [["m", "Moi", wizard.scores], ["p", chouLbl1, wizard.partnerScores], ["2", chouLbl2, wizard.opp2Scores]]
        .concat(isLoup ? [["3", chouLbl3, wizard.p3Scores]] : [])
        .filter(function (cs) { return cs[0] !== (oppView ? ovKey : "m"); })
        .map(function (cs) {
          return '<div class="sg-pad-opp"><span>' + esc(cs[1]) + "</span>" +
            '<button class="pad-btn sm" data-action="pad" data-dir="-1" data-opp="' + cs[0] + '">−</button>' +
            '<div class="pad-num sm">' + xLbl(cs[2][sh]) + "</div>" +
            '<button class="pad-btn sm" data-action="pad" data-dir="1" data-opp="' + cs[0] + '">+</button></div>';
        }).join("")
      : "") +
    "</div>";

  /* Ressenti de la partie (facultatif, une seule réponse, sans effet sur le score) */
  html += '<div class="card" style="margin-bottom:12px"><div class="card-title">Ressenti de la partie<span class="card-hint">facultatif \u00b7 jamais pris en compte dans le score</span></div><div class="chips">';
  MOODS.forEach(function (m, i) {
    html += '<button class="chip' + (wizard.mood === i ? " active" : "") + '" data-action="wiz-mood" data-i="' + i + '">' + esc(m) + "</button>";
  });
  html += "</div></div>";

  /* Barre de score live */
  var gross = 0, pts = 0, played = 0;
  for (var i = 0; i < course.pars.length; i++) {
    gross += wizard.scores[i];
    pts += stablefordHole(wizard.scores[i], course.pars[i], strokesReceived(me.index, course, i));
    played++;
  }
  var vsPar = gross - coursePar(course);
  var puttsTotal = 0, anyPutts = false, girCount = 0, anyGir = false;
  for (var gi = 0; gi < course.pars.length; gi++) {
    var dd = wizard.details[gi];
    if (dd.p !== null) { puttsTotal += dd.p; anyPutts = true; }
    var gg = (dd.g === true || dd.g === false) ? dd.g : (dd.p !== null && wizard.scores[gi] >= 1 ? (wizard.scores[gi] - dd.p) <= (course.pars[gi] - 2) : null);
    if (gg !== null) { anyGir = true; if (gg) girCount++; }
  }
  html += '<div class="scorebar">' +
    '<div class="sb-item"><div class="sb-v">' + gross + '</div><div class="sb-l">Brut</div></div>' +
    '<div class="sb-item"><div class="sb-v">' + vsParLabel(vsPar) + '</div><div class="sb-l">vs Par</div></div>' +
    '<div class="sb-item"><div class="sb-v">' + pts + '</div><div class="sb-l">Points</div></div>' +
    (anyPutts ? '<div class="sb-item"><div class="sb-v">' + puttsTotal + '</div><div class="sb-l">Putts</div></div>' : "") +
    (anyGir ? '<div class="sb-item"><div class="sb-v">' + girCount + '</div><div class="sb-l">GIR</div></div>' : "") +
    '<button class="btn btn-primary" style="padding:12px 22px" data-action="wiz-save">' + (isEdit ? "Enregistrer ✔" : "Valider ✔") + "</button></div>" +
    '<div class="score-spacer"></div>';
  return html;
}

function keypadHtml(inPutts) {
  var out = '<div class="pad-keypad">';
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (v) {
    out += '<button class="pk-btn" data-action="pad-set" data-v="' + v + '">' + v + "</button>";
  });
  if (inPutts) {
    out += '<button class="pk-btn wide" data-action="pad-putt-clear">Effacer</button>' +
      '<button class="pk-btn wide" data-action="pad-next">Suivant →</button>';
  } else {
    out += '<button class="pk-btn" data-action="pad-set" data-v="10">10</button>' +
      '<button class="pk-btn" data-action="pad-par">Par</button>' +
      '<button class="pk-btn" data-action="pad-set" data-v="x" title="Trou non terminé (croix)">X</button>';
  }
  out += "</div>";
  return out;
}

/* Grille de saisie : lignes Score / GIR / Putts, pastel alterné thématique golf */
/* Formules de groupe (lapin, skins, banquier, shamble) : joueurs présents,
   cartes dans l'ordre des slots et coups reçus par trou si comptage net. */
function grpNOf(w) {
  return 1 + [w.chou1, w.chou2, w.chou3].filter(Boolean).length;
}
function grpArrsOf(w) {
  var arrs = [w.scores];
  [w.chou1, w.chou2, w.chou3].forEach(function (id, i) {
    if (id) arrs.push([w.partnerScores, w.opp2Scores, w.p3Scores][i]);
  });
  return arrs;
}
function grpRecsOf(w, course) {
  if (w.grpNet === false) return null;
  var ids = [state.me, w.chou1, w.chou2, w.chou3];
  var slots = ["me", "p1", "p2", "p3"];
  var n = grpNOf(w);
  var recs = {};
  for (var i = 0; i < n; i++) {
    var p = ids[i] ? playerById(ids[i]) : null;
    recs[slots[i]] = p ? course.pars.map(function (_, h) { return strokesReceived(p.index, course, h); }) : null;
  }
  return recs;
}

function scoreGridHtml(course) {
  var n = course.pars.length;
  var ovKeyG = oppViewNow();
  var oppView = ovKeyG !== false;
  var scoreArr = wizard.scores;
  if (ovKeyG === "opp") scoreArr = wizard.oppScores;
  else if (ovKeyG === "p1") scoreArr = wizard.partnerScores;
  else if (ovKeyG === "p2") scoreArr = wizard.opp2Scores;
  var recv = wizard.type === "matchplay" && wizard.net ? wizardRecvArrays(course) : null;
  var mpG = null;
  var fPtsG = null;
  if (wizard.type === "chouette") {
    fPtsG = chouettePoints(wizard.scores, wizard.partnerScores, wizard.opp2Scores).pts.map(function (pp) { return pp[0]; });
  } else if (wizard.type === "leloup") {
    var wRecG = wizard.wolfNet
      ? { me: course.pars.map(function (_, h) { return strokesReceived(playerById(state.me).index, course, h); }),
          p1: course.pars.map(function (_, h) { var p = playerById(wizard.chou1); return p ? strokesReceived(p.index, course, h) : 0; }),
          p2: course.pars.map(function (_, h) { var p = playerById(wizard.chou2); return p ? strokesReceived(p.index, course, h) : 0; }),
          p3: course.pars.map(function (_, h) { var p = playerById(wizard.chou3); return p ? strokesReceived(p.index, course, h) : 0; }) }
      : null;
    fPtsG = wolfPoints({ me: wizard.scores, p1: wizard.partnerScores, p2: wizard.opp2Scores, p3: wizard.p3Scores }, wizard.wolfTeams || [], wRecG).pts.map(function (pp) { return pp[0]; });
  } else if (wizard.type === "lapin" || wizard.type === "skins" || wizard.type === "banquier" || wizard.type === "shamble") {
    var gArrsG = grpArrsOf(wizard);
    var gRecsG = grpRecsOf(wizard, course);
    if (wizard.type === "lapin") {
      fPtsG = lapinPoints(gArrsG, gRecsG).pts.map(function (pp) { return pp[0]; });
    } else if (wizard.type === "skins") {
      var skG = skinsPoints(gArrsG, gRecsG, wizard.skinsClose === "share" ? "share" : "none");
      fPtsG = skG.perHole.map(function (ph) { return ph.winner === 0 ? ph.value : 0; });
    } else if (wizard.type === "shamble") {
      var rkG = ["me", "p1", "p2", "p3"], shamRunG = 0;
      fPtsG = course.pars.map(function (par, h) {
        shamRunG += shambleHole(gArrsG.map(function (aa) { return aa[h]; }),
          gArrsG.map(function (_, i) { return gRecsG && gRecsG[rkG[i]] ? gRecsG[rkG[i]][h] : 0; }),
          Math.min(wizard.shamRetain || 2, gArrsG.length), par);
        return shamRunG;
      });
    } else {
      var bqG = banquierSimulate(gArrsG, gRecsG, { reserve: wizard.banqReserve || 100, stake: wizard.banqStake || 1, banker0: wizard.banqBanker || "me", doubles: wizard.banqDoubles || {} });
      fPtsG = course.pars.map(function (_, h) { return bqG.balanceLog[h] ? bqG.balanceLog[h]["me"] : (wizard.banqReserve || 100); });
    }
  } else if (wizard.type === "matchplay" && wizard.includeOpp && wizard.oppScores) {
    mpG = matchPlayHoles({ team: wizard.team || "solo", scores: wizard.scores, partnerScores: wizard.partnerScores, oppScores: wizard.oppScores, opp2Scores: wizard.opp2Scores, crs: wizard.crs ? [wizard.crs.me, wizard.crs.part || 0, wizard.crs.opp, wizard.crs.opp2 || 0] : null, pct: wizard.netPct, net: wizard.net, course: course });
  }
  var mscG = mpG ? matchScoreLabel(mpG.a, mpG.b) : null;
  var blocks = n > 9 ? [[0, 9, "Aller · trous 1-9"], [9, n, "Retour · trous 10-" + n]] : [[0, n, n + " trous"]];
  var out = "";
  blocks.forEach(function (b) {
    out += '<div class="sg-block"><div class="sg-block-title">' + b[2] + '</div><div class="sg-rows">';
    out += '<div class="sg-r"><span class="sg-lbl">Trou</span>';
    for (var h = b[0]; h < b[1]; h++) {
      var mCls = "";
      if (mpG) {
        mCls = mpG.a[h] < mpG.b[h] ? " won" : mpG.a[h] > mpG.b[h] ? " lost" : " half";
        if (mscG.lead !== 0 && mscG.decidedHole === h + 1) mCls += " victory";
      }
      out += '<span class="sg-h' + (h % 2 ? " alt" : "") + mCls + '"><b>' + (h + 1) + "</b><i>Par " + course.pars[h] + "</i></span>";
    }
    out += '</div><div class="sg-r"><span class="sg-lbl">Score</span>';
    for (var hs = b[0]; hs < b[1]; hs++) {
      var isXc = !scoreArr[hs] || scoreArr[hs] < 1;
      var diff = isXc ? null : scoreArr[hs] - course.pars[hs];
      out += '<button class="sg-cell' + (hs % 2 ? " alt" : "") + (hs === wizard.selHole ? " sel" : "") +
        (isXc ? " pick" : diff <= -1 ? " under" : diff >= 1 ? " over" : "") +
        '" data-action="sg-select" data-hole="' + hs + '"><span class="sg-score">' + (isXc ? "X" : scoreArr[hs]) + "</span>" + scoreBadge(diff) + "</button>";
    }
    if (mpG) {
      out += '</div><div class="sg-r"><span class="sg-lbl">Match</span>';
      var runM = 0;
      for (var hm = b[0]; hm < b[1]; hm++) {
        if (mpG.a[hm] < mpG.b[hm]) runM++;
        else if (mpG.a[hm] > mpG.b[hm]) runM--;
        out += '<span class="sg-match ' + (runM > 0 ? "w" : runM < 0 ? "l" : "e") + '">' + (runM > 0 ? "+" + runM : runM < 0 ? String(runM) : "E") + "</span>";
      }
    }
    if (fPtsG) {
      out += '</div><div class="sg-r"><span class="sg-lbl">Formule</span>';
      var runGP = 0;
      for (var hgp = b[0]; hgp < b[1]; hgp++) {
        runGP += fPtsG[hgp];
        out += '<span class="sg-match ' + (fPtsG[hgp] > 0 ? "w" : fPtsG[hgp] < 1 ? "l" : "e") + '">' + runGP + "</span>";
      }
    }
    if (recv) {
      var rvArr = oppView ? recv.opp : recv.me;
      out += '</div><div class="sg-r"><span class="sg-lbl">Reçus</span>';
      for (var hr = b[0]; hr < b[1]; hr++) {
        out += '<span class="sg-recv' + (hr % 2 ? " alt" : "") + '">' + (rvArr[hr] > 0 ? "+" + rvArr[hr] : "·") + "</span>";
      }
    }
    if (wizard.team === "fourball" && !oppView) {
      out += '</div><div class="sg-r"><span class="sg-lbl">Part.</span>';
      for (var hpa = b[0]; hpa < b[1]; hpa++) {
        var pX = !wizard.partnerScores[hpa] || wizard.partnerScores[hpa] < 1;
        var pdiff = pX ? null : wizard.partnerScores[hpa] - course.pars[hpa];
        out += '<button class="sg-cell' + (hpa % 2 ? " alt" : "") + (wizard.selHole === hpa && wizard.entryTarget === "partner" ? " sel" : "") +
          (pX ? " pick" : pdiff <= -1 ? " under" : pdiff >= 1 ? " over" : "") +
          '" title="Balle du partenaire" data-action="sg-select" data-hole="' + hpa + '" data-t="partner"><span class="sg-score">' + (pX ? "X" : wizard.partnerScores[hpa]) + "</span>" + scoreBadge(pdiff) + "</button>";
      }
    }
    if (wizard.team === "fourball" && wizard.includeOpp) {
      out += '</div><div class="sg-r"><span class="sg-lbl">Adv. 2</span>';
      for (var ho2 = b[0]; ho2 < b[1]; ho2++) {
        var o2X = !wizard.opp2Scores[ho2] || wizard.opp2Scores[ho2] < 1;
        var o2diff = o2X ? null : wizard.opp2Scores[ho2] - course.pars[ho2];
        out += '<button class="sg-cell' + (ho2 % 2 ? " alt" : "") + (wizard.selHole === ho2 && wizard.entryTarget === "opp2" ? " sel" : "") +
          (o2X ? " pick" : o2diff <= -1 ? " under" : o2diff >= 1 ? " over" : "") +
          '" title="Balle du partenaire adverse" data-action="sg-select" data-hole="' + ho2 + '" data-t="opp2"><span class="sg-score">' + (o2X ? "X" : wizard.opp2Scores[ho2]) + "</span>" + scoreBadge(o2diff) + "</button>";
      }
    }
    if (!oppView) {
    out += '</div><div class="sg-r"><span class="sg-lbl">GIR</span>';
    for (var hg = b[0]; hg < b[1]; hg++) {
      var d = wizard.details[hg];
      var g = d.g;
      var derived = null;
      if (g !== true && g !== false && d.p !== null && wizard.scores[hg] >= 1) derived = (wizard.scores[hg] - d.p) <= (course.pars[hg] - 2);
      var eff = g !== true && g !== false ? derived : g;
      var cls = eff === true ? " hit" : eff === false ? " miss" : "";
      if (eff !== null && g === null) cls += " auto";
      out += '<button class="sg-gir' + (hg % 2 ? " alt" : "") + cls + (hg === wizard.selHole ? " sel" : "") +
        '" title="Green en régulation (auto / oui / non)" data-action="gir-cycle" data-hole="' + hg + '">' +
        (eff === true ? "✓" : eff === false ? "✗" : "–") + "</button>";
    }
    out += '</div><div class="sg-r"><span class="sg-lbl">Putts</span>';
    for (var hp = b[0]; hp < b[1]; hp++) {
      var pv = wizard.details[hp].p;
      out += '<button class="sg-putt' + (hp % 2 ? " alt" : "") + (pv !== null ? " set" : "") + (hp === wizard.selHole ? " sel" : "") +
        '" title="Nombre de putts" data-action="putt-select" data-hole="' + hp + '">' + (pv === null ? "–" : pv) + "</button>";
    }
    if (wizard.detail) {
      out += '</div><div class="sg-r"><span class="sg-lbl">Départ</span>';
      for (var hf = b[0]; hf < b[1]; hf++) {
        var fvh = wizard.details[hf].f;
        if (course.pars[hf] < 4) out += '<span class="sg-fw na' + (hf % 2 ? " alt" : "") + '" title="Fairway non compté sur un par 3">–</span>';
        else out += '<button class="sg-fw' + (hf % 2 ? " alt" : "") + (fvh === "hit" ? " hit" : fvh === "left" ? " left" : fvh === "right" ? " right" : "") + (hf === wizard.selHole ? " sel" : "") +
          '" title="Départ : fairway touché / manqué à gauche / manqué à droite (toucher pour changer)" data-action="fairway-cycle" data-hole="' + hf + '">' +
          (fvh === "hit" ? "✓" : fvh === "left" ? "←" : fvh === "right" ? "→" : "–") + "</button>";
      }
      out += '</div><div class="sg-r"><span class="sg-lbl">Pén.</span>';
      for (var hpen = b[0]; hpen < b[1]; hpen++) {
        var penV = wizard.details[hpen].pen || 0;
        out += '<button class="sg-detnum' + (hpen % 2 ? " alt" : "") + (penV > 0 ? " set" : "") + (hpen === wizard.selHole ? " sel" : "") +
          '" title="Pénalités sur le trou (toucher pour augmenter, cycle 0-3)" data-action="det-cycle" data-key="pen" data-hole="' + hpen + '">' + (penV > 0 ? penV : "·") + "</button>";
      }
      out += '</div><div class="sg-r"><span class="sg-lbl">Bunk.</span>';
      for (var hbn = b[0]; hbn < b[1]; hbn++) {
        var bnV = wizard.details[hbn].b || 0;
        out += '<button class="sg-detnum' + (hbn % 2 ? " alt" : "") + (bnV > 0 ? " set" : "") + (hbn === wizard.selHole ? " sel" : "") +
          '" title="Bunkers sur le trou (toucher pour augmenter, cycle 0-3)" data-action="det-cycle" data-key="b" data-hole="' + hbn + '">' + (bnV > 0 ? bnV : "·") + "</button>";
      }
      out += '</div><div class="sg-r"><span class="sg-lbl">Raté</span>';
      for (var hgm = b[0]; hgm < b[1]; hgm++) {
        var gmv = wizard.details[hgm].gm || null;
        var gmlbl = gmv === "short" ? "↓" : gmv === "long" ? "↑" : gmv === "left" ? "←" : gmv === "right" ? "→" : "–";
        out += '<button class="sg-fw' + (hgm % 2 ? " alt" : "") + (gmv ? " " + gmv : "") + (hgm === wizard.selHole ? " sel" : "") +
          '" title="Direction du green manqué : court (↓) / long (↑) / gauche (←) / droite (→) — toucher pour changer" data-action="girmiss-cycle" data-hole="' + hgm + '">' + gmlbl + "</button>";
      }
    }
    }
    out += "</div></div></div>";
  });
  return out;
}

/* Vue carte d'un autre joueur active ? Renvoie "opp", "p1", "p2" ou false */
function oppViewNow() {
  if (!wizard) return false;
  if (wizard.type === "chouette" || wizard.type === "leloup" || wizard.type === "lapin" || wizard.type === "skins" || wizard.type === "banquier" || wizard.type === "shamble") return wizard.cardView === "me" ? false : wizard.cardView;
  if (wizard.type === "matchplay" && wizard.includeOpp && wizard.cardView === "opp") return "opp";
  return false;
}

/* Tableau de score actuellement édité (ma carte, adverse, ou co-équipier) */
function activeScoreArr() {
  var ov = oppViewNow();
  if (ov === "opp") return wizard.oppScores;
  if (ov === "p1") return wizard.partnerScores;
  if (ov === "p2") return wizard.opp2Scores;
  if (ov === "p3") return wizard.p3Scores;
  return wizard.scores;
}

/* ============================================================
   ACTIONS
   ============================================================ */

/* Explication brève affichée sous les icônes de format (étape 2 de l'assistant) */
var WIZ_FORMAT_INFO = {
  amical: "⛳ Carte libre : Stableford, brut et statistiques enregistrés, sans enjeu de compétition.",
  competition: "🏆 Carte officielle : compte pour les classements, compétitions et badges de performance.",
  doublebogey: "📏 Double Bogey Net : chaque trou est plafonné à par + 2 + coups reçus ; le total ajusté le plus faible gagne, le brut reste conservé.",
  multi: "🤝 Partie libre à plusieurs : chacun joue sa balle et sa carte, avec saisie des cartes des partenaires.",
  matchplay: "⚔️ Trou par trou contre un adversaire : chaque trou gagné donne un point d'avance (simple, Foursome ou 4 Balles).",
  chouette: "🦊 3 joueurs, 6 points par trou (4-2-0) : les égalités partagent les points, le total le plus élevé gagne.",
  leloup: "🐺 4 joueurs, le loup tourne à chaque trou : allié (2 pts), seul (3 pts) ou aveugle (4 pts) — le total le plus élevé gagne.",
  lapin: "🐇 À chaque trou, 1 point par adversaire strictement battu : le lapin repart de zéro à chaque départ.",
  skins: "🪙 Un skin en jeu par trou, gagné seulement en solo meilleur ; en cas d'égalité, il se reporte et grossit.",
  banquier: "🏦 3 ou 4 joueurs : chaque attaquant affronte la banque (mise, doublage possible) ; le solde final le plus élevé gagne.",
  shamble: "⛳ En équipe de 2 à 4 : meilleur départ, chacun termine sa balle ; les N meilleurs scores de l'équipe comptent par trou.",
};

function startWizard() {
  wizard = {
    step: 1,
    courseId: getCourses()[0].id,
    type: (state.settings && state.settings.defaultType) || "amical",
    date: todayISO(),
    oppId: null,
    scores: null,
    oppScores: null,
    includeOpp: false,
    detail: false,
    details: null,
    selHole: 0,
    entryTarget: "score",
    mood: null,
    category: ((state.settings && state.settings.defaultType) === "matchplay") ? "multi" : "solo",
    pronoOn: false, pronoAud: "public", pronoGroups: [],
    chou3: null,
    p3Scores: null,
    wolfTeams: null,
    wolfNet: true,
    grpNet: true,
    skinsClose: "none",
    shamRetain: 2,
    foursomeMode: "match",
    banqReserve: 100,
    banqStake: 1,
    banqBanker: "me",
    banqDoubles: {},
    name: "",
    champId: null,
    mates: [],
    noCard: false,
    cardLater: false,
    invite: true,
    quick: false,
    quickWinner: "me",
    quickScore: "",
    chou1: null,
    chou2: null,
    renardKey: "me",
    net: false,
    netPct: 100,
    cardView: "me",
    team: "solo",
    partnerId: null,
    opp2Id: null,
    partnerScores: null,
    opp2Scores: null,
    crs: { me: 0, part: 0, opp: 0, opp2: 0 },
  };
  currentView = "scorecard";
  render();
}

function wizardInitScores() {
  var course = courseById(wizard.courseId);
  wizard.scores = course.pars.slice();
  wizard.oppScores = course.pars.slice();
  wizard.partnerScores = course.pars.slice();
  wizard.opp2Scores = course.pars.slice();
  wizard.p3Scores = course.pars.slice();
  wizard.details = course.pars.map(function () { return { p: null, f: null, pen: 0, b: 0, g: null, gm: null }; });
  wizard.selHole = 0;
  wizardPrefillCrs();
}

/* Préremplissage des coups reçus selon les index (boules de départ).
   Foursome : 50 % des coups reçus combinés de chaque équipe (règle WHS). */
function wizardPrefillCrs() {
  var course = courseById(wizard.courseId);
  var me = playerById(state.me);
  var tot = function (idx) { var t = 0; for (var h = 0; h < course.pars.length; h++) t += strokesReceived(idx, course, h); return t; };
  var crMe = tot(me.index);
  var crOpp = wizard.oppId ? tot(playerById(wizard.oppId).index) : 0;
  var crPart = wizard.partnerId ? tot(playerById(wizard.partnerId).index) : 0;
  var crOpp2 = wizard.opp2Id ? tot(playerById(wizard.opp2Id).index) : 0;
  if (wizard.team === "foursome") {
    wizard.crs.me = Math.round((crMe + crPart) / 2);
    wizard.crs.opp = Math.round((crOpp + crOpp2) / 2);
    wizard.crs.part = 0;
    wizard.crs.opp2 = 0;
  } else {
    wizard.crs.me = crMe;
    wizard.crs.part = crPart;
    wizard.crs.opp = crOpp;
    wizard.crs.opp2 = crOpp2;
  }
}

/* Ligne d'info des coups rendus effectifs (étape 2, mode net) */
function netInfoHtml(wiz, course, pct) {
  var crsArr = [wiz.crs.me || 0, wiz.crs.part || 0, wiz.crs.opp || 0, wiz.crs.opp2 || 0];
  if (wiz.team === "fourball") {
    var rs = groupReceivers(crsArr, course, pct);
    return "Coups rendus effectifs : toi " + sumArr(rs[0]) + " · partenaire " + sumArr(rs[1]) + " · adverse " + sumArr(rs[2]) + " · part. adv. " + sumArr(rs[3]);
  }
  var nr = netReceiversTotals(crsArr[0], crsArr[2], course, pct);
  return "Coups rendus : " + nr.totA + " vs " + nr.totB +
    (nr.eff ? " → <b>" + nr.eff + "</b> coup" + (nr.eff > 1 ? "s" : "") + " rendus effectifs" : " → aucune différence");
}

/* Coups reçus par trou pour l'assistant (0 partout hors mode net) */
function wizardRecvArrays(course) {
  var n = course.pars.length, zero = [], i;
  for (i = 0; i < n; i++) zero.push(0);
  var crs = [wizard.crs.me || 0, wizard.crs.part || 0, wizard.crs.opp || 0, wizard.crs.opp2 || 0];
  if (!wizard.net) return { me: zero, part: zero, opp: zero, opp2: zero };
  if (wizard.team === "fourball") {
    var rs = groupReceivers(crs, course, wizard.netPct);
    return { me: rs[0], part: rs[1], opp: rs[2], opp2: rs[3] };
  }
  var nr = netReceiversTotals(crs[0], crs[2], course, wizard.netPct);
  return { me: nr.a, part: zero, opp: nr.b, opp2: zero };
}

function updateSavedRound() {
  var course = courseById(wizard.courseId);
  var r = state.rounds.filter(function (x) { return x.id === wizard.editId; })[0];
  if (!r) { wizard = null; currentView = "stats"; uiState.statsTab = "cartes"; render(); return; }
  var wasPlanned = !!r.planned;
  if (wizard.quick) {
    var qInU = document.getElementById("quickScore");
    r.scores = null; r.details = null; r.oppScores = null;
    r.noCard = true; r.planned = false;
    r.quick = { winner: wizard.quickWinner || "me", score: ((qInU ? qInU.value.trim() : wizard.quickScore) || "") };
    if (r.type === "matchplay" && r.oppId) {
      var chQ = findChallenge(state.me, r.oppId);
      if (chQ && chQ.status !== "completed") {
        chQ.status = "completed";
        var wTxtQ = r.quick.winner === "me" ? "Tu gagnes" : r.quick.winner === "opp" ? playerById(r.oppId).name.split(" ")[0] + " gagne" : "Égalité";
        notify("⚔️", "Défi vs <b>" + esc(playerById(r.oppId).name) + "</b> terminé : " + wTxtQ + (r.quick.score ? " " + esc(r.quick.score) : "") + ".", "defi");
      }
    }
    saveState(); wizard = null; uiState.roundId = r.id; currentView = "round"; render();
    toast("☘️ Résultat du match enregistré !");
    return;
  }
  var dateParts = (wizard.date || todayISO()).split("-");
  r.date = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]), 12).getTime();
  r.type = wizard.type;
  r.scores = wizard.scores.slice();
  r.details = wizard.details.some(function (d) { return d.p !== null || d.g !== null || d.f !== null || d.pen > 0 || d.b > 0 || d.gm; })
    ? wizard.details.map(function (d) { return { p: d.p, f: d.f, pen: d.pen, b: d.b, g: d.g, gm: d.gm || null }; }) : null;
  r.oppScores = wizard.type === "matchplay" && wizard.includeOpp ? wizard.oppScores.slice() : null;
  r.net = wizard.type === "matchplay" && wizard.net ? true : false;
  r.netPct = wizard.type === "matchplay" && wizard.net ? (wizard.netPct || 100) : null;
  r.champId = wizard.champId || null;
  r.team = wizard.type === "chouette" ? "chouette" : wizard.type === "leloup" ? "leloup" : (wizard.type === "matchplay" ? (wizard.team || "solo") : null);
  r.partnerId = wizard.type === "chouette" || wizard.type === "leloup" ? wizard.chou1 : (wizard.type === "matchplay" && wizard.team !== "solo" ? wizard.partnerId : null);
  r.opp2Id = wizard.type === "chouette" || wizard.type === "leloup" ? wizard.chou2 : (wizard.type === "matchplay" && wizard.team !== "solo" ? wizard.opp2Id : null);
  r.partnerScores = wizard.type === "chouette" || wizard.type === "leloup" || (wizard.type === "matchplay" && wizard.team === "fourball") ? wizard.partnerScores.slice() : null;
  r.opp2Scores = wizard.type === "chouette" || wizard.type === "leloup" || (wizard.type === "matchplay" && wizard.team === "fourball" && wizard.includeOpp) ? wizard.opp2Scores.slice() : null;
  r.p3Id = wizard.type === "leloup" ? wizard.chou3 : null;
  r.p3Scores = wizard.type === "leloup" ? wizard.p3Scores.slice() : null;
  r.wolfTeams = wizard.type === "leloup" ? wizard.wolfTeams.map(function (t) { return { mode: t.mode, partner: t.partner || null }; }) : null;
  r.wolfNet = wizard.type === "leloup" ? (wizard.wolfNet ? true : false) : null;
  r.foursomeMode = wizard.type === "matchplay" && wizard.team === "foursome" ? (wizard.foursomeMode === "stroke" ? "stroke" : "match") : null;
  r.crs = wizard.type === "matchplay" && wizard.net ? { me: wizard.crs.me, part: wizard.crs.part, opp: wizard.crs.opp, opp2: wizard.crs.opp2 } : null;
  r.name = wizard.name || r.name || null;
  r.mood = (wizard.mood === undefined || wizard.mood === null) ? null : wizard.mood;
  r.planned = false;
  r.noCard = false;
  applyGrpFields(r, wizard, true);
  recordAces(r);
  grantRoundXp(r);
  settlePronosForRound(r);
  saveState();
  wizard = null;
  uiState.roundId = r.id;
  currentView = "round";
  render();
  toast(wasPlanned ? "⛳ Carte ajoutée ✔" : "Carte mise à jour ✔");
}

/* Historique des trous en un : conservé à chaque partie, attribution unique du badge */
function recordAces(r) {
  if (!r.scores || r.planned) return;
  if (!state.aces) state.aces = [];
  var course = courseById(r.courseId);
  r.scores.forEach(function (s, h) {
    if (s !== 1) return;
    var exists = state.aces.some(function (a) { return a.roundId === r.id && a.hole === h; });
    if (exists) return;
    state.aces.push({ userId: r.userId, roundId: r.id, courseId: r.courseId, hole: h, date: r.date });
    notify("\ud83c\udfaf", "Trou en un au trou " + (h + 1) + " sur " + esc(course ? course.name : "le parcours") + " \u2014 la l\u00e9gende grandit !", "exploit");
  });
}

/* Champs des formules de groupe (lapin, skins, banquier, shamble) :
   ids des joueurs, paramètres verrouillés au départ, cartes si saisies. */
function applyGrpFields(r, w, withScores) {
  if (["lapin", "skins", "banquier", "shamble"].indexOf(w.type) === -1) return r;
  r.team = w.type;
  r.partnerId = w.chou1 || null;
  r.opp2Id = w.chou2 || null;
  r.p3Id = w.chou3 || null;
  if (withScores) {
    r.partnerScores = w.chou1 ? w.partnerScores.slice() : null;
    r.opp2Scores = w.chou2 ? w.opp2Scores.slice() : null;
    r.p3Scores = w.chou3 ? w.p3Scores.slice() : null;
  } else {
    r.partnerScores = null;
    r.opp2Scores = null;
    r.p3Scores = null;
  }
  r.grpNet = w.type === "banquier" ? null : (w.grpNet !== false);
  r.skinsClose = w.type === "skins" ? (w.skinsClose === "share" ? "share" : "none") : null;
  r.shamRetain = w.type === "shamble" ? (w.shamRetain || 2) : null;
  r.banqReserve = w.type === "banquier" ? Math.max(10, w.banqReserve || 100) : null;
  r.banqStake = w.type === "banquier" ? (w.banqStake || 1) : null;
  r.banqBanker0 = w.type === "banquier" ? (w.banqBanker || "me") : null;
  r.banqDoubles = w.type === "banquier" && w.banqDoubles ? JSON.parse(JSON.stringify(w.banqDoubles)) : null;
  return r;
}

function saveRound() {
  /* Vérification anti-erreur de saisie : un score de 1 doit être confirmé */
  var aceHoles = [];
  (wizard.scores || []).forEach(function (s, h) { if (s === 1) aceHoles.push(h + 1); });
  if (aceHoles.length && !wizard.aceOk) {
    openModal('<div class="card"><div class="card-title">\ud83c\udfaf Un trou en un ?</div>' +
      '<div style="font-size:13px;color:var(--ink-soft);margin-bottom:12px">Un score de <b>1</b> est saisi au trou' + (aceHoles.length > 1 ? "s " : " ") + aceHoles.join(", ") + ". V\u00e9rifie ta carte : un trou en un, \u00e7a se confirme !</div>" +
      '<button class="btn btn-primary btn-block" data-action="ace-confirm">Oui, trou en un confirm\u00e9</button>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:8px" data-action="close-modal">Corriger ma saisie</button></div>');
    return;
  }
  if (wizard.editId) { updateSavedRound(); return; }
  if (wizard.category === "multi" && wizard.type === "multi" && wizard.noCard) { saveNoCardRound(); return; }
  if (wizard.type === "matchplay" && wizard.quick) { saveQuickRound(); return; }
  var course = courseById(wizard.courseId);
  var dateParts = (wizard.date || todayISO()).split("-");
  var ts = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]), 12).getTime();
  var me = playerById(state.me);

  var myRoundsBefore = state.rounds.filter(function (r) { return r.userId === state.me; });
  var prevBadgeKeys = {};
  evaluateBadges(aggregateStats(myRoundsBefore)).forEach(function (b) { if (b.earned) prevBadgeKeys[b.key] = true; });

  var round = {
    id: uid("r"),
    userId: state.me,
    courseId: wizard.courseId,
    type: wizard.type,
    date: ts,
    index: me.index,
    scores: wizard.scores.slice(),
    details: wizard.details.some(function (d) { return d.p !== null || d.g !== null || d.f !== null || d.pen > 0 || d.b > 0 || d.gm; })
      ? wizard.details.map(function (d) { return { p: d.p, f: d.f, pen: d.pen, b: d.b, g: d.g, gm: d.gm || null }; }) : null,
    oppScores: wizard.type === "matchplay" && wizard.includeOpp ? wizard.oppScores.slice() : null,
    champId: wizard.champId || null,
    oppId: wizard.type === "matchplay" ? wizard.oppId : null,
    net: wizard.type === "matchplay" && wizard.net ? true : false,
    netPct: wizard.type === "matchplay" && wizard.net ? (wizard.netPct || 100) : null,
    team: wizard.type === "chouette" ? "chouette" : wizard.type === "leloup" ? "leloup" : (wizard.type === "matchplay" ? (wizard.team || "solo") : null),
    partnerId: wizard.type === "chouette" || wizard.type === "leloup" ? wizard.chou1 : (wizard.type === "matchplay" && wizard.team !== "solo" ? wizard.partnerId : null),
    opp2Id: wizard.type === "chouette" || wizard.type === "leloup" ? wizard.chou2 : (wizard.type === "matchplay" && wizard.team !== "solo" ? wizard.opp2Id : null),
    partnerScores: wizard.type === "chouette" || wizard.type === "leloup" || (wizard.type === "matchplay" && wizard.team === "fourball") ? wizard.partnerScores.slice() : null,
    opp2Scores: wizard.type === "chouette" || wizard.type === "leloup" || (wizard.type === "matchplay" && wizard.team === "fourball" && wizard.includeOpp) ? wizard.opp2Scores.slice() : null,
    p3Id: wizard.type === "leloup" ? wizard.chou3 : null,
    p3Scores: wizard.type === "leloup" ? wizard.p3Scores.slice() : null,
    wolfTeams: wizard.type === "leloup" ? wizard.wolfTeams.map(function (t) { return { mode: t.mode, partner: t.partner || null }; }) : null,
    wolfNet: wizard.type === "leloup" ? (wizard.wolfNet ? true : false) : null,
    crs: wizard.type === "matchplay" && wizard.net ? { me: wizard.crs.me, part: wizard.crs.part, opp: wizard.crs.opp, opp2: wizard.crs.opp2 } : null,
    name: wizard.name || null,
    mood: (wizard.mood === undefined || wizard.mood === null) ? null : wizard.mood,
    foursomeMode: wizard.type === "matchplay" && wizard.team === "foursome" ? (wizard.foursomeMode === "stroke" ? "stroke" : "match") : null,
    players: wizard.type === "multi" ? wizard.mates.slice() : null,
  };
  applyGrpFields(round, wizard, true);
  state.rounds.unshift(round);
  recordAces(round);

  /* Records et performances notables : notification + publication dans le fil pour les amis */
  var recs = round.scores ? detectRecords(roundDetail(round), myRoundsBefore) : [];
  recs.forEach(function (rec) {
    notify(rec.emoji, "<b>Record :</b> " + rec.text, "record");
    state.posts.unshift({
      id: uid("p"),
      userId: state.me,
      type: "record",
      roundId: round.id,
      title: rec.title,
      text: rec.text,
      emoji: rec.emoji,
      date: Date.now(),
      reactions: {},
    });
  });

  /* XP de la partie en premier (idempotent — mettre la carte à jour ne rapporte pas
     deux fois) : la base et la performance ne doivent jamais être privées par le
     plafond journalier à cause des XP de badges attribués dans la foulée. */
  grantRoundXp(round);

  /* Nouveaux mérites (badges) */
  evaluateBadges(aggregateStats(state.rounds.filter(function (r) { return r.userId === state.me; }))).forEach(function (b) {
    if (!BADGES_LOCKED && b.earned && !prevBadgeKeys[b.key]) {
      notify("🏅", "Nouveau mérite : <b>" + esc(b.name) + "</b> " + b.emoji, "badge");
      grantXp("badge", "merite-" + b.key, XP_RULES.badge, "Mérite débloqué : " + b.name);
    }
  });

  /* Nouveaux badges de progression (gamification) */
  evaluateProgress(false);

  /* Parrainage : la première partie enregistrée par le filleul valide le parrainage */
  validateSponsorshipsFor(state.me);

  /* Publication dans le fil */
  state.posts.unshift({
    id: uid("p"),
    userId: state.me,
    type: "round",
    roundId: round.id,
    date: Date.now(),
    reactions: {},
  });

  /* Invitations + rappel la veille à 19h pour les parties multijoueurs à venir */
  if (wizard.invite && wizard.category === "multi") {
    var matesInv = wizard.type === "multi" ? wizard.mates
      : wizard.type === "chouette" ? [wizard.chou1, wizard.chou2]
      : wizard.type === "leloup" ? [wizard.chou1, wizard.chou2, wizard.chou3]
      : (wizard.type === "lapin" || wizard.type === "skins" || wizard.type === "banquier" || wizard.type === "shamble") ? [wizard.chou1, wizard.chou2, wizard.chou3].filter(function (x) { return x; })
      : wizard.oppId ? [wizard.oppId] : [];
    createGameInvites(ts, round.courseId, matesInv);
  }

  /* Clôture du défi en match-play */
  if (round.type === "matchplay" && round.oppId && (!round.team || round.team === "solo")) {
    var ch = findChallenge(state.me, round.oppId);
    if (ch && ch.status !== "completed") {
      ch.status = "completed";
      var nrC = round.net ? netReceivers(me.index, playerById(round.oppId).index, course, round.netPct) : null;
      var res = matchResult(round.scores, round.oppScores || round.scores.map(function (s) { return s; }), course, nrC ? nrC.a : null, nrC ? nrC.b : null);
      if (res.win !== null) {
        notify("⚔️", "Défi vs <b>" + esc(playerById(round.oppId).name) + "</b> terminé : " + res.label + (round.net ? " (net)" : "") + ".", "defi");
        grantXp("defi", round.id, XP_RULES.defi, "Défi match-play terminé : " + res.label);
      }
    }
  }

  saveState();
  wizard = null;
  currentView = "accueil";
  render();
  toast("⛳ Partie enregistrée : " + roundSummary(round).points + " points !" + (recs.length ? " · 🏆 " + recs[0].title : ""));
}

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
    '<div class="field"><label>Genre (pour les badges sociaux)</label><select id="editSexe">' +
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
  else if (action === "reset-demo") { resetState(); uiState = { statsTab: "cartes", perfTab: "tableau", tabYear: "all", tabQuery: "", compileMetrics: ["vpar", "pts", "gir"], perfPeriod: "all", perfCourse: "all", perfFormat: "all", perfType: "all", wizCourseFilter: "all", friendsQuery: "", statSelIds: null, statSelOpen: false, statSelTmp: null, perfChamp: "all", evoInfo: null }; currentView = "accueil"; render(); closeModal(); toast("Données de démonstration réinitialisées"); }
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
    else if (action === "perf-course-tog") {
    var exC = uiState.perfCourseExcl = uiState.perfCourseExcl || [];
    var ciC = exC.indexOf(el.dataset.c);
    if (ciC === -1) exC.push(el.dataset.c); else exC.splice(ciC, 1);
    render();
  }
  else if (action === "perf-course-all") { uiState.perfCourseExcl = []; render(); }
  else if (action === "disp-course") { uiState.dispCourse = el.dataset.c; render(); }
  else if (action === "stat-filters-toggle") { uiState.statFiltersOpen = !uiState.statFiltersOpen; render(); }
  else if (action === "feedback-open") {
    if (CONFIG.FEEDBACK_URL) { try { window.open(CONFIG.FEEDBACK_URL, "_blank"); } catch (e2) {} }
    else toast("Formulaire en cours d’installation — le lien arrive très bientôt !");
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

/* Hydratation des icônes statiques puis rendu initial */
hydrateIcons();
render();
