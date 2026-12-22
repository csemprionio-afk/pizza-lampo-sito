/* =========================================================
   PIZZA LAMPO – Homepage
   1. Titolo in 3D vero: copie del testo una dietro l'altra (come una lettera di legno).
      Il testo che leggono Google e i lettori di schermo resta uno solo: le copie sono aria-hidden.
   2. «Le classiche»: le foto delle pizze messe nella cassa, con l'effetto a spicchi.
      Se le foto non arrivano restano i disegni, senza errori.
   ========================================================= */
(function () {
  "use strict";
  var telefono = window.matchMedia("(max-width: 760px)").matches;
  var pocoMoto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Titolo 3D ---------- */
  var n3d = [];
  document.querySelectorAll(".volo__titolo, .volo__parola > span").forEach(function (el) {
    var blocco = document.createElement("span"), fronte = document.createElement("span"), n = telefono ? 8 : 14;
    blocco.className = "t3d"; fronte.className = "t3d__fronte";
    while (el.firstChild) fronte.appendChild(el.firstChild);
    blocco.appendChild(fronte);
    for (var i = 1; i <= n; i++) {
      var s = document.createElement("span"); s.className = "t3d__strato"; s.setAttribute("aria-hidden", "true");
      Array.prototype.forEach.call(fronte.childNodes, function (x) { s.appendChild(x.cloneNode(true)); });
      s.style.setProperty("--i", i); s.style.setProperty("--buio", (i / n).toFixed(2));
      blocco.appendChild(s);
    }
    el.appendChild(blocco); el.classList.add("con-3d"); n3d.push(blocco);
  });
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add("t3d-pronto"); }); });
  /* sul computer il titolo segue il mouse; sul telefono dondola piano da solo (CSS) */
  if (!telefono && !pocoMoto) {
    var fermo = false;
    window.addEventListener("pointermove", function (e) {
      if (fermo) return; fermo = true;
      requestAnimationFrame(function () {
        fermo = false; if (window.scrollY > window.innerHeight * 3.5) return;
        var x = e.clientX / window.innerWidth - .5, y = e.clientY / window.innerHeight - .5;
        n3d.forEach(function (b) { b.style.setProperty("--ry", (x * 16).toFixed(2) + "deg"); b.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg"); });
      });
    }, { passive: true });
  }

  /* ---------- 2. Foto vere nelle «classiche» ---------- */
  var carte = Array.prototype.slice.call(document.querySelectorAll("[data-home-foto]"));
  if (!carte.length || !window.fetch || !("IntersectionObserver" in window)) return;
  function script(src) {
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  function prepara() {
    var io = document.querySelector('script[src*="js/home.js"]'), v = io ? (io.getAttribute("src").split("?")[1] || "") : "";
    Promise.all([
      fetch("/api/foto-pizze", { headers: { "Accept": "application/json" } }).then(function (r) { return r.ok ? r.json() : []; }),
      window.PL_PIZZA ? null : script("js/pizza-disegno.js" + (v ? "?" + v : ""))
    ]).then(function (r) {
      var P = window.PL_PIZZA; if (!P || !Array.isArray(r[0])) return;
      P.impostaFotoCassa(r[0]);
      var vista = new IntersectionObserver(function (l) {
        l.forEach(function (x) {
          if (!x.isIntersecting) return; vista.unobserve(x.target);
          var src = P.fotoDi(x.target.getAttribute("data-home-foto")), c = x.target.querySelector("canvas");
          if (!src || !c) return;
          /* prima si carica la foto, poi il disegno lascia il posto agli spicchi che si uniscono */
          var im = new Image();
          im.onload = function () { x.target.classList.add("con-foto"); P.foto(c, src, { anima: true, durata: 1300 }).catch(function () { x.target.classList.remove("con-foto"); }); };
          im.src = src;
        });
      }, { threshold: .35 });
      carte.forEach(function (c) { vista.observe(c); });
    }).catch(function () {});
  }
  var presto = new IntersectionObserver(function (l) {
    if (l.some(function (x) { return x.isIntersecting; })) { presto.disconnect(); prepara(); }
  }, { rootMargin: "900px 0px" });
  presto.observe(carte[0].closest("section") || carte[0]);
})();
