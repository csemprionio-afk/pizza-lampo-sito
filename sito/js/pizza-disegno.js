/* =========================================================
   PIZZA LAMPO – Pizza disegnata dagli ingredienti
   Disegna una pizza vista dall'alto partendo dalla lista degli
   ingredienti (gli stessi della cassa). Se il cliente toglie,
   raddoppia o aggiunge un ingrediente, la pizza cambia.
   Uso: PL_PIZZA.disegna(canvas, voce, riga, opzioni)
   ========================================================= */
(function () {
  "use strict";

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return (s % 1000003) / 1000003; }; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").trim(); }
  function lista(s) { return String(s || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean); }

  /* ---------- da nome dell'ingrediente a "tipo" da disegnare ---------- */
  var REGOLE = [
    [/miele/, "miele"], [/glassa|balsamic/, "glassa"], [/nutella/, "nutella"], [/kinder|bueno/, "bueno"],
    [/zucchero a velo/, "zucchero"], [/granella di pistacchio/, "granellaVerde"], [/granella di nocciol/, "granella"],
    [/crema di pistacchio|pesto/, "cremaVerde"], [/crema di carciof/, "cremaVerde"], [/crema mix funghi|crema di funghi|tartufat/, "cremaFunghi"],
    [/crema di pecorino|crema alla carbonara/, "cremaBianca"], [/salsa rosa/, "salsaRosa"],
    [/pomodori(ni)? secchi/, "secchi"], [/datterini gialli/, "pomodoriniGialli"], [/pomodorin|datterin|pachino|ciliegin/, "pomodorini"],
    [/pomodoro|sugo/, "sugo"],
    [/burrata/, "burrata"], [/stracciatella/, "stracciatella"], [/bufala/, "bufala"],
    [/mozzarella|fiordilatte|fior di latte|formaggio$/, "mozza"], [/scamorza/, "scamorza"],
    [/gorgonzola/, "gorgonzola"], [/taleggio|stracchino|ricotta|formaggi/, "fiocchi"],
    [/scaglie|parmigiano|pecorino|grana/, "scaglie"],
    [/salame|ventricina|spianata|chorizo/, "salame"], [/nduja/, "nduja"], [/salsiccia/, "salsiccia"],
    [/prosciutto cotto|cotto/, "cotto"], [/crudo|speck|bresaola/, "crudo"], [/mortadella/, "mortadella"],
    [/pancetta|guanciale|bacon/, "pancetta"], [/porchetta/, "porchetta"], [/wurstel|wurst/, "wurstel"],
    [/tonno/, "tonno"], [/acciugh|alici/, "acciughe"], [/gamberett|gamber/, "gamberi"], [/uovo/, "uovo"],
    [/porcini/, "porcini"], [/funghi|champignon/, "funghi"], [/tartufo/, "tartufo"],
    [/olive/, "olive"], [/carciof/, "carciofi"], [/peperoni/, "peperoni"], [/friggitell|peperoncin/, "friggitelli"],
    [/cipolla rossa/, "cipollaRossa"], [/cipoll/, "cipolla"], [/zucchin/, "zucchine"], [/melanzan/, "melanzane"],
    [/verdure/, "verdure"], [/fiori di zucca/, "fiori"], [/radicchio/, "radicchio"],
    [/rucola/, "rucola"], [/spinaci|friariell|cicoria|broccol|cime di rapa/, "verdi"],
    [/basilico/, "basilico"], [/rosmarino/, "rosmarino"], [/prezzemolo|origano/, "erbe"],
    [/patatine|patate fritte/, "patatine"], [/patate/, "patate"], [/mais/, "mais"],
    [/pere|mela/, "frutta"], [/noci|nocciol|pinoli/, "noci"],
    [/pepe/, "pepe"], [/sale/, "sale"], [/olio/, "olio"]
  ];
  function tipoDi(nome) { var n = norm(nome); for (var i = 0; i < REGOLE.length; i++) if (REGOLE[i][0].test(n)) return REGOLE[i][1]; return "generico"; }

  /* ---------- aiuti di disegno ---------- */
  var TAU = Math.PI * 2;
  function blob(c, x, y, r, rnd, punti, irr) {
    punti = punti || 9; irr = irr == null ? 0.28 : irr;
    var pts = [];
    for (var i = 0; i < punti; i++) { var a = i / punti * TAU, k = 1 - irr / 2 + rnd() * irr; pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); }
    c.beginPath();
    for (var j = 0; j < punti; j++) {
      var p0 = pts[j], p1 = pts[(j + 1) % punti], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      if (j === 0) c.moveTo((pts[punti - 1][0] + p0[0]) / 2, (pts[punti - 1][1] + p0[1]) / 2);
      c.quadraticCurveTo(p0[0], p0[1], mx, my);
    }
    c.closePath();
  }
  function ombra(c, b, y, col) { c.shadowColor = col || "rgba(40,10,0,.35)"; c.shadowBlur = b; c.shadowOffsetY = y; }
  function noOmbra(c) { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0; c.shadowOffsetX = 0; }

  /* posti liberi sulla pizza: punti ben distribuiti dentro il raggio */
  var FS = 1; /* quanto sono grandi i pezzi rispetto alla pizza */
  function posti(rnd, n, raggio, distMin, occupati) {
    var out = [], tent = 0; raggio = raggio / FS;
    while (out.length < n && tent < n * 60) {
      tent++;
      var a = rnd() * TAU, d = Math.sqrt(rnd()) * raggio, x = Math.cos(a) * d, y = Math.sin(a) * d, ok = true;
      var lim = distMin * (tent > n * 30 ? 0.6 : 1);
      for (var i = 0; i < out.length && ok; i++) { var dx = out[i][0] - x, dy = out[i][1] - y; if (dx * dx + dy * dy < lim * lim) ok = false; }
      for (var j = 0; occupati && j < occupati.length && ok; j++) { var ex = occupati[j][0] - x, ey = occupati[j][1] - y; if (ex * ex + ey * ey < lim * lim * 0.45) ok = false; }
      if (ok) out.push([x, y, rnd() * TAU]);
    }
    return out;
  }

  /* ---------- disegni dei singoli ingredienti (R = raggio della pizza) ---------- */
  var D = {};
  D.sugo = function () {};
  D.mozza = function (c, R, rnd, q) { mozza(c, R, rnd, q, "#F8EFD8"); };
  function mozza(c, R, rnd, q, col) {
    var n = Math.round(11 * q), p = posti(rnd, n, R * 0.66, R * 0.2);
    p.forEach(function (o) {
      var r = R * (0.1 + rnd() * 0.06);
      ombra(c, R * 0.03, R * 0.01, "rgba(120,60,10,.25)");
      blob(c, o[0], o[1], r, rnd, 10, 0.45);
      var g = c.createRadialGradient(o[0] - r * 0.3, o[1] - r * 0.3, r * 0.1, o[0], o[1], r * 1.1);
      g.addColorStop(0, "#FFFDF6"); g.addColorStop(0.7, col); g.addColorStop(1, "#E9C98E");
      c.fillStyle = g; c.fill(); noOmbra(c);
      if (rnd() < 0.6) { c.fillStyle = "rgba(214,150,60,.35)"; blob(c, o[0] + r * 0.25, o[1] + r * 0.2, r * 0.22, rnd, 7, 0.5); c.fill(); }
    });
  }
  D.bufala = function (c, R, rnd, q) {
    var n = Math.round(6 * q), p = posti(rnd, n, R * 0.6, R * 0.32);
    p.forEach(function (o) {
      var r = R * (0.14 + rnd() * 0.04);
      ombra(c, R * 0.04, R * 0.015);
      c.beginPath(); c.ellipse(o[0], o[1], r, r * 0.9, o[2], 0, TAU);
      var g = c.createRadialGradient(o[0] - r * 0.35, o[1] - r * 0.35, r * 0.05, o[0], o[1], r);
      g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.8, "#F7F3EA"); g.addColorStop(1, "#E2DACB");
      c.fillStyle = g; c.fill(); noOmbra(c);
    });
  };
  D.scamorza = function (c, R, rnd, q) { mozza(c, R, rnd, q * 0.8, "#F1D9A6"); };
  D.burrata = function (c, R, rnd, q) {
    var r = R * (0.24 + 0.04 * (q - 1));
    ombra(c, R * 0.06, R * 0.02);
    blob(c, 0, 0, r, rnd, 12, 0.18);
    var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.7, "#F6F1E6"); g.addColorStop(1, "#DCD2BE");
    c.fillStyle = g; c.fill(); noOmbra(c);
    c.fillStyle = "rgba(255,255,255,.95)"; blob(c, r * 0.15, r * 0.1, r * 0.45, rnd, 10, 0.5); c.fill();
    c.strokeStyle = "rgba(190,175,150,.6)"; c.lineWidth = R * 0.006;
    for (var i = 0; i < 6; i++) { c.beginPath(); var a = rnd() * TAU; c.arc(r * 0.15, r * 0.1, r * (0.2 + rnd() * 0.25), a, a + 1.2); c.stroke(); }
  };
  D.stracciatella = function (c, R, rnd, q) {
    var n = Math.round(5 * q), p = posti(rnd, n, R * 0.55, R * 0.3);
    p.forEach(function (o) {
      for (var k = 0; k < 5; k++) {
        c.fillStyle = k % 2 ? "rgba(255,255,255,.95)" : "rgba(246,240,226,.95)";
        blob(c, o[0] + (rnd() - 0.5) * R * 0.12, o[1] + (rnd() - 0.5) * R * 0.12, R * (0.05 + rnd() * 0.05), rnd, 8, 0.6); c.fill();
      }
    });
  };
  D.gorgonzola = function (c, R, rnd, q) {
    var n = Math.round(9 * q), p = posti(rnd, n, R * 0.68, R * 0.18);
    p.forEach(function (o) {
      var r = R * (0.06 + rnd() * 0.03);
      c.fillStyle = "#F4ECD2"; blob(c, o[0], o[1], r, rnd, 7, 0.5); c.fill();
      c.fillStyle = "rgba(70,110,110,.75)";
      for (var k = 0; k < 4; k++) { c.beginPath(); c.arc(o[0] + (rnd() - 0.5) * r, o[1] + (rnd() - 0.5) * r, R * 0.008 + rnd() * R * 0.006, 0, TAU); c.fill(); }
    });
  };
  D.fiocchi = function (c, R, rnd, q) {
    var n = Math.round(9 * q), p = posti(rnd, n, R * 0.68, R * 0.18);
    p.forEach(function (o) { ombra(c, R * 0.02, R * 0.006, "rgba(120,80,30,.25)"); c.fillStyle = "#FFFBF0"; blob(c, o[0], o[1], R * (0.05 + rnd() * 0.03), rnd, 8, 0.55); c.fill(); noOmbra(c); });
  };
  D.scaglie = function (c, R, rnd, q) {
    var n = Math.round(12 * q), p = posti(rnd, n, R * 0.72, R * 0.12);
    p.forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]);
      c.fillStyle = "#F3E3B5"; c.strokeStyle = "rgba(180,140,70,.5)"; c.lineWidth = R * 0.004;
      c.beginPath(); c.moveTo(-R * 0.05, -R * 0.02); c.lineTo(R * 0.045, -R * 0.03); c.lineTo(R * 0.03, R * 0.03); c.lineTo(-R * 0.04, R * 0.025); c.closePath(); c.fill(); c.stroke(); c.restore();
    });
  };
  D.salame = function (c, R, rnd, q) {
    var n = Math.round(8 * q), p = posti(rnd, n, R * 0.66, R * 0.24);
    p.forEach(function (o) {
      var r = R * (0.09 + rnd() * 0.015);
      ombra(c, R * 0.025, R * 0.01, "rgba(60,0,0,.35)");
      c.beginPath(); c.arc(o[0], o[1], r, 0, TAU);
      var g = c.createRadialGradient(o[0] - r * 0.3, o[1] - r * 0.3, r * 0.1, o[0], o[1], r);
      g.addColorStop(0, "#C8362C"); g.addColorStop(0.85, "#A3211C"); g.addColorStop(1, "#6E120F");
      c.fillStyle = g; c.fill(); noOmbra(c);
      c.fillStyle = "rgba(255,220,200,.75)";
      for (var k = 0; k < 9; k++) { var a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.8; c.beginPath(); c.arc(o[0] + Math.cos(a) * d, o[1] + Math.sin(a) * d, R * (0.006 + rnd() * 0.006), 0, TAU); c.fill(); }
      c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = R * 0.006; c.beginPath(); c.arc(o[0], o[1], r * 0.8, -2.4, -1.2); c.stroke();
    });
  };
  D.mortadella = function (c, R, rnd, q) {
    var n = Math.round(6 * q), p = posti(rnd, n, R * 0.6, R * 0.3);
    p.forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]);
      ombra(c, R * 0.03, R * 0.01, "rgba(80,20,20,.3)");
      c.fillStyle = "#F1B3AE"; blob(c, 0, 0, R * 0.13, rnd, 10, 0.35); c.fill(); noOmbra(c);
      c.fillStyle = "rgba(255,248,240,.9)";
      for (var k = 0; k < 6; k++) { c.beginPath(); c.arc((rnd() - 0.5) * R * 0.16, (rnd() - 0.5) * R * 0.16, R * 0.01, 0, TAU); c.fill(); }
      c.restore();
    });
  };
  function striscia(c, R, rnd, o, col1, col2, lung, larg) {
    c.save(); c.translate(o[0], o[1]); c.rotate(o[2]);
    ombra(c, R * 0.025, R * 0.01, "rgba(60,10,10,.3)");
    c.beginPath(); var L = R * lung, W = R * larg;
    c.moveTo(-L, 0);
    for (var i = 0; i <= 8; i++) { var t = i / 8; c.lineTo(-L + 2 * L * t, -W * (0.6 + 0.4 * Math.sin(t * 9 + rnd() * 2))); }
    for (var j = 8; j >= 0; j--) { var u = j / 8; c.lineTo(-L + 2 * L * u, W * (0.6 + 0.4 * Math.cos(u * 8 + rnd() * 2))); }
    c.closePath();
    var g = c.createLinearGradient(0, -W, 0, W); g.addColorStop(0, col1); g.addColorStop(1, col2);
    c.fillStyle = g; c.fill(); noOmbra(c);
    c.strokeStyle = "rgba(255,240,235,.55)"; c.lineWidth = R * 0.008; c.beginPath(); c.moveTo(-L * 0.8, -W * 0.5); c.quadraticCurveTo(0, -W * 0.9, L * 0.8, -W * 0.4); c.stroke();
    c.restore();
  }
  D.crudo = function (c, R, rnd, q) { posti(rnd, Math.round(6 * q), R * 0.6, R * 0.28).forEach(function (o) { striscia(c, R, rnd, o, "#D9706F", "#B5444A", 0.16, 0.06); }); };
  D.cotto = function (c, R, rnd, q) { posti(rnd, Math.round(7 * q), R * 0.62, R * 0.26).forEach(function (o) { striscia(c, R, rnd, o, "#F7C3BC", "#E69C96", 0.14, 0.07); }); };
  D.pancetta = function (c, R, rnd, q) {
    posti(rnd, Math.round(12 * q), R * 0.68, R * 0.15).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.02, R * 0.006, "rgba(60,10,0,.3)");
      c.fillStyle = "#B8443A"; c.fillRect(-R * 0.07, -R * 0.03, R * 0.14, R * 0.06);
      c.fillStyle = "#F6DCC8"; c.fillRect(-R * 0.07, -R * 0.008, R * 0.14, R * 0.018); noOmbra(c); c.restore();
    });
  };
  D.porchetta = function (c, R, rnd, q) {
    posti(rnd, Math.round(6 * q), R * 0.6, R * 0.28).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.03, R * 0.01);
      c.fillStyle = "#E8B89A"; blob(c, 0, 0, R * 0.11, rnd, 9, 0.3); c.fill(); noOmbra(c);
      c.strokeStyle = "#9A5A2E"; c.lineWidth = R * 0.02; c.beginPath(); c.arc(0, 0, R * 0.1, 0.3, 2.6); c.stroke();
      c.fillStyle = "rgba(90,130,60,.8)"; c.beginPath(); c.arc(R * 0.02, -R * 0.02, R * 0.012, 0, TAU); c.fill(); c.restore();
    });
  };
  D.salsiccia = function (c, R, rnd, q) {
    posti(rnd, Math.round(16 * q), R * 0.7, R * 0.12).forEach(function (o) {
      ombra(c, R * 0.02, R * 0.006, "rgba(50,20,0,.35)");
      var g = c.createRadialGradient(o[0] - R * 0.01, o[1] - R * 0.01, 0, o[0], o[1], R * 0.045);
      g.addColorStop(0, "#B9785A"); g.addColorStop(1, "#7A3F28"); c.fillStyle = g;
      blob(c, o[0], o[1], R * (0.03 + rnd() * 0.018), rnd, 7, 0.6); c.fill(); noOmbra(c);
    });
  };
  D.nduja = function (c, R, rnd, q) {
    posti(rnd, Math.round(9 * q), R * 0.66, R * 0.18).forEach(function (o) {
      c.fillStyle = "rgba(200,40,20,.55)"; blob(c, o[0], o[1], R * 0.07, rnd, 8, 0.6); c.fill();
      c.fillStyle = "#A8261A"; blob(c, o[0], o[1], R * 0.035, rnd, 7, 0.6); c.fill();
    });
  };
  D.wurstel = function (c, R, rnd, q) {
    posti(rnd, Math.round(12 * q), R * 0.68, R * 0.15).forEach(function (o) {
      ombra(c, R * 0.02, R * 0.006); c.beginPath(); c.ellipse(o[0], o[1], R * 0.045, R * 0.04, o[2], 0, TAU);
      c.fillStyle = "#B8603A"; c.fill(); noOmbra(c);
      c.beginPath(); c.ellipse(o[0], o[1], R * 0.032, R * 0.028, o[2], 0, TAU); c.fillStyle = "#E79A72"; c.fill();
    });
  };
  D.tonno = function (c, R, rnd, q) {
    posti(rnd, Math.round(10 * q), R * 0.66, R * 0.17).forEach(function (o) {
      c.fillStyle = "#C9A88C"; blob(c, o[0], o[1], R * 0.05, rnd, 8, 0.6); c.fill();
      c.strokeStyle = "rgba(120,90,70,.5)"; c.lineWidth = R * 0.005; c.beginPath(); c.moveTo(o[0] - R * 0.03, o[1]); c.lineTo(o[0] + R * 0.03, o[1] + R * 0.01); c.stroke();
    });
  };
  D.acciughe = function (c, R, rnd, q) {
    posti(rnd, Math.round(7 * q), R * 0.6, R * 0.22).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.015, R * 0.005);
      c.fillStyle = "#7B5A47"; c.beginPath(); c.ellipse(0, 0, R * 0.11, R * 0.018, 0, 0, TAU); c.fill(); noOmbra(c);
      c.strokeStyle = "rgba(220,200,180,.6)"; c.lineWidth = R * 0.004; c.beginPath(); c.moveTo(-R * 0.09, 0); c.lineTo(R * 0.09, 0); c.stroke(); c.restore();
    });
  };
  D.gamberi = function (c, R, rnd, q) {
    posti(rnd, Math.round(8 * q), R * 0.62, R * 0.2).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.02, R * 0.006);
      c.strokeStyle = "#F08A6B"; c.lineWidth = R * 0.035; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, R * 0.04, 0.3, 4.3); c.stroke(); noOmbra(c);
      c.strokeStyle = "rgba(255,220,200,.8)"; c.lineWidth = R * 0.008; c.beginPath(); c.arc(0, 0, R * 0.045, 0.6, 4); c.stroke(); c.restore();
    });
  };
  D.uovo = function (c, R, rnd) {
    ombra(c, R * 0.04, R * 0.01); c.fillStyle = "#FFFFFF"; blob(c, R * 0.05, -R * 0.03, R * 0.2, rnd, 10, 0.3); c.fill(); noOmbra(c);
    var g = c.createRadialGradient(R * 0.02, -R * 0.06, 0, R * 0.05, -R * 0.03, R * 0.08); g.addColorStop(0, "#FFD36B"); g.addColorStop(1, "#F3A417");
    c.fillStyle = g; c.beginPath(); c.arc(R * 0.05, -R * 0.03, R * 0.075, 0, TAU); c.fill();
  };
  function fettaFungo(c, R, o, col, col2, grande) {
    var s = grande ? 1.35 : 1;
    c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); c.scale(s, s); ombra(c, R * 0.02, R * 0.006, "rgba(50,30,10,.3)");
    c.fillStyle = col; c.beginPath();
    c.moveTo(-R * 0.055, 0); c.bezierCurveTo(-R * 0.06, -R * 0.06, R * 0.06, -R * 0.06, R * 0.055, 0);
    c.lineTo(R * 0.02, 0); c.lineTo(R * 0.022, R * 0.055); c.lineTo(-R * 0.022, R * 0.055); c.lineTo(-R * 0.02, 0); c.closePath(); c.fill(); noOmbra(c);
    c.strokeStyle = col2; c.lineWidth = R * 0.008; c.beginPath(); c.moveTo(-R * 0.05, 0); c.bezierCurveTo(-R * 0.055, -R * 0.05, R * 0.055, -R * 0.05, R * 0.05, 0); c.stroke();
    c.restore();
  }
  D.funghi = function (c, R, rnd, q) { posti(rnd, Math.round(11 * q), R * 0.68, R * 0.16).forEach(function (o) { fettaFungo(c, R, o, "#E6D3B8", "#9C7B57"); }); };
  D.porcini = function (c, R, rnd, q) { posti(rnd, Math.round(8 * q), R * 0.64, R * 0.2).forEach(function (o) { fettaFungo(c, R, o, "#E3C79A", "#6E4423", true); }); };
  D.tartufo = function (c, R, rnd, q) {
    posti(rnd, Math.round(26 * q), R * 0.72, R * 0.07).forEach(function (o) { c.fillStyle = "rgba(55,38,28,.85)"; blob(c, o[0], o[1], R * (0.012 + rnd() * 0.012), rnd, 6, 0.6); c.fill(); });
  };
  D.olive = function (c, R, rnd, q) {
    posti(rnd, Math.round(12 * q), R * 0.7, R * 0.13).forEach(function (o) {
      ombra(c, R * 0.015, R * 0.006); c.beginPath(); c.ellipse(o[0], o[1], R * 0.032, R * 0.028, o[2], 0, TAU); c.fillStyle = "#2A2024"; c.fill(); noOmbra(c);
      c.beginPath(); c.ellipse(o[0], o[1], R * 0.013, R * 0.011, o[2], 0, TAU); c.fillStyle = "#6E4E3C"; c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(o[0] - R * 0.012, o[1] - R * 0.014, R * 0.006, 0, TAU); c.fill();
    });
  };
  D.carciofi = function (c, R, rnd, q) {
    posti(rnd, Math.round(7 * q), R * 0.62, R * 0.22).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.02, R * 0.008);
      for (var k = 0; k < 4; k++) { c.fillStyle = k % 2 ? "#A9B56B" : "#8F9E52"; c.beginPath(); c.ellipse(0, -R * 0.015 * k, R * (0.07 - k * 0.012), R * 0.03, 0, Math.PI, 0); c.fill(); }
      noOmbra(c); c.fillStyle = "#D9D3A2"; c.beginPath(); c.ellipse(0, R * 0.01, R * 0.05, R * 0.02, 0, 0, Math.PI); c.fill(); c.restore();
    });
  };
  function strisciaVerdura(c, R, o, col, col2, L, W, curva) {
    c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.015, R * 0.005);
    c.strokeStyle = col; c.lineWidth = R * W; c.lineCap = "round";
    c.beginPath(); c.moveTo(-R * L, 0); c.quadraticCurveTo(0, -R * curva, R * L, 0); c.stroke(); noOmbra(c);
    c.strokeStyle = col2; c.lineWidth = R * W * 0.3; c.beginPath(); c.moveTo(-R * L * 0.8, -R * W * 0.15); c.quadraticCurveTo(0, -R * curva - R * W * 0.2, R * L * 0.8, -R * W * 0.15); c.stroke();
    c.restore();
  }
  D.peperoni = function (c, R, rnd, q) {
    posti(rnd, Math.round(10 * q), R * 0.66, R * 0.16).forEach(function (o, i) {
      var cols = [["#D9322A", "#F28B7F"], ["#F2B81E", "#FBE08A"], ["#5E9A35", "#A8D27F"]][i % 3]; strisciaVerdura(c, R, o, cols[0], cols[1], 0.07, 0.03, 0.03);
    });
  };
  D.friggitelli = function (c, R, rnd, q) { posti(rnd, Math.round(6 * q), R * 0.6, R * 0.22).forEach(function (o) { strisciaVerdura(c, R, o, "#5D9A2E", "#B5DB86", 0.1, 0.05, 0.04); }); };
  function anelli(c, R, rnd, n, col, rag, lw) {
    posti(rnd, n, R * 0.68, R * 0.13).forEach(function (o) {
      c.strokeStyle = col; c.lineWidth = R * lw; c.beginPath(); c.ellipse(o[0], o[1], R * rag, R * rag * 0.8, o[2], 0, TAU * (0.6 + rnd() * 0.4)); c.stroke();
    });
  }
  D.cipolla = function (c, R, rnd, q) { anelli(c, R, rnd, Math.round(12 * q), "rgba(222,196,226,.95)", 0.04, 0.011); anelli(c, R, rnd, Math.round(6 * q), "rgba(255,250,240,.95)", 0.03, 0.008); };
  D.cipollaRossa = function (c, R, rnd, q) { anelli(c, R, rnd, Math.round(12 * q), "rgba(150,50,110,.9)", 0.04, 0.01); };
  D.zucchine = function (c, R, rnd, q) {
    posti(rnd, Math.round(10 * q), R * 0.68, R * 0.15).forEach(function (o) {
      c.beginPath(); c.arc(o[0], o[1], R * 0.045, 0, TAU); c.fillStyle = "#4F7F2C"; c.fill();
      c.beginPath(); c.arc(o[0], o[1], R * 0.037, 0, TAU); c.fillStyle = "#DCE6A8"; c.fill();
      c.fillStyle = "rgba(170,190,110,.8)"; for (var k = 0; k < 5; k++) { c.beginPath(); c.arc(o[0] + Math.cos(k * 1.25) * R * 0.015, o[1] + Math.sin(k * 1.25) * R * 0.015, R * 0.004, 0, TAU); c.fill(); }
    });
  };
  D.melanzane = function (c, R, rnd, q) {
    posti(rnd, Math.round(8 * q), R * 0.64, R * 0.19).forEach(function (o) {
      c.beginPath(); c.ellipse(o[0], o[1], R * 0.065, R * 0.055, o[2], 0, TAU); c.fillStyle = "#3D2240"; c.fill();
      c.beginPath(); c.ellipse(o[0], o[1], R * 0.055, R * 0.046, o[2], 0, TAU); c.fillStyle = "#C79A62"; c.fill();
      c.strokeStyle = "rgba(90,50,30,.6)"; c.lineWidth = R * 0.008; c.beginPath(); c.moveTo(o[0] - R * 0.04, o[1]); c.lineTo(o[0] + R * 0.04, o[1]); c.stroke();
    });
  };
  D.verdure = function (c, R, rnd, q) { D.zucchine(c, R, rnd, q * 0.5); D.melanzane(c, R, rnd, q * 0.5); D.peperoni(c, R, rnd, q * 0.5); };
  D.fiori = function (c, R, rnd, q) {
    posti(rnd, Math.round(5 * q), R * 0.58, R * 0.28).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.02, R * 0.008);
      for (var k = 0; k < 3; k++) { c.fillStyle = k === 1 ? "#F7B42C" : "#F39A1E"; c.beginPath(); c.ellipse((k - 1) * R * 0.025, 0, R * 0.025, R * 0.09, (k - 1) * 0.3, 0, TAU); c.fill(); }
      noOmbra(c); c.fillStyle = "#6E9A3A"; c.fillRect(-R * 0.012, R * 0.07, R * 0.024, R * 0.05); c.restore();
    });
  };
  function foglia(c, R, o, col, col2, L, W) {
    c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.012, R * 0.004, "rgba(0,40,0,.3)");
    c.fillStyle = col; c.beginPath(); c.moveTo(-R * L, 0); c.quadraticCurveTo(0, -R * W, R * L, 0); c.quadraticCurveTo(0, R * W, -R * L, 0); c.fill(); noOmbra(c);
    c.strokeStyle = col2; c.lineWidth = R * 0.004; c.beginPath(); c.moveTo(-R * L * 0.9, 0); c.lineTo(R * L * 0.9, 0); c.stroke(); c.restore();
  }
  D.basilico = function (c, R, rnd, q) { posti(rnd, Math.round(6 * q), R * 0.6, R * 0.2).forEach(function (o) { foglia(c, R, o, "#2F8A2E", "#7CC46B", 0.07, 0.06); }); };
  D.rucola = function (c, R, rnd, q) {
    posti(rnd, Math.round(26 * q), R * 0.66, R * 0.08).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); c.fillStyle = "#3F8C2A";
      for (var k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(k * R * 0.018, Math.abs(k) * R * 0.006, R * 0.014, R * 0.022, k * 0.4, 0, TAU); c.fill(); }
      c.strokeStyle = "#8BC34A"; c.lineWidth = R * 0.004; c.beginPath(); c.moveTo(-R * 0.045, 0); c.lineTo(R * 0.045, 0); c.stroke(); c.restore();
    });
  };
  D.verdi = function (c, R, rnd, q) { posti(rnd, Math.round(12 * q), R * 0.68, R * 0.14).forEach(function (o) { c.fillStyle = rnd() < 0.5 ? "#2F5E22" : "#3F7A2C"; blob(c, o[0], o[1], R * (0.04 + rnd() * 0.025), rnd, 8, 0.7); c.fill(); }); };
  D.radicchio = function (c, R, rnd, q) { posti(rnd, Math.round(10 * q), R * 0.66, R * 0.15).forEach(function (o) { foglia(c, R, o, "#8E1E44", "#F3D7E0", 0.06, 0.045); }); };
  D.rosmarino = function (c, R, rnd, q) {
    posti(rnd, Math.round(10 * q), R * 0.7, R * 0.14).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); c.strokeStyle = "#44613A"; c.lineWidth = R * 0.007;
      for (var k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * R * 0.01, 0); c.lineTo(k * R * 0.01 + R * 0.008, (k % 2 ? 1 : -1) * R * 0.02); c.stroke(); } c.restore();
    });
  };
  D.erbe = function (c, R, rnd, q) { posti(rnd, Math.round(60 * q), R * 0.75, R * 0.04).forEach(function (o) { c.fillStyle = "rgba(70,110,40,.9)"; c.fillRect(o[0], o[1], R * 0.013, R * 0.009); }); };
  D.pepe = function (c, R, rnd, q) { posti(rnd, Math.round(60 * q), R * 0.75, R * 0.035).forEach(function (o) { c.fillStyle = "rgba(30,20,15,.8)"; c.beginPath(); c.arc(o[0], o[1], R * 0.005, 0, TAU); c.fill(); }); };
  D.sale = function (c, R, rnd, q) { posti(rnd, Math.round(40 * q), R * 0.75, R * 0.04).forEach(function (o) { c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(o[0], o[1], R * 0.007, R * 0.007); }); };
  D.olio = function (c, R, rnd) {
    for (var k = 0; k < 7; k++) { var a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.6; var g = c.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, R * 0.09);
      g.addColorStop(0, "rgba(255,236,150,.35)"); g.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = g; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, R * 0.09, 0, TAU); c.fill(); }
  };
  function pomodorino(c, R, o, col, col2) {
    ombra(c, R * 0.02, R * 0.008, "rgba(80,0,0,.3)");
    c.beginPath(); c.arc(o[0], o[1], R * 0.045, 0, TAU); c.fillStyle = col; c.fill(); noOmbra(c);
    c.beginPath(); c.arc(o[0], o[1], R * 0.034, 0, TAU); c.fillStyle = col2; c.fill();
    c.fillStyle = "rgba(255,240,200,.85)";
    for (var k = 0; k < 3; k++) { c.beginPath(); c.ellipse(o[0] + Math.cos(o[2] + k * 2.1) * R * 0.016, o[1] + Math.sin(o[2] + k * 2.1) * R * 0.016, R * 0.008, R * 0.005, o[2] + k * 2.1, 0, TAU); c.fill(); }
  }
  D.pomodorini = function (c, R, rnd, q) { posti(rnd, Math.round(9 * q), R * 0.66, R * 0.17).forEach(function (o) { pomodorino(c, R, o, "#C9221B", "#E85A45"); }); };
  D.pomodoriniGialli = function (c, R, rnd, q) { posti(rnd, Math.round(9 * q), R * 0.66, R * 0.17).forEach(function (o) { pomodorino(c, R, o, "#E6A10E", "#F8CF4A"); }); };
  D.secchi = function (c, R, rnd, q) { posti(rnd, Math.round(8 * q), R * 0.64, R * 0.17).forEach(function (o) { c.fillStyle = "#8E1F14"; blob(c, o[0], o[1], R * 0.045, rnd, 7, 0.6); c.fill(); c.fillStyle = "rgba(200,70,40,.6)"; blob(c, o[0], o[1], R * 0.025, rnd, 6, 0.6); c.fill(); }); };
  D.patate = function (c, R, rnd, q) {
    posti(rnd, Math.round(10 * q), R * 0.66, R * 0.16).forEach(function (o) {
      ombra(c, R * 0.02, R * 0.006); c.beginPath(); c.ellipse(o[0], o[1], R * 0.055, R * 0.045, o[2], 0, TAU);
      var g = c.createRadialGradient(o[0], o[1], 0, o[0], o[1], R * 0.055); g.addColorStop(0, "#F8E08C"); g.addColorStop(1, "#D9A441"); c.fillStyle = g; c.fill(); noOmbra(c);
    });
  };
  D.patatine = function (c, R, rnd, q) {
    posti(rnd, Math.round(18 * q), R * 0.66, R * 0.1).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.015, R * 0.005);
      c.fillStyle = "#F2C14E"; c.fillRect(-R * 0.06, -R * 0.011, R * 0.12, R * 0.022); noOmbra(c);
      c.fillStyle = "rgba(200,120,30,.5)"; c.fillRect(-R * 0.06, R * 0.004, R * 0.12, R * 0.007); c.restore();
    });
  };
  D.mais = function (c, R, rnd, q) { posti(rnd, Math.round(30 * q), R * 0.72, R * 0.06).forEach(function (o) { c.fillStyle = "#F6C933"; c.beginPath(); c.ellipse(o[0], o[1], R * 0.014, R * 0.011, o[2], 0, TAU); c.fill(); }); };
  D.frutta = function (c, R, rnd, q) {
    posti(rnd, Math.round(7 * q), R * 0.62, R * 0.22).forEach(function (o) {
      c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.02, R * 0.006);
      c.fillStyle = "#F2E6B8"; c.beginPath(); c.moveTo(-R * 0.08, 0); c.quadraticCurveTo(0, -R * 0.07, R * 0.08, 0); c.quadraticCurveTo(0, -R * 0.02, -R * 0.08, 0); c.fill(); noOmbra(c);
      c.strokeStyle = "#B99B45"; c.lineWidth = R * 0.006; c.beginPath(); c.moveTo(-R * 0.08, 0); c.quadraticCurveTo(0, -R * 0.07, R * 0.08, 0); c.stroke(); c.restore();
    });
  };
  D.noci = function (c, R, rnd, q) { posti(rnd, Math.round(12 * q), R * 0.68, R * 0.13).forEach(function (o) { c.fillStyle = "#9A6A3C"; blob(c, o[0], o[1], R * 0.028, rnd, 7, 0.7); c.fill(); c.fillStyle = "rgba(220,180,120,.6)"; blob(c, o[0] - R * 0.005, o[1] - R * 0.005, R * 0.012, rnd, 6, 0.6); c.fill(); }); };
  D.granella = function (c, R, rnd, q) { posti(rnd, Math.round(50 * q), R * 0.72, R * 0.04).forEach(function (o) { c.fillStyle = rnd() < 0.5 ? "#C99A5B" : "#E3BE84"; c.fillRect(o[0], o[1], R * 0.012, R * 0.01); }); };
  D.granellaVerde = function (c, R, rnd, q) { posti(rnd, Math.round(50 * q), R * 0.72, R * 0.04).forEach(function (o) { c.fillStyle = rnd() < 0.5 ? "#7FA642" : "#A9C96A"; c.fillRect(o[0], o[1], R * 0.012, R * 0.01); }); };
  function ricciolo(c, R, rnd, col, n, spess) {
    c.strokeStyle = col; c.lineWidth = R * spess; c.lineCap = "round";
    for (var k = 0; k < n; k++) {
      var y = (rnd() - 0.5) * R * 1.2, x0 = -Math.sqrt(Math.max(0, R * R * 0.5 - y * y));
      c.beginPath(); c.moveTo(x0, y);
      for (var t = 0; t <= 1.0001; t += 0.1) { var x = x0 + (-2 * x0) * t; c.lineTo(x, y + Math.sin(t * 12 + k) * R * 0.025); }
      c.stroke();
    }
  }
  D.miele = function (c, R, rnd) { ricciolo(c, R, rnd, "rgba(232,160,30,.8)", 4, 0.01); };
  D.glassa = function (c, R, rnd) { ricciolo(c, R, rnd, "rgba(50,20,15,.85)", 4, 0.009); };
  function dosi(c, R, rnd, col, n, r) { posti(rnd, n, R * 0.62, R * 0.2).forEach(function (o) { c.fillStyle = col; blob(c, o[0], o[1], R * r, rnd, 9, 0.4); c.fill(); }); }
  D.cremaVerde = function (c, R, rnd, q) { dosi(c, R, rnd, "rgba(140,170,70,.9)", Math.round(7 * q), 0.055); };
  D.cremaFunghi = function (c, R, rnd, q) { dosi(c, R, rnd, "rgba(130,95,60,.85)", Math.round(7 * q), 0.055); };
  D.cremaBianca = function (c, R, rnd, q) { dosi(c, R, rnd, "rgba(250,244,225,.95)", Math.round(7 * q), 0.055); };
  D.salsaRosa = function (c, R, rnd) { ricciolo(c, R, rnd, "rgba(240,140,130,.9)", 4, 0.014); };
  D.nutella = function () {};
  D.bueno = function (c, R, rnd, q) { posti(rnd, Math.round(9 * q), R * 0.62, R * 0.2).forEach(function (o) { c.save(); c.translate(o[0], o[1]); c.rotate(o[2]); ombra(c, R * 0.02, R * 0.006); c.fillStyle = "#6B3A1F"; c.fillRect(-R * 0.05, -R * 0.025, R * 0.1, R * 0.05); noOmbra(c); c.fillStyle = "#F4E9D5"; c.fillRect(-R * 0.045, -R * 0.008, R * 0.09, R * 0.016); c.restore(); }); };
  D.zucchero = function (c, R, rnd) { for (var k = 0; k < 500; k++) { var a = rnd() * TAU, d = Math.sqrt(rnd()) * R * 0.95; c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, R * 0.006, R * 0.006); } };
  D.generico = function (c, R, rnd, q, nome) {
    var h = hash(norm(nome)), col = "hsl(" + (h % 360) + ",45%,55%)";
    posti(rnd, Math.round(9 * q), R * 0.66, R * 0.17).forEach(function (o) { c.fillStyle = col; blob(c, o[0], o[1], R * 0.035, rnd, 7, 0.5); c.fill(); });
  };

  /* ordine dei livelli: prima basi e formaggi, poi il resto, poi erbe e condimenti */
  var LIVELLO = { sugo: 0, nutella: 0, salsaRosa: 4, cremaVerde: 1, cremaFunghi: 1, cremaBianca: 1, mozza: 2, bufala: 2, scamorza: 2, fiocchi: 2, gorgonzola: 2,
    burrata: 6, stracciatella: 6, uovo: 6, scaglie: 7, rucola: 7, basilico: 8, erbe: 8, pepe: 8, sale: 8, olio: 9, miele: 9, glassa: 9, zucchero: 9, granella: 8, granellaVerde: 8, tartufo: 7 };

  var FISSI = ["burrata", "uovo", "olio", "zucchero", "miele", "glassa", "salsaRosa", "erbe", "pepe", "sale", "granella", "granellaVerde", "tartufo", "sugo", "nutella"];
  /* ---------- la pizza ---------- */
  /* v30: senza foto, la pizza si compone con basi e ingredienti veri, come nella cassa (js/pizza-composta.js).
     Il disegno fatto a mano resta solo se quelle immagini non arrivano. */
  function disegna(canvas, voce, riga, opz) {
    opz = opz || {};
    var X = window.PL_COMPOSTE, giro = (canvas.__giro = (canvas.__giro || 0) + 1);
    if (X && voce && X.si(voce, riga, opz.trova)) {
      if (X.componi(canvas, voce, riga, opz)) return;
      var ctx = canvas.getContext("2d"); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      X.carica(voce, riga, opz.trova).then(function () { return X.componi(canvas.__giro === giro ? canvas : document.createElement("canvas"), voce, riga, opz); }).catch(function () { return false; })
        .then(function (fatto) { if (!fatto && canvas.__giro === giro) disegnaAMano(canvas, voce, riga, opz); });
      return;
    }
    disegnaAMano(canvas, voce, riga, opz);
  }
  function disegnaAMano(canvas, voce, riga, opz) {
    if (voce && voce.md === "parti") return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var css = opz.lato || canvas.clientWidth || 300;
    var W = Math.round(css * dpr);
    if (canvas.width !== W) { canvas.width = W; canvas.height = W; }
    var c = canvas.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
    var R = W * 0.44, ing = lista(voce && voce.i), cat = (voce && voce.c) || "";
    riga = riga || {};
    var tolti = (riga.t || []).map(norm), doppi = (riga.d || []).map(norm), extra = riga.e || [];
    var conta = {};
    ing.forEach(function (x) { if (tolti.indexOf(norm(x)) === -1) conta[x] = doppi.indexOf(norm(x)) !== -1 ? 1.8 : 1; });
    extra.forEach(function (x) { conta[x] = (conta[x] || 0) + 1; });
    var nomi = Object.keys(conta), tipi = nomi.map(tipoDi);
    var rossa = tipi.indexOf("sugo") !== -1, dolce = tipi.indexOf("nutella") !== -1 || cat === "dolci";
    var integrale = (riga.k || []).indexOf("in") !== -1, calzone = cat === "calzoni", focaccia = cat === "focacce";
    var seme = hash(norm((voce && voce.n) || "pizza"));

    c.save(); c.translate(W / 2, W / 2);
    if (calzone) { disegnaCalzone(c, R, rng(seme), rossa, integrale); c.restore(); return; }

    /* cornicione */
    ombra(c, R * 0.08, R * 0.04, "rgba(20,5,0,.45)");
    var rndB = rng(seme ^ 77);
    blob(c, 0, 0, R, rndB, 28, 0.035);
    var g = c.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.2, 0, 0, R);
    if (integrale) { g.addColorStop(0, "#C89A62"); g.addColorStop(0.85, "#A8743F"); g.addColorStop(1, "#7E5126"); }
    else { g.addColorStop(0, "#F3CF8E"); g.addColorStop(0.82, "#DDA25A"); g.addColorStop(1, "#A9662B"); }
    c.fillStyle = g; c.fill(); noOmbra(c);
    /* bruciature del forno a legna */
    var rndC = rng(seme ^ 991);
    for (var k = 0; k < 26; k++) {
      var a = rndC() * TAU, d = R * (0.86 + rndC() * 0.11);
      c.fillStyle = "rgba(45,22,10," + (0.35 + rndC() * 0.4) + ")";
      blob(c, Math.cos(a) * d, Math.sin(a) * d, R * (0.012 + rndC() * 0.025), rndC, 7, 0.7); c.fill();
    }
    /* luce sul bordo */
    c.strokeStyle = "rgba(255,236,190,.35)"; c.lineWidth = R * 0.03; c.beginPath(); c.arc(0, 0, R * 0.93, -2.6, -1.1); c.stroke();

    /* base: rossa, bianca, focaccia o dolce */
    var rIn = focaccia ? R * 0.9 : R * 0.82;
    blob(c, 0, 0, rIn, rng(seme ^ 5), 24, 0.05);
    var gb;
    if (dolce) { gb = c.createRadialGradient(0, 0, 0, 0, 0, rIn); gb.addColorStop(0, "#5A2E17"); gb.addColorStop(1, "#3E1D0E"); }
    else if (rossa) { gb = c.createRadialGradient(-rIn * 0.2, -rIn * 0.2, rIn * 0.1, 0, 0, rIn); gb.addColorStop(0, "#D9442C"); gb.addColorStop(0.8, "#BF2E1E"); gb.addColorStop(1, "#9C2114"); }
    else if (focaccia) { gb = c.createRadialGradient(0, 0, 0, 0, 0, rIn); gb.addColorStop(0, "#F2D294"); gb.addColorStop(1, "#E0AD61"); }
    else { gb = c.createRadialGradient(-rIn * 0.2, -rIn * 0.2, rIn * 0.1, 0, 0, rIn); gb.addColorStop(0, "#F6E2B4"); gb.addColorStop(0.85, "#ECCB8C"); gb.addColorStop(1, "#DCAE62"); }
    c.fillStyle = gb; c.fill();
    if (rossa) { /* trama del sugo */
      var rs = rng(seme ^ 31);
      for (var s = 0; s < 40; s++) { var a2 = rs() * TAU, d2 = Math.sqrt(rs()) * rIn * 0.95; c.fillStyle = rs() < 0.5 ? "rgba(255,110,80,.18)" : "rgba(120,10,0,.18)"; blob(c, Math.cos(a2) * d2, Math.sin(a2) * d2, R * (0.02 + rs() * 0.04), rs, 7, 0.6); c.fill(); }
    }
    if (focaccia) { /* fossette */
      var rf = rng(seme ^ 13);
      posti(rf, 22, rIn * 0.85, R * 0.16).forEach(function (o) { c.fillStyle = "rgba(170,110,40,.35)"; c.beginPath(); c.arc(o[0], o[1], R * 0.03, 0, TAU); c.fill(); });
    }

    /* ingredienti per livello */
    var ordine = nomi.map(function (n, i) { return { n: n, t: tipi[i], q: conta[n] }; });
    ordine.sort(function (a, b) { return (LIVELLO[a.t] == null ? 5 : LIVELLO[a.t]) - (LIVELLO[b.t] == null ? 5 : LIVELLO[b.t]); });
    ordine.forEach(function (o) {
      var f = D[o.t] || D.generico;
      FS = FISSI.indexOf(o.t) !== -1 ? 1 : 1.32;
      try { f(c, R * FS, rng(seme ^ hash(norm(o.n))), o.q, o.n); } catch (e) { /* un ingrediente strano non deve rompere la pizza */ }
      FS = 1;
    });
    /* un filo di lucido */
    var gl = c.createRadialGradient(-R * 0.35, -R * 0.4, 0, -R * 0.35, -R * 0.4, R * 0.7);
    gl.addColorStop(0, "rgba(255,255,255,.12)"); gl.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = gl; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
    c.restore();
  }

  function disegnaCalzone(c, R, rnd, rossa, integrale) {
    ombra(c, R * 0.08, R * 0.04, "rgba(20,5,0,.45)");
    c.beginPath(); c.moveTo(-R * 0.95, R * 0.25); c.bezierCurveTo(-R * 0.9, -R * 0.75, R * 0.9, -R * 0.75, R * 0.95, R * 0.25); c.quadraticCurveTo(0, R * 0.42, -R * 0.95, R * 0.25); c.closePath();
    var g = c.createRadialGradient(-R * 0.2, -R * 0.4, R * 0.1, 0, 0, R);
    if (integrale) { g.addColorStop(0, "#C89A62"); g.addColorStop(1, "#8A5A2E"); } else { g.addColorStop(0, "#F3CF8E"); g.addColorStop(0.8, "#D99A50"); g.addColorStop(1, "#A9662B"); }
    c.fillStyle = g; c.fill(); noOmbra(c);
    for (var k = 0; k < 22; k++) { var x = (rnd() - 0.5) * R * 1.6, y = -R * 0.5 + rnd() * R * 0.7; c.fillStyle = "rgba(45,22,10," + (0.25 + rnd() * 0.35) + ")"; blob(c, x, y, R * (0.012 + rnd() * 0.02), rnd, 7, 0.7); c.fill(); }
    c.strokeStyle = "rgba(150,90,40,.8)"; c.lineWidth = R * 0.03; c.beginPath(); c.moveTo(-R * 0.9, R * 0.25); c.quadraticCurveTo(0, R * 0.4, R * 0.9, R * 0.25); c.stroke();
    if (rossa) { c.fillStyle = "#C33320"; blob(c, 0, -R * 0.2, R * 0.12, rnd, 9, 0.4); c.fill(); }
    c.fillStyle = "rgba(60,110,40,.9)"; for (var j = 0; j < 30; j++) c.fillRect((rnd() - 0.5) * R, -R * 0.5 + rnd() * R * 0.5, R * 0.01, R * 0.008);
  }

  /* ---------- pizze con la FOTO vera (ritagliata), mostrate a spicchi ---------- */
  var FOTO = { "lampo d'oro": "img/pizze/lampo-doro.webp", "lampo arancione": "img/pizze/lampo-arancione.webp" };
  var cacheImg = {};
  function chiaveFoto(nome) { return norm(nome).replace(/[’`]/g, "'"); }
  /* v19: le foto messe nella cassa (arrivano da /api/foto-pizze, solo lettura) */
  var FOTO_CASSA = {}, FOTO_SIMILI = {}, AT_CASSA = {}, AT_SIMILI = {};
  /* «Haloween» e «Halloween» sono la stessa pizza: per il secondo tentativo le lettere doppie contano come una */
  function simile(nome) { return chiaveFoto(nome).replace(/(.)\1+/g, "$1"); }
  function fotoDi(nome) { var k = chiaveFoto(nome); return FOTO[k] || FOTO_CASSA[k] || FOTO_SIMILI[simile(nome)] || null; }
  function novita(nome) { return !!FOTO[chiaveFoto(nome)]; }
  function impostaFotoCassa(l) {
    var n = 0;
    (l || []).forEach(function (x) {
      if (!x || typeof x.id !== "string" || !/^p_[A-Za-z0-9_-]{1,60}$/.test(x.id) || !x.n) return;
      var at = Number(x.at) || 0, src = "/api/foto-pizza/" + x.id + "?v=" + at, k = chiaveFoto(x.n), s2 = simile(x.n);
      /* se due foto hanno lo stesso nome vince la più recente */
      if (!(k in AT_CASSA) || at >= AT_CASSA[k]) { FOTO_CASSA[k] = src; AT_CASSA[k] = at; }
      if (!(s2 in AT_SIMILI) || at >= AT_SIMILI[s2]) { FOTO_SIMILI[s2] = src; AT_SIMILI[s2] = at; }
      n++;
    });
    return n;
  }
  function caricaFoto(src) {
    if (cacheImg[src]) return cacheImg[src];
    cacheImg[src] = new Promise(function (ok, no) { var im = new Image(); im.decoding = "async"; im.onload = function () { ok(im); }; im.onerror = no; im.src = src; });
    return cacheImg[src];
  }
  function easeOut(x) { var c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  /* t da 0 (spicchi sparsi) a 1 (pizza intera, tagliata in 8) */
  function spicchi(canvas, img, t, opz) {
    opz = opz || {};
    var dpr = Math.min(window.devicePixelRatio || 1, 2), css = opz.lato || canvas.clientWidth || 300, W = Math.round(css * dpr);
    if (canvas.width !== W) { canvas.width = W; canvas.height = W; }
    var c = canvas.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
    var R = W * 0.46, N = 8;
    c.save(); c.translate(W / 2, W / 2);
    for (var i = 0; i < N; i++) {
      var a0 = i / N * TAU - Math.PI / 2, a1 = (i + 1) / N * TAU - Math.PI / 2, am = (a0 + a1) / 2;
      var ti = Math.max(0, Math.min(1, (t - i * 0.055) / 0.6)), e = easeOut(ti);
      if (ti <= 0) continue;
      var d = (1 - e) * R * 0.7, rot = (1 - e) * (i % 2 ? 0.7 : -0.7);
      c.save();
      c.globalAlpha = Math.min(1, ti * 1.6);
      c.translate(Math.cos(am) * d, Math.sin(am) * d); c.rotate(rot);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath();
      ombra(c, R * 0.06 * (1 - e) + R * 0.03, R * 0.03, "rgba(0,0,0,.45)");
      c.fillStyle = "#000"; c.fill(); noOmbra(c);
      c.clip();
      /* foto quadrata o no: si prende il quadrato centrale (come il cerchio della cassa) */
      var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, q = Math.min(iw, ih);
      c.drawImage(img, (iw - q) / 2, (ih - q) / 2, q, q, -R, -R, R * 2, R * 2);
      c.restore();
    }
    /* i tagli del coltello sulla pizza intera */
    if (t >= 1) {
      c.strokeStyle = "rgba(40,20,10,.28)"; c.lineWidth = Math.max(1, W * 0.004);
      for (var k = 0; k < N / 2; k++) { var a = k / N * TAU - Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97); c.lineTo(-Math.cos(a) * R * 0.97, -Math.sin(a) * R * 0.97); c.stroke(); }
    }
    c.restore();
  }
  /* disegna la foto: con animazione a spicchi (se il movimento è permesso) */
  function foto(canvas, src, opz) {
    opz = opz || {};
    return caricaFoto(src).then(function (img) {
      var poco = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!opz.anima || poco) { spicchi(canvas, img, 1, opz); return; }
      var t0 = performance.now(), dur = opz.durata || 1100, id = (canvas.__giro = (canvas.__giro || 0) + 1);
      return new Promise(function (fine) {
        (function passo(now) {
          if (canvas.__giro !== id) return fine();
          var t = Math.min(1, (now - t0) / dur);
          spicchi(canvas, img, t, opz);
          if (t < 1) requestAnimationFrame(passo); else fine();
        })(t0);
      });
    });
  }

  function precarica(src) { if (src) caricaFoto(src).catch(function () {}); }
  function composta(v) { return !!(window.PL_COMPOSTE && window.PL_COMPOSTE.si(v, {})); }
  window.PL_PIZZA = { disegna: disegna, composta: composta, tipoDi: tipoDi, fotoDi: fotoDi, foto: foto, novita: novita, impostaFotoCassa: impostaFotoCassa, precarica: precarica };
})();
