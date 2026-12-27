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
  secChips.push(["sec-pronos", "📊 Pronostics"]);
  secChips.push(["sec-fil", "📰 Fil"]);
  html += '<div class="secnav">' + secChips.map(function (c) {
    return '<button class="chip" data-action="scroll-to" data-target="' + c[0] + '">' + c[1] + "</button>";
  }).join("") + "</div>";
  if (pending) {
    html += '<div id="sec-attente"></div>' + sectionTitle("En attente");
    html += pending;
  }

  /* Pronostics — points virtuels exclusivement */
  pronoLockTick();
  var pronosVis = (state.pronos || []).filter(function (pr) { return pr.status !== "cancelled" && pronoVisible(pr); })
    .sort(function (a, b) { return b.created - a.created; }).slice(0, 6);
  html += '<div id="sec-pronos"></div>' + sectionTitle("Pronostics", '<span style="font-size:11.5px;color:var(--ink-faint)">points virtuels · matchs-play</span>');
  if (!pronosVis.length) {
    html += '<div class="card empty"><div class="e-ico">📊</div><div class="e-title">Aucun pronostic pour le moment</div><div class="e-sub">Crée un match-play et ouvre-le aux pronostiques (étape 2 de l’assistant) : les spectateurs parient avec des points virtuels — aucun argent, que du fun !</div></div>';
  }
  pronosVis.forEach(function (pr) { html += pronoCardHtml(pr); });

  /* Fil d'actualité */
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

