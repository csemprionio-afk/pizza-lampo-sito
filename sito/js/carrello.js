/* =========================================================
   PIZZA LAMPO – Carrello (menu.html e ordina.html)
   I prodotti si riconoscono per NOME, come nell'app della cassa.
   Prezzi, ingredienti, extra e impasti arrivano dalla cassa (/api/sito);
   se la cassa non è collegata si usa la copia in menu-dati.js.
   Il prezzo che vedi qui è una stima: quello vero lo calcola la cassa
   con le stesse regole del chiosco (ingredienti tolti, doppi, aggiunti).
   ========================================================= */
(function () {
  "use strict";
  var MENU = window.PIZZA_LAMPO_MENU, F = window.PL_FORNO;
  var CHIAVE = "pl_carrello_v2";
  var firmaMenu = "", VOCI = {}, vivo = false, EXTRA = [], DIETE = [], MENO = true;
  function norm(n) { return String(n || "").replace(/[’']/g, "'").trim().toLowerCase(); }
  /* Allergeni: valgono quelli della cassa. In più, se un ingrediente scritto li contiene di sicuro (es. «noci» = frutta a guscio)
     si aggiungono anche se in cassa qualcuno ha dimenticato la spunta. Non se ne toglie mai nessuno. */
  var ALLERGENI_CERTI = [
    [2, /gamber|scamp[io]/],
    [3, /\buov[oa]\b|maionese|salsa rosa/],
    [4, /tonno|acciug|\balici\b|salmone/],
    [5, /arachid/],
    [6, /\bsoia\b|nutella/],
    [7, /mozzarell|fior ?di ?latte|gorgonzola|parmigiano|pecorino|\bgrana\b|burrata|stracciatella|stracchino|scamorza|taleggio|ricotta|provola|formagg|\bcacio\b|nutella/],
    [8, /\bnoci\b|nocciol|pistacch|mandorl|nutella/],
    [9, /\bsedano\b/],
    [10, /senape/],
    [11, /sesamo/],
    [14, /cozz[ae]|vongol|calamar|\bpolpo\b/]
  ];
  function allergeni(v) {
    var testo = norm(v.n + ", " + (v.i || "")), a = (v.a || []).slice();
    ALLERGENI_CERTI.forEach(function (x) { if (a.indexOf(x[0]) === -1 && x[1].test(testo)) a.push(x[0]); });
    return a.sort(function (x, y) { return x - y; });
  }
  MENU.categorie.forEach(function (c) { c.voci.forEach(function (v) { VOCI[norm(v.n)] = Object.assign({ c: c.id, ok: true }, v, { a: allergeni(v) }); }); });

  function voce(n) { return VOCI[norm(n)]; }
  function leggi() { try { return JSON.parse(localStorage.getItem(CHIAVE)) || []; } catch (e) { return []; } }
  function scrivi(l, zitto) { try { localStorage.setItem(CHIAVE, JSON.stringify(l)); } catch (e) {} if (!zitto) avvisa(); }
  var ascoltatori = [];
  function avvisa() { ascoltatori.forEach(function (f) { f(); }); }
  var tondo = function (x) { return Math.round(x * 100) / 100; };
  var somma = function (l) { return l.reduce(function (t, x) { return t + (+x || 0); }, 0); };

  /* ingredienti di una pizza, come li divide la cassa */
  function ingredienti(v) { return String((v && v.i) || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean); }
  function prezzoIng(v, nome) { var i = ingredienti(v).indexOf(nome); return v.ip && i >= 0 ? +v.ip[i] || 0 : 1; }
  /* come la cassa (v102): togliere il pomodoro non abbassa il prezzo */
  function scontoTolto(v, nome) { return /^(pomodoro|salsa di pomodoro|passata di pomodoro)$/.test(String(nome).trim().toLowerCase()) ? 0 : Math.max(0, prezzoIng(v, nome)); }
  function extra(n) { return EXTRA.filter(function (e) { return e.n === n; })[0]; }
  function dieta(k) { return DIETE.filter(function (d) { return d.k === k; })[0]; }
  function modificabile(v) { return !!(v && vivo && v.k === "pizza" && !v.fx); }
  function dieteOk(v) {
    if (!v || !vivo || (v.k !== "pizza" && v.k !== "formato")) return [];
    var latte = v.k === "formato" || (v.a || []).indexOf(7) !== -1;
    return DIETE.filter(function (d) { return (d.k !== "sl" || latte) && (d.k !== "bb" || v.k === "pizza"); });
  }

  /* prezzo di un pezzo: stesse regole della cassa (v81: togliendo un ingrediente si scala il suo prezzo, mai sotto metà pizza) */
  function prezzoUnita(r) {
    var v = voce(r.n); if (!v) return 0;
    var diete = somma((r.k || []).map(function (k) { var d = dieta(k); return d ? d.p : 0; }));
    if (v.md === "parti") return tondo(v.p + (r.gusti || []).filter(function (x) { return x !== "Margherita"; }).length * (v.pp || 0) + diete);
    if (v.k !== "pizza") return tondo(v.p + diete);
    var meno = MENO ? Math.min(somma((r.t || []).map(function (x) { return scontoTolto(v, x); })), v.p / 2) : 0;
    return tondo(v.p - tondo(meno) + somma((r.d || []).map(function (x) { return prezzoIng(v, x); })) + somma((r.e || []).map(function (n) { var e = extra(n); return e ? e.p : 0; })) + diete);
  }
  function lista(x) { return Array.isArray(x) && x.length ? x.slice() : undefined; }
  function chiave(r) { return [norm(r.n), (r.gusti || []).join(","), (r.t || []).slice().sort().join(","), (r.d || []).slice().sort().join(","), (r.e || []).slice().sort().join(","), (r.k || []).slice().sort().join(",")].join("|"); }
  function pulita(r) { return { n: voce(r.n).n, q: r.q, gusti: lista(r.gusti), t: lista(r.t), d: lista(r.d), e: lista(r.e), k: lista(r.k), nota: r.nota }; }

  var C = window.PL_CARRELLO = {
    voce: voce,
    categoria: function (n) { var v = voce(n); return v ? v.c : ""; },
    righe: function () { return leggi().filter(function (r) { return voce(r.n); }); },
    nonDisponibili: function () { return C.righe().filter(function (r) { return !voce(r.n).ok; }); },
    /* m = { gusti, t (tolti), d (doppi), e (aggiunti), k (impasti) } */
    aggiungi: function (n, m, q) {
      m = Array.isArray(m) ? { gusti: m } : (m || {});
      var l = leggi(), nuova = pulita({ n: n, q: q || 1, gusti: m.gusti, t: m.t, d: m.d, e: m.e, k: m.k }), k = chiave(nuova);
      var es = l.filter(function (r) { return voce(r.n) && chiave(r) === k; })[0];
      if (es) es.q = Math.min(30, es.q + nuova.q); else l.push(nuova);
      scrivi(l);
    },
    rimuovi: function (i) { var l = leggi(); if (!l[i]) return; l.splice(i, 1); scrivi(l); },
    /* sostituisce una riga già nel carrello (tasto «Modifica»), tenendo la nota */
    cambiaRiga: function (i, m, q) {
      var l = leggi(); if (!l[i]) return;
      var nuova = pulita({ n: l[i].n, q: q || l[i].q, gusti: m.gusti || l[i].gusti, t: m.t, d: m.d, e: m.e, k: m.k, nota: l[i].nota });
      l[i] = nuova; scrivi(l);
    },
    puoModificare: function (n) { return modificabile(voce(n)); },
    /* tutti i prodotti, nell'ordine del menu (per la vetrina delle pizze) */
    elenco: function () { return Object.keys(VOCI).map(function (k) { return VOCI[k]; }); },
    cambia: function (i, d) { var l = leggi(); if (!l[i]) return; l[i].q = Math.min(30, l[i].q + d); if (l[i].q <= 0) l.splice(i, 1); scrivi(l); },
    nota: function (i, t) { var l = leggi(); if (l[i]) { l[i].nota = t.slice(0, 120); scrivi(l, true); } },
    togliNonDisponibili: function () { scrivi(leggi().filter(function (r) { return voce(r.n) && voce(r.n).ok; })); },
    svuota: function () { scrivi([]); },
    sostituisci: function (righe) { scrivi(righe.filter(function (r) { return voce(r.n); }).map(function (r) { return pulita(r); })); },
    totale: function () { return C.righe().reduce(function (s, r) { return s + prezzoUnita(r) * r.q; }, 0); },
    pezzi: function () { return C.righe().reduce(function (s, r) { return s + r.q; }, 0); },
    prezzoUnita: prezzoUnita,
    prezzoRiga: function (r) { return prezzoUnita(r) * r.q; },
    bisogno: function () { return F.bisogno(C.righe(), C.categoria, voce); },
    modifiche: function (r) {
      var out = [];
      (r.k || []).forEach(function (k) { var d = dieta(k); out.push(d ? d.n : k); });
      (r.t || []).forEach(function (x) { out.push("senza " + x); });
      (r.d || []).forEach(function (x) { out.push("doppio " + x); });
      (r.e || []).forEach(function (x) { out.push("+ " + x); });
      return out;
    },
    descriviRiga: function (r) {
      var v = voce(r.n), m = C.modifiche(r);
      if (r.gusti && r.gusti.length) m.unshift("Gusti: " + r.gusti.join(", "));
      return m.length ? m.join(" · ") : (v.i || "");
    },
    perOrdine: function () {
      return C.righe().map(function (r) {
        var o = { n: voce(r.n).n, q: r.q };
        ["gusti", "t", "d", "e", "k"].forEach(function (k) { if (r[k] && r[k].length) o[k] = r[k].slice(0, 30); });
        if (r.nota) o.nota = r.nota;
        return o;
      });
    },
    suCambio: function (f) { ascoltatori.push(f); },
    menuVivo: function () { return vivo; },
    /* ingredienti che la cassa permette di aggiungere: [{ n, p }] */
    aggiunte: function () { return EXTRA.map(function (e) { return { n: e.n, p: +e.p || 0 }; }); },
    /* menu vero della cassa: prezzi, disponibilità, ingredienti extra e impasti */
    applicaMenu: function (lista, pub) {
      if (!lista || !lista.length) return;
      /* il menu arriva ogni 10 secondi: se è uguale a prima non si ridisegna niente (la pagina non salta e chi scrive non perde il testo) */
      var firma = JSON.stringify([lista, pub && [pub.ex, pub.diet, pub.less, pub.v]]);
      if (firma === firmaMenu) return; firmaMenu = firma;
      var visti = {};
      lista.forEach(function (m) {
        /* un prodotto senza prezzo (0 €) non si può vendere online: non si mostra. I formati a gusti possono partire da 0 */
        if (!(+m.p > 0) && !m.md) return;
        var k = norm(m.n); visti[k] = true;
        var dati = { n: m.n, p: m.p, i: m.i, a: allergeni(m), md: m.md, pp: m.pp, gs: m.gs, k: m.k, fx: m.fx, ip: m.ip, ok: true };
        if (VOCI[k]) Object.assign(VOCI[k], dati);
        else VOCI[k] = Object.assign({ c: m.c, nuova: true }, dati);
      });
      Object.keys(VOCI).forEach(function (k) { if (!visti[k]) VOCI[k].ok = false; });
      if (pub) { EXTRA = pub.ex || []; DIETE = pub.diet || []; MENO = pub.less !== 0; }
      vivo = !!(pub && pub.v >= 2); aggiornaPagina(); avvisa();
    }
  };
  window.addEventListener("storage", function (e) { if (e.key === CHIAVE) avvisa(); });

  /* ---------- Pagina menu: prezzi aggiornati, prodotti tolti, prodotti nuovi ---------- */
  var ALL = MENU.allergeni;
  var I_PIU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function testoAllergeni(v) { return "Allergeni: " + ((v.a || []).map(function (x) { return ALL[x]; }).join(", ") || "nessuno dei 14 principali"); }
  function liVoce(v) {
    var li = document.createElement("li"); li.className = "voce"; li.setAttribute("data-testo", norm(v.n + " " + (v.i || "")));
    li.innerHTML = '<span class="voce__foto" aria-hidden="true"></span><div class="voce__info"><span class="voce__nome"></span><span class="voce__ingredienti"></span><span class="voce__allergeni"></span></div><span class="voce__prezzo"></span>' +
      '<button class="pulsante-aggiungi" type="button">' + I_PIU + '</button>';
    li.querySelector(".voce__nome").textContent = v.n; li.querySelector(".voce__foto").setAttribute("data-foto-voce", v.n);
    li.querySelector(".voce__ingredienti").textContent = v.i || "";
    li.querySelector(".voce__allergeni").textContent = testoAllergeni(v);
    var b = li.querySelector("button"); b.setAttribute("data-aggiungi", v.n); b.setAttribute("aria-label", "Aggiungi " + v.n + " al carrello"); collega(b);
    return li;
  }
  function aggiornaPagina() {
    Object.keys(VOCI).forEach(function (k) {
      var v = VOCI[k]; if (!v.nuova || v.messa) return;
      var l = document.querySelector("#" + v.c + " .voci"); if (!l) return;
      l.appendChild(liVoce(v)); v.messa = true;
    });
    document.querySelectorAll("[data-aggiungi]").forEach(function (b) {
      var v = voce(b.getAttribute("data-aggiungi")), li = b.closest(".voce"); if (!v || !li) return;
      li.classList.toggle("non-disponibile", !v.ok);
      b.disabled = !v.ok; if (!v.ok) b.setAttribute("aria-label", v.n + " non disponibile");
      var pr = li.querySelector(".voce__prezzo"); if (pr) pr.textContent = v.ok ? (v.md === "parti" ? "da " : "") + F.euro(v.p) : "Non disponibile";
      var ing = li.querySelector(".voce__ingredienti"); if (ing && v.i != null) ing.textContent = v.i;
      var al = li.querySelector(".voce__allergeni"); if (al && v.a) al.textContent = testoAllergeni(v);
      /* pulsante «Personalizza» per le pizze che si possono modificare */
      var pers = li.querySelector("[data-personalizza]");
      var puo = v.ok && (modificabile(v) || dieteOk(v).length) && v.md !== "parti";
      if (puo && !pers) {
        pers = document.createElement("button"); pers.type = "button"; pers.className = "voce__personalizza"; pers.setAttribute("data-personalizza", v.n);
        pers.textContent = modificabile(v) ? "Togli o aggiungi ingredienti" : "Scegli l'impasto";
        pers.addEventListener("click", function () { apriPizza(voce(pers.getAttribute("data-personalizza"))); });
        li.querySelector(".voce__info").appendChild(pers);
      } else if (!puo && pers) pers.remove();
    });
  }

  /* ---------- Barra del carrello ---------- */
  var barra = document.querySelector("[data-barra-carrello]");
  function aggiornaBarra() {
    if (!barra) return;
    var n = C.pezzi();
    barra.classList.toggle("visibile", n > 0); document.body.classList.toggle("carrello-pieno", n > 0);
    barra.querySelector("[data-pezzi]").textContent = n + (n === 1 ? " prodotto" : " prodotti");
    barra.querySelector("[data-totale]").textContent = F.euro(C.totale());
  }
  C.suCambio(aggiornaBarra); aggiornaBarra();

  /* ---------- Pulsanti + ---------- */
  var annuncio = document.querySelector("[data-annuncio-carrello]");
  function annuncia(t) { if (annuncio) { annuncio.textContent = ""; setTimeout(function () { annuncio.textContent = t; }, 30); } }
  C.annuncia = annuncia;
  function lampeggia(b) { if (!b) return; b.classList.remove("aggiunto"); void b.offsetWidth; b.classList.add("aggiunto"); }
  function collega(b) {
    b.addEventListener("click", function () {
      var v = voce(b.getAttribute("data-aggiungi")); if (!v || !v.ok) return;
      if (v.md === "parti") { apriGusti(v); return; }
      C.aggiungi(v.n);
      lampeggia(b);
      annuncia(v.n + " aggiunta al carrello");
    });
  }
  document.querySelectorAll("[data-aggiungi]").forEach(collega);

  /* ---------- Gusti per famiglia e al metro ---------- */
  var dlg = document.querySelector("[data-dialogo-gusti]");
  function apriGusti(v) {
    if (!dlg) return;
    var box = dlg.querySelector("[data-lista-gusti]"), scelti = [], diete = [], max = v.gs || 5;
    dlg.querySelector("[data-titolo-gusti]").textContent = v.n;
    dlg.querySelector("[data-max-gusti]").textContent = max;
    var possibili = Object.keys(VOCI).map(function (k) { return VOCI[k]; }).filter(function (x) { return x.ok && ["speciali", "rosse", "bianche"].indexOf(x.c) !== -1; });
    box.innerHTML = "";
    possibili.forEach(function (x) {
      var l = document.createElement("label"); l.className = "gusto";
      l.innerHTML = '<input type="checkbox"><span></span>'; l.querySelector("input").value = x.n; l.querySelector("span").textContent = x.n;
      box.appendChild(l);
    });
    var dbox = dlg.querySelector("[data-diete-gusti]");
    if (dbox) { dbox.innerHTML = ""; dbox.hidden = !dieteOk(v).length; dieteOk(v).forEach(function (d) { dbox.appendChild(chipDieta(d, diete, function () { agg(); })); }); }
    var prezzo = dlg.querySelector("[data-prezzo-gusti]");
    var agg = function () {
      prezzo.textContent = F.euro(prezzoUnita({ n: v.n, gusti: scelti, k: diete }));
      box.querySelectorAll("input").forEach(function (i) { i.disabled = !i.checked && scelti.length >= max; });
    };
    box.onchange = function (e) { var n = e.target.value; if (e.target.checked) scelti.push(n); else scelti = scelti.filter(function (s) { return s !== n; }); agg(); };
    dlg.querySelector("[data-conferma-gusti]").onclick = function () { C.aggiungi(v.n, { gusti: scelti.slice(), k: diete.slice() }); dlg.close(); annuncia(v.n + " aggiunta al carrello"); };
    agg();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  if (dlg) dlg.querySelectorAll("[data-chiudi]").forEach(function (b) { b.addEventListener("click", function () { dlg.close(); }); });

  /* ---------- Personalizza una pizza: togli, doppio, aggiungi, impasto ---------- */
  function chipDieta(d, scelte, dopo) {
    var b = document.createElement("button"); b.type = "button"; b.className = "chip";
    b.setAttribute("aria-pressed", scelte.indexOf(d.k) !== -1);
    b.innerHTML = "<span></span><em></em>";
    b.querySelector("span").textContent = d.k === "bb" ? "Pizza baby" : d.n;
    b.querySelector("em").textContent = d.p > 0 ? "+ " + F.euro(d.p) : d.p < 0 ? "− " + F.euro(-d.p) : "";
    if (d.note) b.title = d.note;
    b.addEventListener("click", function () {
      var i = scelte.indexOf(d.k);
      if (i !== -1) scelte.splice(i, 1);
      else { scelte.push(d.k); var opposto = d.k === "sg" ? "in" : d.k === "in" ? "sg" : ""; var j = scelte.indexOf(opposto); if (j !== -1) scelte.splice(j, 1); }
      b.parentNode.querySelectorAll(".chip").forEach(function (c, n) { c.setAttribute("aria-pressed", "false"); });
      Array.prototype.forEach.call(b.parentNode.children, function (c) { var k = c.getAttribute("data-k"); if (k) c.setAttribute("aria-pressed", scelte.indexOf(k) !== -1); });
      dopo();
    });
    b.setAttribute("data-k", d.k);
    return b;
  }
  var sheet = null;
  function creaSheet() {
    sheet = document.createElement("dialog"); sheet.className = "dialogo dialogo--pizza"; sheet.setAttribute("aria-labelledby", "titolo-pizza");
    sheet.innerHTML =
      '<div class="dialogo__corpo">' +
      '  <div class="pz-testa"><canvas class="pz-disegno" data-pz-disegno aria-hidden="true"></canvas><div><p class="occhiello">Personalizza</p><h2 id="titolo-pizza" data-pz-nome></h2><p class="pz-base" data-pz-base></p></div>' +
      '    <button type="button" class="pz-chiudi" data-pz-chiudi aria-label="Chiudi">×</button></div>' +
      '  <section data-pz-ing-wrap><h3>Ingredienti</h3><div class="pz-ing" data-pz-ing></div></section>' +
      '  <section data-pz-extra-wrap><h3>Aggiungi</h3><div class="pz-chips" data-pz-extra></div>' +
      '    <button type="button" class="link pz-altri" data-pz-altri></button><div class="pz-chips" data-pz-altri-lista hidden></div></section>' +
      '  <section data-pz-diete-wrap><h3>Impasto e mozzarella</h3><div class="pz-chips" data-pz-diete></div><p class="piccolo" data-pz-nota-dieta></p></section>' +
      '  <p class="piccolo pz-allergeni" data-pz-allergeni></p>' +
      '</div>' +
      '<div class="dialogo__piede pz-piede">' +
      '  <div class="passi-q"><button type="button" data-pz-meno aria-label="Uno in meno">−</button><span data-pz-q>1</span><button type="button" data-pz-piu aria-label="Uno in più">+</button></div>' +
      '  <button type="button" class="pulsante pulsante--rosso" data-pz-ok><span>Aggiungi</span><strong data-pz-prezzo></strong></button>' +
      '</div>';
    document.body.appendChild(sheet);
    sheet.querySelector("[data-pz-chiudi]").addEventListener("click", function () { sheet.close(); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });
  }
  function apriPizza(v, mod) {
    if (!v || !v.ok) return;
    if (!sheet) creaSheet();
    var $ = function (s) { return sheet.querySelector(s); };
    var stato = { liv: {}, e: [], k: [], q: 1, altri: false }, own = ingredienti(v), puo = modificabile(v);
    /* «Modifica» dal carrello: parte dalle scelte già fatte */
    if (mod && mod.r) {
      (mod.r.t || []).forEach(function (x) { stato.liv[x] = 0; });
      (mod.r.d || []).forEach(function (x) { stato.liv[x] = 2; });
      stato.e = (mod.r.e || []).slice(); stato.k = (mod.r.k || []).slice(); stato.q = mod.r.q || 1;
    }
    $("[data-pz-ok] span").textContent = mod ? "Salva modifiche" : "Aggiungi";
    $("[data-pz-nome]").textContent = v.n;
    $("[data-pz-base]").textContent = F.euro(v.p) + (v.i ? " · " + v.i : "");
    $("[data-pz-allergeni]").textContent = "Allergeni della pizza: " + ((v.a || []).map(function (x) { return ALL[x]; }).join(", ") || "nessuno dei 14 principali") + ". Gli ingredienti aggiunti possono portarne altri: per allergie scrivilo nelle note o chiamaci.";
    function riga() { var r = { n: v.n, t: [], d: [], e: stato.e.slice(), k: stato.k.slice() }; own.forEach(function (x) { if (stato.liv[x] === 0) r.t.push(x); if (stato.liv[x] === 2) r.d.push(x); }); return r; }
    var tela = $("[data-pz-disegno]");
    function prezzo() {
      var r = riga();
      $("[data-pz-prezzo]").textContent = F.euro(prezzoUnita(r) * stato.q); $("[data-pz-q]").textContent = stato.q;
      /* la pizza disegnata cambia con gli ingredienti scelti */
      if (window.PL_PIZZA && tela) { tela.hidden = false; try { window.PL_PIZZA.disegna(tela, v, r, { lato: 132 }); } catch (e) { tela.hidden = true; } }
    }
    /* ingredienti della pizza: Senza / Normale / Doppio */
    $("[data-pz-ing-wrap]").hidden = !puo || !own.length;
    var ib = $("[data-pz-ing]"); ib.innerHTML = "";
    if (puo) own.forEach(function (x) {
      var d = document.createElement("div"); d.className = "pz-riga";
      d.innerHTML = '<span></span><div class="tre" role="group"><button type="button" data-l="0">Senza</button><button type="button" data-l="1">Normale</button><button type="button" data-l="2">Doppio <em></em></button></div>';
      var liv0 = stato.liv[x] === undefined ? 1 : stato.liv[x];
      d.querySelectorAll("button").forEach(function (c) { c.setAttribute("aria-pressed", +c.getAttribute("data-l") === liv0); });
      d.querySelector("span").textContent = x;
      var p = prezzoIng(v, x); d.querySelector("em").textContent = p > 0 ? "+" + F.euro(p) : "";
      d.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        stato.liv[x] = +b.getAttribute("data-l");
        d.querySelectorAll("button").forEach(function (c) { c.setAttribute("aria-pressed", c === b); });
        prezzo();
      });
      ib.appendChild(d);
    });
    /* ingredienti da aggiungere (quelli in evidenza, poi «altri») */
    var miei = own.map(norm);
    var simile = function (n) { n = norm(n); return miei.some(function (o) { return o === n || o.indexOf(n) !== -1 || n.indexOf(o) !== -1; }); };
    var evid = EXTRA.filter(function (e) { return !e.m && !simile(e.n); }), altri = EXTRA.filter(function (e) { return e.m && miei.indexOf(norm(e.n)) === -1; });
    var ordina = function (a, b) { return a.n.localeCompare(b.n, "it", { sensitivity: "base" }); };
    function chipExtra(e) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", stato.e.indexOf(e.n) !== -1);
      b.innerHTML = "<span></span><em></em>"; b.querySelector("span").textContent = "+ " + e.n; b.querySelector("em").textContent = e.p > 0 ? F.euro(e.p) : "gratis";
      b.addEventListener("click", function () {
        var i = stato.e.indexOf(e.n);
        if (i !== -1) stato.e.splice(i, 1); else if (stato.e.length < 15) stato.e.push(e.n);
        b.setAttribute("aria-pressed", stato.e.indexOf(e.n) !== -1); prezzo();
      });
      return b;
    }
    $("[data-pz-extra-wrap]").hidden = !puo || !(evid.length + altri.length);
    var eb = $("[data-pz-extra]"), ab = $("[data-pz-altri-lista]"), al = $("[data-pz-altri]");
    eb.innerHTML = ""; ab.innerHTML = ""; ab.hidden = !altri.some(function (e) { return stato.e.indexOf(e.n) !== -1; });
    evid.sort(ordina).forEach(function (e) { eb.appendChild(chipExtra(e)); });
    altri.sort(ordina).forEach(function (e) { ab.appendChild(chipExtra(e)); });
    al.hidden = !altri.length; al.textContent = ab.hidden ? "+ Altri ingredienti (" + altri.length + ")" : "Nascondi gli altri ingredienti";
    al.onclick = function () { ab.hidden = !ab.hidden; al.textContent = ab.hidden ? "+ Altri ingredienti (" + altri.length + ")" : "Nascondi gli altri ingredienti"; };
    /* impasti */
    var dl = dieteOk(v), db = $("[data-pz-diete]"); db.innerHTML = "";
    $("[data-pz-diete-wrap]").hidden = !dl.length;
    dl.forEach(function (d) { db.appendChild(chipDieta(d, stato.k, function () { $("[data-pz-nota-dieta]").textContent = stato.k.map(function (k) { var x = dieta(k); return x ? x.note : ""; }).filter(Boolean).join(" "); prezzo(); })); });
    $("[data-pz-nota-dieta]").textContent = stato.k.map(function (k) { var x = dieta(k); return x ? x.note : ""; }).filter(Boolean).join(" ");
    $("[data-pz-meno]").onclick = function () { stato.q = Math.max(1, stato.q - 1); prezzo(); };
    $("[data-pz-piu]").onclick = function () { stato.q = Math.min(30, stato.q + 1); prezzo(); };
    $("[data-pz-ok]").onclick = function () {
      var r = riga();
      if (mod) { C.cambiaRiga(mod.i, r, stato.q); sheet.close(); annuncia(v.n + ": modifiche salvate"); return; }
      C.aggiungi(v.n, r, stato.q); sheet.close();
      annuncia(v.n + " aggiunta al carrello");
      lampeggia(document.querySelector('[data-aggiungi="' + (window.CSS && CSS.escape ? CSS.escape(v.n) : v.n) + '"]'));
    };
    prezzo();
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
  }
  C.apriPizza = function (n) { apriPizza(voce(n)); };
  C.modificaRiga = function (i) { var r = C.righe()[i]; if (r) apriPizza(voce(r.n), { i: i, r: r }); };

  /* ---------- Ricerca nel menu ---------- */
  var cerca = document.querySelector("[data-cerca-menu]");
  if (cerca) cerca.addEventListener("input", function () {
    var q = norm(cerca.value);
    document.querySelectorAll(".voce[data-testo]").forEach(function (li) { li.hidden = !!q && li.getAttribute("data-testo").indexOf(q) === -1; });
    document.querySelectorAll(".categoria").forEach(function (s) { s.hidden = !!q && !s.querySelector(".voce:not([hidden])"); });
  });

  /* ---------- Menu vero dalla cassa ---------- */
  if (window.PL && window.PL.disponibilita) {
    window.PL.disponibilita(function (pub) { if (pub && pub.menu) C.applicaMenu(pub.menu, pub); });
  }
})();
