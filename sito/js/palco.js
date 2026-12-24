/* =========================================================
   PIZZA LAMPO – Home (v28)
   1. Palco: una pizza vera alla volta, a tutto schermo. Le pizze rotolano via e gli ingredienti volano intorno.
      Dopo le tre pizze fisse arrivano da sole quelle con la foto messa nella cassa (/api/foto-pizze, solo lettura).
   2. Componi la tua: si parte dalla Margherita; ingredienti e prezzi sono quelli della cassa.
   Le posizioni si scrivono con le variabili CSS (la pagina non usa stili scritti nell'HTML).
   ========================================================= */
(function () {
  "use strict";
  var C = window.PL_CARRELLO, F = window.PL_FORNO, P = window.PL_PIZZA;
  var poco = window.matchMedia("(prefers-reduced-motion: reduce)").matches, tel = window.matchMedia("(max-width: 760px)");
  var euro = function (x) { return "€ " + (+x).toFixed(2).replace(".", ","); };

  /* ---------- 1. Palco ---------- */
  var palco = document.querySelector("[data-palco]");
  if (palco) (function () {
    var casa = palco.querySelector("[data-quadri]"), elenco = palco.querySelector("[data-elenco]"), voce = palco.querySelector("[data-palco-voce]"), bp = palco.querySelector("[data-pausa]");
    var quadri = Array.prototype.slice.call(casa.querySelectorAll("[data-quadro]")), ora = 0, occupato = false, timer = 0, fermo = poco, vista = true;
    var TINTE = ["notte", "crema", "rosso", "arancio", "oliva"];
    /* ingredienti ritagliati: quali far volare per le pizze che arrivano dalla cassa */
    /* solo ingredienti che la pizza ha davvero: se non c'è il ritaglio giusto non vola niente */
    var VOLA = [[/pomodorin|pomodoro(?! dat)/i, "ingredienti/pomodoro2"], [/datterin/i, "ingredienti/giallo6"], [/rucola/i, "ingredienti/rucola1"], [/parmigian|grana(?!ell)/i, "ingredienti/parmigiano1"], [/pancetta|guanciale/i, "ingredienti/pancetta1"], [/patate dolci/i, "ingredienti/cubo5"], [/rosmarin/i, "ingredienti/rosmarino"], [/melogran/i, "ingredienti/melograno"], [/salame piccante/i, "condimenti/sal1"], [/speck/i, "condimenti/speck1"], [/burrata|stracciatella/i, "condimenti/fior2"], [/friggitell/i, "condimenti/frig1"]];
    var POSTI = [[26, 23, 11, 33, -14, 3], [74, 73, 90, 62, 18, 3], [69, 18, 85, 30, 30, 1], [30, 72, 9, 59, -30, 3], [79, 40, 95, 46, 50, 1], [21, 50, 4, 46, -60, 1]];
    var LATO = { pomodoro2: 13, giallo6: 12, rucola1: 21, parmigiano1: 17, pancetta1: 23, cubo5: 13, rosmarino: 24, melograno: 22, sal1: 14, speck1: 16, fior2: 15, frig1: 11 };

    function sistema(q) {
      q.querySelectorAll("[data-p]").forEach(function (im, i) {
        var v = im.getAttribute("data-p").split(","), s = im.style;
        s.setProperty("--x", v[0] + "%"); s.setProperty("--y", v[1] + "%"); s.setProperty("--mx", v[2] + "%"); s.setProperty("--my", v[3] + "%");
        s.setProperty("--l", v[4]); s.setProperty("--r", v[5] + "deg"); s.setProperty("--z", v[6]); s.setProperty("--t", (5 + i % 3 * 1.3) + "s"); s.setProperty("--i", i);
        /* da dove arriva e dove va: lontano dal centro */
        s.setProperty("--fx", ((v[0] - 50) * 1.6).toFixed(0) + "vw"); s.setProperty("--fy", ((v[1] - 50) * 1.5).toFixed(0) + "vh");
      });
    }
    function apri(q) { var t = q.querySelector("template"); if (t) { t.parentNode.replaceChild(t.content.cloneNode(true), t); sistema(q); } }
    /* il nome riempie la larghezza: una riga sul computer, due sul telefono */
    function misura(q) {
      var n = q.querySelector(".quadro__nome"), righe = tel.matches ? n.children : [n], largo = 0;
      n.style.setProperty("--corpo", "100px");
      Array.prototype.forEach.call(righe, function (r) { var g = document.createRange(); g.selectNodeContents(r); largo = Math.max(largo, g.getBoundingClientRect().width); });
      if (!largo) return;
      var c = 100 * palco.clientWidth * (tel.matches ? .92 : .95) / largo, alto = palco.clientHeight;
      n.style.setProperty("--corpo", Math.min(c, alto * (tel.matches ? .128 : .5)).toFixed(1) + "px");
    }
    function voci() {
      elenco.textContent = "";
      quadri.forEach(function (q, i) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = q.getAttribute("data-nome"); b.addEventListener("click", function () { mano(); vai(i); });
        elenco.appendChild(b);
      });
      elenco.classList.toggle("molti", quadri.length > 5); segna();
    }
    function segna() { Array.prototype.forEach.call(elenco.children, function (b, i) { if (i === ora) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); }
    function vai(i, verso) {
      i = (i + quadri.length) % quadri.length;
      if (occupato || i === ora) return;
      var a = quadri[ora], b = quadri[i], d = verso || (i > ora ? 1 : -1), im;
      apri(b); im = b.querySelector(".palco__pizza"); im.loading = "eager";
      occupato = true;
      var parti = function () {
        b.hidden = false; misura(b);
        a.style.setProperty("--verso", d); b.style.setProperty("--verso", d);
        a.classList.remove("attivo"); a.classList.add("esce"); b.classList.add("entra");
        palco.setAttribute("data-tinta", b.getAttribute("data-tinta")); document.body.setAttribute("data-tinta", b.getAttribute("data-tinta")); ora = i; segna(); voce.textContent = b.getAttribute("data-nome");
        setTimeout(function () { a.classList.remove("esce"); a.hidden = true; b.classList.remove("entra"); b.classList.add("attivo"); occupato = false; pronto(ora + 1); prossima(); }, poco ? 20 : 1150);
      };
      /* si parte solo quando la foto c'è: mai una pizza vuota */
      var pronta = im.decode ? im.decode().catch(function () {}) : Promise.resolve();
      Promise.race([pronta, new Promise(function (ok) { setTimeout(ok, 1800); })]).then(parti);
    }
    function pronto(i) { var q = quadri[i % quadri.length], im = q.querySelector(".palco__pizza"); apri(q); im.loading = "eager"; }
    function prossima() { clearTimeout(timer); if (!fermo && vista && !document.hidden) timer = setTimeout(function () { vai(ora + 1, 1); }, 6500); }
    function pausa(x) { fermo = x; bp.setAttribute("aria-pressed", String(x)); bp.setAttribute("aria-label", x ? "Riprendi lo scorrimento" : "Ferma lo scorrimento"); prossima(); }
    function mano() { if (!fermo) pausa(true); }

    quadri.forEach(sistema); misura(quadri[0]); voci(); pausa(poco);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { misura(quadri[ora]); });
    var rit; window.addEventListener("resize", function () { clearTimeout(rit); rit = setTimeout(function () { misura(quadri[ora]); }, 120); });
    requestAnimationFrame(function () { palco.classList.add("pronto"); });
    setTimeout(function () { pronto(1); }, 2500);
    palco.querySelector("[data-prec]").addEventListener("click", function () { mano(); vai(ora - 1, -1); });
    palco.querySelector("[data-succ]").addEventListener("click", function () { mano(); vai(ora + 1, 1); });
    bp.addEventListener("click", function () { pausa(!fermo); });
    document.addEventListener("visibilitychange", prossima);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (l) { vista = l[0].isIntersecting; palco.classList.toggle("ferma", !vista); prossima(); }, { threshold: .35 }).observe(palco);
    /* dito: si sfoglia; mouse: gli ingredienti si spostano un poco, i vicini di più */
    var x0 = null, y0 = 0;
    casa.addEventListener("pointerdown", function (e) { if (!e.target.closest("button,a")) { x0 = e.clientX; y0 = e.clientY; } });
    window.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { mano(); vai(ora + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } });
    window.addEventListener("pointercancel", function () { x0 = null; });
    casa.addEventListener("dragstart", function (e) { e.preventDefault(); });
    if (!tel.matches && !poco) { var q = false; palco.addEventListener("pointermove", function (e) { if (q) return; q = true; requestAnimationFrame(function () { q = false; palco.style.setProperty("--px", (e.clientX / innerWidth - .5).toFixed(3)); palco.style.setProperty("--py", (e.clientY / innerHeight - .5).toFixed(3)); }); }, { passive: true }); }

    /* aggiungi al carrello */
    palco.addEventListener("click", function (e) {
      var b = e.target.closest("[data-metti]"); if (!b || !C) return;
      mano(); var v = C.voce(b.getAttribute("data-metti")); if (!v || !v.ok) return;
      C.aggiungi(v.n); detto(b);
    });
    function aggiorna() { if (!C) return; palco.querySelectorAll("[data-metti]").forEach(function (b) { var v = C.voce(b.getAttribute("data-metti")), no = !v || !v.ok; b.disabled = no; if (no) b.textContent = "Oggi non c'è"; else if (b.textContent === "Oggi non c'è") b.textContent = "Aggiungi"; }); }
    if (C) { C.suCambio(aggiorna); aggiorna(); }

    /* pizze con la foto messa nella cassa */
    function crea(v, src, k) {
      var q = document.createElement("article"), righe = v.n.split(" "), mezzo = Math.ceil(righe.length / 2), s1, s2;
      q.className = "quadro"; q.hidden = true; q.setAttribute("data-quadro", ""); q.setAttribute("data-nome", v.n); q.setAttribute("data-tinta", TINTE[k % TINTE.length]);
      q.innerHTML = '<p class="quadro__nome" aria-hidden="true"><span></span><span></span></p><div class="quadro__pizza"><img class="palco__pizza palco__pizza--tonda" width="1040" height="1040" loading="lazy" decoding="async"></div><div class="quadro__volanti" aria-hidden="true"></div>' +
        '<div class="quadro__scheda"><h2 class="quadro__titolo"></h2><p></p><div class="quadro__compra"><strong></strong><button type="button" class="palco__tasto">Aggiungi</button></div></div>';
      s1 = righe.slice(0, mezzo).join(" "); s2 = righe.slice(mezzo).join(" ");
      var sp = q.querySelectorAll(".quadro__nome span"); sp[0].textContent = s1 + (s2 ? " " : ""); sp[1].textContent = s2; if (!s2) q.classList.add("quadro--una");
      var im = q.querySelector("img"); im.src = src; im.alt = v.n;
      q.querySelector("h2").textContent = v.n; q.querySelector(".quadro__scheda p").textContent = v.i || ""; q.querySelector("strong").textContent = euro(v.p); q.querySelector("strong").setAttribute("data-home-prezzo", v.n); q.querySelector("button").setAttribute("data-metti", v.n);
      var trovati = VOLA.filter(function (x) { return x[0].test(v.i || ""); }).map(function (x) { return x[1]; }), box = q.querySelector(".quadro__volanti");
      if (trovati.length) POSTI.forEach(function (p, j) { var n = trovati[j % trovati.length], m = document.createElement("img"); m.className = "palco__ing"; m.src = "img/" + n + ".webp"; m.alt = ""; m.setAttribute("data-p", [p[0], p[1], p[2], p[3], Math.round(LATO[n.split("/")[1]] * (p[5] > 1 ? 1 : .7)), p[4], p[5]].join(",")); box.appendChild(m); });
      sistema(q); return q;
    }
    if (C && P && window.fetch) setTimeout(function () {
      fetch("/api/foto-pizze", { headers: { "Accept": "application/json" } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
        if (!Array.isArray(l) || !l.length) return;
        P.impostaFotoCassa(l);
        var gia = quadri.map(function (q) { return q.getAttribute("data-nome").toLowerCase(); }), k = 0;
        C.elenco().forEach(function (v) {
          if (k >= 7 || !v.ok || gia.indexOf(v.n.toLowerCase()) !== -1) return;
          var src = P.fotoDi(v.n); if (!src) return;
          var q = crea(v, src, k++); casa.appendChild(q); quadri.push(q);
        });
        if (k) voci();
      }).catch(function () {});
    }, 1500);
  })();
  function detto(b) { var t = b.getAttribute("data-t") || b.textContent; b.setAttribute("data-t", t); b.textContent = "Aggiunta"; b.classList.add("fatto"); setTimeout(function () { b.textContent = t; b.classList.remove("fatto"); }, 1600); }

  /* ---------- 2. Componi la tua ---------- */
  var comp = document.querySelector("[data-componi]");
  if (comp && C) (function () {
    var BASE = "Margherita", scelte = comp.querySelector("[data-scelte]"), piatto = comp.querySelector("[data-pizza-comp]"), presi = [];
    /* come si vede ogni ingrediente: immagini ritagliate dalle foto delle nostre pizze */
    var VEDI = [
      [/^salame/i, ["condimenti/sal1", "condimenti/sal2", "condimenti/sal3", "condimenti/sal4"], 9, 17],
      [/burrata|stracciatella/i, ["condimenti/fior2", "condimenti/fior5", "condimenti/fior6", "condimenti/fior3"], 6, 21],
      [/pancetta|guanciale/i, ["condimenti/panc1", "condimenti/panc2", "condimenti/panc3"], 7, 22],
      [/speck|prosciutto crudo/i, ["condimenti/speck1", "condimenti/speck2"], 8, 18],
      [/rucola/i, ["ingredienti/rucola1", "ingredienti/rucola2"], 10, 21],
      [/parmigian|grana|scaglie/i, ["condimenti/grana1", "condimenti/grana2", "condimenti/grana3"], 8, 17],
      [/pomodorin/i, ["condimenti/pom1"], 9, 10],
      [/friggitell/i, ["condimenti/frig1"], 9, 10],
      [/patate dolci/i, ["condimenti/pat2", "condimenti/pat4", "condimenti/pat5"], 9, 11],
      [/datterin/i, ["ingredienti/giallo4", "ingredienti/giallo6"], 9, 9]
    ];
    var PRIMA = ["Salame piccante", "Burrata", "Speck", "Pancetta", "Rucola", "Parmigiano", "Pomodorini", "Friggitelli", "Patate dolci", "Datterino giallo"], firma = "";
    function vedi(n) { return VEDI.filter(function (x) { return x[0].test(n); })[0]; }
    function posto(n) { var i = PRIMA.indexOf(n); return i === -1 ? 99 : i; }
    function posa(n) {
      var x = vedi(n), g = document.createElement("div"), k = VEDI.indexOf(x); g.className = "componi__strato"; g.setAttribute("data-strato", n);
      for (var i = 0; i < x[2]; i++) {
        var im = document.createElement("img"), r = Math.sqrt((i + .6) / x[2]) * 33, a = i * 2.39996 + k * 1.13, s = im.style;
        im.src = "img/" + x[1][i % x[1].length] + ".webp"; im.alt = "";
        s.setProperty("--x", (50 + r * Math.cos(a)).toFixed(1) + "%"); s.setProperty("--y", (50 + r * Math.sin(a)).toFixed(1) + "%"); s.setProperty("--l", x[3] + "%"); s.setProperty("--r", (i * 77 + k * 40) % 360 + "deg"); s.setProperty("--i", i);
        g.appendChild(im);
      }
      piatto.appendChild(g);
    }
    function togli(n) { var g = Array.prototype.filter.call(piatto.children, function (e) { return e.getAttribute("data-strato") === n; })[0]; if (g) { g.classList.add("via"); setTimeout(function () { g.remove(); }, poco ? 0 : 350); } }
    function conto() {
      var v = C.voce(BASE); comp.hidden = !v || !v.ok; if (comp.hidden) return;
      comp.querySelector("[data-comp-testo]").textContent = BASE + (presi.length ? " con " + presi.map(function (n) { return n.toLowerCase(); }).join(", ") : "");
      var t = comp.querySelector("[data-comp-totale]"), b = comp.querySelector("[data-comp-metti]"), si = C.puoModificare(BASE) || !presi.length;
      t.textContent = si ? euro(C.prezzoUnita({ n: BASE, e: presi })) : ""; b.disabled = !si;
      if (!b.classList.contains("fatto")) b.textContent = si ? "Aggiungi al carrello" : "Prezzi in arrivo dalla cassa";
    }
    function disegna() {
      var viva = C.menuVivo() && C.puoModificare(BASE), usati = [], l = viva ? C.aggiunte().sort(function (a, b) { return posto(a.n) - posto(b.n); }).filter(function (e) { var x = vedi(e.n); if (!x || usati.indexOf(x) !== -1) return false; usati.push(x); return true; }) : PRIMA.slice(0, 8).map(function (n) { return { n: n }; });
      var f = JSON.stringify(l); if (f === firma) return conto(); firma = f;
      if (viva) presi.slice().forEach(function (n) { if (!l.some(function (e) { return e.n === n; })) { presi.splice(presi.indexOf(n), 1); togli(n); } });
      scelte.textContent = "";
      l.forEach(function (e) {
        var b = document.createElement("button"), x = vedi(e.n), im = document.createElement("img"), t = document.createElement("span"); b.type = "button"; b.setAttribute("aria-pressed", String(presi.indexOf(e.n) !== -1));
        im.src = "img/" + x[1][0] + ".webp"; im.alt = ""; im.width = 40; im.height = 40; t.textContent = e.n; b.appendChild(im); b.appendChild(t);
        if (e.p != null) { var p = document.createElement("small"); p.textContent = "+ " + euro(e.p); b.appendChild(p); }
        b.addEventListener("click", function () { var i = presi.indexOf(e.n); if (i === -1) { presi.push(e.n); posa(e.n); } else { presi.splice(i, 1); togli(e.n); } b.setAttribute("aria-pressed", String(i === -1)); conto(); });
        scelte.appendChild(b);
      });
      conto();
    }
    comp.querySelector("[data-comp-metti]").addEventListener("click", function () { C.aggiungi(BASE, { e: presi.slice() }); detto(this); });
    C.suCambio(disegna); disegna();
  })();

  /* ---------- 3. La foto grande sale mentre si scorre ---------- */
  var firma = document.querySelector("[data-firma]");
  if (firma && !poco) { var at = false, muovi = function () { at = false; var r = firma.parentNode.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height * .4))); firma.style.setProperty("--sale", (1 - k).toFixed(3)); }; window.addEventListener("scroll", function () { if (!at) { at = true; requestAnimationFrame(muovi); } }, { passive: true }); muovi(); }
})();
