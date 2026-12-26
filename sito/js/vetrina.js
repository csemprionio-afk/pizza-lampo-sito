/* =========================================================
   PIZZA LAMPO – Vetrina delle pizze (in cima al menu)
   Una pizza alla volta: nome, ingredienti, prezzo della cassa,
   Aggiungi e Ingredienti. Frecce, tastiera e scorrimento col dito.
   La pizza è disegnata dagli ingredienti (js/pizza-disegno.js).
   ========================================================= */
(function () {
  "use strict";
  var box = document.querySelector("[data-vetrina]");
  var C = window.PL_CARRELLO, P = window.PL_PIZZA, F = window.PL_FORNO, M = window.PIZZA_LAMPO_MENU;
  if (!box || !C || !P || !F || !M) return;

  var TIPI = [["speciali", "Speciali Lampo"], ["base", "Base"], ["rosse", "Rosse"], ["bianche", "Bianche"], ["focacce", "Focacce"], ["calzoni", "Calzoni"], ["focu", "Sotto lu focu"], ["dolci", "Dolci"]];
  var ALL = M.allergeni || {};
  var poco = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s) { return box.querySelector(s); };
  var tele = [$("[data-vt-c1]"), $("[data-vt-c2]")], attiva = 0;
  var stato = { tipo: "speciali", i: 0 };

  /* le novità (Lampo d'oro e Lampo arancione) vengono per prime; l'ordine non cambia quando arrivano le foto della cassa */
  function pizze(tipo) {
    var l = C.elenco().filter(function (v) { return v.c === tipo && v.md !== "parti"; });
    var nov = P.novita || P.fotoDi;
    return l.filter(function (v) { return nov(v.n); }).concat(l.filter(function (v) { return !nov(v.n); }));
  }
  function corrente() { var l = pizze(stato.tipo); if (!l.length) return null; stato.i = (stato.i + l.length) % l.length; return l[stato.i]; }
  function due(n) { return (n < 10 ? "0" : "") + n; }
  function nomeTipo(t) { for (var i = 0; i < TIPI.length; i++) if (TIPI[i][0] === t) return TIPI[i][1]; return ""; }

  /* --- tipi di pizza --- */
  var barra = $("[data-vt-cat]");
  /* i pulsanti sono già nella pagina (niente salti al caricamento); se ne manca uno lo crea */
  TIPI.forEach(function (t) {
    var b = barra.querySelector('[data-tipo="' + t[0] + '"]');
    if (!pizze(t[0]).length) { if (b) b.hidden = true; return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "vetrina__tipo-btn"; b.textContent = t[1]; b.setAttribute("data-tipo", t[0]); barra.appendChild(b); }
    b.setAttribute("aria-pressed", t[0] === stato.tipo);
    b.addEventListener("click", function () { if (stato.tipo === t[0]) return; stato.tipo = t[0]; stato.i = 0; segnaTipo(); mostra(1); });
  });
  function segnaTipo() { barra.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tipo") === stato.tipo); }); }

  /* --- testo e prezzi --- */
  var bAgg = $("[data-vt-aggiungi]"), bIng = $("[data-vt-ing-btn]");
  function scrivi(v) {
    var l = pizze(stato.tipo);
    $("[data-vt-tipo]").textContent = nomeTipo(stato.tipo);
    $("[data-vt-pos]").textContent = due(stato.i + 1) + " / " + due(l.length);
    $("[data-vt-nome]").textContent = v.n;
    $("[data-vt-ing]").textContent = v.i || "";
    var nota = $("[data-vt-nota]"); if (nota) nota.textContent = P.fotoDi(v.n) || (P.composta && P.composta(v)) ? "Immagine illustrativa, in parte creata con IA" : "Disegno illustrativo";
    $("[data-vt-all]").textContent = "Allergeni: " + ((v.a || []).map(function (x) { return ALL[x]; }).filter(Boolean).join(", ") || "nessuno dei 14 principali");
    prezzi(v);
  }
  function prezzi(v) {
    v = v || corrente(); if (!v) return;
    $("[data-vt-prezzo]").textContent = v.ok ? F.euro(v.p) : "Non disponibile oggi";
    bAgg.setAttribute("data-aggiungi", v.n);
    bAgg.disabled = !v.ok;
    bAgg.setAttribute("aria-label", "Aggiungi " + v.n + " al carrello");
    /* resta al suo posto anche quando non serve, così la pagina non salta */
    var puo = v.ok && C.puoModificare(v.n);
    bIng.classList.toggle("vetrina__spento", !puo); bIng.disabled = !puo; bIng.setAttribute("aria-hidden", !puo);
    bIng.setAttribute("aria-label", "Scegli gli ingredienti della " + v.n);
  }

  /* --- pizza disegnata che gira entrando --- */
  function mostra(dir) {
    var v = corrente(); if (!v) return;
    scrivi(v);
    var nuova = tele[1 - attiva], vecchia = tele[attiva], src = P.fotoDi(v.n);
    box.classList.toggle("vetrina--foto", !!src);
    if (src) {
      /* foto vera: la pizza arriva a spicchi */
      nuova.__giro = (nuova.__giro || 0) + 1;
      var ctx = nuova.getContext("2d"); ctx.clearRect(0, 0, nuova.width, nuova.height);
      vecchia.className = !poco && dir ? "vetrina__pizza vetrina__pizza--su vetrina__pizza--esce-" + (dir > 0 ? "sx" : "dx") : "vetrina__pizza";
      nuova.className = "vetrina__pizza vetrina__pizza--su";
      attiva = 1 - attiva;
      var primo = $("[data-vt-primo]");
      P.foto(nuova, src, { anima: !primo || !!dir }).then(function () { if (primo) { primo.remove(); primo = null; } })
        .catch(function () { try { P.disegna(nuova, v, {}); } catch (e) {} });
      testoCambia(dir); prossima();
      return;
    }
    var pr = $("[data-vt-primo]"); if (pr) pr.remove();
    try { P.disegna(nuova, v, {}); } catch (e) { /* senza disegno resta il testo */ }
    if (poco || !dir) {
      vecchia.className = "vetrina__pizza"; nuova.className = "vetrina__pizza vetrina__pizza--su";
    } else {
      nuova.className = "vetrina__pizza vetrina__pizza--entra-" + (dir > 0 ? "dx" : "sx");
      vecchia.className = "vetrina__pizza vetrina__pizza--su vetrina__pizza--esce-" + (dir > 0 ? "sx" : "dx");
      void nuova.offsetWidth;
      nuova.className = "vetrina__pizza vetrina__pizza--su vetrina__pizza--arriva";
    }
    attiva = 1 - attiva;
    testoCambia(dir); prossima();
  }
  function testoCambia(dir) {
    var t = box.querySelector("[data-vt-testo]");
    t.classList.remove("vetrina__scheda--cambia");
    if (!poco && dir) { void box.offsetWidth; t.classList.add("vetrina__scheda--cambia"); }
  }
  /* la prossima pizza, piccola e sfocata, in attesa */
  function prossima() {
    var l = pizze(stato.tipo), dopo = l[(stato.i + 1) % l.length], piccola = $("[data-vt-dopo]");
    if (!piccola) return;
    if (!dopo || l.length < 2) { piccola.hidden = true; return; }
    var src = P.fotoDi(dopo.n), prima = l[(stato.i - 1 + l.length) % l.length];
    if (P.precarica && prima) P.precarica(P.fotoDi(prima.n));
    piccola.hidden = false;
    if (src) P.foto(piccola, src, { lato: 220 }).catch(function () { piccola.hidden = true; });
    else { try { P.disegna(piccola, dopo, {}, { lato: 220 }); } catch (e) { piccola.hidden = true; } }
  }
  function vai(d) { stato.i += d; mostra(d); }
  box.querySelectorAll("[data-vt-prec]").forEach(function (b) { b.addEventListener("click", function () { vai(-1); }); });
  box.querySelectorAll("[data-vt-succ]").forEach(function (b) { b.addEventListener("click", function () { vai(1); }); });
  bIng.addEventListener("click", function () { var v = corrente(); if (v) C.apriPizza(v.n); });

  /* tastiera: frecce sinistra/destra quando si è dentro la vetrina */
  box.addEventListener("keydown", function (e) {
    if (e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); vai(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); vai(-1); }
  });

  /* dito: scorri a destra o a sinistra sulla pizza; la pagina scorre normalmente in verticale */
  var palco = $("[data-vt-palco]"), x0 = null, y0 = 0;
  palco.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; x0 = e.clientX; y0 = e.clientY; });
  palco.addEventListener("pointerup", function (e) {
    if (x0 == null) return;
    var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) vai(dx < 0 ? 1 : -1);
  });
  palco.addEventListener("pointercancel", function () { x0 = null; });

  /* «Il tuo ordine»: compare quando una pizza entra nel carrello */
  var ok = $("[data-vt-ok]"), pezzi = C.pezzi(), timer;
  C.suCambio(function () {
    prezzi();
    var n = C.pezzi();
    if (n > pezzi && ok) {
      ok.querySelector("[data-vt-ok-n]").textContent = n + (n === 1 ? " prodotto" : " prodotti");
      ok.querySelector("[data-vt-ok-tot]").textContent = F.euro(C.totale());
      ok.hidden = false; ok.classList.remove("vetrina__ordine--via");
      clearTimeout(timer); timer = setTimeout(function () { ok.classList.add("vetrina__ordine--via"); setTimeout(function () { ok.hidden = true; }, 350); }, 4500);
    }
    pezzi = n;
  });

  /* ridisegna se cambia la grandezza dello schermo */
  var largo = window.innerWidth;
  window.addEventListener("resize", function () {
    if (Math.abs(window.innerWidth - largo) < 40) return; largo = window.innerWidth;
    var v = corrente(); if (!v) return;
    var src = P.fotoDi(v.n);
    if (src) P.foto(tele[attiva], src, {}).catch(function () {}); else try { P.disegna(tele[attiva], v, {}); } catch (e) {}
  });

  box.classList.add("vetrina--pronta");
  mostra(0);

  /* v19: le foto delle pizze messe nella cassa. Se non arrivano, restano i disegni (nessun errore). */
  if (P.impostaFotoCassa && window.fetch) {
    window.PL_FOTO_CASSA = fetch("/api/foto-pizze", { headers: { "Accept": "application/json" } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (l) {
        if (!Array.isArray(l) || !P.impostaFotoCassa(l)) return;
        var v = corrente(), cv = tele[attiva], src = v && P.fotoDi(v.n);
        if (src && !P.novita(v.n)) {
          /* la pizza che si sta guardando diventa la foto vera, a spicchi */
          box.classList.add("vetrina--foto");
          var nota = $("[data-vt-nota]"); if (nota) nota.textContent = "Immagine illustrativa, in parte creata con IA";
          P.foto(cv, src, { anima: true }).catch(function () { try { P.disegna(cv, v, {}); } catch (e) {} });
        }
        prossima();
      })
      .catch(function () {});
  }
})();
