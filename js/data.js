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
    id: "ly1",
    name: "Golf Club de Lyon — Les Sangliers",
    city: "Villette-d'Anthon, Isère 🇫🇷",
    pars: [4, 5, 4, 3, 5, 4, 4, 3, 4, 4, 4, 4, 4, 3, 5, 4, 3, 5],
    hcp: [3, 17, 9, 16, 12, 1, 14, 10, 5, 11, 7, 2, 4, 13, 8, 15, 6, 18],
    meters: [357, 493, 331, 155, 490, 365, 316, 166, 364, 374, 374, 358, 362, 166, 502, 345, 178, 463],
    teeName: "Blancs",
    cr: 72.8,
    slope: 134,
  },
  {
    id: "ly2",
    name: "Golf Club de Lyon — Les Brocards",
    city: "Villette-d'Anthon, Isère 🇫🇷",
    pars: [4, 4, 3, 5, 4, 4, 3, 5, 4, 4, 5, 3, 4, 4, 4, 3, 4, 5],
    meters: [345, 370, 150, 485, 330, 385, 165, 505, 355, 360, 515, 140, 375, 320, 390, 170, 380, 490],
    teeName: "Blancs",
    cr: 71.3,
    slope: 125,
  },
  {
    id: "es1",
    name: "Golf Club Esery — Sacconay",
    city: "Reignier-Esery, Haute-Savoie 🇫🇷",
    pars: [4, 5, 3, 4, 5, 3, 4, 4, 4, 4, 3, 4, 5, 4, 5, 3, 4, 4],
    hcp: [3, 6, 18, 4, 5, 17, 16, 11, 1, 14, 12, 2, 9, 13, 7, 15, 10, 8],
    meters: [369, 499, 146, 417, 478, 134, 306, 304, 390, 323, 163, 354, 488, 297, 472, 166, 369, 356],
    teeName: "Blancs",
    cr: 73.7,
    slope: 146,
  },
  {
    id: "bo1",
    name: "Golf & Country Club de Bossey",
    city: "Bossey, Haute-Savoie 🇫🇷",
    pars: [4, 5, 4, 3, 4, 3, 4, 5, 4, 4, 4, 3, 5, 3, 5, 3, 4, 4],
    hcp: [3, 13, 9, 17, 5, 15, 1, 11, 7, 16, 4, 10, 18, 8, 2, 6, 14, 12],
    meters: [359, 458, 350, 155, 318, 181, 384, 480, 321, 300, 327, 196, 435, 202, 494, 210, 309, 405],
    teeName: "Blancs",
    cr: 71.6,
    slope: 140,
  },
  {
    id: "mg1",
    name: "Golfpark Otelfingen — Lägern",
    city: "Otelfingen, Zurich — Suisse 🇨🇭",
    pars: [4, 4, 5, 3, 5, 4, 4, 4, 3, 4, 5, 4, 4, 3, 5, 4, 4, 3],
    hcp: [15, 3, 11, 17, 5, 9, 7, 1, 13, 12, 18, 4, 2, 14, 6, 10, 8, 16],
    meters: [320, 344, 460, 155, 465, 335, 348, 312, 144, 290, 426, 347, 373, 166, 445, 336, 338, 137],
    teeName: "Blancs",
    cr: 73.3,
    slope: 133,
  },
  {
    id: "mg2",
    name: "Golfpark Moossee — Bern 18",
    city: "Münchenbuchsee, Berne — Suisse 🇨🇭",
    pars: [4, 4, 5, 3, 5, 4, 4, 4, 3, 4, 4, 3, 4, 5, 4, 5, 3, 4],
    hcp: [11, 3, 5, 13, 15, 9, 1, 7, 17, 6, 10, 16, 12, 18, 4, 14, 8, 2],
    meters: [321, 347, 478, 177, 463, 382, 415, 369, 149, 412, 355, 154, 308, 481, 375, 499, 202, 396],
    teeName: "Blancs",
    cr: 73.5,
    slope: 132,
  },
  {
    id: "mg3",
    name: "Golfpark Holzhäusern — Zugersee",
    city: "Risch-Rotkreuz, Zoug — Suisse 🇨🇭",
    pars: [4, 4, 5, 3, 4, 4, 4, 3, 4, 5, 3, 4, 4, 4, 3, 5, 5, 4],
    hcp: [7, 3, 13, 9, 1, 5, 15, 17, 11, 18, 14, 2, 10, 4, 16, 6, 12, 8],
    meters: [354, 338, 452, 180, 312, 341, 311, 159, 299, 443, 163, 377, 350, 345, 144, 466, 494, 355],
    teeName: "Blancs",
    cr: 71.9,
    slope: 133,
  },
  {
    id: "mg4",
    name: "Golfpark Waldkirch — Orange",
    city: "Waldkirch, St-Gall — Suisse 🇨🇭",
    pars: [4, 5, 5, 4, 4, 3, 5, 3, 4, 4, 4, 4, 4, 3, 4, 3, 5, 3],
    hcp: [9, 7, 15, 13, 3, 11, 5, 17, 1, 6, 4, 10, 14, 16, 2, 8, 12, 18],
    meters: [325, 452, 410, 313, 359, 158, 469, 139, 327, 309, 284, 294, 283, 166, 334, 165, 440, 127],
    teeName: "Blancs",
    cr: 70.9,
    slope: 133,
  },
  {
    id: "mg6",
    name: "Golfpark Oberkirch — Campus",
    city: "Oberkirch, Lucerne — Suisse 🇨🇭",
    pars: [4, 3, 4, 3, 4, 4, 4, 3, 3],
    hcp: [13, 15, 11, 17, 5, 3, 1, 7, 9],
    meters: [244, 126, 252, 94, 338, 294, 321, 132, 144],
    teeName: "Jaunes",
  },
  {
    id: "mg7",
    name: "Golfpark Oberkirch — 18 trous Panorama",
    city: "Oberkirch, Lucerne — Suisse 🇨🇭",
    pars: [4, 4, 4, 4, 4, 4, 3, 5, 3, 5, 3, 5, 4, 4, 3, 4, 4, 4],
    hcp: [11, 1, 17, 7, 3, 5, 15, 9, 13, 6, 12, 2, 4, 14, 16, 8, 18, 10],
    meters: [330, 345, 313, 363, 416, 328, 149, 474, 183, 546, 183, 535, 322, 348, 168, 263, 307, 331],
    teeName: "Blancs",
    cr: 71.8,
    slope: 139,
  },
  {
    id: "imp1",
    name: "Domaine Impérial",
    city: "Anières, Genève — Suisse 🇨🇭",
    pars: [5, 3, 4, 5, 3, 4, 4, 4, 4, 4, 4, 3, 5, 4, 3, 5, 4, 4],
    hcp: [7, 17, 5, 1, 15, 3, 13, 11, 9, 6, 2, 16, 12, 14, 18, 10, 4, 8],
    meters: [476, 162, 376, 535, 165, 377, 335, 365, 386, 380, 423, 122, 467, 312, 138, 458, 388, 352],
    teeName: "Blancs",
    cr: 73.2,
    slope: 132,
  },
  {
    id: "vu1",
    name: "Golf de Vuissens",
    city: "Vuissens, Fribourg/Vaud — Suisse 🇨🇭",
    pars: [4, 3, 4, 3, 4, 5, 4, 3, 5, 5, 3, 4, 4, 4, 5, 4, 3, 5],
    hcp: [4, 14, 10, 8, 16, 18, 2, 6, 12, 11, 5, 3, 1, 9, 7, 17, 13, 15],
    meters: [382, 163, 370, 153, 295, 477, 390, 179, 494, 496, 193, 378, 413, 370, 517, 304, 122, 454],
    teeName: "Blancs",
    cr: 72.4,
    slope: 133,
  },
  {
    id: "tv1",
    name: "UGolf des Trois Vallons",
    city: "L'Isle-d'Abeau, Isère 🇫🇷 — 9 trous joués 2×",
    pars: [4, 5, 4, 4, 4, 3, 5, 3, 4, 4, 5, 4, 4, 4, 3, 5, 3, 4],
    hcp: [15, 13, 3, 5, 11, 7, 1, 9, 17, 16, 14, 4, 6, 12, 8, 2, 10, 18],
    meters: [341, 448, 409, 283, 289, 178, 444, 121, 316, 341, 448, 409, 283, 289, 178, 444, 121, 316],
    teeName: "Blancs",
    cr: 71.6,
    slope: 143,
  },
  {
    id: "ac",
    name: "Pitcher Academy",
    city: "Parcours compact 9 trous",
    pars: [4, 3, 5, 4, 3, 4, 4, 3, 5],
  },
  {
    id: "bougy",
    name: "Golf Club La Côte — Signal de Bougy",
    city: "Bougy-Villars — Suisse 🇨🇭",
    pars: [5, 4, 4, 3, 4, 4, 3, 4, 4, 4, 3, 4, 4, 4, 4, 5, 3, 4],
    hcp: [11, 1, 7, 13, 9, 3, 17, 15, 5, 14, 18, 10, 16, 8, 12, 6, 4, 2],
    meters: [449, 354, 357, 153, 290, 339, 137, 281, 308, 382, 101, 323, 332, 320, 277, 466, 201, 411],
    teeName: "Jaunes",
    cr: 68.4,
    slope: 123,
  },
];

