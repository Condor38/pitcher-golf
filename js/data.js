/* ============================================================
   Pitcher Golf — Données & persistance
   ============================================================ */

var STORE_KEY = "pitchergolf.v1";

/* ---------- Parcours intégrés ----------
   Données réelles relevées sur les sites officiels et bases de scorecards
   (golfify.io, sites des clubs, 1golf.eu). Distances du départ de référence. */
var COURSES = [
  {
    id: "gc1",
    name: "Golf Club de Genève",
    city: "Vandœuvres — Suisse 🇨🇭",
    pars: [4, 4, 3, 4, 5, 4, 3, 5, 4, 4, 3, 4, 5, 4, 5, 4, 3, 4],
    hcp: [17, 5, 9, 15, 13, 1, 7, 11, 3, 16, 18, 6, 8, 2, 4, 14, 12, 10],
    meters: [292, 358, 163, 315, 443, 378, 196, 466, 389, 337, 180, 377, 512, 411, 513, 337, 160, 401],
    teeName: "Blancs",
    cr: 72.9,
    slope: 132,
  },
  {
    id: "gc2",
    name: "Golf Club de Lausanne",
    city: "Lausanne — Suisse 🇨🇭",
    pars: [4, 4, 3, 4, 4, 5, 4, 3, 5, 4, 3, 4, 5, 4, 4, 4, 3, 5],
    hcp: [7, 5, 17, 3, 1, 9, 15, 11, 13, 2, 18, 12, 14, 4, 6, 8, 10, 16],
    meters: [382, 379, 124, 396, 399, 502, 314, 184, 480, 401, 134, 320, 431, 364, 373, 365, 152, 497],
    teeName: "Blancs",
    cr: 73.5,
    slope: 143,
  },
  {
    id: "gc3",
    name: "Crans-sur-Sierre — Sev. Ballesteros",
    city: "Crans-Montana — Suisse 🇨🇭",
    pars: [4, 5, 4, 4, 3, 4, 4, 3, 4, 4, 4, 3, 5, 4, 4, 3, 4, 5],
    hcp: [7, 3, 13, 11, 17, 1, 9, 15, 5, 8, 4, 16, 2, 10, 6, 18, 12, 14],
    meters: [410, 499, 376, 376, 174, 405, 403, 144, 405, 354, 359, 143, 465, 369, 331, 139, 335, 509],
    teeName: "Blancs",
    cr: 72.2,
    slope: 140,
  },
  {
    id: "gc4",
    name: "Golf Domaine de Divonne",
    city: "Divonne-les-Bains, Ain 🇫🇷",
    pars: [3, 4, 4, 4, 3, 5, 5, 5, 4, 3, 4, 3, 5, 5, 4, 3, 5, 3],
    hcp: [9, 15, 3, 1, 5, 13, 7, 17, 11, 12, 8, 6, 2, 4, 18, 14, 16, 10],
    meters: [132, 286, 322, 333, 156, 425, 417, 403, 317, 125, 349, 176, 476, 482, 258, 158, 396, 190],
    teeName: "Blancs",
    cr: 71.7,
    slope: 131,
  },
  {
    id: "gc5",
    name: "Evian Resort — Champions Course",
    city: "Évian-les-Bains, Haute-Savoie 🇫🇷",
    pars: [4, 3, 4, 4, 3, 4, 5, 3, 5, 4, 4, 4, 5, 3, 5, 3, 4, 5],
    hcp: [1, 17, 7, 3, 5, 4, 11, 16, 12, 6, 9, 2, 18, 14, 10, 13, 8, 15],
    meters: [414, 162, 354, 417, 186, 397, 541, 194, 505, 404, 339, 425, 483, 226, 519, 139, 334, 471],
    teeName: "Blancs",
    cr: 71.8,
    slope: 145,
  },
  {
    id: "gc6",
    name: "Golf Club de Chamonix",
    city: "Les Praz-de-Chamonix, Haute-Savoie 🇫🇷",
    pars: [4, 4, 3, 4, 5, 5, 4, 3, 4, 4, 3, 5, 3, 5, 4, 4, 5, 3],
    hcp: [3, 9, 15, 11, 13, 7, 1, 17, 5, 6, 16, 12, 18, 4, 8, 2, 10, 14],
    meters: [362, 339, 131, 370, 462, 505, 382, 142, 380, 337, 122, 479, 118, 515, 293, 361, 434, 165],
    teeName: "Blancs",
    cr: 71.4,
    slope: 125,
  },
  {
    id: "ac",
    name: "Pitcher Academy",
    city: "Parcours compact 9 trous",
    pars: [4, 3, 5, 4, 3, 4, 4, 3, 5],
  },
];

