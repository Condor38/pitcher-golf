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
    '<div class="field"><label>Pays </label><input id="acCountry" type="text" placeholder="Ex : France, Suisse, Espagne\u2026" value="' + esc(uiState.acCountry) + '"></div>' +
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

