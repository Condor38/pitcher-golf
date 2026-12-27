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

