/* =========================================================
   PIZZA LAMPO – Effetti di scorrimento della homepage
   - [data-rimescola]  testo che compare rimescolando le lettere
   - [data-riempi]     testo che si "accende" parola per parola scorrendo
   - [data-cresci]     video/foto che si allarga fino a tutto schermo
   - [data-orizzontale] carte che scorrono in orizzontale (computer)
   - [data-conta]      numeri che contano fino al valore
   - [data-gigante]    nome gigante del piè di pagina che sale
   ========================================================= */
(function () {
  "use strict";
  var pocoMoto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vista = function (el, cb, soglia) {
    if (!("IntersectionObserver" in window)) { cb(); return; }
    var o = new IntersectionObserver(function (v) { if (v[0].isIntersecting) { cb(); o.disconnect(); } }, { threshold: soglia || .4 });
    o.observe(el);
  };
  function avanzamento(el) {
    // 0 quando l'elemento entra dal basso, 1 quando ha finito di scorrere
    var r = el.getBoundingClientRect(), corsa = r.height - window.innerHeight;
    if (corsa <= 0) return Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
    return Math.min(1, Math.max(0, -r.top / corsa));
  }

  /* ---------- Lettere che si rimescolano ---------- */
  var SEGNI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+";
  function rimescola(el) {
    var finale = el.getAttribute("data-testo") || el.textContent;
    el.setAttribute("data-testo", finale);
    el.setAttribute("aria-label", finale);
    if (pocoMoto) { el.textContent = finale; return; }
    var durata = Math.min(1400, 400 + finale.length * 28), inizio = performance.now();
    (function passo(t) {
      var p = Math.min(1, (t - inizio) / durata), out = "";
      for (var i = 0; i < finale.length; i++) {
        var c = finale[i];
        if (c === " " || c === "\n" || i / finale.length < p * 1.15 - .15) out += c;
        else out += SEGNI[(Math.random() * SEGNI.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(passo); else el.textContent = finale;
    })(inizio);
  }
  document.querySelectorAll("[data-rimescola]").forEach(function (el) {
    el.setAttribute("data-testo", el.textContent);
    vista(el, function () { rimescola(el); }, .6);
  });

  /* ---------- Parole che si accendono ---------- */
  var daRiempire = [];
  document.querySelectorAll("[data-riempi]").forEach(function (el) {
    var parole = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = parole.map(function (p) { return '<span class="parola" aria-hidden="true">' + p + "</span>"; }).join(" ");
    daRiempire.push({ el: el, parole: el.querySelectorAll(".parola") });
  });

  /* ---------- Contatori ---------- */
  document.querySelectorAll("[data-conta]").forEach(function (el) {
    var fine = parseFloat(el.getAttribute("data-conta")), dec = (el.getAttribute("data-conta").split(".")[1] || "").length;
    var fmt = function (v) { return v.toFixed(dec).replace(".", ","); };
    if (pocoMoto) { el.textContent = fmt(fine); return; }
    el.textContent = fmt(0);
    vista(el, function () {
      var t0 = performance.now();
      (function passo(t) {
        var p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(fine * e);
        if (p < 1) requestAnimationFrame(passo);
      })(t0);
    });
  });

  var cresci = document.querySelectorAll("[data-cresci]");
  var orizz = document.querySelectorAll("[data-orizzontale]");
  var giganti = document.querySelectorAll("[data-gigante]");
  var computer = window.matchMedia("(min-width: 900px)");

  function aggiorna() {
    daRiempire.forEach(function (d) {
      var r = d.el.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * .85 - r.top) / (r.height + window.innerHeight * .35)));
      var accese = Math.round(p * d.parole.length);
      for (var i = 0; i < d.parole.length; i++) d.parole[i].classList.toggle("accesa", i < accese);
    });
    cresci.forEach(function (el) {
      var p = avanzamento(el);
      el.style.setProperty("--cresci", Math.min(1, p * 1.6).toFixed(4));
    });
    orizz.forEach(function (el) {
      var binario = el.querySelector("[data-binario]");
      if (!computer.matches) { binario.style.transform = ""; return; }
      var p = avanzamento(el);
      var spazio = binario.scrollWidth - window.innerWidth + 80;
      binario.style.transform = "translate3d(" + (-p * Math.max(0, spazio)).toFixed(1) + "px,0,0)";
    });
    giganti.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / r.height));
      el.style.setProperty("--sali", p.toFixed(4));
    });
  }
  var attesa = false;
  function suScroll() { if (!attesa) { attesa = true; requestAnimationFrame(function () { attesa = false; aggiorna(); }); } }
  window.addEventListener("scroll", suScroll, { passive: true });
  window.addEventListener("resize", suScroll);
  aggiorna();

  /* Video: parte solo quando è visibile (risparmia batteria e dati) */
  document.querySelectorAll("video[data-auto]").forEach(function (v) {
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && !pocoMoto) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    }, { threshold: .25 }).observe(v);
  });
})();
