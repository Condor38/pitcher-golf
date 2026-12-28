/* ============================================================
   Pitcher Golf — Dispersion des départs (gauche / fairway / droite)
   Module autonome, sans dépendance : rend un éventail par direction,
   les KPI, une conclusion lisible et une ligne par trou (par 3 exclus).
   Utilisation :
     renderDispersion(element, parties, pars);
     parties : [{ details: [{ f: "hit" | "left" | "right" | null }, ...] }, ...]
     (toutes sur le MÊME parcours)
     pars    : [4, 5, 3, ...]   (les par 3 sont exclus)
   ============================================================ */
(function () {
  "use strict";
  var KEYS = ["left", "hit", "right"];
  var NAMES = ["Gauche", "Fairway", "Droite"];
  var COLORS = ["#d9a441", "#12a877", "#d9534f"];
  var TEXT = ["#3c2a05", "#032b08", "#3a0b09"];

  var CSS =
    ".dsp{font-family:inherit;color:inherit}" +
    ".dsp h3{text-align:center;margin:0 0 8px;font-size:16px}" +
    ".dsp svg{display:block;width:100%;max-width:420px;margin:auto}" +
    ".dsp-kpi{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:12px}" +
    ".dsp-kpi b{display:block;font-size:24px}" +
    ".dsp-tip{text-align:center;font-size:13px;margin:10px 0}" +
    ".dsp-row{display:grid;grid-template-columns:56px 1fr;gap:8px;align-items:center;width:100%;min-height:34px;padding:4px;border:0;border-radius:8px;background:none;font:inherit;font-size:12px;color:inherit;text-align:left;cursor:pointer}" +
    ".dsp-row[aria-pressed=true]{background:rgba(128,128,128,.18)}" +
    ".dsp-bar{display:flex;gap:2px;height:22px}" +
    ".dsp-bar span{display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:3px;font-size:11px;font-weight:600}";

  /* Compte les départs d'une liste de trous */
  function count(rounds, holes) {
    var c = [0, 0, 0];
    rounds.forEach(function (r) {
      holes.forEach(function (h) {
        var d = r.details && r.details[h];
        var i = d ? KEYS.indexOf(d.f) : -1;
        if (i >= 0) c[i]++;
      });
    });
    return c;
  }

  /* Pourcentages entiers dont la somme fait toujours 100 */
  function percents(c) {
    var total = c[0] + c[1] + c[2];
    if (!total) return null;
    var raw = c.map(function (n) { return n * 100 / total; });
    var out = raw.map(Math.floor);
    var rest = 100 - out[0] - out[1] - out[2];
    raw.map(function (v, i) { return [v - out[i], i]; })
      .sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, rest)
      .forEach(function (x) { out[x[1]]++; });
    return out;
  }

  function fan(v) {
    function pt(a, r) {
      return (160 + r * Math.cos(a * Math.PI / 180)) + " " + (164 - r * Math.sin(a * Math.PI / 180));
    }
    function sector(a, b, r) {
      return "M160 164L" + pt(a, r) + "A" + r + " " + r + " 0 0 1 " + pt(b, r) + "Z";
    }
    var svg = "";
    [[180, 120], [120, 60], [60, 0]].forEach(function (a, i) {
      svg += '<path d="' + sector(a[0], a[1], 150) + '" fill="rgba(128,128,128,.12)"/>';
      if (v[i]) svg += '<path d="' + sector(a[0], a[1], 30 + v[i] * 1.2) + '" fill="' + COLORS[i] + '"/>';
    });
    [120, 60].forEach(function (a) {
      svg += '<path d="M160 164L' + pt(a, 152) + '" stroke="#fff" stroke-width="3"/>';
    });
    var label = NAMES.map(function (n, i) { return n + " " + v[i] + " %"; }).join(", ");
    return '<svg viewBox="0 0 320 172" role="img" aria-label="' + label + '">' + svg + "</svg>";
  }

  window.renderDispersion = function (el, rounds, pars) {
    if (!document.getElementById("dsp-css")) {
      var style = document.createElement("style");
      style.id = "dsp-css";
      style.textContent = CSS;
      document.head.appendChild(style);
    }
    var holes = [];
    pars.forEach(function (p, h) { if (p >= 4) holes.push(h); });
    var selected = -1;

    function draw() {
      var c = count(rounds, selected < 0 ? holes : [selected]);
      var v = percents(c);
      var n = c[0] + c[1] + c[2];
      var html = '<div class="dsp"><h3>' +
        (selected < 0 ? "Tous les trous" : "Trou " + (selected + 1) + " · par " + pars[selected]) + "</h3>";
      if (!v) {
        html += '<p class="dsp-tip">Aucun départ enregistré.</p>';
      } else {
        var gap = v[0] - v[2];
        html += fan(v) + '<div class="dsp-kpi">' + v.map(function (x, i) {
          return "<div><b>" + x + " %</b><span style=\"color:" + COLORS[i] + '">●</span> ' + NAMES[i] + "</div>";
        }).join("") + '</div><p class="dsp-tip">' +
          (n < 5 ? "Trop peu de départs pour dégager une tendance"
            : Math.abs(gap) < 10 ? "Ratés plutôt équilibrés"
              : "Tendance à manquer à " + (gap > 0 ? "gauche" : "droite")) +
          " (" + n + (n > 1 ? " départs" : " départ") + ").</p>";
      }
      [-1].concat(holes).forEach(function (h) {
        var p = percents(count(rounds, h < 0 ? holes : [h]));
        html += '<button type="button" class="dsp-row" data-h="' + h + '" aria-pressed="' + (h === selected) + '">' +
          "<span>" + (h < 0 ? "Total" : "T" + (h + 1) + " · P" + pars[h]) + "</span>" +
          (p ? '<span class="dsp-bar">' + p.map(function (x, i) {
            return x ? '<span style="flex:' + x + " 1 0;background:" + COLORS[i] + ";color:" + TEXT[i] + '">' + x + "</span>" : "";
          }).join("") + "</span>" : "<span>Pas de donnée</span>") +
          "</button>";
      });
      el.innerHTML = html + "</div>";
    }

    el.onclick = function (e) {
      var b = e.target.closest("[data-h]");
      if (!b) return;
      selected = Number(b.getAttribute("data-h"));
      draw();
      var tgt = el.querySelector('[data-h="' + selected + '"]');
      if (tgt && tgt.focus) tgt.focus({ preventScroll: true });
    };
    draw();
  };
})();
