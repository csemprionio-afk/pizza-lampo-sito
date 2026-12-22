/* =========================================================
   PIZZA LAMPO – "Primo ritiro libero" (homepage e menu)
   Legge gli orari pubblicati dalla cassa e mostra il primo libero
   per il carrello attuale (o per 1 pizza se il carrello è vuoto).
   ========================================================= */
(function () {
  "use strict";
  var box = document.querySelectorAll("[data-primo-ritiro]");
  if (!box.length || !window.PL) return;
  var F = window.PL_FORNO, C = window.PL_CARRELLO, pub;
  function scrivi(t, stato, fuori) {
    box.forEach(function (b) {
      b.textContent = t; b.setAttribute("data-stato", stato);
      /* in apertura della home gli orari degli ordini sono già scritti sotto i pulsanti */
      b.hidden = !!fuori && !!b.closest(".volo");
    });
  }
  function aggiorna() {
    if (pub === undefined) return;
    var s = F.situazione(pub, C ? C.bisogno() : null), fin = F.finestraOrdini();
    if (s.fase === "aperto" || s.fase === "domani") return scrivi((s.fase === "aperto" ? "Ordina ora" : s.titolo) + " · ritiro " + s.quando, "aperto");
    if (s.fase === "prima") return scrivi("Si ordina dalle " + fin.da + " · tra " + F.durata(fin.mancano), "chiuso", true);
    if (s.fase === "dopo") return scrivi("Si ordina domani dalle " + fin.da, "chiuso", true);
    scrivi(s.fase === "pieno" ? "Forno al completo · chiamaci" : "Ordini dal sito in pausa · chiamaci", "chiuso");
  }
  window.PL.disponibilita(function (p) {
    pub = p; aggiorna();
    /* home: prezzi delle pizze presi dalla cassa */
    if (p && p.menu) document.querySelectorAll("[data-home-prezzo]").forEach(function (el) {
      var n = el.getAttribute("data-home-prezzo").toLowerCase(), v = p.menu.filter(function (m) { return String(m.n).toLowerCase() === n; })[0];
      if (v) el.textContent = "€ " + (+v.p).toFixed(2).replace(".", ",");
    });
  });
  if (C) C.suCambio(aggiorna);
  setInterval(aggiorna, 60000);
})();
