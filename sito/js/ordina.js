/* =========================================================
   PIZZA LAMPO – Pagina "Il tuo ordine"
   Carrello → orario di ritiro (orari liberi pubblicati dalla cassa) →
   invio → la cassa conferma con il numero T.. oppure propone un altro orario
   ========================================================= */
(function () {
  "use strict";
  var pagina = document.querySelector("[data-pagina-ordina]");
  if (!pagina) return;
  var C = window.PL_CARRELLO, F = window.PL_FORNO, PL = window.PL;
  var $ = function (s) { return pagina.querySelector(s); };
  var INVIA = "Ordina con obbligo di pagare";   /* art. 51 c. 2 Codice del consumo: il pulsante deve dire che si paga */
  var pub, giornoScelto = null, oraScelta = 0, invio = false;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- 1. Carrello ---------- */
  function disegnaCarrello() {
    var righe = C.righe();
    $("[data-vuoto]").hidden = righe.length > 0;
    $("[data-blocco-totale]").hidden = !righe.length;
    $("[data-righe]").innerHTML = righe.map(function (r, i) {
      var v = C.voce(r.n);
      return '<div class="riga-carrello' + (v.ok ? "" : " non-disponibile") + '">' +
        '<div class="riga-carrello__info"><strong>' + esc(v.n) + "</strong><small>" + (v.ok ? esc(C.descriviRiga(r)) : "Non disponibile oggi: toglilo per ordinare") + "</small>" +
        '<input class="riga-carrello__nota" type="text" maxlength="120" placeholder="Nota (es. senza cipolla)" value="' + esc(r.nota || "") + '" data-nota="' + i + '" aria-label="Nota per ' + esc(v.n) + '">' +
        '<div class="riga-carrello__azioni">' + (v.ok && C.puoModificare(r.n) ? '<button type="button" class="riga-azione" data-modifica="' + i + '">Modifica ingredienti</button>' : "") +
        '<button type="button" class="riga-azione riga-azione--elimina" data-elimina="' + i + '" aria-label="Elimina ' + esc(v.n) + ' dal carrello">Elimina</button></div></div>' +
        '<div class="quantita"><button type="button" data-meno="' + i + '" aria-label="Togli una ' + esc(v.n) + '">−</button><span>' + r.q + '</span><button type="button" data-piu="' + i + '" aria-label="Aggiungi una ' + esc(v.n) + '">+</button></div>' +
        '<span class="riga-carrello__prezzo">' + F.euro(C.prezzoRiga(r)) + "</span></div>";
    }).join("");
    $("[data-totale-ordine]").textContent = F.euro(C.totale());
  }
  pagina.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.hasAttribute("data-meno")) C.cambia(+t.getAttribute("data-meno"), -1);
    if (t.hasAttribute("data-piu")) C.cambia(+t.getAttribute("data-piu"), 1);
    if (t.hasAttribute("data-elimina")) C.rimuovi(+t.getAttribute("data-elimina"));
    if (t.hasAttribute("data-modifica")) C.modificaRiga(+t.getAttribute("data-modifica"));
  });
  pagina.addEventListener("change", function (e) { if (e.target.hasAttribute("data-nota")) C.nota(+e.target.getAttribute("data-nota"), e.target.value); });

  /* ---------- 2. Orari dal forno ---------- */
  function disegnaOrari() {
    var box = $("[data-orari]"), gbox = $("[data-giorni]");
    if (pub === undefined) { gbox.innerHTML = ""; box.innerHTML = '<p class="nota-orari">Controllo il forno…</p>'; return aggiornaConferma(); }
    var fin = F.finestraOrdini();
    if (!fin.aperta) {
      gbox.innerHTML = "";
      box.innerHTML = '<p class="nota-orari chiuso"><strong>Dal sito si ordina dalle ' + fin.da + ' alle ' + fin.a + '.</strong><br>Adesso chiamaci al <a href="tel:+390744461582">0744 461582</a>: il carrello resta salvato.</p>';
      oraScelta = 0; return aggiornaConferma();
    }
    if (!F.attivo(pub)) {
      gbox.innerHTML = "";
      box.innerHTML = '<p class="nota-orari chiuso"><strong>Ordini online chiusi in questo momento.</strong><br>La pizzeria non è collegata o non accetta ordini dal sito: chiamaci al <a href="tel:+390744461582">0744 461582</a>.</p>';
      oraScelta = 0; return aggiornaConferma();
    }
    var giorni = F.giorni(pub);
    var scelto = giornoScelto && giorni.filter(function (g) { return g.d === giornoScelto.d; })[0];
    if (!scelto && oraScelta) scelto = giorni.filter(function (g) { return oraScelta >= g.d && oraScelta < g.d + 864e5; })[0];
    giornoScelto = scelto || giorni[0];
    gbox.innerHTML = giorni.map(function (g, i) {
      var att = g.d === giornoScelto.d;
      return '<button type="button" role="tab" class="giorno' + (att ? " attivo" : "") + '" aria-selected="' + att + '" data-giorno="' + i + '"><strong>' + g.etichetta + "</strong><small>" + g.sotto + "</small></button>";
    }).join("");
    gbox.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { giornoScelto = giorni[+b.getAttribute("data-giorno")]; oraScelta = 0; disegnaOrari(); }); });

    var bis = C.bisogno(), lista = F.orari(giornoScelto, bis);
    var n = bis.tonde + bis.fam + bis.metro;
    /* il cliente vede che gli orari arrivano in diretta dal forno della cassa, e quando sono stati aggiornati */
    var info = $("[data-info-forno]");
    info.innerHTML = '<span class="in-diretta" aria-hidden="true"></span><span>In diretta dal forno della pizzeria' + (pub && pub.at ? " · aggiornato alle " + F.ora(pub.at) : "") + "</span>";
    info.title = n ? "Orari calcolati per " + n + (n === 1 ? " pizza" : " pizze") : "";
    if (!lista.length) { box.innerHTML = '<p class="nota-orari">Nessun orario di ritiro per questo giorno.</p>'; oraScelta = 0; return aggiornaConferma(); }
    if (oraScelta && !lista.some(function (o) { return o.t === oraScelta && o.ok; })) {
      /* l'orario scelto si è appena riempito (altri ordini o la cassa): lo diciamo, non lo togliamo in silenzio */
      var es = $("[data-esito]"); es.className = "modulo__esito errore";
      es.textContent = "L'orario delle " + F.ora(oraScelta) + " si è appena riempito: scegline un altro qui sopra.";
      oraScelta = 0;
    }
    /* consigliato: il primo orario in cui il forno ha ancora spazio largo; se non c'è, il primo possibile */
    var possibili = lista.filter(function (o) { return o.ok; });
    var primo = possibili.filter(function (o) { return o.livello === "libero"; })[0] || possibili[0];
    box.innerHTML = (primo ? '<p class="primo-libero">Consigliato: <strong>' + primo.ora + '</strong> <button type="button" class="link" data-scegli="' + primo.t + '">Scegli</button></p>'
      : '<p class="nota-orari">Il forno è pieno per questo giorno con questo ordine: prova domani o chiamaci.</p>') +
      lista.map(function (o) {
        var etich = !o.ok ? "Pieno" : o.livello === "quasi" ? "Ultimi posti" : "Libero";
        return '<button type="button" class="ora ora--' + o.livello + (oraScelta === o.t ? " scelta" : "") + (primo && o.t === primo.t ? " ora--consigliata" : "") + '" data-t="' + o.t + '"' + (o.ok ? "" : " disabled") +
          ' aria-pressed="' + (oraScelta === o.t) + '" aria-label="Ritiro alle ' + o.ora + ", " + etich + '">' + o.ora + '<i class="ora__barra" data-occ="' + (o.ok ? Math.min(100, Math.round(o.liberi / 12 * 100)) : 100) + '"></i>' + (o.livello === "libero" && o.ok ? "" : "<small>" + (o.ok ? "Ultimi" : "Pieno") + "</small>") + "</button>";
      }).join("") + '<p class="legenda"><span class="l-libero"></span>libero <span class="l-quasi"></span>ultimi posti <span class="l-pieno"></span>pieno</p>';
    box.querySelectorAll(".ora__barra").forEach(function (i) { i.style.setProperty("--occ", i.getAttribute("data-occ") + "%"); });
    box.querySelectorAll(".ora:not([disabled]), [data-scegli]").forEach(function (b) {
      b.addEventListener("click", function () { oraScelta = +(b.getAttribute("data-t") || b.getAttribute("data-scegli")); disegnaOrari(); });
    });
    aggiornaConferma();
  }

  /* ---------- 3. Conferma ---------- */
  function aggiornaConferma() {
    var u = PL.utente(), n = C.pezzi(), nd = C.nonDisponibili().length;
    var ok = n > 0 && !nd && oraScelta && u && u.completo && !invio && F.attivo(pub) && F.finestraOrdini().aperta;
    $("[data-invia]").disabled = !ok;
    var t;
    if (!n) t = "Il carrello è vuoto.";
    else if (nd) t = "Togli i prodotti non disponibili.";
    else if (!F.finestraOrdini().aperta) t = "Ordini dal sito dalle " + F.finestraOrdini().da + " alle " + F.finestraOrdini().a + ": ora chiamaci.";
    else if (!F.attivo(pub)) t = "Ordini online chiusi in questo momento.";
    else if (!oraScelta) t = "Scegli un orario di ritiro.";
    else if (!u) t = "Entra con Google per confermare (in alto, «I tuoi dati»).";
    else if (!u.completo) t = "Completa nome e telefono per confermare.";
    else t = "Ritiro " + (giornoScelto.etichetta === "Oggi" ? "oggi" : giornoScelto.etichetta.toLowerCase()) + " alle " + F.ora(oraScelta) + " · " + F.euro(C.totale()) + ", paghi al ritiro";
    $("[data-riepilogo]").textContent = t;
  }

  var fatto = document.querySelector("[data-fatto]");
  function mostraRisposta(o) {
    var f = function (s) { return fatto.querySelector(s); };
    var stati = ["nuovo", "accettato", "in_forno", "pronto", "ritirato"], idx = stati.indexOf(o.stato);
    var no = o.stato === "rifiutato" || o.stato === "annullato";
    fatto.querySelectorAll("[data-f-stati] li").forEach(function (li) { li.classList.toggle("fatto", stati.indexOf(li.getAttribute("data-stato")) <= idx); });
    f("[data-f-stati]").hidden = no;
    f("[data-f-nuovo]").hidden = o.stato !== "nuovo";
    f("[data-f-ok]").hidden = idx < 1;
    f("[data-f-no]").hidden = !no;
    if (idx >= 1) {
      f("[data-f-num]").textContent = o.num || "";
      f("[data-f-ora]").textContent = F.ora(o.due);
      f("[data-f-msg]").textContent = o.stato === "pronto" ? "La tua pizza è pronta: ti aspettiamo!" : o.stato === "ritirato" ? "Ritirato. Buon appetito!" : (o.totale != null ? "Paghi " + F.euro(o.totale) + " al ritiro." : "Paghi al ritiro.") + " In sala guarda lo schermo: ti chiamiamo con il numero " + (o.num || "") + ".";
    }
    /* annullare dal sito: solo finché la pizza non è in preparazione (decide la cassa) */
    var ab = f("[data-f-annulla-box]"), am = f("[data-f-annulla-msg]"), bt = f("[data-f-annulla]");
    if (ab) {
      ab.hidden = !(o.id && (o.stato === "nuovo" || o.stato === "accettato") || o.annullaNo);
      bt.hidden = !!(o.annulla || o.annullaNo) || !(o.stato === "nuovo" || o.stato === "accettato");
      am.textContent = o.annullaNo ? o.annullaNo : o.annulla && !no ? "Richiesta di annullamento inviata alla pizzeria…" : "Puoi annullare finché la pizza non entra in preparazione.";
      bt.onclick = function () {
        if (!confirm("Vuoi davvero annullare l'ordine?")) return;
        bt.disabled = true;
        PL.annullaOrdine(o.id).then(function () { am.textContent = "Richiesta di annullamento inviata alla pizzeria…"; bt.hidden = true; })
          .catch(function (e) { am.textContent = PL.errore(e); bt.disabled = false; });
      };
    }
    if (no) {
      f("[data-f-motivo]").textContent = o.stato === "annullato" ? (o.motivo || "L'ordine è stato annullato. Chiamaci per informazioni.") : (o.motivo || "La pizzeria non ha potuto accettare l'ordine.");
      var p = f("[data-f-proposta]");
      p.hidden = !o.proposta;
      if (o.proposta) { p.textContent = "Ordina di nuovo per le " + F.ora(o.proposta); p.onclick = function () { C.sostituisci(o.righe || []); location.href = "ordina.html?ora=" + o.proposta; }; }
    }
  }

  $("[data-invia]").addEventListener("click", function () {
    var esito = $("[data-esito]"); esito.textContent = "";
    invio = true; aggiornaConferma(); $("[data-invia]").textContent = "Controllo il forno…";
    /* un attimo prima di inviare rileggo il forno: se l'orario si è riempito, il cliente lo sceglie di nuovo */
    var controllo = PL.ricontrolla ? PL.ricontrolla().catch(function () {}) : Promise.resolve(), prima = C.totale();
    controllo.then(function () {
      /* anche i prezzi si rileggono dalla cassa: se sono cambiati, il cliente vede il nuovo totale prima di confermare */
      if (pub && pub.menu) C.applicaMenu(pub.menu, pub);
      var cambiato = Math.abs(C.totale() - prima) > 0.004, manca = C.nonDisponibili().length;
      if (oraScelta && (cambiato || manca)) {
        esito.className = "modulo__esito errore";
        esito.textContent = manca ? "Un prodotto non è più disponibile: toglilo dal carrello per ordinare." : "In pizzeria è appena cambiato un prezzo: il totale ora è " + F.euro(C.totale()) + ". Se va bene, premi di nuovo.";
      }
      if (!oraScelta || cambiato || manca) { invio = false; $("[data-invia]").textContent = INVIA; aggiornaConferma(); return; }
      $("[data-invia]").textContent = "Invio in corso…";
      invia(esito);
    });
  });
  function invia(esito) {
    PL.inviaOrdine({ righe: C.perOrdine(), due: oraScelta, note: $("[data-note]").value.trim().slice(0, 300), totaleStimato: Math.round(C.totale() * 100) / 100 }).then(function (r) {
      C.svuota();
      pagina.hidden = true; fatto.hidden = false; fatto.focus(); window.scrollTo(0, 0);
      mostraRisposta({ stato: "nuovo" });
      PL.ascoltaOrdine(r.id, mostraRisposta);
    }).catch(function (e) {
      esito.className = "modulo__esito errore"; esito.textContent = PL.errore(e);
    }).finally(function () { invio = false; $("[data-invia]").textContent = INVIA; aggiornaConferma(); });
  }

  /* ---------- Avvio ---------- */
  var q = +new URLSearchParams(location.search).get("ora"); if (q) oraScelta = q;
  disegnaCarrello();
  C.suCambio(function () { disegnaCarrello(); disegnaOrari(); });
  PL.pronto().then(function () {
    if (PL.modalita === "prova") $("[data-avviso-prova]").hidden = false;
    PL.suUtente(function (u) {
      $("[data-blocco-ospite]").hidden = !!u;
      $("[data-blocco-profilo]").hidden = !(u && !u.completo);
      $("[data-blocco-utente]").hidden = !(u && u.completo);
      if (u && u.completo) { $("[data-u-nome]").textContent = u.nome; $("[data-u-tel]").textContent = u.telefono; $("[data-u-email]").textContent = u.email; }
      aggiornaConferma();
    });
  });
  PL.disponibilita(function (p) { pub = p; disegnaOrari(); });
  setInterval(function () { if (pub !== undefined) disegnaOrari(); }, 60000);
})();
