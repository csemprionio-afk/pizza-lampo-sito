/* =========================================================
   PIZZA LAMPO – Area cliente: accesso con Google, dati, ordini, privacy
   ========================================================= */
(function () {
  "use strict";
  var pagina = document.querySelector("[data-pagina-account]");
  if (!pagina) return;
  var PL = window.PL, F = window.PL_FORNO, C = window.PL_CARRELLO;
  var $ = function (s) { return pagina.querySelector(s); };
  var vai = new URLSearchParams(location.search).get("vai");
  var STATI = { nuovo: "In attesa di conferma", accettato: "Confermato", in_forno: "In forno", pronto: "Pronto", ritirato: "Ritirato", annullato: "Annullato", rifiutato: "Non accettato" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function esito(el, t, ok) { el.className = "modulo__esito " + (ok ? "ok" : "errore"); el.textContent = t; }
  function avviso(t) { var p = document.createElement("p"); p.className = "avviso"; p.setAttribute("role", "status"); p.textContent = t; pagina.prepend(p); }

  /* ---------- Accesso con Google ---------- */
  document.querySelectorAll("[data-accedi]").forEach(function (b) {
    var tipo = b.getAttribute("data-accedi");
    if (tipo !== "google" && (PL.accessi || []).indexOf(tipo) === -1) return;   /* Facebook e Apple si vedono solo se attivi */
    b.hidden = false;
    b.addEventListener("click", function () {
      var e = $("[data-esito-google]"); b.disabled = true; e.textContent = "";
      PL.accedi(tipo).catch(function (x) { esito(e, PL.errore(x)); }).finally(function () { b.disabled = false; });
    });
  });

  /* ---------- Primo accesso: nome e telefono ---------- */
  var comp = $('[data-modulo="completa"]');
  var riempi = PL.moduloDati(comp, function () { if (vai === "ordina") location.href = "ordina.html"; });
  /* dopo l'accesso la pagina cambia: si riporta in alto la parte nuova, solo se è fuori vista */
  function inVista(el) { var y = el.getBoundingClientRect().top; if (y < 70 || y > window.innerHeight * .55) el.scrollIntoView({ block: "start" }); }

  /* ---------- I miei ordini ---------- */
  var VIVI = ["nuovo", "accettato", "in_forno", "pronto"], timer = 0, prima = "";
  function caricaOrdini() {
    var box = $("[data-lista-ordini]"); clearTimeout(timer);
    PL.mieiOrdini().then(function (l) {
      /* finché c'è un ordine in corso lo stato si aggiorna da solo; si ridisegna solo se è cambiato qualcosa */
      if (l.some(function (o) { return VIVI.indexOf(o.stato) !== -1 && o.due > Date.now() - 36e5; })) timer = setTimeout(function aspetta() { if (document.hidden) { timer = setTimeout(aspetta, 20000); return; } if (PL.utente()) caricaOrdini(); }, 20000);
      var firma = JSON.stringify(l.map(function (o) { return [o.id, o.stato, o.due, o.num, o.totale, o.annulla, o.annullaNo]; }));
      if (firma === prima) return; prima = firma;
      if (!l.length) { box.innerHTML = '<p>Non hai ancora ordinato. <a href="menu.html">Scegli dal menu</a>.</p>'; return; }
      box.innerHTML = l.map(function (o, i) {
        var d = new Date(o.due);
        return '<article class="ordine-scheda"><div class="ordine-scheda__testa"><strong>' + d.toLocaleDateString("it-IT", { day: "numeric", month: "short" }) + " · " + F.ora(o.due) + (o.num ? " · " + esc(o.num) : "") +
          '</strong><span class="etichetta-stato stato-' + esc(o.stato) + '">' + (STATI[o.stato] || esc(o.stato)) + "</span></div>" +
          "<ul>" + (o.righe || []).map(function (r) { return "<li>" + (+r.q || 0) + "× " + esc(r.n) + (function () { var m = (r.gusti || []).concat(C.modifiche ? C.modifiche(r) : []); return m.length ? " <small>(" + esc(m.join(", ")) + ")</small>" : ""; })() + "</li>"; }).join("") + "</ul>" +
          '<div class="ordine-scheda__piede"><span>' + F.euro(o.totale || o.totaleStimato || 0) + '</span><span class="azioni">' + (VIVI.indexOf(o.stato) !== -1 && o.due > Date.now() - 36e5 ? '<a class="link" href="ordina.html?ordine=' + encodeURIComponent(o.id) + '">Segui l\'ordine</a>' : "") + ((o.stato === "nuovo" || o.stato === "accettato") && !o.annulla ? '<button class="link link--rosso" type="button" data-annulla="' + esc(o.id) + '">Annulla</button>' : '') + '<button class="pulsante pulsante--contorno" type="button" data-ripeti="' + i + '">Ripeti ordine</button></span></div>' + (o.annullaNo ? '<p class="piccolo">' + esc(o.annullaNo) + '</p>' : o.annulla && o.stato !== "annullato" ? '<p class="piccolo">Richiesta di annullamento inviata…</p>' : "") + '</article>';
      }).join("");
      box.querySelectorAll("[data-annulla]").forEach(function (b) { b.addEventListener("click", function () {
        if (!confirm("Vuoi davvero annullare questo ordine?")) return;
        b.disabled = true;
        PL.annullaOrdine(b.getAttribute("data-annulla")).then(function () { b.outerHTML = '<span class="piccolo">Richiesta inviata…</span>'; setTimeout(caricaOrdini, 4000); }).catch(function (e) { b.disabled = false; alert(PL.errore(e)); });
      }); });
      box.querySelectorAll("[data-ripeti]").forEach(function (b) { b.addEventListener("click", function () { C.sostituisci(l[+b.getAttribute("data-ripeti")].righe || []); location.href = "ordina.html"; }); });
    }).catch(function () { if (!prima) box.innerHTML = "<p>Non riesco a caricare gli ordini. Riprova tra poco.</p>"; });
  }

  /* ---------- Dati ---------- */
  var prof = $('[data-modulo="profilo"]');
  prof.addEventListener("submit", function (ev) {
    ev.preventDefault(); var es = prof.querySelector(".modulo__esito");
    if (!prof.nome.value.trim() || !/^[+0-9 ]{6,20}$/.test(prof.telefono.value.trim())) return esito(es, "Servono nome e un telefono valido.");
    PL.salvaProfilo({ nome: prof.nome.value, telefono: prof.telefono.value, marketing: prof.marketing.checked, marketingTel: prof.marketingTel.checked })
      .then(function () { esito(es, "Dati salvati.", true); }).catch(function (x) { esito(es, PL.errore(x)); });
  });
  $("[data-esci]").addEventListener("click", function () { PL.esci(); });

  /* ---------- Privacy ---------- */
  $("[data-esporta]").addEventListener("click", function () {
    PL.esportaDati().then(function (d) {
      var t = JSON.stringify(d, null, 2);
      try { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "application/json" })); a.download = "pizza-lampo-i-miei-dati.json"; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
      var pre = $("[data-esportazione]"); pre.hidden = false; pre.textContent = t;
    });
  });
  var conf = $("[data-conferma-elimina]");
  $("[data-elimina]").addEventListener("click", function () { conf.hidden = false; });
  conf.querySelector("button").addEventListener("click", function () {
    var es = conf.querySelector(".modulo__esito");
    PL.eliminaAccount().then(function () { C.svuota(); avviso("Account eliminato con tutti i tuoi dati."); })
      .catch(function (x) { esito(es, PL.errore(x)); });
  });

  /* carrello già pieno: il pulsante principale riporta all'ordine */
  function carrello() {
    var n = C.pezzi(); $("[data-continua]").hidden = !n; $("[data-nuovo]").hidden = !!n;
    if (n) $("[data-continua-n]").textContent = "(" + n + ") ";
  }
  C.suCambio(carrello);

  /* ---------- Vista in base all'accesso ---------- */
  PL.pronto().then(function () {
    if (PL.modalita === "prova") $("[data-avviso-prova]").hidden = false;
    var gia;
    PL.suUtente(function (u) {
      $("[data-vista-ospite]").hidden = !!u;
      $("[data-vista-completa]").hidden = !(u && !u.completo);
      $("[data-vista-utente]").hidden = !(u && u.completo);
      if (gia !== undefined && gia !== (u ? u.uid + u.completo : "")) inVista(pagina);
      gia = u ? u.uid + u.completo : "";
      document.querySelectorAll("[data-link-account]").forEach(function (a) { a.classList.toggle("collegato", !!u); });
      if (!u) return;
      if (!u.completo) { riempi(u); return; }
      if (vai === "ordina") { location.href = "ordina.html"; return; }
      $("[data-u-nome]").textContent = u.nome.split(" ")[0];
      prof.nome.value = u.nome; prof.telefono.value = u.telefono; prof.marketing.checked = u.marketing; prof.marketingTel.checked = u.marketingTel;
      $("[data-u-email-campo]").value = u.email;
      prima = ""; caricaOrdini(); carrello();
    });
  }).catch(function () { avviso("Il servizio clienti non risponde. Riprova tra poco o chiamaci."); });
})();