/* Tous les parcours : intégrés + parcours ajoutés par l'utilisateur */
function customCourses() {
  return (typeof state !== "undefined" && state && state.courses) ? state.courses : [];
}

function getCourses() {
  var ovs = (typeof state !== "undefined" && state && state.courseOverrides) ? state.courseOverrides : null;
  return COURSES.map(function (c) {
    var ov = ovs ? ovs[c.id] : null;
    return ov ? Object.assign({}, c, ov) : c;
  }).concat(customCourses());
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

/* Détails par trou : putts / fairway / pénalités / bunkers (démo déterministe) */
function genDetails(seed, course, skill) {
  var rnd = lcg(seed * 31 + 7);
  var out = [];
  for (var h = 0; h < course.pars.length; h++) {
    var r = rnd();
    var putts = r < 0.17 ? 1 : r < 0.82 ? 2 : r < 0.97 ? 3 : 4;
    if (skill > 0.6 && putts === 3 && rnd() < 0.4) putts = 2;
    var d = { p: putts, f: null, pen: 0, b: 0 };
    if (course.pars[h] >= 4) {
      var f = rnd();
      d.f = f < skill ? "hit" : f < skill + 0.14 ? "left" : f < skill + 0.26 ? "right" : "hit";
    }
    var pe = rnd(); d.pen = pe < 0.93 ? 0 : pe < 0.99 ? 1 : 2;
    var bk = rnd(); d.b = bk < 0.89 ? 0 : bk < 0.99 ? 1 : 2;
    out.push(d);
  }
  return out;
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

/* Cartes réelles du Championnat du Club 2026 au Golf Club La Côte
   (Signal de Bougy) — reconstituées depuis les cartes de score photographiées.
   Tour 1 (12.09.2026) : 86 coups / 24 pts · Tour 2 (13.09.2026) : 72 coups / 38 pts
   (points réels calculés avec 4 coups reçus sur les SI 1-2-3-4, index 5.2 au départ).
   Partagées entre seedState et la migration de loadState. */
function bougyRounds() {
  var d1 = new Date(2026, 8, 12, 9).getTime();
  var d2 = new Date(2026, 8, 13, 9).getTime();
  return [
    { id: "bougy-t1", userId: "me", courseId: "bougy", type: "competition", name: "Championnat du Club — Tour 1", date: d1, index: 5.2, scores: [5, 4, 6, 3, 4, 5, 3, 4, 6, 5, 3, 4, 6, 8, 4, 6, 4, 6], details: null, oppScores: null },
    { id: "bougy-t2", userId: "me", courseId: "bougy", type: "competition", name: "Championnat du Club — Tour 2", date: d2, index: 5.2, scores: [5, 4, 4, 2, 4, 6, 3, 4, 4, 4, 3, 4, 5, 4, 4, 5, 3, 4], details: null, oppScores: null },
  ];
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
    { id: "me", name: "Alex Martin", index: 14.2, color: "#0b6e4f", isPro: false, pseudo: "Alex", club: "Golf Club de Genève", itinerant: false, birth: "1990-06-15", sexe: "H", createdAt: daysAgo(430), featuredBadge: null },
    { id: "u2", name: "Léa Dubois", index: 9.8, color: "#3d51b5", isPro: false, pseudo: "Léa", club: "Golf Club de Lausanne", itinerant: false, birth: "1993-11-02", sexe: "F", createdAt: daysAgo(320), featuredBadge: null },
    { id: "u3", name: "Maxime Renaud", index: 18.4, color: "#b05a2f", isPro: false, pseudo: "Max", club: "", itinerant: true, birth: "1988-03-21", sexe: "H", createdAt: daysAgo(210), featuredBadge: null },
    { id: "u4", name: "Sophie Lambert", index: 24.0, color: "#8a3d8f", isPro: false, pseudo: "Soph", club: "Evian Resort", itinerant: false, birth: "1996-07-08", sexe: "F", createdAt: daysAgo(150), featuredBadge: null },
    { id: "u5", name: "Thomas Bernard", index: 5.2, color: "#0e8a63", isPro: false, pseudo: "Tom", club: "Crans-sur-Sierre", itinerant: false, birth: "1985-01-30", sexe: "H", createdAt: daysAgo(500), featuredBadge: null },
    { id: "u6", name: "Chloé Petit", index: 16.5, color: "#2f7fb5", isPro: false, pseudo: "Chloé", club: "", itinerant: true, birth: "1999-09-12", sexe: "F", createdAt: daysAgo(95), featuredBadge: null },
    { id: "u7", name: "Emma Laurent", index: 2.4, color: "#d9a441", isPro: true, pseudo: "Emma", club: "Golf Club de Genève", itinerant: false, birth: "1992-05-19", sexe: "F", createdAt: daysAgo(600), featuredBadge: null },
    { id: "u8", name: "Hugo Morel", index: 12.0, color: "#6d5ab5", isPro: false, pseudo: "Hugo", club: "Golf Club de Lyon", itinerant: false, birth: "1991-12-25", sexe: "H", createdAt: daysAgo(260), featuredBadge: null },
    { id: "u9", name: "Julien Roche", index: 20.2, color: "#5b8a5e", isPro: false, pseudo: "Jules", club: "Golf de Bossey", itinerant: false, birth: "1987-08-04", sexe: "H", createdAt: daysAgo(60), featuredBadge: null },
    { id: "u10", name: "Camille Fontaine", index: 11.3, color: "#b53d64", isPro: false, pseudo: "Cams", club: "", itinerant: true, birth: "1994-04-27", sexe: "F", createdAt: daysAgo(30), featuredBadge: null },
  ];

  var friendIds = ["u2", "u3", "u4", "u5", "u6", "u7", "u8"];
  var suggestionIds = ["u9", "u10"];

  /* Champs gamification présents dès la démo (sinon réservés aux comptes migrés) */
  players.forEach(function (p) {
    if (p.progPts === undefined) p.progPts = 0;
    if (p.progStats === undefined) p.progStats = { played: 0, won: 0 };
    if (p.sponsorCode === undefined) p.sponsorCode = null;
  });

  var rounds = bougyRounds().concat([
    { id: "r1", userId: "me", courseId: "gc4", type: "competition", date: daysAgo(3), index: 14.2, scores: genScores(101, gc4, 3, 1.4), details: genDetails(101, gc4, 0.58), oppScores: null },
    { id: "r2", userId: "me", courseId: "ac", type: "amical", date: daysAgo(7), index: 14.2, scores: genScores(102, ac, 1, 1.2), details: genDetails(102, ac, 0.6), oppScores: null },
    { id: "r3", userId: "u2", courseId: "gc1", type: "competition", date: daysAgo(5), index: 9.8, scores: genScores(103, gc1, -1, 1.1), details: genDetails(103, gc1, 0.68), oppScores: null },
    { id: "r4", userId: "u5", courseId: "gc6", type: "competition", date: daysAgo(5), index: 5.2, scores: genScores(104, gc6, -2, 1.0), details: genDetails(104, gc6, 0.72), oppScores: null },
    { id: "r5", userId: "u3", courseId: "gc4", type: "amical", date: daysAgo(4), index: 18.4, scores: genScores(105, gc4, 5, 1.6), details: genDetails(105, gc4, 0.42), oppScores: null },
    { id: "r6", userId: "u7", courseId: "gc5", type: "competition", date: daysAgo(6), index: 2.4, scores: genScores(106, gc5, -3, 0.9), details: genDetails(106, gc5, 0.78), oppScores: null },
    { id: "r7", userId: "me", courseId: "gc2", type: "matchplay", date: daysAgo(10), index: 14.4, scores: genScores(107, gc2, 2, 1.5), details: genDetails(107, gc2, 0.56), oppScores: genOppScores(107, gc2, 3, 1.5), oppId: "u3" },
    { id: "r8", userId: "u6", courseId: "ac", type: "amical", date: daysAgo(8), index: 16.5, scores: genScores(108, ac, 3, 1.3), details: genDetails(108, ac, 0.48), oppScores: null },
    { id: "r9", userId: "u2", courseId: "ac", type: "amical", date: daysAgo(12), index: 10.0, scores: genScores(109, ac, 0, 1.0), details: genDetails(109, ac, 0.66), oppScores: null },
    { id: "r10", userId: "me", courseId: "gc3", type: "amical", date: daysAgo(16), index: 14.8, scores: genScores(110, gc3, 4, 1.5), details: genDetails(110, gc3, 0.52), oppScores: null },
    { id: "r11", userId: "me", courseId: "mg2", type: "competition", date: daysAgo(24), index: 15.0, scores: genScores(111, courseById("mg2"), 4, 1.4), details: genDetails(111, courseById("mg2"), 0.5), oppScores: null },
    { id: "r12", userId: "me", courseId: "gc1", type: "amical", date: daysAgo(31), index: 15.2, scores: genScores(112, gc1, 5, 1.6), details: genDetails(112, gc1, 0.46), oppScores: null },
    { id: "r13", userId: "me", courseId: "bo1", type: "competition", date: daysAgo(38), index: 15.5, scores: genScores(113, courseById("bo1"), 4, 1.5), details: genDetails(113, courseById("bo1"), 0.48), oppScores: null },
    { id: "r14", userId: "me", courseId: "gc2", type: "amical", date: daysAgo(45), index: 15.8, scores: genScores(114, gc2, 5, 1.7), details: genDetails(114, gc2, 0.44), oppScores: null },
    { id: "r15", userId: "me", courseId: "gc6", type: "competition", date: daysAgo(58), index: 16.3, scores: genScores(115, gc6, 6, 1.8), details: genDetails(115, gc6, 0.4), oppScores: null },
    { id: "r16", userId: "me", courseId: "bougy", type: "amical", date: daysAgo(66), index: 16.8, scores: genScores(116, courseById("bougy"), 5, 1.6), details: genDetails(116, courseById("bougy"), 0.44), oppScores: null },
    { id: "r17", userId: "me", courseId: "imp1", type: "amical", date: daysAgo(80), index: 17.2, scores: genScores(117, courseById("imp1"), 6, 1.9), details: genDetails(117, courseById("imp1"), 0.38), oppScores: null },
    { id: "r18", userId: "me", courseId: "es1", type: "competition", date: daysAgo(95), index: 17.5, scores: genScores(118, courseById("es1"), 7, 2.0), details: genDetails(118, courseById("es1"), 0.36), oppScores: null },
    { id: "r19", userId: "u5", courseId: "gc2", type: "amical", date: daysAgo(14), index: 5.2, scores: genScores(119, gc2, -1, 1.0), details: genDetails(119, gc2, 0.74), oppScores: null },
  ]);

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
    settings: { notifsEnabled: true, defaultType: "amical" },
    auth: { loggedIn: false, mode: null, account: null },
    courses: [],
    favCourses: [],
    progressKeys: {},
    trophies: [],
    xpLog: [],
    pronos: [],
    sponsorships: [],
    sac: [],
    folders: [],
    admins: ["me"],
    courseOverrides: {},
    courseRequests: [],
    groups: [],
    champs: [],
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
      if (!s.favCourses) s.favCourses = [];
      if (!s.progressKeys) s.progressKeys = {};
      if (!s.trophies) s.trophies = [];
      if (!s.groups) s.groups = [];
      if (!s.champs) s.champs = [];
      (s.groups || []).forEach(function (g) {
        if (!g.admins) g.admins = [];            /* administrateurs distincts du createur */
        if (g.logo === undefined) g.logo = null; /* logo du groupe (dataURL) */
        if (!g.events) g.events = [];            /* calendrier du groupe */
        if (!g.docs) g.docs = [];                /* documents (PDF/JPEG/PNG, dataURL) */
      });
      (s.champs || []).forEach(function (c) {
        if (c.desc === undefined) c.desc = "";
        if (c.format === undefined) c.format = "";
        if (c.rules === undefined) c.rules = "";   /* reglement */
        if (!c.courses) c.courses = [];
        if (!c.status) c.status = "encours";
        if (!c.regMode) c.regMode = "ouvert";      /* ouvert | invitation */
        if (!c.regValid) c.regValid = "auto";      /* auto | manuel */
        if (c.regOpen === undefined) c.regOpen = null;
        if (c.regClose === undefined) c.regClose = null;
        if (c.regMax === undefined) c.regMax = 0;
        if (!c.regs) c.regs = [];                  /* [{pid, status:"in"|"pending"|"refuse", date}] */
        if (c.bracket === undefined) c.bracket = null;
        /* Formule sportive obligatoire : derivee de l'ancien champ format (texte libre) si absente */
        if (!c.formula) {
          var fmt = String(c.format || "").toLowerCase();
          c.formula = fmt.indexOf("stableford") !== -1 ? "stableford-net" : fmt.indexOf("match") !== -1 ? "match-indiv" : "stroke-net";
        }
        if (c.formulaLocked === undefined) c.formulaLocked = false; /* verrou definitif des la premiere manche */
        if (!c.series) c.series = [];              /* series [{id, name, idxMin, idxMax, formula, order}] */
        if (!c.comps) c.comps = [];                /* competitions [{id, name, date, courseId, note}] */
        if (!c.seriesMode) c.seriesMode = "fixe";  /* fixe | reevalue */
        if (!c.seriesHistory) c.seriesHistory = [];/* historique des modifications/reaffectations de series */
        if (c.idxMin === undefined) c.idxMin = null;  /* index minimum autorise (eligibilite) */
        if (c.idxMax === undefined) c.idxMax = null;  /* index maximum autorise (eligibilite) */
        (c.regs || []).forEach(function (r) {
          if (r.idxRef === undefined) r.idxRef = null;    /* index de reference conserve a l'inscription */
          if (r.serieId === undefined) r.serieId = null;  /* serie affectee (auto par index ou reaffectation) */
          if (r.serieDate === undefined) r.serieDate = null;
          if (r.duo === undefined) r.duo = null;          /* pid du partenaire (Foursome) */
          if (!r.serieLog) r.serieLog = [];               /* tracabilite des changements de serie */
        });
      });
      if (!s.proVis) s.proVis = [];
      if (!s.proNotes) s.proNotes = [];
      if (!s.objectives) s.objectives = [];
  if (!s.aces) s.aces = [];  /* historique des trous en un */
      if (!s.xpLog) s.xpLog = [];  /* journal centralisé des XP */
      if (!s.pronos) s.pronos = [];
      if (!s.sponsorships) s.sponsorships = [];
      if (!s.sac) s.sac = [];
      if (!s.folders) s.folders = [];
      if (!s.settings) s.settings = { notifsEnabled: true, defaultType: "amical" };
      if (!s.settings.defaultType) s.settings.defaultType = "amical";
      if (!s.settings.lastBirthdayCheck) s.settings.lastBirthdayCheck = null;
      if (s.settings.socialNotifs === undefined) s.settings.socialNotifs = true;
      if (!s.settings.notifPrefs) s.settings.notifPrefs = {};  /* préférences distinctes par type */
      /* Migration : fusion des doublons Signal de Bougy (mg5 → bougy), historique des cartes préservé */
      var remapCourse = function (id) { return id === "mg5" ? "bougy" : id; };
      if (s.rounds) s.rounds.forEach(function (r) { r.courseId = remapCourse(r.courseId); });
      if (s.favCourses) s.favCourses = s.favCourses.map(remapCourse);
      if (s.aces) s.aces.forEach(function (a) { a.courseId = remapCourse(a.courseId); });
      /* Administration des parcours : admins, corrections validées (overrides) et demandes */
      if (!s.admins) s.admins = ["me"];
      if (!s.courseOverrides) s.courseOverrides = {};
      if (!s.courseRequests) s.courseRequests = [];
      /* Migration : cartes réelles du Championnat du Club (Signal de Bougy) */
      if (s.rounds && !s.rounds.some(function (r) { return r.id === "bougy-t1"; })) {
        bougyRounds().forEach(function (r) { s.rounds.push(r); });
      }
      if (s.players) s.players.forEach(function (p) {
        if (p.pseudo === undefined) p.pseudo = p.name;
        if (p.club === undefined) p.club = "";
        if (p.itinerant === undefined) p.itinerant = false;
        if (p.featuredBadge === undefined) p.featuredBadge = null;
        if (p.sexe === undefined) p.sexe = "";
        if (p.progPts === undefined) p.progPts = 0;  /* points de pronostics (système séparé des XP) */
        if (p.progStats === undefined) p.progStats = { played: 0, won: 0 };
        if (p.sponsorCode === undefined) p.sponsorCode = null;
      });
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
