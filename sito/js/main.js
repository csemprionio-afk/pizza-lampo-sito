/* =========================================================
   PIZZA LAMPO – Script principale
   Menu mobile, animazioni, orari "aperto ora", modulo contatti.
   Normalmente non serve modificare questo file:
   i dati del locale sono in js/dati.js
   ========================================================= */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var D = window.PIZZA_LAMPO || {};

  /* ---------- Menu mobile ---------- */
  var corpo = document.body;
  var pulsanteMenu = document.querySelector(".pulsante-menu");
  if (pulsanteMenu) {
    var chiudi = function () {
      corpo.classList.remove("menu-aperto");
      pulsanteMenu.setAttribute("aria-expanded", "false");
      pulsanteMenu.setAttribute("aria-label", "Apri il menu");
    };
    pulsanteMenu.addEventListener("click", function () {
      var aperto = corpo.classList.toggle("menu-aperto");
      pulsanteMenu.setAttribute("aria-expanded", aperto ? "true" : "false");
      pulsanteMenu.setAttribute("aria-label", aperto ? "Chiudi il menu" : "Apri il menu");
    });
    document.querySelectorAll(".navigazione a").forEach(function (a) { a.addEventListener("click", chiudi); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
  }

  /* ---------- Ombra intestazione + barra mobile ---------- */
  var testa = document.querySelector(".intestazione");
  var barra = document.querySelector(".barra-mobile");
  var suScroll = function () {
    var y = window.scrollY;
    if (testa) testa.classList.toggle("con-ombra", y > 10);
    if (barra) barra.classList.toggle("visibile", y > 380);
  };
  window.addEventListener("scroll", suScroll, { passive: true });
  suScroll();

  /* ---------- Elementi che compaiono allo scorrimento ---------- */
  var daRivelare = document.querySelectorAll(".rivela");
  if ("IntersectionObserver" in window) {
    var osservatore = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (v.isIntersecting) { v.target.classList.add("visibile"); osservatore.unobserve(v.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    daRivelare.forEach(function (el) { osservatore.observe(el); });
  } else {
    daRivelare.forEach(function (el) { el.classList.add("visibile"); });
  }

  /* ---------- Telefono ed email da dati.js ---------- */
  document.querySelectorAll("[data-telefono]").forEach(function (el) {
    if (D.telefonoLink) el.setAttribute("href", "tel:" + D.telefonoLink);
    if (el.hasAttribute("data-mostra-numero") && D.telefono) el.textContent = D.telefono;
  });
  document.querySelectorAll("[data-email]").forEach(function (el) {
    if (D.email) {
      el.textContent = D.email;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + D.email);
      el.classList.remove("da-completare");
    }
  });

  /* ---------- Orari e stato "aperto ora" ---------- */
  var GIORNI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
  var NOMI = { lun: "Lunedì", mar: "Martedì", mer: "Mercoledì", gio: "Giovedì", ven: "Venerdì", sab: "Sabato", dom: "Domenica" };
  var ORDINE = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"];

  function oraRoma() {
    // Ora italiana anche se il visitatore è in un altro fuso
    try {
      var parti = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var g = {}; parti.forEach(function (p) { g[p.type] = p.value; });
      var mappa = { dom: 0, lun: 1, mar: 2, mer: 3, gio: 4, ven: 5, sab: 6 };
      return { giorno: mappa[g.weekday.slice(0, 3).toLowerCase()], minuti: parseInt(g.hour, 10) * 60 + parseInt(g.minute, 10) };
    } catch (e) {
      var d = new Date(); return { giorno: d.getDay(), minuti: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function min(s) { var p = s.split(":"); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); }
  function fasceTesto(f) { return f && f.length ? f.map(function (x) { return x[0] + "–" + x[1]; }).join(" · ") : "Chiuso"; }

  var adesso = oraRoma();
  var oggi = GIORNI[adesso.giorno];

  document.querySelectorAll("[data-stato-apertura]").forEach(function (el) {
    if (!D.orari) { el.textContent = "Orari in aggiornamento · chiamaci"; return; }
    var fasce = D.orari[oggi] || [];
    var aperto = fasce.some(function (f) {
      var a = min(f[0]), c = min(f[1]); if (c <= a) c += 1440;
      return adesso.minuti >= a && adesso.minuti < c;
    });
    el.setAttribute("data-stato", aperto ? "aperto" : "chiuso");
    if (aperto) {
      var fine = fasce.filter(function (f) { return adesso.minuti >= min(f[0]); }).pop();
      el.textContent = "Aperto ora · fino alle " + fine[1];
    } else {
      var prossima = fasce.filter(function (f) { return min(f[0]) > adesso.minuti; })[0];
      el.textContent = prossima ? "Chiuso · apre alle " + prossima[0] : "Chiuso ora";
    }
  });

  document.querySelectorAll("[data-tabella-orari]").forEach(function (tab) {
    if (!D.orari) {
      tab.innerHTML = '<tr><th scope="row">Orari</th><td class="da-completare">In aggiornamento</td></tr>';
      return;
    }
    tab.innerHTML = ORDINE.map(function (g) {
      return '<tr' + (g === oggi ? ' class="oggi"' : '') + '><th scope="row">' + NOMI[g] + (g === oggi ? " (oggi)" : "") + "</th><td>" + fasceTesto(D.orari[g]) + "</td></tr>";
    }).join("");
  });

  /* ---------- Menu: evidenzia la categoria visibile ---------- */
  var linkCategorie = document.querySelectorAll(".menu-categorie a");
  if (linkCategorie.length && "IntersectionObserver" in window) {
    var ossCat = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (v.isIntersecting) {
          linkCategorie.forEach(function (a) { a.classList.toggle("attiva", a.getAttribute("href") === "#" + v.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".categoria").forEach(function (c) { ossCat.observe(c); });
  }

  /* ---------- Mappa caricata solo su richiesta (privacy) ---------- */
  document.querySelectorAll("[data-carica-mappa]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = btn.closest(".mappa");
      var iframe = document.createElement("iframe");
      iframe.src = box.getAttribute("data-src");
      iframe.title = "Mappa di Pizza Lampo";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      box.innerHTML = ""; box.classList.add("mappa--caricata"); box.appendChild(iframe);
    });
  });

  /* ---------- Modulo contatti ---------- */
  var modulo = document.querySelector("[data-modulo-contatti]");
  if (modulo) {
    var esito = modulo.querySelector(".modulo__esito");
    var mostraErrore = function (campo, testo) {
      var id = campo.id + "-errore";
      var box = document.getElementById(id);
      if (!box) {
        box = document.createElement("span"); box.id = id; box.className = "errore-campo";
        var dopo = campo.type === "checkbox" ? campo.parentNode.querySelector("label") : campo;
        dopo.insertAdjacentElement("afterend", box);
      }
      box.textContent = testo;
      campo.setAttribute("aria-invalid", testo ? "true" : "false");
      if (testo) campo.setAttribute("aria-describedby", id);
    };
    modulo.querySelectorAll("input, textarea").forEach(function (c) {
      c.addEventListener(c.type === "checkbox" ? "change" : "input", function () { mostraErrore(c, ""); });
    });

    modulo.addEventListener("submit", function (e) {
      e.preventDefault();
      esito.className = "modulo__esito"; esito.textContent = "";
      var nome = modulo.nome, contatto = modulo.contatto, messaggio = modulo.messaggio, consenso = modulo.consenso;
      var ok = true;
      if (!nome.value.trim()) { mostraErrore(nome, "Scrivi il tuo nome"); ok = false; }
      if (!contatto.value.trim()) { mostraErrore(contatto, "Lascia un'email o un numero di telefono"); ok = false; }
      if (messaggio.value.trim().length < 5) { mostraErrore(messaggio, "Scrivi il messaggio"); ok = false; }
      if (!consenso.checked) { mostraErrore(consenso, "Serve il consenso per poterti rispondere"); ok = false; }
      if (!ok) { var primo = modulo.querySelector('[aria-invalid="true"]'); if (primo) primo.focus(); return; }
      if (modulo.sito && modulo.sito.value) return; // campo trappola per i robot

      var testo = "Nome: " + nome.value + "\nContatto: " + contatto.value + "\n\n" + messaggio.value;

      if (D.chiaveModulo) {
        var bottone = modulo.querySelector("button[type=submit]");
        bottone.disabled = true; esito.textContent = "Invio in corso…";
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ access_key: D.chiaveModulo, subject: "Messaggio dal sito Pizza Lampo", from_name: nome.value, contatto: contatto.value, message: messaggio.value })
        }).then(function (r) { return r.json(); }).then(function (r) {
          if (r.success) { modulo.reset(); esito.className = "modulo__esito ok"; esito.textContent = "Messaggio inviato. Ti rispondiamo appena possibile."; }
          else throw new Error();
        }).catch(function () {
          esito.className = "modulo__esito errore"; esito.textContent = "Invio non riuscito. Riprova oppure chiamaci.";
        }).finally(function () { bottone.disabled = false; });
      } else if (D.email) {
        window.location.href = "mailto:" + D.email + "?subject=" + encodeURIComponent("Messaggio dal sito Pizza Lampo") + "&body=" + encodeURIComponent(testo);
        esito.className = "modulo__esito ok"; esito.textContent = "Si sta aprendo la tua app email con il messaggio pronto.";
      } else {
        esito.className = "modulo__esito errore";
        esito.textContent = "Modulo non ancora attivo: per ora chiamaci al " + (D.telefono || "numero indicato") + ".";
      }
    });
  }

  /* ---------- Anno nel piè di pagina ---------- */
  document.querySelectorAll("[data-anno]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* v31 – «Recedere dal contratto qui»: prepara la dichiarazione nell'email del cliente, in copia a lui */
(function () {
  var f = document.querySelector("[data-recesso]"); if (!f) return;
  f.addEventListener("submit", function (ev) {
    ev.preventDefault(); var es = f.querySelector(".modulo__esito"), v = function (n) { return f.elements[n].value.trim(); };
    var manca = ["nome", "ordine", "prodotti", "email"].filter(function (n) { return !v(n); })[0];
    es.className = "modulo__esito errore";
    if (manca) { es.textContent = "Compila tutti i campi."; f.elements[manca].focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) { es.textContent = "Scrivi un'email valida."; f.elements.email.focus(); return; }
    var testo = "Dichiaro di recedere dal contratto di vendita dei seguenti prodotti: " + v("prodotti") + ".\n\nOrdine: " + v("ordine") + "\nNome: " + v("nome") + "\nEmail: " + v("email") + "\nData e ora: " + new Date().toLocaleString("it-IT");
    location.href = "mailto:" + window.PIZZA_LAMPO.email + "?cc=" + encodeURIComponent(v("email")) + "&subject=" + encodeURIComponent("Recesso dall'ordine " + v("ordine")) + "&body=" + encodeURIComponent(testo);
    es.className = "modulo__esito ok"; es.textContent = "Nella tua email premi invia per completare. Se non si apre, chiamaci allo 0744 461582.";
  });
})();
