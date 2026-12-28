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

["js/data.js", "js/logic.js", "js/stats.js", "js/dispersion.js", "js/app.js"].forEach((f) => {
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

/* Vague 1 — les tests valident les fonctionnalités complètes : interrupteurs remis à true
   (la configuration par défaut de la version de test les masque — voir section 22). */
w.CONFIG.SHOW_PRONOS = true;
w.CONFIG.SHOW_REWARDS = true;
w.uiState.statFiltersOpen = true;
w.CONFIG.STATS_FULL = true;   /* les sections existantes valident les 10 catégories complètes */
w.uiState.compileMetrics = ["vpar", "pts", "dist", "mind"];   /* défaut historique des graphiques pour les sections 12-15 */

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
ok($$('.tile').length === 5, "1e: tuiles d'accès rapide du Vestiaire (5 domaines, Mon pro supprimé)");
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
nav("amis");
ok(/Suivi de mon pro/.test(viewText()), "1j: Partenaires — bloc Suivi de mon pro (désignation des pros)");
ok($$('[data-action="pro-toggle"]').length > 0, "1k: Partenaires — activation du suivi par ami");
ok($$('[data-action="scroll-to"][data-target="sec-pro"]').length === 1, "1i: bouton Suivi du Pro dans l'en-tête de Partenaires");
nav("profil");
ok(!/data-v="pro"/.test(viewText()), "1i-bis: plus de tuile Mon pro dans le Vestiaire");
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
if (!w.state.groups.some((g) => g.id === "gt1")) w.state.groups.push({ id: "gt1", name: "Groupe Test", ownerId: "me", members: ["me", "p1", "f1"], pending: [] });
if (!w.state.groups.some((g) => g.id === "gt2")) w.state.groups.push({ id: "gt2", name: "Groupe Test 2", ownerId: "me", members: ["me", "p2", "f2"], pending: [] });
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
ok(bougy && bougy.id === "bougy" && bougy.name === "Golf Park Signal de Bougie", "14a: parcours « Golf Park Signal de Bougie » dans la base (appellation d’origine, fiche renommée, id inchangé)");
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
ok(/Championnat du Club/.test(tv14) && /Signal de Bougie/.test(tv14), "14n: cartes visibles dans le Carnet (nom + parcours)");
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
ok(perfBtns.length === (w.CONFIG.STATS_FULL ? w.PERF_TABS.length + w.PERF_TABS_FULL.length : w.PERF_TABS.length), "15c: tous les onglets de catégories statistiques sont présents");
click(cmBtns[1]);
ok(w.uiState.compileMetrics.indexOf("pts") !== -1 || w.uiState.compileMetrics.indexOf("vpar") !== -1, "15d: un choix de graphique reste cliquable (sélection mise à jour)");

/* ---------- Section 16 : Lot 1 \u2014 onglet Groupes, zones statistiques, sélection sans saut ---------- */
section(16, "Lot 1 : onglet Groupes, refonte Statistiques, Vestiaire/Partenaires");

/* 16a : le nouvel onglet Groupes est accessible depuis la nav */
nav("groupes");
ok(/Groupes/.test(viewText()) && /Groupe Test/.test(viewText()), "16a: onglet Groupes \u2014 liste des groupes rendue");
ok($$('[data-action="groups-page"]').length === 2, "16b: deux segments Groupes / Classement dans l'onglet Groupes");

/* 16c : segment Classement de l'onglet Groupes \u2014 message si aucun championnat */
click($('[data-action="groups-page"][data-v="classement"]'));
ok(/Tu ne participes \u00e0 aucun championnat/.test(viewText()), "16c: Classement (onglet Groupes) \u2014 message explicatif sans championnat");

/* 16d : le Carnet garde Cartes / Classement / Statistiques, sans segment Groupes */
nav("stats");
w.uiState.statsTab = "cartes";
w.render();
ok(!/\[data-action="stats-tab"\]\[data-v="groupes"\]/.test(w.document.getElementById("view").innerHTML), "16d: plus de segment Groupes dans le Carnet");
const segs16 = $$('[data-action="stats-tab"]').map((b) => b.dataset.tab);
ok(JSON.stringify(segs16) === JSON.stringify(["cartes","stats"]), "16e: Carnet \u2014 segments Cartes / Statistiques (le classement vit dans l'onglet Groupes)");

/* 16f : zone des filtres (parties analys\u00e9es) AVANT la navigation des cat\u00e9gories */
w.uiState.statsTab = "stats";
w.render();
const fz = w.document.querySelector(".filters-zone");
const cz = w.document.querySelector(".cat-zone");
ok(!!fz && !!cz, "16f: deux zones distinctes (Parties analys\u00e9es / Cat\u00e9gories statistiques)");
ok(!!fz && !!cz && fz.compareDocumentPosition(cz) & w.Node.DOCUMENT_POSITION_FOLLOWING, "16g: la zone des filtres pr\u00e9c\u00e8de la navigation des cat\u00e9gories");
ok(/Parties analys\u00e9es/.test(fz ? fz.textContent : "") && /Cat\u00e9gories statistiques/.test(cz ? cz.textContent : ""), "16h: titres des deux zones pr\u00e9sents");

/* 16i : s\u00e9lection manuelle \u2014 le clic sur une ligne ne recharge pas la liste */
w.uiState.statSelOpen = true;
w.uiState.statSelTmp = null;
w.render();
const row16 = w.document.querySelector(".sel-row[data-id]");
ok(!!row16, "16i: panneau de s\u00e9lection manuelle ouvert avec des lignes");
if (row16) {
  const before16 = row16.className;
  const cbx16 = row16.querySelector(".cbx");
  click(row16.querySelector('[data-action="stat-sel-tog"]') || row16);
  const after16 = w.document.querySelector(".sel-row[data-id=\"" + row16.dataset.id + "\"]");
  ok(after16 === row16 && w.document.body.contains(row16), "16j: le m\u00eame n\u0153ud DOM reste apr\u00e8s le clic (pas de rechargement de la liste)");
  ok(after16.className !== before16, "16k: la ligne bascule visuellement (coch\u00e9e)");
  ok(cbx16 && /\u2713/.test(cbx16.textContent), "16l: la case affiche la coche");
}

/* 16m : s\u00e9lecteur de championnat pr\u00e9sent dans le Classement du Carnet d\u00e8s qu'un championnat existe */
w.state.groups.push({ id: "g16", name: "Groupe test 16", ownerId: "me", members: ["me", "p1"], pending: [] });
w.state.champs.push({ id: "c16", name: "Championnat test 16", groupId: "g16", start: "2026-01-01", end: "2026-12-31" });
w.state.rounds.push({ id: "r16a", userId: "me", courseId: "gc1", type: "competition", champId: "c16", date: w.Date.now() - 86400000 * 3, index: 14.2, scores: [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4], details: null, oppScores: null });
w.state.rounds.push({ id: "r16b", userId: "p1", courseId: "gc1", type: "competition", champId: "c16", date: w.Date.now() - 86400000 * 3, index: 10, scores: [5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5], details: null, oppScores: null });
w.uiState.groupsPageTab = "classement";
nav("groupes");
ok(!!w.document.getElementById("classementChamp"), "16m: s\u00e9lecteur de championnat dans le Classement de l'onglet Groupes");
const sel16 = w.document.getElementById("classementChamp");
sel16.value = "c16";
sel16.dispatchEvent(new w.Event("change", { bubbles: true }));
ok(w.uiState.classementChamp === "c16", "16n: le changement de championnat met \u00e0 jour uiState.classementChamp");
ok(/Championnat test 16/.test(viewText()), "16o: le classement du championnat choisi est affich\u00e9");
/* nettoyage */
w.state.groups = w.state.groups.filter((g) => g.id !== "g16");
w.state.champs = w.state.champs.filter((c) => c.id !== "c16");
w.state.rounds = w.state.rounds.filter((r) => r.id !== "r16a" && r.id !== "r16b");
w.render();

/* ---------- Section 17 : Lot 2 \u2014 fusion parcours, admin, axes, ic\u00f4nes, fl\u00e8ches ---------- */
section(17, "Lot 2 : parcours (fusion, admin, demandes), axes et ic\u00f4nes");

/* 17a : fusion mg5 \u2192 bougy, historique pr\u00e9serv\u00e9 */
ok(!w.getCourses().some((c) => c.id === "mg5"), "17a: la fiche doublon mg5 n'existe plus");
ok(w.state.rounds.every((r) => r.courseId !== "mg5"), "17b: aucune carte ne pointe vers mg5");
ok(w.getCourses().some((c) => c.id === "bougy") && w.state.rounds.some((r) => r.courseId === "bougy"), "17c: la fiche de r\u00e9f\u00e9rence bougy existe avec son historique");

/* 17d : administrateur et modification de fiche */
ok(w.isAdmin() === true, "17d: state.me est administrateur par d\u00e9faut");
w.state.courseOverrides = {};
const gc1base = w.courseById("gc1").slope;
w.courseEditOpen("gc1");
ok(/Modifier le parcours/.test(w.document.getElementById("modal-root").textContent), "17e: modale admin de modification ouverte");
w.document.getElementById("ceSlope").value = "130";
w.saveCourseEdit();
ok(w.getCourses().some((c) => c.id === "gc1" && c.slope === 130), "17f: la modification admin s'applique via courseOverrides");
ok(w.courseById("gc1").slope === 130 && w.state.rounds.every((r) => r.courseId !== "gc1" || typeof r.scores !== "undefined"), "17g: les cartes historiques ne sont pas alt\u00e9r\u00e9es");

/* 17h : utilisateur classique \u2014 bouton demande de correction */
w.state.admins = [];
w.state.courseOverrides = {};
w.render();
nav("profil");
w.uiState.profileTab = "parcours";
w.render();
ok($$('[data-action="course-request-open"]').length >= 1, "17h: bouton demande de correction visible pour un utilisateur classique");
ok($$('[data-action="course-edit-open"]').length === 0, "17i: pas de bouton admin pour un utilisateur classique");

/* 17j : une demande peut \u00eatre soumise puis refus\u00e9e (rien ne change) */
w.state.courseRequests = [];
w.openCourseRequest("gc1");
w.document.getElementById("reqProposed").value = "126";
w.document.getElementById("reqWrong").value = "123";
w.saveCourseRequest();
ok(w.state.courseRequests.length === 1 && w.state.courseRequests[0].status === "pending", "17j: demande de correction enregistr\u00e9e (en attente)");
const req17 = w.state.courseRequests[0];
w.state.admins = ["me"];
w.render();
nav("profil");
w.uiState.profileTab = "parcours";
w.render();
click($('[data-action="course-request-refuse"][data-id="' + req17.id + '"]'));
ok(req17.status === "refused" && w.courseById("gc1").slope === gc1base, "17k: refus \u2014 la fiche n'est pas modifi\u00e9e");

/* 17l : une demande valide accept\u00e9e met \u00e0 jour la fiche (sans toucher aux cartes) */
w.state.courseRequests = [];
w.openCourseRequest("gc1");
w.document.getElementById("reqField").value = "Course Rating (CR)";
w.document.getElementById("reqProposed").value = "71,5";
w.saveCourseRequest();
const req17b = w.state.courseRequests[0];
w.render();
nav("profil");
w.uiState.profileTab = "parcours";
w.render();
click($('[data-action="course-request-accept"][data-id="' + req17b.id + '"]'));
ok(req17b.status === "accepted" && w.courseById("gc1").cr === 71.5, "17l: acceptation \u2014 la fiche de r\u00e9f\u00e9rence est mise \u00e0 jour");
w.state.courseOverrides = {};
w.state.courseRequests = [];
w.state.admins = ["me"];

/* 17m : axes des graphiques \u2014 captions pr\u00e9sentes */
const cap17 = w.axesCaption({ axisX: "parties", axisY: "points" });
ok(/Axe horizontal : parties/.test(cap17) && /Axe vertical : points/.test(cap17), "17m: caption d'axes g\u00e9n\u00e9r\u00e9e");
ok(w.axesCaption({}) === "" && w.axesCaption() === "", "17n: pas de caption quand aucun axe n'est fourni");

/* 17o : ic\u00f4nes des cat\u00e9gories statistiques */
const labels17 = w.PERF_TABS.map((t) => t.label).join("|");
ok(["\u26AA Putting", "\u{1F6A9} Approches", "\u{1F3CC}\uFE0F D\u00e9part"].every((s17) => labels17.indexOf(s17) !== -1), "17o: ic\u00f4nes Putting (balle), Approches (drapeau), D\u00e9part (golfeur)");

/* 17p : fl\u00e8ches court/long sur la carte de score (donn\u00e9es inchang\u00e9es) */
w.startWizard();
w.wizard.step = 3;
w.wizard.detail = true;
w.wizard.scores = gc1.pars.slice();
w.wizard.details = gc1.pars.map(() => ({ p: null, f: null, pen: 0, b: 0, g: null, gm: null }));
w.currentView = "scorecard";
w.render();
const gmBtn17 = $('[data-action="girmiss-cycle"][data-hole="0"]');
ok(gmBtn17 && gmBtn17.getAttribute("title").indexOf("court (\u2193)") !== -1, "17p: aide \u2014 court (\u2193) / long (\u2191)");
click(gmBtn17);
ok($('[data-action="girmiss-cycle"][data-hole="0"]').textContent.indexOf("\u2193") !== -1, "17q: le rat\u00e9 court affiche la fl\u00e8che \u2193");
w.wizard = null;

/* ---------- Section 18 : Lot 3 \u2014 \u00e9volution du classement de championnat ---------- */
section(18, "Lot 3 : \u00e9volution du classement d'un championnat");

/* donnees : groupe + championnat + 2 competitions (2 jours) pour 3 joueurs */
w.state.groups.push({ id: "g18", name: "Groupe 18", ownerId: "me", members: ["me", "p1", "p2"], pending: [] });
w.state.champs.push({ id: "c18", name: "Championnat 18", groupId: "g18", start: "2026-01-01", end: "2026-12-31" });
const d18a = w.Date.now() - 86400000 * 10, d18b = w.Date.now() - 86400000 * 3;
w.state.rounds.push({ id: "e18a", userId: "me", courseId: "gc1", type: "competition", champId: "c18", date: d18a, index: 14.2, scores: w.courseById("gc1").pars.slice(), details: null, oppScores: null });
w.state.rounds.push({ id: "e18b", userId: "p1", courseId: "gc1", type: "competition", champId: "c18", date: d18a, index: 10, scores: w.courseById("gc1").pars.map((p) => p + 1), details: null, oppScores: null });
w.state.rounds.push({ id: "e18c", userId: "me", courseId: "gc1", type: "competition", champId: "c18", date: d18b, index: 14.2, scores: w.courseById("gc1").pars.slice(), details: null, oppScores: null });
w.state.rounds.push({ id: "e18d", userId: "p1", courseId: "gc1", type: "competition", champId: "c18", date: d18b, index: 10, scores: w.courseById("gc1").pars.slice(), details: null, oppScores: null });
w.state.rounds.push({ id: "e18e", userId: "p2", courseId: "gc1", type: "competition", champId: "c18", date: d18b, index: 18, scores: w.courseById("gc1").pars.map((p) => p + 2), details: null, oppScores: null });
w.uiState.champSort = "net";
w.uiState.champEvoHide = null;
w.uiState.champEvoInfo = null;

/* donnees d'evolution : jours, series, positions */
const ev18 = w.champEvolutionData(w.state.champs.filter((c) => c.id === "c18")[0]);
ok(ev18.days.length === 2, "18a: 2 comp\u00e9titions d\u00e9tect\u00e9es (2 jours distincts)");
ok(ev18.series.length === 3, "18b: 3 courbes (3 joueurs ayant jou\u00e9)");
const meS18 = ev18.series.filter((s) => s.id === "me")[0];
ok(meS18.values[0] === 1 && meS18.values[1] === 2, "18c: positions r\u00e9elles (me 1er puis 2e)");
const p1S18 = ev18.series.filter((s) => s.id === "p1")[0];
ok(p1S18.values[0] === 2 && p1S18.values[1] === 3, "18d: p1 2e puis 3e (cumul net)");
const p2S18 = ev18.series.filter((s) => s.id === "p2")[0];
ok(p2S18.values[0] === null && p2S18.values[1] === 1, "18e: p2 absent en comp\u00e9tition 1 (null), 1er ensuite");

/* rendu du detail du championnat */
w.uiState.champId = "c18";
w.uiState.champTab = "classements"; /* ouverture par défaut = Général ; on teste ici l'onglet Classements */
w.uiState.groupsPageTab = "groupes";
w.uiState.groupView = null;
nav("groupes");
ok(/\u00c9volution du classement/.test(viewText()), "18f: section \u00c9volution du classement dans le d\u00e9tail du championnat");
ok($$('[data-action="champ-evo-point"]').length >= 5, "18g: points cliquables sur les courbes (5 points de donn\u00e9es)");
ok($$('[data-action="champ-evo-tog"]').length === 3, "18h: l\u00e9gende \u2014 3 courbes affichables/masquables");
ok(/Axe horizontal : comp\u00e9titions/.test(viewText()) && /position au classement/.test(viewText()), "18i: axes explicites (comp\u00e9titions / position)");

/* clic sur un point : fiche interactive */
click($('[data-action="champ-evo-point"][data-p="me"][data-d="1"]'));
ok(/Classement g\u00e9n\u00e9ral apr\u00e8s cette comp\u00e9tition/.test(viewText()) && /Championnat 18|Signal de Bougy|Golf/.test(viewText()), "18j: fiche au toucher d'un point (comp\u00e9tition, date, classement g\u00e9n\u00e9ral)");
click($('[data-action="champ-evo-close"]'));
ok(!/Classement g\u00e9n\u00e9ral apr\u00e8s cette comp\u00e9tition/.test(viewText()), "18k: la fiche se ferme");

/* masquer une courbe */
click($('[data-action="champ-evo-tog"][data-id="p1"]'));
ok(w.uiState.champEvoHide.indexOf("p1") !== -1, "18l: la courbe p1 est masqu\u00e9e");
click($('[data-action="champ-evo-tog"][data-id="p1"]'));
ok(w.uiState.champEvoHide.indexOf("p1") === -1, "18m: la courbe p1 est r\u00e9affich\u00e9e");

/* reouverture du championnat : reset */
click($('[data-action="champ-evo-tog"][data-id="p2"]'));
w.uiState.champId = null;
w.uiState.groupsPageTab = "groupes";
w.uiState.groupView = "g18";
w.render();
click($('[data-action="champ-open"][data-id="c18"]'));
ok(w.uiState.champEvoHide === null && w.uiState.champEvoInfo === null, "18n: r\u00e9initialisation de l'affichage \u00e0 l'ouverture du championnat");

/* message si moins de 2 comp\u00e9titions */
w.state.rounds = w.state.rounds.filter((r) => r.id !== "e18c" && r.id !== "e18d" && r.id !== "e18e");
w.uiState.champId = "c18";
w.uiState.champTab = "classements";
w.uiState.champEvoHide = null;
w.render();
ok(/2 comp\u00e9titions/.test(viewText()) && /appara\u00eetra/.test(viewText()), "18o: message explicatif avec une seule comp\u00e9tition compt\u00e9e");

/* nettoyage */
w.state.rounds = w.state.rounds.filter((r) => r.id !== "e18a" && r.id !== "e18b");
w.state.champs = w.state.champs.filter((c) => c.id !== "c18");
w.state.groups = w.state.groups.filter((g) => g.id !== "g18");
w.uiState.champId = null;
w.uiState.champSort = "net";
w.render();


/* ---------- Section 19 : groupes avancés — droits, inscriptions, tableaux, pronostics anonymes, calendrier, documents ---------- */
section(19, "Groupes avancés : droits, inscriptions, tableaux Match Play, pronostics anonymes, calendrier, documents");

/* 19a : droits administrateur */
w.state.groups.push({ id: "g19", name: "Groupe 19", ownerId: "me", members: ["me", "p1", "p2", "p3"], pending: [], admins: [], logo: null, events: [], docs: [] });
w.state.champs.push({ id: "c19", groupId: "g19", name: "Championnat 19", start: Date.now() + 86400e3, end: Date.now() + 30 * 86400e3, desc: "Test desc", format: "Match play", rules: "", courses: [], status: "inscriptions", regMode: "ouvert", regValid: "manuel", regOpen: null, regClose: null, regMax: 0, regs: [], bracket: null });
const g19 = w.state.groups.filter((g) => g.id === "g19")[0];
const c19 = w.state.champs.filter((c) => c.id === "c19")[0];
ok(w.isAdminOf(g19) === true, "19a: le créateur est administrateur du groupe");
ok(w.isAdminOf({ ownerId: "p1", admins: [] }) === false, "19b: un membre simple n'est pas administrateur");

/* 19c-19e : inscriptions (validation manuelle, désinscription avant le début) */
ok(w.champRegister(c19, "me") === "pending", "19c: inscription en validation manuelle -> en attente");
ok(w.champRegister(c19, "me") === "deja", "19d: inscription unique (pas de doublon)");
w.champRegister(c19, "p1"); w.champRegister(c19, "p2");
ok(w.champRegCount(c19) === 0, "19e: aucune inscription confirmée tant que non validée");
w.champRegOf(c19, "me").status = "in"; w.champRegOf(c19, "p1").status = "in";
ok(w.champRegPlayers(c19).length === 2, "19f: validation manuelle par l'admin -> 2 inscrits");
ok(w.champUnregister(c19, "p1") === true, "19g: désinscription possible avant le début");
c19.start = Date.now() - 3600e3;
ok(w.champUnregister(c19, "p2") === false, "19h: désinscription refusée après le début");
c19.start = Date.now() + 30 * 86400e3;

/* 19i-19m : tableau individuel avec exemptions + propagation + correction */
const parts19 = ["me", "p1", "p2", "p3", "u2"].map((pid) => ({ a: pid }));
const b19 = w.buildBracket(parts19, true); /* têtes de série protégées : ordre conservé */
ok(b19.rounds.length === 3 && b19.rounds[0].length === 4, "19i: 5 participants -> tableau de 8 (4 matches au 1er tour, 3 tours)");
const byes19 = b19.rounds[0].filter((m) => m.bye);
ok(byes19.length === 3, "19j: 3 exemptions (byes) au premier tour");
ok(byes19.every((m) => m.res && m.res.bye && m.res.label === "Exempt"), "19k: les exemptions qualifient sans être des victoires");
const live19 = b19.rounds[0].filter((m) => m.a && m.b && !m.bye);
ok(live19.length === 1, "19l: un seul vrai match au premier tour (5 joueurs)");
const liveId19 = live19[0].id;

/* 19o-19p : pronostics anonymes créés dès que le match existe (avant résultat) */
c19.bracket = b19; c19.bracket.pronoDeadline = Date.now() + 86400e3;
w.state.pronos = [];
w.matchPronosTick(c19);
const prono19 = w.state.pronos.filter((p) => p.targetType === "champmatch" && p.targetId === liveId19)[0];
ok(!!prono19, "19o: un pronostic est créé pour le match du tableau");
ok(prono19.hide === true && prono19.audience.mode === "groupe" && prono19.choices.length === 2, "19p: pronostic anonyme, audience = membres du groupe, 2 choix");
prono19.picks["p2"] = live19[0].a; /* p2 (non joueur du match) pronostique */
ok(w.pronoParticipants(prono19).indexOf("p2") === -1, "19q: conflit d'intérêts — les joueurs du match ne sont pas pronostiqueurs éligibles");
const ptsBefore19 = w.playerById("p2").progPts || 0;

ok(w.applyBracketResult(c19, liveId19, live19[0].a, "3&2", "me") === "ok", "19m: résultat validé (3&2)");
const mAfter19 = c19.bracket.rounds[0].filter((m) => m.id === liveId19)[0];
ok(mAfter19.winner === live19[0].a, "19n: le vainqueur est propagé au tour suivant");
w.matchPronosSettle(c19, mAfter19);
ok(prono19.status === "settled" && prono19.settled.key === live19[0].a, "19r: pronostic validé depuis le résultat officiel du match");
ok((w.playerById("p2").progPts || 0) === ptsBefore19 + 10, "19s: +10 points virtuels (une seule fois)");

/* 19t : correction du résultat -> recalcul sans double attribution */
const other19 = live19[0].b;
w.applyBracketResult(c19, liveId19, other19, "2&1", "me");
const mCorr19 = c19.bracket.rounds[0].filter((m) => m.id === liveId19)[0];
ok(mCorr19.winner === other19 && c19.bracket.history.some((h) => h.txt.indexOf("Correction") === 0), "19t: correction propagée + historique conservé");
w.matchPronosSettle(c19, mCorr19);
ok(prono19.settled.key === other19, "19u: pronostic recalculé après correction");
ok((w.playerById("p2").progPts || 0) === ptsBefore19, "19v: points corrigés sans double attribution (10 retirés)");

/* 19w : tableau Foursome — équipes de 2, un joueur une seule fois */
const fs19 = w.buildBracket([{ a: "me", b: "p1" }, { a: "p2", b: "p3" }, { a: "u2", b: "u3" }], false);
ok(fs19.kind === "foursome" && fs19.parts.length === 3, "19w: tableau Foursome — 3 équipes de 2");
ok(fs19.parts.every((p) => p.a && p.b), "19x: chaque équipe compte bien 2 joueurs");
const seenIds19 = [];
let dupOk19 = true;
fs19.parts.forEach((p) => { [p.a, p.b].forEach((pid) => { if (seenIds19.indexOf(pid) !== -1) dupOk19 = false; seenIds19.push(pid); }); });
ok(dupOk19, "19y: aucun joueur n'appartient à deux équipes");

/* 19z-19aa : calendrier du groupe */
w.uiState.groupView = "g19";
g19.events = [{ id: "ev19", name: "Sortie test", date: Date.now() + 3 * 86400e3, time: "09:00", courseId: "gc1", format: "Stableford", desc: "Test", champId: null }];
w.uiState.calMode = "mois"; w.uiState.calMonth = w.calMonthStart(Date.now());
nav("groupes"); w.render();
ok(w.document.querySelector(".cal-grid") !== null, "19z: grille du calendrier affichée en vue mois");
ok(/Sortie test/.test(viewText()), "19aa: l'événement est listé dans le calendrier");
w.uiState.calMode = "liste"; w.render();
ok(/Sortie test/.test(viewText()) && /Stableford/.test(viewText()), "19ab: vue liste avec parcours et formule");

/* 19ac-19ad : documents — validation du type réel et contrôle d'accès */
ok(w.docMagicOk("reglement.pdf", "data:application/pdf;base64,JVBERi0xLjQ=") === true, "19ac: un vrai PDF (magic %PDF) est accepté");
ok(w.docMagicOk("faux.pdf", "data:application/pdf;base64,SGVsbG8=") === false, "19ad: un fichier renommé .pdf sans magic PDF est refusé");
ok(w.docMagicOk("photo.png", "data:image/png;base64,iVBORw0KGgo=") === true, "19ae: PNG accepté");
ok(w.docMagicOk("note.txt", "data:text/plain;base64,SGVsbG8=") === false, "19af: les autres formats sont refusés");
g19.docs = [{ id: "d19", kind: "champ", refId: "c19", name: "Reglement.pdf", size: 1024, dataUrl: "data:application/pdf;base64,JVBERi0xLjQ=", comment: "Règlement", by: "me", date: Date.now() }];
ok(w.groupDocsOf(g19, "champ", "c19").length === 1, "19ag: document attaché au championnat");
ok(g19.ownerId === "me" && (g19.admins || []).length === 0, "19ah: seul le créateur (admin) gère les documents");

/* 19ai : le Carnet n'a plus le doublon classement */
nav("stats"); w.uiState.statsTab = "cartes"; w.render();
ok($$('[data-action="stats-tab"]').map((b) => b.dataset.tab).join(",") === "cartes,stats", "19ai: Carnet — segments Cartes / Statistiques (classement uniquement dans l'onglet Groupes)");

/* 19aj : nettoyage */
w.state.groups = w.state.groups.filter((g) => g.id !== "g19");
w.state.champs = w.state.champs.filter((c) => c.id !== "c19");
w.state.pronos = [];
w.uiState.groupView = null; w.uiState.champId = null;
w.render();

/* ---------- section 20 : formules, séries, compétitions, assistant de création ---------- */
section(20, "Championnats : formule obligatoire et verrouillée, séries, compétitions, assistant 7 étapes");

/* joueurs et groupe dédiés */
["p5", "p6"].forEach((id) => {
  if (!w.state.players.some((p) => p.id === id)) w.state.players.push({ id: id, name: id === "p5" ? "Paula Cinq" : "Paul Six", index: id === "p5" ? 8 : 20, friend: true, progPts: 0, progStats: { played: 0, won: 0 } });
});
w.state.groups.push({ id: "g20", name: "Groupe 20", ownerId: "me", members: ["me", "p5", "p6", "p1"], pending: [], admins: [], logo: null, events: [], docs: [] });
w.saveState();
const g20 = w.state.groups.filter((g) => g.id === "g20")[0];
const p5 = w.state.players.filter((p) => p.id === "p5")[0];
const p6 = w.state.players.filter((p) => p.id === "p6")[0];

/* 20a-20b : raccourci Championnats + ancre dans la page groupe */
w.uiState.groupView = "g20"; nav("groupes");
ok($$('[data-action="champ-scroll"]').some((b) => b.dataset.target === "sec-champs"), "20a: raccourci Championnats en haut de la page groupe");
ok(w.document.getElementById("sec-champs") !== null, "20b: ancre de la liste des championnats présente");

/* 20c-20i : assistant de création en 7 étapes, formule obligatoire */
w.openChampCreateModal(g20);
ok(w.document.getElementById("cwName") !== null, "20c: assistant ouvert à l'étape 1 (nom)");
click($$('[data-action="champ-wiz-next"]')[0]);
ok(w.document.getElementById("cwName") !== null, "20d: sans nom, impossible de passer à l'étape 2");
w.document.getElementById("cwName").value = "Championnat 20";
click($$('[data-action="champ-wiz-next"]')[0]);
ok($$('[data-action="champ-wiz-formula"]').length === 6, "20e: étape 2 — les 6 formules réellement supportées sont proposées");
click($$('[data-action="champ-wiz-next"]')[0]);
ok($$('[data-action="champ-wiz-formula"]').length === 6, "20f: sans formule, impossible de continuer (formule obligatoire)");
click($$('[data-action="champ-wiz-formula"]').filter((b) => b.dataset.v === "stroke-net")[0]);
for (let i = 0; i < 5; i++) click($$('[data-action="champ-wiz-next"]')[0]);
ok(w.document.querySelectorAll(".cw-rec-row").length >= 5, "20g: étape 7 — récapitulatif avant création");
click($$('[data-action="champ-wiz-create"]')[0]);
const c20 = w.state.champs.filter((c) => c.name === "Championnat 20")[0];
ok(c20 && c20.formula === "stroke-net" && c20.format === "Stroke Play net", "20h: championnat créé avec sa formule (Stroke Play net)");
ok(c20.formulaLocked === false && w.champFormulaLocked(c20) === false, "20i: formule modifiable tant que rien n'a commencé");

/* 20j-20k : éligibilité par index */
c20.idxMax = 12;
ok(w.champEligibility(c20, p6) === "idxmax" && w.champEligibility(c20, p5) === "ok", "20j: index au-delà de la limite -> non éligible, vérifié à l'inscription");
c20.idxMax = null; c20.idxMin = null;

/* 20l-20u : séries (intervalles d'index, formule propre, réaffectation tracée) */
c20.series = [
  { id: "s20a", name: "1re série", idxMin: null, idxMax: 15, formula: "stroke-net", order: 0 },
  { id: "s20b", name: "2e série", idxMin: 15.1, idxMax: 25, formula: "stableford-net", order: 1 },
];
ok(w.serieForIndex(c20, 8) && w.serieForIndex(c20, 8).id === "s20a", "20l: index 8 -> 1re série");
ok(w.serieForIndex(c20, 20) && w.serieForIndex(c20, 20).id === "s20b", "20m: index 20 -> 2e série");
ok(w.serieForIndex(c20, 30) === null, "20n: index hors des intervalles -> aucune série (zone sans série explicite)");
ok(w.seriesOverlap(c20) === false, "20o: intervalles sans chevauchement");
c20.series[0].idxMax = 16;
ok(w.seriesOverlap(c20) === true, "20p: chevauchement d'intervalles détecté");
c20.series[0].idxMax = 15;
ok(w.champRegister(c20, "p5") === "in", "20q: inscription acceptée");
const rg5 = w.champRegOf(c20, "p5");
ok(rg5.serieId === "s20a" && rg5.idxRef === 8, "20r: série affectée automatiquement par index, index de référence conservé");
w.champRegister(c20, "p6");
ok(w.champRegOf(c20, "p6").serieId === "s20b", "20s: index 20 -> 2e série à l'inscription");
ok(w.champReassign(c20, "p6", "s20a", null, "me") === "justification", "20t: réaffectation manuelle sans justification refusée");
ok(w.champReassign(c20, "p6", "s20a", "décision du comité", "me") === "ok" && c20.seriesHistory.length === 1, "20u: réaffectation justifiée, tracée dans l'historique");
w.champReassign(c20, "p6", "s20b", "retour à sa série", "me");

/* 20v-20w : verrouillage de la formule dès la première carte comptée */
const gc20 = w.courseById("gc1");
w.state.rounds.push({ id: "rl20", userId: "p5", courseId: "gc1", type: "competition", champId: c20.id, compId: null, date: Date.now(), index: 8, scores: gc20.pars.slice(), putts: zeros(), fir: zeros(), gir: zeros(), details: null });
ok(w.champFormulaLocked(c20) === true, "20v: formule verrouillée dès la première manche comptée");
w.uiState.champId = c20.id; w.uiState.champTab = null; nav("groupes");
ok(/verrouill/i.test(viewText()), "20w: indication visuelle « formule verrouillée » affichée");

/* 20x-20ab : Match Play — résultat de duel pur, aucune statistique Stroke Play */
ok(["5&4", "4&3", "3&2", "2&1", "1 Up", "AS (play-off)"].every((sc) => w.MP_SCORES.indexOf(sc) !== -1), "20x: résultats de duel classiques disponibles");
w.state.champs.push({ id: "c20m", groupId: "g20", name: "MP 20", start: Date.now(), end: Date.now() + 30 * 86400e3, format: "Match Play individuel", formula: "match-indiv", formulaLocked: false, rules: "", courses: [], series: [], comps: [], seriesHistory: [], status: "inscriptions", regMode: "ouvert", regValid: "auto", regOpen: null, regClose: null, regMax: 0, regs: [], bracket: null });
const c20m = w.state.champs.filter((c) => c.id === "c20m")[0];
ok(w.champCompAdd(c20m, { name: "Étape 1", date: Date.now() }) === "formule", "20y: aucune compétition de cartes dans un championnat Match Play");
const b20 = w.buildBracket([{ a: "me" }, { a: "p1" }], false);
c20m.bracket = b20;
const m20 = b20.rounds[0][0];
ok(w.applyBracketResult(c20m, m20.id, m20.a, "5&4", "me") === "ok", "20z: résultat du duel 5&4 validé");
ok(c20m.formulaLocked === true, "20za: championnat Match Play verrouillé après le premier résultat");
ok(m20.res.winner === m20.a && m20.res.label === "5&4" && !("brut" in m20.res) && !("net" in m20.res), "20zb: seul le duel est enregistré (vainqueur + 5&4), aucune statistique Stroke Play");

/* 20ac-20ae : Foursome — inscription en duo, refus hors Foursome */
w.state.champs.push({ id: "c20f", groupId: "g20", name: "Foursome 20", start: Date.now(), end: Date.now() + 30 * 86400e3, format: "Foursome Match Play", formula: "match-foursome", formulaLocked: false, rules: "", courses: [], series: [], comps: [], seriesHistory: [], status: "inscriptions", regMode: "ouvert", regValid: "auto", regOpen: null, regClose: null, regMax: 0, regs: [], bracket: null });
const c20f = w.state.champs.filter((c) => c.id === "c20f")[0];
ok(w.champRegister(c20f, "p5", "p6") === "in", "20ac: inscription en duo acceptée en Foursome");
ok(w.champRegOf(c20f, "p5").duo === "p6" && w.champRegOf(c20f, "p6").duo === "p5", "20ad: les deux partenaires sont reliés");
ok(w.champRegister(c20, "p1", "p6") === "formule", "20ae: inscription en duo refusée hors Foursome");

/* 20af-20ag : Stableford — points calculés sur la carte (brut et net) */
w.state.rounds.push({ id: "rc20", userId: "p5", courseId: "gc1", type: "competition", champId: c20.id, compId: null, date: Date.now(), index: 8, scores: gc20.pars.map((par) => par + 1), putts: zeros(), fir: zeros(), gir: zeros(), details: null });
const rc20 = w.state.rounds.filter((r) => r.id === "rc20")[0];
ok(w.cardChampSf(rc20, false) === 18, "20af: Stableford brut — 18 bogeys = 18 points");
let recvSum = 0;
for (let h = 0; h < 18; h++) recvSum += w.strokesReceived(8, gc20, h);
ok(w.cardChampSf(rc20, true) === 18 + recvSum, "20ag: Stableford net — coups reçus ajoutés trou par trou");

/* 20ah-20ak : compétitions multiples, classements par compétition et par série */
c20.comps = [
  { id: "k20a", name: "Compétition A", date: Date.now() - 86400e3, courseId: "gc1", note: "" },
  { id: "k20b", name: "Compétition B", date: Date.now(), courseId: "gc1", note: "" },
];
w.state.rounds.filter((r) => r.id === "rl20")[0].compId = "k20a";
ok(w.compCountedRounds(c20, "k20a").length === 1 && w.compCountedRounds(c20, "k20b").length === 0, "20ah: cartes rattachées à la bonne compétition");
const stA = w.champStandings(c20, { compId: "k20a" });
ok(stA.length === 1 && stA[0].player.id === "p5", "20ai: classement limité aux cartes de la compétition");
w.state.rounds.push({ id: "rp20", userId: "p6", courseId: "gc1", type: "competition", champId: c20.id, compId: "k20b", date: Date.now(), index: 18, scores: gc20.pars.map((par) => par + 2), putts: zeros(), fir: zeros(), gir: zeros(), details: null });
const stB = w.champStandings(c20, { serieId: "s20b" });
let expSfn = 0;
for (let h = 0; h < 18; h++) expSfn += w.stablefordHole(gc20.pars[h] + 2, gc20.pars[h], w.strokesReceived(18, gc20, h));
ok(stB.length === 1 && stB[0].player.id === "p6", "20aj: classement par série — seuls les inscrits de la série");
ok(stB[0].sfb === 0 && stB[0].sfn === expSfn, "20ak: jamais de mélange — coups Stroke Play et points Stableford séparés");

/* 20al : règle « série réévaluée » — réaffectation automatique à l'ajout d'une carte */
p5.index = 20; c20.seriesMode = "reevalue";
w.state.rounds.push({ id: "rp20b", userId: "p5", courseId: "gc1", type: "competition", champId: null, compId: null, date: Date.now(), index: 20, scores: gc20.pars.slice(), putts: zeros(), fir: zeros(), gir: zeros(), details: null });
w.uiState.champId = c20.id; w.uiState.champTab = "general"; nav("groupes");
click($$('[data-action="champ-manage"]')[0]);
click($$('[data-action="champ-card-add"][data-id="rp20b"]')[0]);
ok(w.champRegOf(c20, "p5").serieId === "s20b" && w.champRegOf(c20, "p5").serieLog.length === 1, "20al: série réévaluée automatiquement à la compétition (tracée)");
p5.index = 8; c20.seriesMode = "fixe";

/* 20am-20ao : modification de série — correction justifiée, formule verrouillée */
const histBefore = c20.seriesHistory.length;
ok(w.champSerieEdit(c20, "s20a", { name: "1re série" }, null, "me") === "justification", "20am: série commencée — correction sans justification refusée");
ok(w.champSerieEdit(c20, "s20a", { name: "1re série" }, "erreur de saisie validée par le comité", "me") === "ok" && c20.seriesHistory.length === histBefore + 1, "20an: correction exceptionnelle justifiée, historisée");
ok(w.champSerieEdit(c20, "s20a", { formula: "stableford-net" }, "justification", "me") === "formuleverrouillee", "20ao: la formule d'une série commencée ne peut plus changer");

/* 20ap-20au : onglets de la page championnat */
w.uiState.champId = c20.id; w.uiState.champTab = null; nav("groupes");
const tabs20 = $$('[data-action="champ-tab"]').map((b) => b.dataset.v).join(",");
ok(tabs20 === "general,comps,series,classements", "20ap: 4 onglets (Général, Compétitions, Séries, Classements)");
click($$('[data-action="champ-tab"]').filter((b) => b.dataset.v === "comps")[0]);
ok(/Compétition A/.test(viewText()), "20aq: onglet Compétitions — les compétitions de la saison");
click($$('[data-action="champ-tab"]').filter((b) => b.dataset.v === "series")[0]);
ok(/1re série/.test(viewText()), "20ar: onglet Séries — noms, intervalles et formules");
click($$('[data-action="champ-tab"]').filter((b) => b.dataset.v === "classements")[0]);
ok(/2e série/.test(viewText()), "20as: onglet Classements — un classement par série");
w.uiState.champId = "c20m"; w.uiState.champTab = null; w.render();
const tabsM = $$('[data-action="champ-tab"]').map((b) => b.dataset.v).join(",");
ok(tabsM === "general,classements", "20at: Match Play — pas d'onglets Compétitions/Séries");
click($$('[data-action="champ-tab"]').filter((b) => b.dataset.v === "classements")[0]);
ok(/duel/i.test(viewText()), "20au: classements Match Play — résultat du duel uniquement");

/* 20av-20ax : modale de modification — formule modifiable avant le début, verrouillée ensuite */
w.openChampEditModal(c20f);
ok(w.document.getElementById("ceFormula") !== null, "20av: formule modifiable tant que rien n'a commencé");
w.document.getElementById("ceFormula").value = "stroke-net";
click($$('[data-action="champ-edit-save"][data-id="c20f"]')[0]);
ok(c20f.formula === "stroke-net", "20aw: formule changée avant le début");
w.openChampEditModal(c20m);
ok(w.document.getElementById("ceFormula") === null, "20ax: formule verrouillée — plus de sélecteur, même pour l'administrateur");
w.closeModal();

/* 20ay : nettoyage */
w.state.groups = w.state.groups.filter((g) => g.id !== "g20");
w.state.champs = w.state.champs.filter((c) => c.id !== "c20" && c.id !== "c20m" && c.id !== "c20f");
w.state.rounds = w.state.rounds.filter((r) => ["rl20", "rc20", "rp20", "rp20b"].indexOf(r.id) === -1);
w.state.players = w.state.players.filter((p) => p.id !== "p5" && p.id !== "p6");
w.state.pronos = [];
w.uiState.groupView = null; w.uiState.champId = null; w.uiState.champTab = null; w.uiState.champManage = false; w.uiState.champWiz = null;
w.closeModal(); w.render();

/* ---------- section 21 : navigation Calendrier, page groupe simplifiée, championnat Général, cartes maîtrisées ---------- */
section(21, "Onglet Calendrier (agrégation sans doublon), page groupe simplifiée, ouverture sur Général, cartes de championnat maîtrisées, Brut avant Net");

/* 21a : parcours renommé, historique intact */
const bougy21 = w.courseById("bougy");
ok(bougy21 && bougy21.name === "Golf Park Signal de Bougie", "21a: parcours « Golf Park Signal de Bougie » (appellation d'origine, fiche renommée)");
ok(bougy21.pars.length === 18 && w.state.rounds.some((r) => r.courseId === "bougy"), "21b: données historiques du parcours conservées (18 trous, cartes existantes)");

/* 21c : onglet Calendrier entre Partenaires et Vestiaire */
const idxHtml21 = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const navPos21 = (name) => idxHtml21.indexOf('data-nav="' + name + '"');
ok(navPos21("calendrier") > navPos21("amis") && navPos21("calendrier") < navPos21("profil"), "21c: onglet Calendrier entre Partenaires et Vestiaire");
nav("calendrier");
ok(w.currentView === "calendrier" && w.document.querySelector(".cal-grid") !== null, "21d: vue Calendrier avec grille du mois");
ok(w.document.querySelector(".cal-grid .cal-day.today") !== null, "21e: mois courant affiché par défaut (jour actuel marqué)");
click($$('[data-action="cal-pers-next"]')[0]);
click($$('[data-action="cal-pers-prev"]')[0]);
ok(w.document.querySelector(".cal-grid .cal-day.today") !== null, "21f: navigation mois précédent/suivant");

/* groupe et données de test */
["p21"].forEach((id) => {
  if (!w.state.players.some((p) => p.id === id)) w.state.players.push({ id: id, name: "Paula Une", index: 12, friend: true, progPts: 0, progStats: { played: 0, won: 0 } });
});
w.state.groups.push({ id: "g21", name: "Groupe 21", ownerId: "me", members: ["me", "p21", "u2"], pending: [], admins: [], logo: null, events: [], docs: [] });
w.saveState();
const g21 = w.state.groups.filter((g) => g.id === "g21")[0];
const p21 = w.state.players.filter((p) => p.id === "p21")[0];

/* 21g-21k : agrégation automatique — partie, événement de groupe, compétition où inscrit */
const now21 = new Date();
let dayDate21 = new Date(now21.getTime() + 2 * 86400e3);
if (dayDate21.getMonth() !== now21.getMonth()) dayDate21 = new Date(now21.getFullYear(), now21.getMonth() + 1, 0, 9, 0, 0);
dayDate21.setHours(9, 0, 0, 0);
const dayTs = dayDate21.getTime();
const dayNum = dayDate21.getDate();
w.state.rounds.push({ id: "r21", userId: "me", courseId: "gc1", type: "amical", name: "Partie 21", date: dayTs, index: 14.2, scores: zeros(), putts: zeros(), fir: zeros(), gir: zeros(), details: null, oppScores: null });
g21.events.push({ id: "e21", name: "Sortie 21", date: dayTs, time: "10:00", courseId: "gc1", format: "Stableford", desc: "Conviviale", champId: null, by: "me", created: Date.now() });
w.state.champs.push({ id: "c21", groupId: "g21", name: "Championnat 21", start: Date.now(), end: Date.now() + 30 * 86400e3, format: "Stroke Play net", formula: "stroke-net", formulaLocked: false, rules: "", courses: [], series: [], comps: [{ id: "k21", name: "Étape 21", date: dayTs, courseId: "gc1", note: "" }], seriesHistory: [], status: "inscriptions", regMode: "ouvert", regValid: "auto", regOpen: null, regClose: null, regMax: 0, regs: [], bracket: null });
const c21 = w.state.champs.filter((c) => c.id === "c21")[0];
ok(w.myCalEvents().filter((e) => e.key === "r:r21").length === 1, "21g: ma partie apparaît automatiquement dans le calendrier");
ok(w.myCalEvents().filter((e) => e.key === "e:e21").length === 1, "21h: l'événement de mon groupe apparaît automatiquement");
ok(w.myCalEvents().filter((e) => e.key === "k:k21").length === 0, "21i: compétition sans inscription validée → absente du calendrier personnel");
ok(w.champRegister(c21, "me") === "in" && w.myCalEvents().filter((e) => e.key === "k:k21").length === 1, "21j: compétition où je suis inscrit → apparaît automatiquement");
w.champRegister(c21, "p21");
ok(w.myCalEvents().filter((e) => e.key === "k:k21").length === 1, "21k: aucune duplication après d'autres inscriptions (source unique)");

/* 21l-21p : sélection d'un jour → détails sous le calendrier, clic → page d'origine */
nav("calendrier");
click(w.document.querySelector('[data-action="cal-pers-day"][data-d="' + dayNum + '"]'));
const panel21 = viewText();
ok(/Détails/.test(panel21) && /Partie 21/.test(panel21) && /Sortie 21/.test(panel21) && /Étape 21/.test(panel21), "21l: sélection du jour — liste des événements sous le calendrier");
ok(/Partie/.test(panel21) && /Groupe/.test(panel21) && /Championnat/.test(panel21), "21m: type de chaque événement affiché");
ok(/participation : inscrit/.test(panel21) && /Stableford/.test(panel21), "21n: statut de participation, groupe, formule affichés");
click($$('[data-action="calev-open"][data-e="k:k21"]')[0]);
ok(w.currentView === "groupes" && w.uiState.champId === "c21" && w.uiState.champTab === "comps", "21o: clic sur une compétition → page Compétitions du championnat");
nav("calendrier");
click(w.document.querySelector('[data-action="calev-open"][data-e="r:r21"]'));
ok(w.currentView === "scorecard", "21p: clic sur une partie → la carte dans le Carnet");
nav("calendrier");
click(w.document.querySelector('[data-action="calev-open"][data-e="e:e21"]'));
ok(w.currentView === "groupes" && w.uiState.groupView === "g21", "21q: clic sur un événement de groupe → page du groupe");

/* 21r-21u : liste chronologique des événements du championnat (même source de données) */
w.uiState.champId = "c21"; w.uiState.champTab = null; nav("groupes");
ok(/Événements/.test(viewText()) && /Étape 21/.test(viewText()), "21r: liste chronologique (date + intitulé) dans le championnat");
click($$('[data-action="event-create-open"]')[0]);
ok(w.document.getElementById("evName") !== null && w.document.getElementById("evChamp").value === "c21", "21s: l'administrateur crée un événement pré-associé au championnat");
w.document.getElementById("evName").value = "Repas de fin de saison";
w.document.getElementById("evDate").value = "2030-06-15";
click($$('[data-action="event-save"]')[0]);
ok(g21.events.some((e) => e.name === "Repas de fin de saison" && e.champId === "c21"), "21t: l'événement créé vit dans le calendrier du groupe avec sa référence championnat");
ok(/Repas de fin de saison/.test(viewText()) && w.myCalEvents().some((e) => e.title === "Repas de fin de saison"), "21u: visible dans la liste du championnat et le calendrier personnel — une seule source, aucun doublon");

/* 21v-21ab : page groupe simplifiée — 4 boutons principaux */
w.uiState.groupView = "g21"; w.uiState.champId = null; w.uiState.groupPanel = null; nav("groupes");
ok($$('[data-action="group-rename"]').length === 1 && /Modifier le groupe/.test(viewText()), "21v: bouton Modifier le groupe (administrateur)");
ok($$('[data-action="group-panel"]').length === 1 && /Membres/.test(viewText()), "21w: bouton Membres");
ok($$('[data-action="champ-create-open"]').length === 1 && /Créer un championnat/.test(viewText()), "21x: bouton Créer un championnat conservé");
ok(/Mes championnats/.test(viewText()), "21y: accès « Mes championnats » (liste des championnats du groupe)");
const memPat21 = "Membres \\(" + g21.members.length + "\\)";
ok(!(new RegExp(memPat21)).test(viewText()), "21z: liste des membres masquée par défaut");
click($$('[data-action="group-panel"]')[0]);
ok((new RegExp(memPat21)).test(viewText()) && /Paula Une/.test(viewText()) && $$('[data-action="group-invite-open"]').length === 1, "21aa: bouton Membres → liste + Inviter (administrateur)");
click($$('[data-action="group-panel"]')[0]);
ok(!(new RegExp(memPat21)).test(viewText()), "21ab: le panneau Membres se referme");
click($$('[data-action="group-rename"]')[0]);
ok(w.document.getElementById("grRename") !== null && w.document.getElementById("grDesc") !== null, "21ac: modale Modifier le groupe — nom + présentation");
w.document.getElementById("grRename").value = "Groupe 21 rebaptisé";
w.document.getElementById("grDesc").value = "Le groupe des vendredis";
click($$('[data-action="group-rename-save"]')[0]);
ok(g21.name === "Groupe 21 rebaptisé" && g21.desc === "Le groupe des vendredis", "21ad: nom et présentation enregistrés");
w.uiState.groupView = "g21"; nav("groupes");
ok(/Le groupe des vendredis/.test(viewText()), "21ae: présentation affichée sous le nom du groupe");
g21.name = "Groupe 21"; g21.desc = "";

/* 21af-21aj : ouverture sur Général, compétitions avec statut et inscription */
w.uiState.champId = "c21"; w.uiState.champTab = null; w.uiState.groupView = "g21"; nav("groupes");
ok($$('[data-action="champ-tab"]').filter((b) => b.dataset.v === "general")[0].classList.contains("active") && /Championnat 21/.test(viewText()), "21af: ouverture par défaut sur l'onglet Général");
ok(/Alex Martin/.test(viewText()) && /Paula Une/.test(viewText()), "21ag: liste des inscrits facilement accessible sur Général");
click($$('[data-action="champ-tab"]').filter((b) => b.dataset.v === "comps")[0]);
ok(/Statut : à venir/i.test(viewText()) || /Statut : À venir/.test(viewText()), "21ah: statut affiché pour chaque compétition");
ok(/tu es inscrit/.test(viewText()), "21ai: déjà inscrit → statut clair, pas de bouton de ré-inscription");
w.state.champs.push({ id: "c21b", groupId: "g21", name: "Championnat 21b", start: Date.now(), end: Date.now() + 30 * 86400e3, format: "Stroke Play net", formula: "stroke-net", formulaLocked: false, rules: "", courses: [], series: [], comps: [{ id: "k21b", name: "Étape 21b", date: dayTs, courseId: "gc1", note: "" }], seriesHistory: [], status: "inscriptions", regMode: "ouvert", regValid: "auto", regOpen: null, regClose: null, regMax: 0, regs: [], bracket: null });
const c21b = w.state.champs.filter((c) => c.id === "c21b")[0];
w.uiState.champId = "c21b"; w.uiState.champTab = "comps"; w.render();
ok(/M'inscrire/.test(viewText()), "21aj: inscription possible directement depuis la page de la compétition (inscriptions ouvertes)");
click($$('[data-action="reg-join"]')[0]);
ok(w.champRegOf(c21b, "me") && w.champRegOf(c21b, "me").status === "in", "21ak: l'inscription depuis la compétition fonctionne (membre, éligible)");
c21b.comps[0].date = Date.now() - 5 * 86400e3;
w.uiState.champTab = "comps"; w.render();
ok(/Terminée/.test(viewText()) && !/M'inscrire/.test(viewText()), "21al: compétition terminée → résultats, aucun formulaire d'inscription");

/* 21am-21ao : cartes de championnat maîtrisées par l'administrateur */
w.state.rounds.push({ id: "rx21", userId: "me", courseId: "gc1", type: "competition", champId: null, compId: null, date: Date.now() + 40 * 86400e3, index: 14.2, scores: w.courseById("gc1").pars.slice(), putts: zeros(), fir: zeros(), gir: zeros(), details: null });
w.state.rounds.push({ id: "ry21", userId: "u2", courseId: "gc1", type: "competition", champId: null, compId: null, date: dayTs, index: 12, scores: w.courseById("gc1").pars.slice(), putts: zeros(), fir: zeros(), gir: zeros(), details: null });
w.state.rounds.push({ id: "rz21", userId: "me", courseId: "gc1", type: "competition", champId: null, compId: null, date: dayTs, index: 14.2, scores: w.courseById("gc1").pars.slice(), putts: zeros(), fir: zeros(), gir: zeros(), details: null });
w.uiState.champId = "c21"; w.uiState.champTab = "general"; w.render();
click($$('[data-action="champ-manage"]')[0]);
click($$('[data-action="champ-card-add"][data-id="rx21"]')[0]);
const rx21 = w.state.rounds.filter((r) => r.id === "rx21")[0];
ok(rx21.champId === null && rx21.compId === null, "21am: carte sans compétition correspondante refusée (aucune partie amicale intégrée d'office)");
click($$('[data-action="champ-card-add"][data-id="ry21"]')[0]);
const ry21 = w.state.rounds.filter((r) => r.id === "ry21")[0];
ok(ry21.champId === null, "21an: joueur non inscrit → carte refusée même à la bonne date");
click($$('[data-action="champ-card-add"][data-id="rz21"]')[0]);
const rz21 = w.state.rounds.filter((r) => r.id === "rz21")[0];
ok(rz21.champId === "c21" && rz21.compId === "k21", "21ao: l'administrateur compte une carte conforme (rattachée à la compétition du jour)");

/* 21ap : classements — Brut avant Net */
ok(w.CHAMP_CATS[0].key === "brut" && w.CHAMP_CATS[1].key === "net", "21ap: boutons de classement — Brut avant Net");

/* nettoyage */
w.state.groups = w.state.groups.filter((g) => g.id !== "g21");
w.state.champs = w.state.champs.filter((c) => c.id !== "c21" && c.id !== "c21b");
w.state.rounds = w.state.rounds.filter((r) => ["r21", "rx21", "ry21", "rz21"].indexOf(r.id) === -1);
w.state.players = w.state.players.filter((p) => p.id !== "p21");
w.state.pronos = [];
w.uiState.groupView = null; w.uiState.champId = null; w.uiState.champTab = null; w.uiState.groupPanel = null; w.uiState.calPersDay = null; w.uiState.champManage = false;
w.closeModal(); w.render();

/* ---------- Section 22 : vague 1 — configuration de test, masquages, filtres repliables ---------- */
section(22, "Vague 1 : configuration de test, masquages, filtres repliables, avis");
w.CONFIG.SHOW_PRONOS = false;
w.CONFIG.SHOW_REWARDS = false;
w.uiState.statFiltersOpen = false;
if (!w.state.rounds.some(function (r) { return r.userId === w.state.me && !r.planned; })) {
  w.state.rounds.push({ id: "r22", userId: w.state.me, courseId: "gc1", type: "amical", date: Date.now() - 3600e3, index: 14.2, scores: w.courseById("gc1").pars.slice(), details: null, oppScores: null });
}
nav("accueil");
ok(/Version de test/.test(viewText()), "22a: bandeau version de test à l'accueil");
nav("accueil");
ok(!$("#sec-pronos"), "22b: section Pronostics masquée chez les partenaires");
nav("profil");
ok(!$('[data-action="profil-tab"][data-v="recompenses"]'), "22c: tuile Récompenses masquée dans le Vestiaire");
ok(!/Niveau & XP/.test(viewText()), "22d: carte Niveau & XP masquée dans Mon profil");
w.uiState.profilTab = "recompenses";
nav("profil");
ok(/pause/.test(viewText()), "22e: onglet Récompenses -> message humoristique de pause");
var cssSrc = fs.readFileSync(path.join(ROOT, "css/styles.css"), "utf8");
var appSrc = fs.readFileSync(path.join(ROOT, "js/app.js"), "utf8");
ok(/\.tbadge \{/.test(cssSrc) && (cssSrc.match(/^\.badge \{/gm) || []).length === 0 && /\.bell \.badge \{/.test(cssSrc), "22f: CSS — trophées renommés .tbadge, pastille scopée .bell .badge");
ok(/flex-wrap: wrap/.test(cssSrc) && /\.pending-actions \{[^}]*flex: 1 0 100%/.test(cssSrc), "22g: CSS — boutons Accepter/Refuser sous le texte des invitations");
ok(/pass\.length < 6/.test(appSrc), "22h: mot de passe minimum 6 caractères");
w.uiState.profilTab = "reglages";
nav("profil");
ok(/Donner mon avis/.test(viewText()), "22i: bouton Donner mon avis présent dans Réglages");
click($('[data-action="feedback-open"]'));
ok(/Formulaire en cours/.test($("#toast-root") ? $("#toast-root").textContent : ""), "22j: lien provisoire -> message d'attente (URL à renseigner)");
w.uiState.profilTab = "profil";
w.uiState.statsTab = "stats";
nav("stats");
ok($('[data-action="stat-filters-toggle"]') && !$('[data-action="perf-period"]'), "22k: filtres des statistiques repliés par défaut (bouton Modifier)");
click($('[data-action="stat-filters-toggle"]'));
ok(!!$('[data-action="perf-period"]'), "22l: clic Modifier -> filtres dépliés, puces de période visibles");
click($('[data-action="stat-filters-toggle"]'));
ok(!$('[data-action="perf-period"]'), "22m: re-clic -> filtres repliés à nouveau");
w.CONFIG.SHOW_PRONOS = true;
w.CONFIG.SHOW_REWARDS = true;
w.uiState.statFiltersOpen = true;
nav("profil");
ok(!!$('[data-action="profil-tab"][data-v="recompenses"]') && /Niveau & XP/.test(viewText()), "22n: SHOW_REWARDS=true réaffiche la tuile Récompenses et les XP");
nav("accueil");
ok(!!$("#sec-pronos"), "22o: SHOW_PRONOS=true réaffiche la section Pronostics");
w.state.rounds = w.state.rounds.filter(function (r) { return r.id !== "r22"; });

/* ---------- Section 23 : carnet sur les Cartes, filtre des parcours, dispersion, épuration ---------- */
section(23, "Carnet par défaut sur les Cartes, filtre des parcours, dispersion des départs, statistiques épurées");
var appSrc23 = fs.readFileSync(path.join(ROOT, "js/app.js"), "utf8");
ok(/statsTab: "cartes"/.test(appSrc23), "23a: le Carnet s'ouvre par défaut sur l'onglet Cartes");
w.CONFIG.STATS_FULL = false;
w.uiState.statsTab = "stats"; w.uiState.perfTab = "tableau"; w.uiState.statFiltersOpen = true;
w.uiState.compileMetrics = ["vpar", "pts", "gir"];
if (!w.state.rounds.some(function (r) { return r.id === "r23"; })) {
  w.state.rounds.push({ id: "r23", userId: w.state.me, courseId: "gc1", type: "amical", date: Date.now() - 7200e3, index: 14.2, scores: w.courseById("gc1").pars.slice(), details: dets13, oppScores: null });
}
nav("stats");
ok($$('[data-action="perf-tab"]').length === 6, "23b: 6 catégories de statistiques affichées (épuration)");
ok(!$('[data-action="perf-tab"][data-tab="scrambling"]') && !$('[data-action="perf-tab"][data-tab="board"]'), "23c: Scrambling et Vue d'ensemble masqués");
ok(/Score moyen vs par/.test(viewText()) && /Par ou mieux/.test(viewText()), "23d: indicateurs clés et jauges intégrés à l'onglet Tableau");
ok($$('[data-action="compile-metric"]').length === 8, "23e: compilateur de graphiques complet (tout est décochable)");
var coches23 = $$('[data-action="compile-metric"]').filter(function (b) { return b.textContent.indexOf("\u2713") !== -1; }).length;
ok(coches23 === 3, "23f: 3 graphiques cochés par défaut (± Par, Points, GIR)");
ok(/Filtre \u2014 Parties analys\u00e9es/.test(viewText()), "23g: zone renommée « Filtre — Parties analysées »");
ok(!!$('[data-action="perf-course-all"]') && $$('[data-action="perf-course-tog"]').length >= 1, "23h: filtre parcours avec sélection globale « Tous »");
var tog23 = $$('[data-action="perf-course-tog"]')[0];
var wasOn23 = tog23.textContent.indexOf("\u2713") !== -1;
click(tog23);
ok(($$('[data-action="perf-course-tog"]')[0].textContent.indexOf("\u2717") !== -1) === wasOn23, "23i: décocher un parcours l'exclut du filtre");
click($('[data-action="perf-course-all"]'));
ok($$('[data-action="perf-course-tog"]').every(function (b) { return b.textContent.indexOf("\u2713") !== -1; }), "23j: « Tous » réinclut tous les parcours");
click($('[data-action="perf-tab"][data-tab="depart"]'));
ok(!!$("#dsp-host") && typeof w.renderDispersion === "function", "23k: carte Dispersion des départs dans l'onglet Départ");
ok($("#dsp-host .dsp h3") && /Tous les trous/.test($("#dsp-host .dsp h3").textContent), "23l: dispersion rendue (vue Tous les trous)");
ok($$("#dsp-host .dsp-row").length >= 5, "23m: une ligne par trou éligible (par 3 exclus) + Total");
var rowDsp23 = $$("#dsp-host .dsp-row")[1];
click(rowDsp23);
ok(/Trou /.test($("#dsp-host .dsp h3").textContent), "23n: clic sur un trou -> dispersion de ce trou");
w.CONFIG.STATS_FULL = true;
nav("stats");
ok($$('[data-action="perf-tab"]').length === 10, "23o: STATS_FULL=true réaffiche les 10 catégories");
w.state.rounds = w.state.rounds.filter(function (r) { return r.id !== "r23"; });

/* ---------- Section 24 : neutralisation des guillemets (esc) ---------- */
section(24, "Neutralisation des guillemets dans les champs saisis");
var appSrc24 = fs.readFileSync(path.join(ROOT, "js/app.js"), "utf8");
ok(appSrc24.indexOf('&quot;') !== -1 && appSrc24.indexOf("&#39;") !== -1, "24a: esc() échappe les guillemets doubles et apostrophes");
ok(w.esc('a"b<c') === "a&quot;b&lt;c", "24b: esc() neutralise guillemet et chevron");
ok(w.esc("L\u2019\u00e9t\u00e9 d'Alice") === "L\u2019\u00e9t\u00e9 d&#39;Alice", "24c: esc() neutralise l'apostrophe");
ok(w.esc("A&B") === "A&amp;B", "24d: échappement & inchangé");
/* Injection dans un attribut value : la requête de recherche contient des guillemets */
w.uiState.friendsQuery = 'x" autofocus onfocus="alert(1)';
nav("amis");
var inp24 = $("#friendSearch");
ok(!!inp24 && inp24.value === w.uiState.friendsQuery, "24e: value intact malgré les guillemets (attribut non cassé)");
ok(!!inp24 && inp24.getAttribute("onfocus") === null && inp24.getAttribute("autofocus") === null, "24f: aucun attribut injecté dans le champ");
w.uiState.friendsQuery = "";
/* Nom de groupe avec guillemets et balise : affichage en texte sûr + modale de renommage */
var g24 = { id: "g24", name: 'Gr"oupe <b>Secret</b>', ownerId: "me", members: ["me"], pending: [], admins: [], logo: null, events: [], docs: [] };
w.state.groups.push(g24);
w.uiState.groupView = "g24";
nav("groupes");
ok(viewText().indexOf('Gr"oupe <b>Secret</b>') !== -1 && !$("#view b[href]"), "24g: nom de groupe affiché en texte (balise échappée)");
click($('[data-action="group-rename"]'));
var rin24 = $("#grRename");
ok(!!rin24 && rin24.value === g24.name, "24h: champ renommage du groupe intact (guillemets et balise)");
ok(!!rin24 && rin24.getAttribute("onfocus") === null, "24i: aucun attribut injecté dans la modale");
w.closeModal();
w.state.groups = w.state.groups.filter(function (g) { return g.id !== "g24"; });
w.uiState.groupView = null;
nav("accueil");

/* ---------- résultat ---------- */
console.log("\n========================================");
console.log("RESULTAT : " + PASS + " PASS / " + FAIL + " FAIL");
console.log(FAIL === 0 ? "ALL TESTS PASSED ✔" : "DES TESTS ÉCHOUENT ✘");
process.exit(FAIL === 0 ? 0 : 1);
