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
  /* quello che il cliente ha già scelto resta anche se cambia pagina o ricarica (solo in questa scheda) */
  var MEM = "pl_ordine_v1";
  function ricorda() { try { sessionStorage.setItem(MEM, JSON.stringify({ t: oraScelta, note: $("[data-note]").value })); } catch (e) {} }
  function ricordato() { try { return JSON.parse(sessionStorage.getItem(MEM)) || {}; } catch (e) { return {}; } }
  /* scrive in pagina solo se è cambiato davvero: niente salti mentre si scorre, si tocca o si scrive */
  function metti(el, html) { if (el.__html === html) return false; el.__html = html; el.innerHTML = html; return true; }
  function vai(el) { if (el) el.scrollIntoView({ block: "start" }); }
  var pub, giornoScelto = null, oraScelta = 0, invio = false;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- 1. Carrello ---------- */
  function disegnaCarrello() {
    var righe = C.righe();
    $("[data-vuoto]").hidden = righe.length > 0;
    $("[data-blocco-totale]").hidden = !righe.length;
    var box = $("[data-righe]"), attivo = document.activeElement, campo = attivo && box.contains(attivo) ? attivo.getAttribute("data-nota") : null, dove = campo !== null ? attivo.selectionStart : 0;
    var nuovo = metti(box, righe.map(function (r, i) {
      var v = C.voce(r.n);
      return '<div class="riga-carrello' + (v.ok ? "" : " non-disponibile") + '">' +
        '<div class="riga-carrello__info"><strong>' + esc(v.n) + "</strong><small>" + (v.ok ? esc(C.descriviRiga(r)) : "Non disponibile oggi: toglilo per ordinare") + "</small>" +
        '<input class="riga-carrello__nota" type="text" maxlength="120" placeholder="Nota (es. senza cipolla)" value="' + esc(r.nota || "") + '" data-nota="' + i + '" aria-label="Nota per ' + esc(v.n) + '">' +
        '<div class="riga-carrello__azioni">' + (v.ok && C.puoModificare(r.n) ? '<button type="button" class="riga-azione" data-modifica="' + i + '">Modifica ingredienti</button>' : "") +
        '<button type="button" class="riga-azione riga-azione--elimina" data-elimina="' + i + '" aria-label="Elimina ' + esc(v.n) + ' dal carrello">Elimina</button></div></div>' +
        '<div class="quantita"><button type="button" data-meno="' + i + '" aria-label="Togli una ' + esc(v.n) + '">−</button><span>' + r.q + '</span><button type="button" data-piu="' + i + '" aria-label="Aggiungi una ' + esc(v.n) + '">+</button></div>' +
        '<span class="riga-carrello__prezzo">' + F.euro(C.prezzoRiga(r)) + "</span></div>";
    }).join(""));
    if (nuovo && campo !== null) { var c = box.querySelector('[data-nota="' + campo + '"]'); if (c) { c.focus({ preventScroll: true }); try { c.setSelectionRange(dove, dove); } catch (e) {} } }
    $("[data-totale-ordine]").textContent = F.euro(C.totale());
  }
  pagina.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.hasAttribute("data-meno")) C.cambia(+t.getAttribute("data-meno"), -1);
    if (t.hasAttribute("data-piu")) C.cambia(+t.getAttribute("data-piu"), 1);
    if (t.hasAttribute("data-elimina")) C.rimuovi(+t.getAttribute("data-elimina"));
    if (t.hasAttribute("data-modifica")) C.modificaRiga(+t.getAttribute("data-modifica"));
  });
  pagina.addEventListener("input", function (e) { if (e.target.id === "c-tel") aggiornaConferma(); if (e.target.hasAttribute("data-note")) ricorda(); if (e.target.hasAttribute("data-nota")) C.nota(+e.target.getAttribute("data-nota"), e.target.value); });

  /* ---------- Quando si può ordinare (in alto) ---------- */
  function disegnaQuando() {
    var s = F.situazione(pub, C.bisogno()), q = $("[data-quando]"), D = window.PIZZA_LAMPO || {}, O = D.ordiniOnline || ["17:00", "22:30"];
    q.setAttribute("data-fase", s.fase);
    metti($("[data-q-titolo]"), esc(s.titolo)); metti($("[data-q-testo]"), esc(s.testo));
    $("[data-q-chiama]").hidden = ["prima", "dopo", "spento", "pieno"].indexOf(s.fase) === -1;
    $("[data-q-inizio] b").textContent = O[0];
    /* primo e ultimo ritiro: quelli veri della cassa, se ci sono */
    var oggi = F.attivo(pub) ? F.giorni(pub).filter(function (g) { return g.diff === 0 && g.s.length; })[0] : null;
    if (oggi) $("[data-q-fine] b").textContent = F.ora(oggi.s[oggi.s.length - 1][0]);
    return s;
  }

  /* ---------- 2. Orari dal forno ---------- */
  var giorniVisti = [];
  function disegnaOrari() {
    var box = $("[data-orari]"), gbox = $("[data-giorni]"), info = $("[data-info-forno]"), s = disegnaQuando();
    var fermo = pub === undefined ? '<p class="nota-orari">Controllo il forno…</p>'
      : !F.finestraOrdini().aperta || !F.attivo(pub) ? '<p class="nota-orari chiuso"><strong>' + esc(s.titolo) + "</strong><br>" + esc(s.testo) + " Il carrello resta salvato.</p>" : "";
    if (fermo) { metti(gbox, ""); metti(info, ""); metti(box, fermo); return aggiornaConferma(); }
    var giorni = giorniVisti = F.giorni(pub), bis = C.bisogno();
    var scelto = giornoScelto && giorni.filter(function (g) { return g.d === giornoScelto.d; })[0];
    if (!scelto && oraScelta) scelto = giorni.filter(function (g) { return oraScelta >= g.d && oraScelta < g.d + 864e5; })[0];
    /* all'inizio si apre il primo giorno in cui c'è davvero posto (es. domani, se stasera è tardi) */
    if (!scelto) scelto = giorni.filter(function (g) { return F.orari(g, bis).some(function (o) { return o.ok; }); })[0];
    giornoScelto = scelto || giorni[0];
    metti(gbox, giorni.map(function (g, i) {
      var att = g.d === giornoScelto.d;
      return '<button type="button" role="tab" class="giorno' + (att ? " attivo" : "") + '" aria-selected="' + att + '" data-giorno="' + i + '"><strong>' + g.etichetta + "</strong><small>" + g.sotto + "</small></button>";
    }).join(""));
    /* il cliente vede che gli orari arrivano in diretta dal forno della cassa, e quando sono stati aggiornati */
    metti(info, '<span class="in-diretta" aria-hidden="true"></span><span>In diretta dal forno della pizzeria' + (pub.at ? " · aggiornato alle " + F.ora(pub.at) : "") + "</span>");
    var lista = F.orari(giornoScelto, bis);
    if (!lista.length) { metti(box, '<p class="nota-orari">' + (giornoScelto.diff === 0 ? "Per oggi non ci sono più orari: guarda domani." : "Nessun orario di ritiro per questo giorno.") + "</p>"); oraScelta = 0; return aggiornaConferma(); }
    if (oraScelta && !lista.some(function (o) { return o.t === oraScelta && o.ok; })) {
      /* l'orario scelto si è appena riempito (altri ordini o la cassa): lo diciamo, non lo togliamo in silenzio */
      var es = $("[data-esito]"); es.className = "modulo__esito errore";
      es.textContent = "Alle " + F.ora(oraScelta) + " non c'è più posto per questo ordine: scegli un altro orario.";
      oraScelta = 0; ricorda();
    }
    /* consigliato: il primo orario in cui il forno ha ancora spazio largo; se non c'è, il primo possibile */
    var possibili = lista.filter(function (o) { return o.ok; });
    var primo = possibili.filter(function (o) { return o.livello === "libero"; })[0] || possibili[0];
    var fuoco = box.contains(document.activeElement) ? document.activeElement.getAttribute("data-t") || document.activeElement.getAttribute("data-scegli") : null;
    var nuovo = metti(box, (primo ? '<p class="primo-libero">' + (oraScelta ? "Ritiri alle <strong>" + F.ora(oraScelta) + "</strong>" : "Consigliato: <strong>" + primo.ora + '</strong> <button type="button" class="link" data-scegli="' + primo.t + '">Scegli</button>') + "</p>"
      : '<p class="nota-orari">Per questo ordine il forno è pieno: ' + (giornoScelto.diff === 0 ? "prova domani o chiamaci." : "chiamaci.") + "</p>") +
      lista.map(function (o) {
        var etich = !o.ok ? "Pieno" : o.livello === "quasi" ? "Ultimi posti" : "Libero";
        return '<button type="button" class="ora ora--' + o.livello + (oraScelta === o.t ? " scelta" : "") + (primo && o.t === primo.t ? " ora--consigliata" : "") + '" data-t="' + o.t + '"' + (o.ok ? "" : " disabled") +
          ' aria-pressed="' + (oraScelta === o.t) + '" aria-label="Ritiro alle ' + o.ora + ", " + etich + '">' + o.ora + '<i class="ora__barra" data-occ="' + (o.ok ? Math.min(100, Math.round(o.liberi / (o.cap || 12) * 100)) : 100) + '"></i>' + (o.livello === "libero" && o.ok ? "" : "<small>" + (o.ok ? "Ultimi" : "Pieno") + "</small>") + "</button>";
      }).join("") + '<p class="legenda"><span class="l-libero"></span>libero <span class="l-quasi"></span>ultimi posti <span class="l-pieno"></span>pieno</p>');
    if (nuovo) {
      box.querySelectorAll(".ora__barra").forEach(function (i) { i.style.setProperty("--occ", i.getAttribute("data-occ") + "%"); });
      var f = fuoco && box.querySelector('[data-t="' + fuoco + '"]'); if (f) f.focus({ preventScroll: true });
    }
    aggiornaConferma();
  }
  /* un solo ascoltatore per tutti i pulsanti: un tocco vale sempre, anche mentre il forno si aggiorna */
  $("[data-giorni]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-giorno]"); if (!b) return;
    giornoScelto = giorniVisti[+b.getAttribute("data-giorno")]; oraScelta = 0; ricorda(); disegnaOrari();
  });
  $("[data-orari]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-t], [data-scegli]"); if (!b || b.disabled) return;
    oraScelta = +(b.getAttribute("data-t") || b.getAttribute("data-scegli")); $("[data-esito]").textContent = ""; ricorda(); disegnaOrari();
  });

  /* ---------- 3. Conferma ---------- */
  /* il pulsante in basso porta sempre al passo che manca; solo l'ultimo invia l'ordine */
  var prossimo = "";
  function aggiornaConferma() {
    var u = PL.utente(), n = C.pezzi(), nd = C.nonDisponibili().length, bt = $("[data-invia]"), t, scritta, s = F.situazione(pub, C.bisogno());
    if (!n) { prossimo = "menu"; t = "Il carrello è vuoto."; scritta = "Vai al menu"; }
    else if (nd) { prossimo = "carrello"; t = "Un prodotto oggi non c'è."; scritta = "Controlla il carrello"; }
    else if (["controllo", "prima", "dopo", "spento", "pieno"].indexOf(s.fase) !== -1) { prossimo = ""; t = s.fase === "prima" ? "Il carrello resta salvato" : s.titolo; scritta = s.fase === "prima" ? "Si apre alle " + F.finestraOrdini().da : s.fase === "controllo" ? "Un attimo…" : "Ora non si può ordinare"; }
    else if (!oraScelta) { prossimo = "orario"; t = "Passo 2: a che ora passi?"; scritta = "Scegli l'orario di ritiro"; }
    else {
      t = "Ritiro " + (giornoScelto && giornoScelto.diff === 0 ? "oggi" : giornoScelto ? giornoScelto.etichetta.toLowerCase() : "") + " alle " + F.ora(oraScelta) + " · " + F.euro(C.totale());
      if (!u) { prossimo = "accedi"; scritta = "Accedi con Google"; }
      else if (!u.completo) { prossimo = "dati"; scritta = $("#c-tel").value.trim() ? "Salva i dati" : "Scrivi il tuo telefono"; }
      else { prossimo = "invia"; scritta = INVIA; t += ", paghi al ritiro"; }
    }
    if (!invio) bt.textContent = scritta;
    bt.disabled = invio || !prossimo;
    $("[data-riepilogo]").textContent = t;
  }
  function accedi() {
    var e = $("[data-esito-accesso]"); e.textContent = "";
    ricorda();
    PL.accedi("google").then(function () { var u = PL.utente(); if (u && !u.completo) vai($("[data-blocco-profilo]").closest(".passo")); })
      .catch(function (x) { e.className = "modulo__esito errore"; e.textContent = PL.errore(x); vai(e.closest(".passo")); });
  }
  $("[data-accedi-qui]").addEventListener("click", accedi);
  var riempi = PL.moduloDati($('[data-modulo="completa"]'), function () { vai($("[data-blocco-utente]").closest(".passo")); });

  var fatto = document.querySelector("[data-fatto]");
  var lento = 0;
  function salvaConferma(o) {
    var d = window.PIZZA_LAMPO || {}, g = function (t) { return new Date(t).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); };
    var t = ["PIZZA LAMPO - CONFERMA D'ORDINE", "", "Numero di ritiro: " + (o.num || ""), "Ritiro: " + g(o.due) + " alle " + F.ora(o.due), "Ordine inviato: " + g(o.at || Date.now()) + (o.at ? " alle " + F.ora(o.at) : ""), "Cliente: " + (o.nome || ""), ""];
    (o.righe || []).forEach(function (r) { var m = (r.gusti || []).concat(C.modifiche ? C.modifiche(r) : []); t.push((+r.q || 1) + " x " + r.n + (m.length ? " (" + m.join(", ") + ")" : "") + (r.nota ? " - " + r.nota : "")); });
    if (o.note) t.push("Note: " + o.note);
    t.push("", "Totale: " + F.euro(o.totale != null ? o.totale : o.totaleStimato || 0) + ", IVA compresa. Si paga al ritiro.", "", "Venditore: Pizza Lampo, Via Mentana 32/A, 05100 Terni (TR), P.IVA 01735880559", "Telefono 0744 461582, email " + (d.email || ""), "", "Cibo preparato al momento: il recesso di 14 giorni non si applica (art. 59 Codice del consumo).", "Vale la garanzia legale di conformità.", "Condizioni di vendita: https://pizza-lampo.pages.dev/condizioni");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + t.join("\r\n")], { type: "text/plain;charset=utf-8" })); a.download = "ordine-pizza-lampo-" + (o.num || "conferma") + ".txt"; document.body.appendChild(a); a.click(); a.remove();
  }
  function mostraRisposta(o) {
    var f = function (s) { return fatto.querySelector(s); };
    var stati = ["nuovo", "accettato", "in_forno", "pronto", "ritirato"], idx = stati.indexOf(o.stato);
    var no = o.stato === "rifiutato" || o.stato === "annullato";
    fatto.querySelectorAll("[data-f-stati] li").forEach(function (li) { li.classList.toggle("fatto", stati.indexOf(li.getAttribute("data-stato")) <= idx); });
    f("[data-f-stati]").hidden = no;
    f("[data-f-nuovo]").hidden = o.stato !== "nuovo";
    /* se la cassa non risponde entro 45 secondi il cliente lo sa, con il numero da chiamare */
    clearTimeout(lento); f("[data-f-lento]").hidden = true;
    if (o.stato === "nuovo") lento = setTimeout(function () { f("[data-f-lento]").hidden = false; }, Math.max(0, 45000 - (o.at ? Math.max(0, F.adesso() - o.at) : 0)));
    f("[data-f-ok]").hidden = idx < 1;
    f("[data-f-no]").hidden = !no;
    if (idx >= 1) {
      f("[data-f-num]").textContent = o.num || "";
      f("[data-f-ora]").textContent = F.ora(o.due);
      f("[data-f-msg]").textContent = o.stato === "pronto" ? "La tua pizza è pronta: ti aspettiamo!" : o.stato === "ritirato" ? "Ritirato. Buon appetito!" : (o.totale != null ? "Paghi " + F.euro(o.totale) + " al ritiro." : "Paghi al ritiro.") + " In sala guarda lo schermo: ti chiamiamo con il numero " + (o.num || "") + ".";
    }
    /* conferma da conservare (art. 51, comma 7, Codice del consumo: supporto durevole) */
    var sv = f("[data-f-salva]"); if (sv) sv.onclick = function () { salvaConferma(o); };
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
    if (prossimo === "menu") { location.href = "menu.html"; return; }
    if (prossimo === "carrello") return vai($("#passo-1").closest(".passo"));
    if (prossimo === "orario") return vai($("#passo-2").closest(".passo"));
    if (prossimo === "accedi") return accedi();
    if (prossimo === "dati" && $("#c-tel").value.trim()) { $('[data-modulo="completa"] button[type=submit]').click(); return; }
    if (prossimo === "dati") { vai($("#passo-3").closest(".passo")); $("#c-tel").focus({ preventScroll: true }); return; }
    if (prossimo !== "invia" || invio) return;
    var esito = $("[data-esito]"); esito.textContent = "";
    if (navigator.onLine === false) { esito.className = "modulo__esito errore"; esito.textContent = "Manca internet: controlla il collegamento e riprova."; return; }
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
      if (!oraScelta || cambiato || manca) { invio = false; aggiornaConferma(); return; }
      $("[data-invia]").textContent = "Invio in corso…";
      invia(esito);
    });
  });
  function invia(esito) {
    /* rete lenta: l'ordine può ancora partire, quindi il cliente non deve rifarlo né chiudere */
    var piano = setTimeout(function () { esito.className = "modulo__esito errore"; esito.textContent = "La rete è lenta: non chiudere la pagina, l'ordine sta partendo."; }, 12000);
    PL.inviaOrdine({ righe: C.perOrdine(), due: oraScelta, note: $("[data-note]").value.trim().slice(0, 300), totaleStimato: Math.round(C.totale() * 100) / 100 }).then(function (r) {
      C.svuota(); try { sessionStorage.removeItem(MEM); } catch (e) {}
      /* l'indirizzo ricorda l'ordine: se il cliente ricarica la pagina ritrova numero e stato */
      try { history.replaceState(null, "", "ordina.html?ordine=" + encodeURIComponent(r.id)); } catch (e) {}
      segui(r.id);
    }).catch(function (e) {
      esito.className = "modulo__esito errore"; esito.textContent = PL.errore(e);
    }).finally(function () { clearTimeout(piano); invio = false; aggiornaConferma(); });
  }

  function segui(id) {
    pagina.hidden = true; fatto.hidden = false; fatto.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" });
    mostraRisposta({ stato: "nuovo" });
    PL.ascoltaOrdine(id, mostraRisposta, function () { clearTimeout(lento); fatto.hidden = true; pagina.hidden = false; });
  }

  /* ---------- Avvio ---------- */
  var par = new URLSearchParams(location.search), q = +par.get("ora"), mem = ricordato();
  oraScelta = q || +mem.t || 0; if (mem.note) $("[data-note]").value = mem.note;
  if (par.get("ordine")) PL.pronto().then(function () { if (PL.utente()) segui(par.get("ordine")); }).catch(function () {});
  disegnaCarrello();
  C.suCambio(function () { disegnaCarrello(); disegnaOrari(); });
  PL.pronto().then(function () {
    if (PL.modalita === "prova") $("[data-avviso-prova]").hidden = false;
    PL.suUtente(function (u) {
      $("[data-blocco-ospite]").hidden = !!u;
      $("[data-blocco-profilo]").hidden = !(u && !u.completo);
      $("[data-blocco-utente]").hidden = !(u && u.completo);
      if (u && !u.completo) riempi(u);
      if (u && u.completo) { $("[data-u-nome]").textContent = u.nome; $("[data-u-tel]").textContent = u.telefono; $("[data-u-email]").textContent = u.email; }
      aggiornaConferma();
    });
  });
  PL.disponibilita(function (p) { pub = p; disegnaOrari(); });
  setInterval(function () { if (pub !== undefined && !pagina.hidden) disegnaOrari(); }, 15000);
})();
