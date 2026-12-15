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
    var fin = F.finestraOrdini();
    if (!fin.aperta) return scrivi("Ordini dal sito dalle " + fin.da + " alle " + fin.a + " · ora chiamaci", "chiuso", true);
    if (!F.attivo(pub)) return scrivi("Ordini online chiusi ora · chiamaci", "chiuso");
    var b = C ? C.bisogno() : { tonde: 1, fam: 0, metro: 0 };
    if (!b.tonde && !b.fam && !b.metro) b.tonde = 1;
    var giorni = F.giorni(pub);
    for (var i = 0; i < giorni.length; i++) {
      var o = F.orari(giorni[i], b).filter(function (x) { return x.ok; })[0];
      if (o) return scrivi("Primo ritiro libero: " + (giorni[i].etichetta === "Oggi" ? "oggi" : giorni[i].etichetta.toLowerCase()) + " alle " + o.ora, "aperto");
    }
    scrivi("Forno pieno · chiamaci", "chiuso");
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
