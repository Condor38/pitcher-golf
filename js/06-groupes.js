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
/* Sous-navigation des onglets regroupés */
function subNav(items) {
  return '<div class="segments subnav">' + items.map(function (i) {
    return '<button class="segment' + (currentView === i[0] ? " active" : "") + '" data-action="nav" data-nav="' + i[0] + '">' + i[1] + "</button>";
  }).join("") + "</div>";
}
function playNav() { return subNav([["jouer", "⛳ Mes parties"], ["calendrier", "📅 Calendrier"]]); }
function partnersNav() { return subNav([["amis", "🤝 Amis"], ["groupes", "👥 Groupes"]]); }

function viewCalendrier() {
  var evs = myCalEvents();
  var grid = calPersGridHtml(evs);
  var html = '<div class="hello"><h1>Calendrier</h1></div>' + playNav();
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
    "🫆 Pronostics anonymes ouverts sur chaque match · clôture " + fmtFuture(b.pronoDeadline || c.end) + " · les exemptions ne comptent pas comme des victoires.</div>";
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
  var html = '<div class="hello"><h1>Groupes</h1><p>Tes groupes, championnats et classements</p></div>' + partnersNav();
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
  html += '<details class="filters-zone"' + (uiState.filtersOpen ? " open" : "") + '><summary><span class="zone-title">🎛️ Parties analysées (filtrer)</span></summary>';
  html += statsFiltersHtml(myRounds);
  html += "</details>";
  /* Zone 2 — navigation entre les catégories statistiques */
  html += '<div class="cat-zone"><div class="zone-title">📊 Catégories statistiques</div><div class="chips perf-tabs">';
  PERF_TABS.forEach(function (t) {
    html += '<button class="chip ' + (uiState.perfTab === t.key ? "active" : "") + '" data-action="perf-tab" data-tab="' + t.key + '">' + t.label + "</button>";
  });
  html += "</div></div>";

  var rounds = filterRounds(myRounds, {
    period: uiState.statSelIds ? null : uiState.perfPeriod,
    courseId: uiState.perfCourse,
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
  else if (uiState.perfTab === "depart") html += statsDepart(ag);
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