/* Tous les parcours : intégrés + parcours ajoutés par l'utilisateur */
function customCourses() {
  return (typeof state !== "undefined" && state && state.courses) ? state.courses : [];
}

function getCourses() {
  return COURSES.concat(customCourses());
}

function courseById(id) {
  var all = getCourses();
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return COURSES[0];
}

function coursePar(course) {
  return course.pars.reduce(function (a, p) { return a + p; }, 0);
}

/* ---------- Générateur déterministe (données de démo stables) ---------- */
function lcg(seed) {
  var s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* Génère une carte de scores : diff moyen (vs par) + bruit */
function genScores(seed, course, avgDiff, spread) {
  var rnd = lcg(seed);
  var out = [];
  for (var h = 0; h < course.pars.length; h++) {
    var noise = (rnd() * 2 - 1) * spread;
    var d = Math.max(-2, Math.min(4, Math.round(avgDiff + noise)));
    out.push(course.pars[h] + d);
  }
  return out;
}

function genOppScores(seed, course, avgDiff, spread) {
  return genScores(seed + 77, course, avgDiff, spread);
}

/* ---------- État de démonstration ---------- */
function daysAgo(n, hour) {
  var d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour || 10, Math.floor(Math.abs(Math.sin(n * 12.9898)) * 59), 0, 0);
  return d.getTime();
}
function daysAhead(n, hour) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(hour || 9, 30, 0, 0);
  return d.getTime();
}

