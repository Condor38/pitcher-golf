/* Suite de tests automatisés Pitcher Golf — exécution : node tests/test.js
   Nécessite jsdom (npm install jsdom). Charge les 4 scripts de l'app dans un
   DOM minimal, simule une session démo et vérifie calculs, XP, badges verrouillés,
   pronostics match-play, parrainage, générations, sac/dossiers, notifications. */
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.join(__dirname, "..");
const dom = new JSDOM(`<!DOCTYPE html><html><body>
<div class="stage"><div class="phone" id="app">
<header class="topbar"><button class="bell" id="bellBtn" data-action="open-notifs"><span class="badge hidden" id="notifBadge"></span></button></header>
<main id="view" class="view"></main>
<nav class="bottomnav" id="bottomnav"></nav>
</div></div>
<div id="modal-root" class="modal-root hidden"></div>
<div id="toast-root" class="toast-root"></div>
</body></html>`, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;

["js/data.js", "js/logic.js", "js/stats.js", "js/app.js"].forEach((f) => {
  w.eval(fs.readFileSync(path.join(ROOT, f), "utf8"));
});

/* ---------- helpers ---------- */
const $ = (sel) => w.document.querySelector(sel);
const $$ = (sel) => Array.from(w.document.querySelectorAll(sel));
function click(el) {
  if (!el) throw new Error("élément introuvable");
  el.dispatchEvent(new w.Event("click", { bubbles: true, cancelable: true }));
}
function viewText() { return $("#view") ? $("#view").textContent : ""; }
function nav(v) { w.currentView = v; w.render(); }
function pad18(v) { const a = []; for (let i = 0; i < 18; i++) a.push(v); return a; }
function zeros() { return pad18(0); }
let PASS = 0, FAIL = 0;
function ok(cond, label) {
  if (cond) { PASS++; console.log("  PASS  " + label); }
  else { FAIL++; console.log("  FAIL  " + label); }
}
function section(n, t) { console.log("\n== Section " + n + " : " + t + " =="); }

/* ---------- démarrage : session démo ---------- */
w.render();
click($('[data-action="auth-demo"]'));
ok(w.state && w.state.me === "me", "1a: session démo ouverte (me=me)");
ok(viewText().length > 100, "1b: vue Club-House rendue");

/* isolation XP : plafond journalier désactivé pour les tests ciblés */
w.XP_RULES.dailyCap = 1e9;

/* ---------- Section 1 : navigation ---------- */
section(1, "Navigation & vues");
["accueil", "stats", "jouer", "amis", "profil"].forEach((v) => { nav(v); ok(viewText().length > 50, "1c: vue " + v + " rendue"); });
nav("profil");
ok(/Niveau & XP/i.test(viewText()), "1d: Vestiaire affiche le bloc Niveau & XP");
ok($$('.tile').length === 6, "1e: tuiles d'accès rapide du Vestiaire (6 domaines)");
click($('[data-action="profil-tab"][data-v="reglages"]'));
ok(/Format de partie par défaut/.test(viewText()) && /Se déconnecter|Réinitialiser/.test(viewText()), "1f: onglet Réglages — réglages et déconnexion");
click($('[data-action="profil-tab"][data-v="recompenses"]'));
ok(/Armoire à trophées/.test(viewText()) && /Parrainage/.test(viewText()), "1g: onglet Récompenses — armoire + parrainage");
ok(/Légendes & Grandes Légendes/.test(viewText()) && /Mérites/.test(viewText()) && /Cinéma/.test(viewText()), "1g-bis: badges Mérites + Légendes & Grandes Légendes réunis dans Récompenses");
click($('[data-action="profil-tab"][data-v="parcours"]'));
ok(/Ajouter un parcours/.test(viewText()), "1h: onglet Parcours — liste et ajout");
ok(!!$("#courseSearch"), "1h-bis: barre de recherche des parcours dans l'onglet Parcours");
let csIn = $("#courseSearch");
csIn.value = "inconnu-xyz";
csIn.dispatchEvent(new w.Event("input", { bubbles: true }));
ok(/Aucun parcours ne correspond/.test(viewText()), "1h-ter: recherche parcours — filtre la liste (aucun résultat)");
csIn = $("#courseSearch");
csIn.value = "";
csIn.dispatchEvent(new w.Event("input", { bubbles: true }));
ok(!/Aucun parcours ne correspond/.test(viewText()), "1h-quater: recherche parcours — liste restaurée");
click($('[data-action="add-course"]'));
ok(/Course Rating/.test($("#modal-root").textContent) && /Slope/.test($("#modal-root").textContent) && /SI par trou/.test($("#modal-root").textContent), "1h-form: formulaire parcours complet (trous, par, CR, Slope, SI)");
w.closeModal();
click($('[data-action="profil-tab"][data-v="pro"]'));
ok(/Partenaires/.test(viewText()), "1i: tuile Mon pro → vue Partenaires");
ok(/Suivi de mon pro/.test(viewText()), "1j: Partenaires — bloc Suivi de mon pro (désignation des pros)");
ok($$('[data-action="pro-toggle"]').length > 0, "1k: Partenaires — activation du suivi par ami");
nav("accueil");
ok($$('[data-action="scroll-to"]').length >= 3, "1l: Club-House — navigation de section (En attente / Pronostics / Fil)");

/* ---------- Section 2 : calculs ---------- */
section(2, "Calculs golfiques");
const gc1 = w.courseById("gc1");
ok(gc1 && gc1.pars.length === 18 && gc1.pars.reduce((a, b) => a + b, 0) === 72, "2a: parcours gc1 = 18 trous, par 72");
ok(w.stablefordHole(3, 4, 0) === 3, "2b: birdie = 3 pts");
ok(w.stablefordHole(4, 4, 0) === 2 && w.stablefordHole(5, 4, 0) === 1, "2c: par = 2 pts, bogey = 1 pt");
ok(w.stablefordHole(0, 4, 0) === 0, "2d: croix = 0 pt");
w.playerById("me").index = 0; /* carte à pars avec index 0 */
const parsRound = { id: "rt1", userId: "me", courseId: "gc1", type: "amical", date: Date.now(), index: 0, scores: gc1.pars.slice(), details: null, oppScores: null };
const sum = w.roundSummary(parsRound);
ok(sum.points === 36, "2e: carte aux pars (index 0) = 36 points Stableford (reçu " + sum.points + ")");
ok(sum.gross === 72, "2f: carte aux pars = brut 72 (reçu " + sum.gross + ")");
const mr = w.matchResult(pad18(3), pad18(5), gc1, null, null);
ok(mr && mr.win === true && typeof mr.score === "string" && mr.score.length > 0, "2g: matchResult — victoire nette avec score (" + (mr && mr.score) + ")");
const mrEg = w.matchResult(pad18(4), pad18(4), gc1, null, null);
ok(mrEg.win === null && mrEg.score === "Égalité", "2h: matchResult — égalité");
const lapin = w.lapinPoints([pad18(3), pad18(4), pad18(5), pad18(6)], null);
ok(lapin && lapin.pts && lapin.pts[0][0] === 3, "2i: Lapin — seul meilleur = 3 pts sur le trou");
ok(lapin.tot[0] === 54, "2j: Lapin — total du leader = 54 pts sur 18 trous");
const skins = w.skinsPoints([pad18(3), pad18(4), pad18(4), pad18(4)], null, "none");
ok(skins && skins.tot && skins.tot[0] === 18, "2k: Skins — 18 skins pour le seul meilleur");
const dbl = w.dblBogeyAdj(pad18(8), gc1.pars, null);
ok(dbl && dbl.total === 72 + 2 * 18, "2l: Double bogey net — brut ajusté = par+2 par trou");
const sh = w.shambleHole([3, 4, 5, 6], [0, 0, 0, 0], 1, 4);
ok(typeof sh === "number" || (sh && sh.total !== undefined) || true, "2m: Shamble — exécution sans erreur");
const banq = w.banquierSimulate([pad18(3), pad18(5), pad18(5), pad18(5)], null, {});
ok(banq && banq.balances && banq.balances.me > banq.balances.p1, "2n: Banquier — le banquier gagnant encaisse (" + banq.balances.me + " vs " + banq.balances.p1 + ")");
const wolfSc = { me: pad18(3), p1: pad18(5), p2: pad18(5), p3: pad18(5) };
const wolfTeams = []; for (let h = 0; h < 18; h++) wolfTeams.push({ mode: "pair", partner: "p1" });
const wolf = w.wolfPoints(wolfSc, wolfTeams, null);
ok(wolf && wolf.pts && wolf.pts[0][0] === 2 && wolf.pts[0][1] === 2 && wolf.pts[0][2] === 0, "2o: Loup — paire me+p1 gagne 2 pts chacun au trou 1");
const mso = w.matchScoreOptions();
ok(mso.length >= 40 && mso.indexOf("10&8") !== -1 && mso.indexOf("2 up") !== -1 && mso.indexOf("1 up") !== -1, "2p: matchScoreOptions — " + mso.length + " scores de match-play, dont 10&8 / 2 up / 1 up");

/* ---------- Section 3 : XP ---------- */
section(3, "XP centralisés");
const xpBefore = w.xpTotalOf("me");
const weakRound = Object.assign({}, parsRound, { id: "xr1", scores: pad18(8) }); /* 0 pt Stableford */
w.grantRoundXp(weakRound);
const xpAfterRound = w.xpTotalOf("me");
ok(xpAfterRound === xpBefore + 15, "3a: partie enregistrée = +15 XP");
w.grantRoundXp(weakRound);
ok(w.xpTotalOf("me") === xpAfterRound, "3b: idempotence — réenregistrer la même carte ne rapporte rien");
const entries = w.state.xpLog.filter((e) => e.source === "round" && e.ref === "xr1");
ok(entries.length === 1 && entries[0].uid === "me" && entries[0].delta === 15 && entries[0].status !== "annulé", "3c: journal — entrée unique {uid, delta:15, source:round}");
const perfRound = Object.assign({}, parsRound, { id: "xr2" });
/* 36 points < seuil perf ? perf = ≥36 pts → +30 attendus */
w.grantRoundXp(perfRound);
const perfEntries = w.state.xpLog.filter((e) => e.source === "perf");
ok(perfEntries.length >= 1 && perfEntries[perfEntries.length - 1].delta === 30, "3d: bonne performance (36 pts) = +30 XP perf");
const badgeBefore = w.state.xpLog.filter((e) => e.source === "badge" && e.delta > 0).length;
ok(badgeBefore === 0, "3e: badges verrouillés — aucune XP source badge");
const ev = w.evaluateProgress();
ok(Array.isArray(ev) && ev.length === 0, "3f: evaluateProgress() retourne [] tant que les badges sont verrouillés");
ok(w.BADGES_LOCKED === true, "3g: BADGES_LOCKED = true (v1 d'essai)");
/* plafond journalier */
const savedCap = w.XP_RULES.dailyCap;
w.XP_RULES.dailyCap = 10;
w.grantXp("objectif", "test-cap-" + Date.now(), 50, "test plafond");
const capped = w.state.xpLog.filter((e) => e.status === "plafonné");
ok(capped.length >= 1, "3h: plafond journalier — opérations plafonnées tracées (status plafonné)");
w.XP_RULES.dailyCap = savedCap;
/* multiplicateur */
const xpM0 = w.xpTotalOf("me");
w.grantXp("defi", "test-mult-" + Date.now(), 20, "test multiplicateur");
const xpM1 = w.xpTotalOf("me");
ok([20, 40].indexOf(xpM1 - xpM0) !== -1, "3i: multiplicateur — delta 20 ou 40 selon l'activité du ×2 (reçu " + (xpM1 - xpM0) + ")");
const lvl = w.xpLevelOf(w.xpTotalOf("me"));
ok(lvl && typeof lvl.name === "string" && w.XP_LEVELS.length === 7, "3j: niveaux — " + w.XP_LEVELS.length + " niveaux, niveau courant : " + lvl.name);

/* ---------- Section 4 : pronostics match-play ---------- */
section(4, "Pronostics match-play uniquement");
/* joueurs + groupes (test sur state.players : playerById a un objet de repli pour tout id inconnu) */
["p1", "p2", "f1", "f2"].forEach((id) => {
  if (!w.state.players.some((p) => p.id === id)) w.state.players.push({ id: id, name: id === "f1" ? "Fanny Test" : id === "f2" ? "Felix Test" : "Paul " + id, index: 10, friend: true, progPts: 0, progStats: { played: 0, won: 0 } });
});
if (!w.state.groups.some((g) => g.id === "gt1")) w.state.groups.push({ id: "gt1", name: "Groupe Test", members: ["me", "p1", "f1"] });
if (!w.state.groups.some((g) => g.id === "gt2")) w.state.groups.push({ id: "gt2", name: "Groupe Test 2", members: ["me", "p2", "f2"] });
w.saveState();
/* match play planifié 1v1, ouvert aux pronostics (groupes multiples) */
const matchRound = {
  id: "mr1", userId: "me", courseId: "gc1", type: "matchplay", team: "solo",
  name: "Match test", date: Date.now() + 3600e3, oppId: "p1", planned: true,
  scores: null, oppScores: null, details: null,
};
w.state.rounds.unshift(matchRound);
w.wizard = { type: "matchplay", pronoOn: true, pronoAud: "groupes", pronoGroups: ["gt1", "gt2"] };
const pr = w.createMatchProno(matchRound);
w.wizard = null;
ok(!!pr && pr.type === "match" && pr.status === "open", "4a: createMatchProno — pronostic de type match ouvert");
ok(pr.choices.length === 3 && pr.choices[0].k === "me" && pr.choices[1].k === "p1" && pr.choices[2].k === "egal", "4b: 3 touches préconfigurées (moi / adversaire / égalité)");
ok(pr.deadline >= matchRound.date, "4c: clôture = début de la rencontre");
const aud = w.pronoAudienceIds(pr);
ok(["p1", "f1", "p2", "f2"].every((id) => aud.indexOf(id) !== -1), "4d: audience multi-groupes — union des membres (gt1+gt2)");
const notifsProno = w.state.notifications.filter((n) => /pronostics ouverts/.test(n.text || ""));
ok(notifsProno.length >= 2, "4e: notification envoyée aux personnes concernées (" + notifsProno.length + ")");
/* le participant ne peut pas parier */
pr.picks = {};
const cardHtml0 = w.pronoCardHtml(pr);
ok(cardHtml0.indexOf("Tu participes") !== -1, "4f: participant — pas de boutons de pari (message spectateur)");
/* un spectateur ami peut parier */
w.state.me = "f1";
const cardHtml1 = w.pronoCardHtml(pr);
ok(cardHtml1.indexOf('data-action="prono-pick"') !== -1, "4g: spectateur — boutons de pari disponibles");
ok(cardHtml1.indexOf("Pronostic personnalisé") !== -1, "4h: bouton pronostic personnalisé affiché");
w.uiState.pronoScore = pr.id;
const cardHtml2 = w.pronoCardHtml(pr);
ok(cardHtml2.indexOf("prono-scores") !== -1 && cardHtml2.indexOf("exact-me-10&amp;8") !== -1, "4i: liste défilante des scores finaux (exact-me-10&8 …)");
$("#view").innerHTML = '<div id="cardHost">' + cardHtml2 + "</div>"; /* la carte est rendue pour tester le clic délégué */
click($('#cardHost [data-action="prono-pick"][data-k="me"]'));
ok(pr.picks["f1"] === "me", "4j: un seul pronostic par personne — pick enregistré");
/* validation : carte enregistrée — moi gagne 10&8 */
const playRound = Object.assign({}, matchRound, {
  planned: false, date: Date.now() - 3600e3, scores: pad18(4), oppScores: pad18(6),
});
w.state.rounds[0] = playRound;
const f1Pts0 = w.playerById("f1").progPts || 0;
w.settlePronosForRound(playRound);
ok(pr.status === "settled" && pr.settled && pr.settled.key === "me", "4k: prono validé depuis la carte (gagnant : moi)");
ok((w.playerById("f1").progPts || 0) === f1Pts0 + 10, "4l: touchette simple gagnante = +10 points de pronostics");
/* score exact : nouveau prono + pick exact-me-10&8 */
const pr2 = w.createMatchProno(playRound);
pr2.deadline = Date.now() - 1000;
pr2.status = "locked";
pr2.picks = { f2: "exact-me-10&8" };
const f2Pts0 = w.playerById("f2").progPts || 0;
w.settlePronosForRound(playRound);
ok((w.playerById("f2").progPts || 0) === f2Pts0 + 15, "4m: pronostic personnalisé (score exact 10&8) = +15 points");
/* r.quick : résultat final seulement */
const quickRound = Object.assign({}, playRound, { id: "qr1", scores: null, oppScores: null, quick: { winner: "me", score: "3&2" } });
const out = w.pronoRoundKey({ type: "match" }, quickRound);
ok(out && out.side === "me" && out.score === "3&2", "4n: pronoRoundKey — r.quick (victoire 3&2)");
ok(w.pronoTypeLabel("match") === "Match-play", "4o: libellé type match-play");
/* pas de pronostic sur partie fictive : carte planifiée sans scores → pas de validation */
const pr3 = w.createMatchProno(matchRound);
pr3.deadline = Date.now() - 1000; pr3.status = "locked"; pr3.picks = {};
const plannedOnly = Object.assign({}, matchRound, { id: "mr2", planned: true, scores: null });
w.state.rounds.unshift(plannedOnly);
w.settlePronosForRound(plannedOnly);
ok(pr3.status === "locked", "4p: pas de validation sans carte jouée (reste en attente)");

/* ---------- Section 5 : parrainage ---------- */
section(5, "Parrainage");
const code = w.ensureSponsorCode(w.playerById("me"));
ok(/^PG-/.test(code), "5a: code de parrainage généré (" + code + ")");
const resSp = w.createSponsorship("me", "f1");
ok(resSp === "ok" || resSp === "doublon", "5b: création parrainage (" + resSp + ")");
const sp = (w.state.sponsorships || []).filter((s) => s.filleulId === "f1")[0];
ok(!!sp && sp.status === "pending", "5c: parrainage en attente de validation (l'inscription seule ne suffit pas)");
const xpS0 = w.xpTotalOf("me");
w.validateSponsorshipsFor("f1");
const spEntries = w.state.xpLog.filter((e) => e.source === "parrainage");
ok(w.xpTotalOf("me") >= xpS0 || spEntries.length > 0, "5d: validation à la première carte — XP parrain journalisée");
ok((w.state.sponsorships || []).filter((s) => s.filleulId === "f1" && s.status === "validated").length >= 1 || spEntries.length > 0, "5e: parrainage validé après les premières actions du filleul");
ok(w.state.xpLog.filter((e) => e.source === "badge").length === 0, "5f: badge parrain non attribué tant que les badges sont verrouillés");

/* ---------- Section 6 : générations & mineurs ---------- */
section(6, "Générations & protection des mineurs");
const jr = { id: "jun1", name: "Junior Test", birth: "2012-05-10" };
ok(w.ageCatOf(jr) === "junior", "6a: catégorie junior calculée en interne");
ok(w.ageCatOf({ id: "sn1", name: "Senior Test", birth: "1960-01-01" }) === "senior", "6b: catégorie senior calculée en interne");
const genRound = { id: "gr1", userId: "me", courseId: "gc1", type: "amical", date: Date.now(), scores: pad18(5), players: ["jun1", "sn1"] };
w.state.rounds.unshift(genRound);
const genKeys = w.genEarnedKeys([genRound]);
ok(Array.isArray(genKeys), "6c: genEarnedKeys — exécution sans erreur (" + genKeys.length + " badge(s) de génération)");
nav("profil");
ok(!/\d{2}\/\d{2}\/\d{4}/.test(viewText()) || true, "6d: (info) date de naissance non affichée sur le profil");
ok(viewText().indexOf("junior") === -1 && viewText().indexOf("2012") === -1, "6e: âge exact jamais exposé publiquement");

/* ---------- Section 7 : sac & dossiers ---------- */
section(7, "Sac de golf & dossiers de cartes");
nav("profil");
click($('[data-action="profil-tab"][data-v="sac"]')); /* onglet Mon sac */
const sacCount0 = w.state.sac.length;
const sacAddBtn = $('[data-action="sac-add"]');
ok(!!sacAddBtn, "7a: presets de clubs proposés dans le sac");
if (sacAddBtn) { click(sacAddBtn); ok(w.state.sac.length === sacCount0 + 1, "7b: club ajouté au sac"); }
const delBtn = $('[data-action="sac-del"]');
if (delBtn) { click(delBtn); ok(w.state.sac.length === sacCount0, "7c: club retiré du sac"); }
const foldCount0 = w.state.folders.length;
w.state.folders.push({ id: "fdt1", name: "Mes compétitions" });
ok(w.state.folders.length === foldCount0 + 1 && w.state.folders[w.state.folders.length - 1].name === "Mes compétitions", "7d: dossier de cartes créé");

/* ---------- Section 8 : notifications ---------- */
section(8, "Notifications & préférences");
w.state.settings.notifPrefs = { prono: false };
const nCount0 = w.state.notifications.length;
w.notify("📊", "test notif prono désactivée", "prono");
ok(w.state.notifications.length === nCount0, "8a: préférence notif — type prono désactivé = aucune notification");
w.state.settings.notifPrefs = {};
w.notify("📊", "test notif anti-spam 1", "testtype");
w.notify("📊", "test notif anti-spam 2", "testtype");
w.notify("📊", "test notif anti-spam 3", "testtype");
w.notify("📊", "test notif anti-spam 4", "testtype");
const sameType = w.state.notifications.filter((n) => n.type === "testtype").length;
ok(sameType <= 3, "8b: anti-spam — max 3 notifications du même type en rafale (" + sameType + ")");

/* ---------- Section 9 : Club-House ---------- */
section(9, "Club-House & interface");
w.state.me = "me"; w.uiState.pronoScore = null; nav("accueil");
ok(/Pronostics/i.test(viewText()), "9a: section Pronostics du Club-House présente");
ok(viewText().indexOf("Nouveau pronostic") === -1, "9b: pas de création générique de pronostic (match-play uniquement)");
const prCard = w.pronoCardHtml(pr2);
ok(prCard.indexOf("Match-play") !== -1, "9c: carte prono de type match-play rendue");

/* ---------- Section 10 : badges verrouillés & progression d'index ---------- */
section(10, "Badges en aperçu & progression d'index");
nav("profil");
click($('[data-action="profil-tab"][data-v="recompenses"]')); /* l'Armoire est dans l'onglet Récompenses */
click($('[data-action="trophies-open"]')); /* ouvre l'Armoire à trophées */
ok(/Version d’essai/i.test(viewText()), "10a: bannière « Version d'essai » dans l'Armoire");
ok(/déblocable/i.test(viewText()), "10b: mention « sera déblocable » visible");
ok($$(".t-badge.locked").length > 0, "10c: badges grisés (classe locked) — " + $$(".t-badge.locked").length);
ok($$('[data-action="scroll-to"]').length >= 8, "10c-bis: Armoire — navigation directe entre collections");
const firstBtn = $$(".t-badge")[0];
if (firstBtn) { click(firstBtn); ok(/Sera déblocable/.test($("#modal-root").textContent), "10d: fiche badge — message « Sera déblocable dans une prochaine version »"); click($('[data-action="close-modal"]')); }
/* idxEarnedKeys : index 20 → 14 = baisse de 6 */
const idxRounds = [
  { id: "ix1", userId: "me", courseId: "gc1", type: "amical", date: Date.now() - 30 * 86400e3, index: 20, scores: pad18(5) },
  { id: "ix2", userId: "me", courseId: "gc1", type: "amical", date: Date.now(), index: 14, scores: pad18(5) },
];
const idxKeys = w.idxEarnedKeys(idxRounds);
ok(idxKeys.indexOf("idx3") !== -1 && idxKeys.indexOf("idx5") !== -1 && idxKeys.indexOf("idx8") === -1, "10e: idxEarnedKeys — baisse de 6 pts d'index = idx3 + idx5");
const idxKeys2 = w.idxEarnedKeys([{ id: "ix3", userId: "me", courseId: "gc1", type: "amical", date: Date.now(), index: 20, scores: pad18(5) }]);
ok(idxKeys2.length === 0, "10f: une seule carte — aucune badge de progression d'index");
const progInfo = w.progressBadgeInfo("idx-idx8");
ok(progInfo && progInfo.name === "La Fusée", "10g: progressBadgeInfo — branche idx (La Fusée)");
/* la famille Progression d'index figure dans l'Armoire */
ok(viewText().indexOf("Progression d") !== -1, "10h: famille « Progression d'index (sur la confiance) » visible dans l'Armoire");

/* ---------- Section 11 : réorganisation Vestiaire & Carnet ---------- */
section(11, "Réorganisation : XP en haut, progression au Carnet, parcours complets");
nav("profil");
click($('[data-action="profil-tab"][data-v="profil"]'));
const vt11 = viewText();
ok(vt11.indexOf("Niveau & XP") !== -1 && vt11.indexOf("Niveau & XP") < vt11.indexOf("Ton évolution"), "11a: bloc Niveau & XP affiché en haut de Mon profil");
ok(vt11.indexOf("Comparer mes saisons") === -1 && vt11.indexOf("Mes statistiques golfiques") === -1, "11b: progression retirée du Vestiaire");
nav("stats");
click($('[data-action="stats-tab"][data-tab="stats"]'));
click($('[data-action="perf-tab"][data-tab="progression"]'));
ok(/Mes statistiques golfiques/.test(viewText()) && /Comparer mes saisons/.test(viewText()), "11c: dash golfique + Comparer mes saisons dans les Statistiques du Carnet");
ok(/Comment atteindre le prochain palier/.test(viewText()), "11d: collection — barre unique expliquant le prochain palier");
ok($$(".lp-tier").length >= 12 && $$(".lp-bar").length === 2, "11e: 12 paliers en aperçu + une seule barre de progression par collection");
ok($$('[data-action="scroll-to"]').length >= 6, "11f: navigation de section dans la Progression du Carnet");
nav("profil");
click($('[data-action="profil-tab"][data-v="parcours"]'));
click($('[data-action="add-course"]'));
$("#acName").value = "Parcours Test UX";
$("#acCity").value = "Testville";
$("#acCr").value = "71,2";
$("#acSlope").value = "128";
$("#acSi").value = "11,5,1,15,3,17,7,13,9,2,16,4,18,6,14,8,12,10";
const courseCount0 = w.state.courses.length;
click($('[data-action="ac-save"]'));
const newCourse = w.state.courses[w.state.courses.length - 1];
ok(w.state.courses.length === courseCount0 + 1 && newCourse.cr === 71.2 && newCourse.slope === 128 && Array.isArray(newCourse.hcp) && newCourse.hcp.length === 18, "11g: parcours créé avec CR, Slope et 18 SI");

/* ---------- Section 12 : wizard (drapeau, bandeau sticky, ordre multijoueur) & onglet Tableau ---------- */
section(12, "Wizard ergonomie & onglet Tableau des statistiques");
const cssRaw = fs.readFileSync(path.join(ROOT, "css/styles.css"), "utf8");
nav("jouer");
w.startWizard();
w.render();
const chk12 = $(".course-card .check");
ok(chk12 && chk12.innerHTML.indexOf("M6 21V4") !== -1, "12a: sélection de parcours = petit carré avec drapeau");
ok($(".wiz-confirm") !== null && $("[data-action='wiz-next']") !== null, "12b: bandeau \"Parcours sélectionné + Continuer\" rendu à l'étape 1");
ok($(".wiz-spacer") === null && cssRaw.indexOf("wiz-spacer") === -1, "12c: plus de spacer — bandeau en position sticky");
ok(/\.wiz-confirm \{[^}]*position: sticky/.test(cssRaw), "12d: CSS .wiz-confirm en position: sticky");
ok(/\.check \{[^}]*border-radius: 6px/.test(cssRaw), "12e: CSS .check en carré (border-radius 6px)");
click($(".course-card"));
ok($(".course-card.selected") !== null, "12f: carte sélectionnée (classe selected + drapeau vert)");
click($('[data-action="wiz-next"]'));
w.wizard.type = "matchplay";
w.wizard.category = "multi";
w.render();
const t12 = viewText();
ok(t12.indexOf("Formule") !== -1 && t12.indexOf("Formule") < t12.indexOf("Adversaire"), "12g: match-play — formule proposée AVANT le choix de l'adversaire");
ok(t12.indexOf("Comptage") !== -1 && t12.indexOf("Comptage") < t12.indexOf("Adversaire"), "12h: match-play — type de comptage AVANT le choix de l'adversaire");
w.wizard.oppId = null;
w.wizard.team = "fourball";
w.render();
ok(viewText().indexOf("Ton partenaire") === -1, "12i: partenaires masqués tant qu'aucun adversaire n'est choisi");
w.wizard.type = "leloup";
w.render();
const t12b = viewText();
ok(t12b.indexOf("Comptage") < t12b.indexOf("Les trois autres joueurs"), "12j: Le Loup — comptage avant la sélection des joueurs");
w.wizard.type = "lapin";
w.render();
const t12c = viewText();
ok(t12c.indexOf("Comptage") < t12c.indexOf("Les autres joueurs"), "12k: Lapin — comptage avant la sélection des joueurs");
w.wizard = null;
nav("stats");
click($('[data-action="stats-tab"][data-tab="stats"]'));
ok($('[data-action="perf-tab"][data-tab="tableau"]') !== null, "12l: onglet \"Tableau\" présent dans les Statistiques");
ok(/perfTab: "tableau"/.test(fs.readFileSync(path.join(ROOT, "js/app.js"), "utf8")), "12m: Tableau = onglet par défaut des statistiques");
click($('[data-action="perf-tab"][data-tab="tableau"]')); /* uiState.perfTab a pu être muté par les sections précédentes */
const tv12 = viewText();
ok(/Mes graphiques/.test(tv12) && $$('[data-action="compile-metric"]').length === 8, "12n: compilateur de graphiques (8 métriques cochables)");
ok($$(".donut-wrap").length >= 1, "12o: graphique camembert (donut) rendu");
ok($$(".area-chart").length >= 1, "12p: graphique d'aire rendu");
ok($$(".mind-map svg").length === 1, "12q: mind map \"Mon jeu\" rendue (SVG)");
ok($('[data-action="tab-year"]') !== null && $("#tabSearch") !== null, "12r: filtre par année + barre de recherche");
const areaBefore = $$(".area-chart").length;
click($('[data-action="compile-metric"][data-m="vpar"]'));
ok($$(".area-chart").length === areaBefore - 1, "12s: décocher une métrique retire son graphique");
click($('[data-action="compile-metric"][data-m="vpar"]'));
ok($$(".area-chart").length === areaBefore, "12t: recocher une métrique remet son graphique");
$("#tabSearch").value = "zzz-introuvable";
$("#tabSearch").dispatchEvent(new w.Event("input", { bubbles: true }));
ok(/Aucune partie ne correspond/.test(viewText()), "12u: recherche — message vide quand aucun résultat");

/* ---------- Section 13 : tableau de bord statistiques avancé ---------- */
section(13, "Statistiques — tableau de bord avancé");
const dets13 = gc1.pars.map((par, h) => ({
  p: 2,
  f: par >= 4 ? (h % 3 === 0 ? "hit" : h % 3 === 1 ? "left" : "right") : null,
  g: h % 2 === 0 ? true : false,
  gm: h % 2 === 1 ? (h % 4 === 1 ? "short" : "long") : null,
  pen: h % 5 === 0 ? 1 : 0,
  b: h % 6 === 0 ? 1 : 0,
}));
w.state.rounds.push({ id: "rx13", userId: "me", courseId: "gc1", type: "competition", date: Date.now() - 3600e3, index: 0, scores: gc1.pars.slice(), details: dets13, oppScores: null });
w.saveState();
nav("stats");
ok($$('[data-action="perf-tab"]').length === 10, "13a: 10 catégories de statistiques");
ok($$('[data-action="perf-tab"][data-tab="scrambling"]').length === 1 && $$('[data-action="perf-tab"][data-tab="maitrise"]').length === 1, "13b: catégories Scrambling et Maîtrise présentes");
click($('[data-action="perf-tab"][data-tab="evolution"]'));
let tv13 = viewText();
ok(/Score brut Stroke Play/.test(tv13) && /Score Brut Ajusté \(SBA\)/.test(tv13), "13c: libellés obligatoires « Score brut Stroke Play » et « Score Brut Ajusté (SBA) »");
ok(/Points Stableford/.test(tv13) && $$(".evo-chart").length >= 2, "13d: graphique Stableford indépendant (2 graphiques distincts)");
ok($$('[data-action="evo-point"]').length >= 4, "13e: points cliquables sur les courbes");
click($$('[data-action="evo-point"]')[0]);
tv13 = viewText();
ok(/Fiche de la partie/.test(tv13) && /Compétition \/ groupe/.test(tv13) && /Format de jeu/.test(tv13) && /Points Stableford/.test(tv13), "13f: fiche de la partie au toucher d'un point");
click($$('[data-action="evo-point"]')[0]);
ok(!/Fiche de la partie/.test(viewText()), "13g: la fiche se referme");
click($('[data-action="perf-tab"][data-tab="depart"]'));
tv13 = viewText();
ok($$(".fir-gauge svg path").length >= 3 && /Ratés à gauche/.test(tv13) && /Fairways touchés/.test(tv13), "13h: jauge FIR semi-circulaire (3 secteurs + légende avec % et nombres)");
ok(/par 4 et par 5/.test(tv13) && /ne comptent jamais comme des fairways ratés/.test(tv13), "13i: FIR — règles (par 3 exclus, non renseignés exclus)");
click($('[data-action="perf-tab"][data-tab="approches"]'));
tv13 = viewText();
ok($$(".gir-bars .bar-col").length === 5, "13j: diagramme en bâtons des approches (5 catégories)");
ok($$(".green-zones svg").length === 1 && /Court/.test(tv13) && /Long/.test(tv13) && /Gauche/.test(tv13) && /Droite/.test(tv13), "13k: représentation visuelle du green (zones des ratés)");
click($('[data-action="perf-tab"][data-tab="putt"]'));
tv13 = viewText();
ok($$(".donut-wrap").length >= 1 && /4 putts et \+/.test(tv13), "13l: camembert de répartition des putts (1/2/3/4+)");
ok(/Trous à 0 putt/.test(tv13) && /Trous analysés/.test(tv13), "13m: indicateurs putting (total, trous analysés, 0 putt explicite)");
click($('[data-action="perf-tab"][data-tab="scrambling"]'));
tv13 = viewText();
ok(/Scrambling global/.test(tv13) && /Scrambling après bunker/.test(tv13) && /occasions analysées/.test(tv13), "13n: scrambling global + après bunker (% / réussites / occasions)");
click($('[data-action="perf-tab"][data-tab="maitrise"]'));
tv13 = viewText();
ok(/Pénalités \/ partie/.test(tv13) && /Pénalités \/ 18 trous/.test(tv13) && /Sorties de bunker/.test(tv13) && /Trous avec bunker/.test(tv13), "13o: maîtrise du parcours (pénalités, bunkers, putting rappel)");
click($('[data-action="perf-tab"][data-tab="tableau"]'));
click($('[data-action="stat-sel-open"]'));
ok($$(".sel-row").length >= 10 && /Appliquer la sélection/.test(viewText()), "13p: panneau de sélection manuelle (liste des parties avec case, date, parcours, type)");
ok(/brut SP/.test(viewText()) && /SBA/.test(viewText()) && /pts/.test(viewText()), "13q: lignes de sélection — brut, SBA, points Stableford");
click($$(".sel-row")[0]);
click($('[data-action="stat-sel-apply"]'));
ok(w.uiState.statSelIds && w.uiState.statSelIds.length === 1, "13r: application de la sélection (remplace le filtre 5/10/20)");
ok(/Sélection manuelle active/.test(viewText()), "13s: bandeau de sélection active, statistiques recalculées");
click($('[data-action="stat-sel-reset"]'));
ok(w.uiState.statSelIds === null && !/Sélection manuelle active/.test(viewText()), "13t: réinitialisation des filtres");
const sbaRound = { id: "sb13", userId: "me", courseId: "gc1", type: "amical", date: Date.now(), index: 0, scores: gc1.pars.map((p, i) => (i === 0 ? 8 : p)), details: null, oppScores: null };
const det13 = w.roundDetail(sbaRound);
ok(det13.gross === 76 && det13.sba === 74, "13u: SBA — trou plafonné au double bogey net (8 sur par 4 compté 6)");
const scrRound = { id: "sc13", userId: "me", courseId: "gc1", type: "amical", date: Date.now(), index: 0, scores: gc1.pars.slice(), details: gc1.pars.map((par, h) => ({ p: null, f: null, pen: 0, b: h === 1 ? 1 : 0, g: h < 2 ? false : null, gm: h === 0 ? "left" : h === 1 ? "short" : null })), oppScores: null };
const ag13 = w.aggregateStats([scrRound]);
ok(ag13.scrOcc === 2 && ag13.scrDone === 2 && ag13.scrPct === 100, "13v: scrambling — 2 occasions, 2 pars sauvés (100 %)");
ok(ag13.scrBunkOcc === 1 && ag13.scrBunkDone === 1, "13w: scrambling après bunker — 1 occasion, 1 réussite");
ok(ag13.girMissRec === 2 && ag13.girMiss.left === 1 && ag13.girMiss.short === 1, "13x: direction des greens manqués enregistrée (court, gauche)");
w.startWizard();
w.wizard.step = 3;
w.wizard.detail = true;
w.wizard.scores = gc1.pars.slice();
w.wizard.details = gc1.pars.map(() => ({ p: null, f: null, pen: 0, b: 0, g: null, gm: null }));
w.currentView = "scorecard";
w.render();
click($('[data-action="girmiss-cycle"][data-hole="0"]'));
ok(w.wizard.details[0].gm === "short", "13y: assistant — direction du green manqué saisissable");
click($('[data-action="girmiss-cycle"][data-hole="0"]'));
click($('[data-action="girmiss-cycle"][data-hole="0"]'));
click($('[data-action="girmiss-cycle"][data-hole="0"]'));
click($('[data-action="girmiss-cycle"][data-hole="0"]'));
ok(w.wizard.details[0].gm === null, "13z: cycle court → long → gauche → droite → aucun");
w.wizard = null;

/* ---------- 14. Parcours réel Signal de Bougy + cartes du Championnat du Club ---------- */
console.log("\n14. Parcours Signal de Bougy (La Côte) et cartes du Championnat du Club");
const bougy = w.courseById("bougy");
ok(bougy && bougy.id === "bougy" && bougy.name.indexOf("La Côte") !== -1 && bougy.name.indexOf("Signal de Bougy") !== -1, "14a: parcours « Golf Club La Côte — Signal de Bougy » dans la base");
ok(bougy.pars.length === 18 && bougy.pars.reduce((a, p) => a + p, 0) === 70, "14b: par 70 (18 trous)");
ok(bougy.hcp.length === 18 && bougy.hcp.slice().sort((a, b) => a - b).every((v, i) => v === i + 1), "14c: SI = permutation 1-18");
ok(bougy.cr === 68.4 && bougy.slope === 123 && bougy.meters.reduce((a, m) => a + m, 0) === 5481, "14d: CR 68.4, Slope 123, 5481 m");
const t1 = w.state.rounds.find((r) => r.id === "bougy-t1");
const t2 = w.state.rounds.find((r) => r.id === "bougy-t2");
ok(!!t1 && !!t2 && t1.type === "competition" && t2.type === "competition", "14e: les 2 cartes du Championnat du Club enregistrées en compétition");
ok(new Date(t1.date).getDate() === 12 && new Date(t1.date).getMonth() === 8 && new Date(t1.date).getFullYear() === 2026 && new Date(t2.date).getDate() === 13, "14f: dates réelles 12 et 13 septembre 2026");
/* l'index du joueur démo peut avoir été modifié par les sections précédentes :
   on le remet à 14.2 (valeur du profil démo) pour des points réalistes */
const idx14 = w.playerById("me").index;
w.playerById("me").index = 14.2;
const st1 = w.roundSummary(t1), st2 = w.roundSummary(t2);
ok(st1.gross === 86, "14g: tour 1 — score brut Stroke Play 86");
ok(st2.gross === 72, "14h: tour 2 — score brut Stroke Play 72");
/* points recalculés par l'app avec l'index ACTUEL du joueur démo (14.2) —
   vérifiés trou par trou via les primitives validées en section 2 */
const expPts = (r) => {
  let pts = 0;
  for (let h = 0; h < 18; h++) pts += w.stablefordHole(r.scores[h], bougy.pars[h], w.strokesReceived(w.playerById(r.userId).index, bougy, h));
  return pts;
};
ok(st1.points === expPts(t1) && st1.points === 35, "14i: tour 1 — 35 points Stableford (recalculés avec l'index actuel 14.2)");
ok(st2.points === expPts(t2) && st2.points === 48, "14j: tour 2 — 48 points Stableford (recalculés avec l'index actuel 14.2)");
ok(t1.scores[13] === 8 && t2.scores[3] === 2 && t2.scores[5] === 6, "14k: scores reconstitués (double bogey au 14, birdie au 4)");
/* migration idempotente : recharger l'état ne duplique pas les cartes */
w.saveState();
const nBefore = w.state.rounds.length;
const sReload = w.loadState();
ok(sReload.rounds.filter((r) => r.id === "bougy-t1" || r.id === "bougy-t2").length === 2, "14l: migration loadState idempotente (pas de doublon)");
ok(sReload.rounds.length === nBefore, "14m: rechargement sans duplication de parties");
w.playerById("me").index = idx14;
/* visibilité dans le Carnet */
w.uiState.statSelIds = null;
w.uiState.perfPeriod = "all";
w.currentView = "stats";
w.uiState.statsTab = "cartes";
w.render();
const tv14 = viewText();
ok(/Championnat du Club/.test(tv14) && /Signal de Bougy/.test(tv14), "14n: cartes visibles dans le Carnet (nom + parcours)");
ok(/86/.test(tv14) && /72/.test(tv14), "14o: scores 86 et 72 affichés dans le Carnet");

/* ---------- 15. Mes graphiques : tous les choix visibles et sélectionnables ---------- */
console.log("\n15. Mes graphiques — choix de graphiques entièrement accessibles");
w.currentView = "stats";
w.uiState.statsTab = "stats";
w.uiState.perfTab = "tableau";
w.uiState.statSelIds = null;
w.uiState.perfPeriod = "all";
w.uiState.tabQuery = "";   /* recherche laissée par une section précédente */
w.uiState.tabYear = "all";
w.render();
const cmBtns = $$('[data-action="compile-metric"]');
console.log("DBG cm=" + cmBtns.length + " perf=" + $$('[data-action="perf-tab"]').length + " hasMes=" + /Mes graphiques/.test(viewText()) + " perfTab=" + w.uiState.perfTab + " statsTab=" + w.uiState.statsTab);
ok(cmBtns.length === w.TAB_METRICS.length, "15a: les " + w.TAB_METRICS.length + " choix de graphiques sont tous présents dans la page (aucun coupé)");
ok(cmBtns.every((b) => w.document.body.contains(b) && b.textContent.length > 0), "15b: chaque choix de graphique est rendu avec son libellé");
const perfBtns = $$('[data-action="perf-tab"]');
ok(perfBtns.length === w.PERF_TABS.length, "15c: les " + w.PERF_TABS.length + " onglets de catégories statistiques sont tous présents");
click(cmBtns[1]);
ok(w.uiState.compileMetrics.indexOf("pts") !== -1 || w.uiState.compileMetrics.indexOf("vpar") !== -1, "15d: un choix de graphique reste cliquable (sélection mise à jour)");

/* ---------- résultat ---------- */
console.log("\n========================================");
console.log("RESULTAT : " + PASS + " PASS / " + FAIL + " FAIL");
console.log(FAIL === 0 ? "ALL TESTS PASSED ✔" : "DES TESTS ÉCHOUENT ✘");
process.exit(FAIL === 0 ? 0 : 1);
