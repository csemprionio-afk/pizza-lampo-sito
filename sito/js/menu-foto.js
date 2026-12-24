/* =========================================================
   PIZZA LAMPO – Le immagini nella lista del menu (v30)
   Per ogni prodotto, in ordine: la foto messa nella cassa · l'immagine composta come nella cassa (pizze dai loro ingredienti, fritti e bevande dai fogli pronti).
   Si preparano solo quando la voce sta per comparire. Se manca tutto, il riquadro sparisce.
   ========================================================= */
(function () {
  "use strict";
  var C = window.PL_CARRELLO, P = window.PL_PIZZA, X = window.PL_COMPOSTE;
  if (!C || !P || !document.querySelector("[data-foto-voce]")) return;
  function immagine(src, classe, manca) {
    var im = new Image(); im.alt = ""; im.width = 96; im.height = 96; im.decoding = "async"; if (classe) im.className = classe; im.onerror = manca; im.src = src; return im;
  }
  function riempi(box) {
    var v = C.voce(box.getAttribute("data-foto-voce")); if (!v) return;
    var foto = P.fotoDi(v.n), comp = !foto && X && X.si(v, {}, C.voce), chi = foto || (comp ? "c|" + (v.i || "") : "");
    if (box.__chi === chi) return; box.__chi = chi;
    var via = function () { box.classList.add("voce__foto--no"); };
    box.classList.remove("voce__foto--no"); box.textContent = "";
    if (foto) box.appendChild(immagine(foto, v.c === "bevande" || v.c === "fritti" ? "voce__foto-quadra" : "voce__foto-tonda", via));
    else if (comp) { var cv = document.createElement("canvas"); box.appendChild(cv); X.carica(v, {}, C.voce).then(function () { if (box.__chi === chi && !X.componi(cv, v, {}, { lato: 96, trova: C.voce })) via(); }).catch(via); }
    else via();
  }
  var visti = new Set(), coda = [], gira = false;
  /* poche alla volta: la pagina resta scorrevole anche sui telefoni lenti */
  function lavora() { var b = coda.shift(); if (!b) { gira = false; return; } riempi(b); requestAnimationFrame(lavora); }
  function metti(b) { coda.push(b); if (!gira) { gira = true; requestAnimationFrame(lavora); } }
  var occhio = "IntersectionObserver" in window ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (!x.isIntersecting) return; occhio.unobserve(x.target); visti.add(x.target); metti(x.target); }); }, { rootMargin: "500px 0px" }) : null;
  function guarda() { document.querySelectorAll("[data-foto-voce]").forEach(function (b) { if (b.__guardata) return; b.__guardata = true; if (occhio) occhio.observe(b); else { visti.add(b); metti(b); } }); }
  function parti() { guarda(); C.suCambio(function () { guarda(); visti.forEach(metti); }); }
  /* prima l'elenco delle foto della cassa (al massimo 2,5 s), così non si vede prima un'immagine e poi un'altra */
  var pronta = window.PL_FOTO_CASSA || Promise.resolve();
  Promise.race([pronta, new Promise(function (ok) { setTimeout(ok, 2500); })]).then(parti);
  pronta.then(function () { visti.forEach(metti); });
})();