function seedState() {
  var gc1 = courseById("gc1");
  var gc2 = courseById("gc2");
  var gc3 = courseById("gc3");
  var gc4 = courseById("gc4");
  var gc5 = courseById("gc5");
  var gc6 = courseById("gc6");
  var ac = courseById("ac");

  var players = [
    { id: "me", name: "Alex Martin", index: 14.2, color: "#0b6e4f", isPro: false },
    { id: "u2", name: "Léa Dubois", index: 9.8, color: "#3d51b5", isPro: false },
    { id: "u3", name: "Maxime Renaud", index: 18.4, color: "#b05a2f", isPro: false },
    { id: "u4", name: "Sophie Lambert", index: 24.0, color: "#8a3d8f", isPro: false },
    { id: "u5", name: "Thomas Bernard", index: 5.2, color: "#0e8a63", isPro: false },
    { id: "u6", name: "Chloé Petit", index: 16.5, color: "#2f7fb5", isPro: false },
    { id: "u7", name: "Emma Laurent", index: 2.4, color: "#d9a441", isPro: true },
    { id: "u8", name: "Hugo Morel", index: 12.0, color: "#6d5ab5", isPro: false },
    { id: "u9", name: "Julien Roche", index: 20.2, color: "#5b8a5e", isPro: false },
    { id: "u10", name: "Camille Fontaine", index: 11.3, color: "#b53d64", isPro: false },
  ];

  var friendIds = ["u2", "u3", "u4", "u5", "u6", "u7", "u8"];
  var suggestionIds = ["u9", "u10"];

  var rounds = [
    { id: "r1", userId: "me", courseId: "gc4", type: "competition", date: daysAgo(3), scores: genScores(101, gc4, 3, 1.4), oppScores: null },
    { id: "r2", userId: "me", courseId: "ac", type: "amical", date: daysAgo(7), scores: genScores(102, ac, 1, 1.2), oppScores: null },
    { id: "r3", userId: "u2", courseId: "gc1", type: "competition", date: daysAgo(5), scores: genScores(103, gc1, -1, 1.1), oppScores: null },
    { id: "r4", userId: "u5", courseId: "gc6", type: "competition", date: daysAgo(5), scores: genScores(104, gc6, -2, 1.0), oppScores: null },
    { id: "r5", userId: "u3", courseId: "gc4", type: "amical", date: daysAgo(4), scores: genScores(105, gc4, 5, 1.6), oppScores: null },
    { id: "r6", userId: "u7", courseId: "gc5", type: "competition", date: daysAgo(6), scores: genScores(106, gc5, -3, 0.9), oppScores: null },
    { id: "r7", userId: "me", courseId: "gc2", type: "matchplay", date: daysAgo(10), scores: genScores(107, gc2, 2, 1.5), oppScores: genOppScores(107, gc2, 3, 1.5), oppId: "u3" },
    { id: "r8", userId: "u6", courseId: "ac", type: "amical", date: daysAgo(8), scores: genScores(108, ac, 3, 1.3), oppScores: null },
    { id: "r9", userId: "u2", courseId: "ac", type: "amical", date: daysAgo(12), scores: genScores(109, ac, 0, 1.0), oppScores: null },
    { id: "r10", userId: "me", courseId: "gc3", type: "amical", date: daysAgo(16), scores: genScores(110, gc3, 4, 1.5), oppScores: null },
  ];

  var posts = [
    { id: "p1", userId: "u2", type: "round", roundId: "r3", date: daysAgo(5, 18), reactions: { "👏": ["me", "u5"], "🔥": ["u3"] } },
    { id: "p2", userId: "u5", type: "round", roundId: "r4", date: daysAgo(5, 19), reactions: { "⛳": ["me"] } },
    { id: "p3", userId: "u3", type: "round", roundId: "r5", date: daysAgo(4, 17), reactions: { "👏": ["me", "u2"], "🎉": ["u4"] } },
    { id: "p4", userId: "u7", type: "round", roundId: "r6", date: daysAgo(6, 20), reactions: { "🔥": ["me", "u2", "u5", "u6"], "👏": ["u3"] } },
    { id: "p5", userId: "u6", type: "round", roundId: "r8", date: daysAgo(8, 16), reactions: {} },
  ];

  var invites = [
    {
      id: "i1", fromId: "u3", toIds: ["me"], courseId: "gc4",
      date: daysAhead(2, 9), message: "Départ 9h30, on se fait Divonne ?",
      status: "pending",
    },
    {
      id: "i2", fromId: "me", toIds: ["u2", "u5"], courseId: "ac",
      date: daysAhead(5, 14), message: "Petit tour à l'académie dans la semaine ?",
      status: "pending",
    },
    {
      id: "i3", fromId: "u6", toIds: ["me"], courseId: "gc2",
      date: daysAhead(1, 15), message: "Partie tranquille à Lausanne ?",
      status: "accepted",
    },
  ];

  var challenges = [
    { id: "ch1", fromId: "u2", toId: "me", courseId: "gc4", status: "pending", date: daysAgo(1) },
    { id: "ch2", fromId: "me", toId: "u5", courseId: "gc1", status: "accepted", date: daysAgo(2) },
  ];

  var notifications = [
    { id: "n1", type: "invite", emoji: "📅", text: "<b>Maxime</b> t'a envoyé une demande de partie au Golf Domaine de Divonne.", date: daysAgo(1, 9), read: false },
    { id: "n2", type: "defi", emoji: "⚔️", text: "<b>Léa</b> te défie en match-play à Divonne !", date: daysAgo(1, 12), read: false },
    { id: "n3", type: "reaction", emoji: "🔥", text: "<b>Thomas</b> et 3 autres ont réagi à ton dernier score.", date: daysAgo(2, 18), read: false },
    { id: "n4", type: "score", emoji: "⛳", text: "<b>Emma</b> a signé 39 points en compétition à l'Evian Resort.", date: daysAgo(6, 20), read: true },
  ];

  return {
    me: "me",
    players: players,
    friendIds: friendIds,
    suggestionIds: suggestionIds,
    rounds: rounds,
    posts: posts,
    invites: invites,
    challenges: challenges,
    notifications: notifications,
    settings: { notifsEnabled: true },
    auth: { loggedIn: false, mode: null, account: null },
    courses: [],
    wizard: null,
  };
}

/* Hash simple (démo locale — pas de backend) */
function hashPass(str) {
  var h = 5381;
  for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return "h" + h.toString(36) + str.length;
}

/* ---------- Persistance ---------- */
function loadState() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var s = JSON.parse(raw);
      if (!s.auth) s.auth = { loggedIn: false, mode: null, account: null };
      if (!s.courses) s.courses = [];
      if (!s.settings) s.settings = { notifsEnabled: true };
      return s;
    }
  } catch (e) { /* stockage indisponible : état en mémoire */ }
  return seedState();
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) { /* lecture seule : on ignore */ }
}

function resetState() {
  var keepAuth = state && state.auth ? state.auth : null;
  var keepCourses = state && state.courses ? state.courses.slice() : [];
  try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  state = seedState();
  if (keepAuth) state.auth = keepAuth;
  if (keepCourses.length) state.courses = keepCourses;
  saveState();
}

var state = loadState();

/* ---------- Accès joueurs ---------- */
function playerById(id) {
  for (var i = 0; i < state.players.length; i++) {
    if (state.players[i].id === id) return state.players[i];
  }
  return { id: id, name: "Joueur", index: 20, color: "#8aa19a", isPro: false };
}

function uid(prefix) {
  return prefix + "-" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}
