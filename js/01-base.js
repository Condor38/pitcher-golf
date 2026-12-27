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
/* Badges, XP et parrainage : masqués pour la phase de test. Passer à true pour les réactiver. */
var SHOW_REWARDS = false;
var lastRenderedView = null;
var uiState = { roundId: null, playerId: null, playerBack: "amis", statsTab: "stats", perfTab: "tableau", tabYear: "all", tabQuery: "", compileMetrics: ["vpar", "pts", "dist", "mind"], perfPeriod: "all", perfCourse: "all", perfFormat: "all", perfType: "all", wizCourseFilter: "all", friendsQuery: "", profilTab: "profil", groupView: null, champId: null, champSort: "net", champManage: false, proStudentId: null, authTab: null, acHoles: 18, acName: "", acCity: "", dashScope: "round", statSelIds: null, statSelOpen: false, statSelTmp: null, perfChamp: "all", evoInfo: null, rankCat: "points", progYear: "total", chartMetric: "fir", chartA: null, chartB: null, objForm: false, objFreq: "week", objMetric: "rounds", objTarget: 1, acCountry: "", champTab: null, champWiz: null, calPersMonth: null, calPersDay: null, groupPanel: null };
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
  if (!SHOW_REWARDS || !p || !p.featuredBadge) return "";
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
    b.classList.toggle("active", b.dataset.nav === currentView || (currentView === "calendrier" && b.dataset.nav === "jouer") || (currentView === "groupes" && b.dataset.nav === "amis") || (currentView === "trophies" && b.dataset.nav === "profil") || (currentView === "prodossier" && b.dataset.nav === "amis"));
  });
  var badge = document.getElementById("notifBadge");
  var n = unreadCount();
  badge.classList.toggle("hidden", n === 0);
  badge.textContent = n;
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

