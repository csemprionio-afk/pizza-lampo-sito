/* =========================================================
   PIZZA LAMPO – Le immagini nella lista del menu (v30)
   Per ogni prodotto, in ordine: la foto messa nella cassa · la pizza composta dai suoi ingredienti · fritti e bevande (img/prodotti).
   Si preparano solo quando la voce sta per comparire. Se manca tutto, il riquadro sparisce.
   ========================================================= */
(function () {
  "use strict";
  var C = window.PL_CARRELLO, P = window.PL_PIZZA, X = window.PL_COMPOSTE;
  if (!C || !P || !document.querySelector("[data-foto-voce]")) return;
  /* fritti e bevande: dal nome all'immagine (illustrative: etichette senza marca) */
  var FRITTI = [
    [/suppl/i, "suppli"], [/crocch.*carbonara/i, "crocche-carbonara"], [/crocch.*cacio/i, "crocche-cacio-pepe"], [/crocch|crochett/i, "crocchette"],
    [/olive/i, "olive-ascolane"], [/mozzarellin/i, "mozzarelline"], [/stick/i, "stick-mozzarella"], [/patatine.*wurstel/i, "patatine-wurstel"], [/patatine/i, "patatine"],
    [/fiori/i, "fiori-zucca"], [/verdure/i, "verdure-pastellate"], [/jalape/i, "jalapenos"], [/anelli/i, "anelli-cipolla"], [/nugget/i, "nuggets"], [/cestin/i, "cestino"], [/misto/i, "fritto-misto"]
  ];
  function lattina(n) { return /lattin/i.test(n); }
  function bevanda(n) {
    if (/acqua/i.test(n)) return /frizz|gas/i.test(n) ? "acqua-frizzante" : "acqua-naturale";
    if (/cola/i.test(n)) return lattina(n) ? "lattina-cola" : /zero/i.test(n) ? "cola-zero" : "cola";
    if (/fanta|aranc/i.test(n)) return lattina(n) ? "lattina-arancia" : "arancia";
    if (/sprite|limon|lime/i.test(n)) return lattina(n) ? "lattina-limone" : "limone";
    if (/analcolic/i.test(n)) return "birra-analcolica";
    if (/senza glutine/i.test(n)) return "birra-senza-glutine";
    if (/heineken|beck/i.test(n)) return "birra-verde";
    if (/corona/i.test(n)) return "birra-chiara";
    if (/birra|peroni|ceres|tennent|moretti|ichnusa/i.test(n)) return "birra-scura";
    return null;
  }
  var FRITTI_PRONTI = false;   /* diventa true quando le foto dei fritti sono in img/prodotti */
  function prodotto(v) {
    if (v.c === "bevande") return bevanda(v.n);
    if (v.c !== "fritti" || !FRITTI_PRONTI) return null;
    for (var i = 0; i < FRITTI.length; i++) if (FRITTI[i][0].test(v.n)) return FRITTI[i][1];
    return null;
  }
  function immagine(src, classe, manca) {
    var im = new Image(); im.alt = ""; im.width = 96; im.height = 96; im.decoding = "async"; if (classe) im.className = classe; im.onerror = manca; im.src = src; return im;
  }
  function riempi(box) {
    var v = C.voce(box.getAttribute("data-foto-voce")); if (!v) return;
    var foto = P.fotoDi(v.n), p = foto ? null : prodotto(v), comp = !foto && !p && X && X.si(v, {}, C.voce), chi = foto || p || (comp ? "c|" + (v.i || "") : "");
    if (box.__chi === chi) return; box.__chi = chi;
    var via = function () { box.classList.add("voce__foto--no"); };
    box.classList.remove("voce__foto--no"); box.textContent = "";
    if (foto) box.appendChild(immagine(foto, v.c === "bevande" || v.c === "fritti" ? "voce__foto-quadra" : "voce__foto-tonda", via));
    else if (p) box.appendChild(immagine("img/prodotti/" + p + ".webp", "", via));
    else if (comp) { var cv = document.createElement("canvas"); box.appendChild(cv); X.carica().then(function () { if (box.__chi === chi && !X.componi(cv, v, {}, { lato: 96, trova: C.voce })) via(); }).catch(via); }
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
