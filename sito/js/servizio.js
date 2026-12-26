/* =========================================================
   PIZZA LAMPO – Servizio account e ordini del sito
   ---------------------------------------------------------
   Il sito NON tocca mai i dati dell'app della pizzeria. Usa solo:
   - pub/sito         (lettura)  menu e orari liberi pubblicati dalla cassa
   - clienti/{uid}    (il cliente solo il suo) nome e telefono
   - webOrders/{id}   (il cliente crea e legge solo i suoi) richieste d'ordine
   La cassa legge webOrders, controlla e crea l'ordine vero (numero T..).

   Due motori, stessa interfaccia (window.PL):
   - Firebase, se js/firebase-config.js è compilato
   - Prova (tutto nel browser, con una "cassa finta" che accetta da sola)
   ========================================================= */
(function () {
  "use strict";
  var CFG = window.PIZZA_LAMPO_FIREBASE || {};
  var ascoltatori = [], utente = null;
  function avvisa(u) { utente = u; ascoltatori.forEach(function (cb) { try { cb(u); } catch (e) { console.warn(e); } }); }

  function errore(e) {
    var c = String((e && (e.code || e.message)) || e);
    var m = {
      "popup-closed-by-user": "Accesso annullato.",
      "cancelled-popup-request": "Accesso annullato.",
      "popup-blocked": "Il browser ha bloccato la finestra di Google: riprova.",
      "network-request-failed": "Manca internet. Controlla il collegamento e riprova.",
      "unauthorized-domain": "Questo indirizzo non è ancora autorizzato per l'accesso con Google.",
      "requires-recent-login": "Per sicurezza accedi di nuovo con Google e riprova.",
      "permission-denied": "Operazione non permessa.",
      "CHIUSO": "Gli ordini online sono chiusi in questo momento: chiamaci!",
      "PROFILO": "Completa nome e telefono prima di ordinare.",
      "ATTIVI": "Hai un ordine ancora in corso: potrai eliminare l'account dopo il ritiro."
    };
    for (var k in m) if (c.indexOf(k) !== -1) return m[k];
    return "Qualcosa non ha funzionato. Riprova o chiamaci.";
  }
  var ATTIVI = ["nuovo", "accettato", "in_forno", "pronto"];

  /* ============ MOTORE "PROVA": cassa finta nel browser ============ */
  function motoreProva() {
    var K = "pl_prova_v2", MENU = window.PIZZA_LAMPO_MENU, FORNO = MENU.forno;
    function db() { var d; try { d = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { d = {}; } d.clienti = d.clienti || {}; d.ordini = d.ordini || {}; d.n = d.n || 0; return d; }
    function salva(d) { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
    function profilo(d) { var u = d.clienti[d.sessione]; return u ? { uid: d.sessione, email: u.email, nome: u.nome, telefono: u.tel || "", marketing: vale(u, "marketing", "mktAt"), marketingTel: vale(u, "mktTel", "mktTelAt"), completo: !!(u.nome && u.tel && u.privacyAt), foto: "" } : null; }
    function categoria(n) { var r = ""; MENU.categorie.forEach(function (c) { c.voci.forEach(function (v) { if (v.n === n) r = c.id; }); }); return r; }

    /* la cassa finta pubblica orari ogni 15 minuti, 19:15–22:30, 10 pizze per fascia (12 meno il margine) */
    function pub() {
      var d = db(), giorni = [];
      for (var g = 0; g < 2; g++) {
        var d0 = new Date(); d0.setHours(0, 0, 0, 0); d0.setDate(d0.getDate() + g);
        if (d0.getDay() === 1) { giorni.push({ d: d0.getTime(), s: [] }); continue; } // lunedì chiuso
        var s = [];
        for (var m = 19 * 60 + 15; m <= 22 * 60 + 30; m += 15) {
          var t = d0.getTime() + m * 60000;
          if (t < Date.now() + 20 * 60000) continue;
          var usate = 0;
          Object.keys(d.ordini).forEach(function (k) {
            var o = d.ordini[k]; if (o.due !== t || ["rifiutato", "annullato"].indexOf(o.stato) !== -1) return;
            o.righe.forEach(function (r) { if (FORNO.indexOf(categoria(r.n)) !== -1) usate += r.q * (/metro/i.test(r.n) ? 4 : /famiglia/i.test(r.n) ? 2 : 1); });
          });
          var lib = Math.max(0, 10 - usate);
          s.push([t, lib, lib >= 2 ? 1 : 0, lib >= 4 ? 1 : 0]);
        }
        giorni.push({ d: d0.getTime(), s: s });
      }
      var menu = [], PIZZE = ["speciali", "rosse", "bianche", "focacce", "calzoni", "focu"];
      MENU.categorie.forEach(function (c) { c.voci.forEach(function (v) {
        var k = v.md === "parti" ? "formato" : PIZZE.indexOf(c.id) !== -1 ? "pizza" : "altro";
        var ing = String(v.i || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
        menu.push(Object.assign({ c: c.id, k: k, fx: 0, ip: k === "pizza" ? ing.map(function (x) { return /pomodoro|mozzarella|fiordilatte|origano|basilico|olio/i.test(x) ? 0.5 : 1.5; }) : [] }, v));
      }); });
      /* in prova: qualche ingrediente da aggiungere e gli impasti, come quelli del chiosco */
      var ex = ["Bufala", "Cipolla", "Funghi", "Nduja", "Olive", "Patatine", "Prosciutto cotto", "Rucola", "Salame piccante", "Salsiccia", "Wurstel"].map(function (n, i) { return { n: n, p: i % 3 ? 1.5 : 1, m: i > 6 ? 1 : 0 }; });
      var diet = [{ k: "sg", n: "Impasto senza glutine", p: 2, note: "Prepariamo dove usiamo farina di grano: possono esserci tracce di glutine." }, { k: "in", n: "Impasto integrale", p: 1, note: "Contiene comunque glutine." }, { k: "bb", n: "Pizza baby", p: -1, note: "Più piccola, per i bambini." }];
      return { v: 2, aperto: true, at: Date.now(), slot: 15, menu: menu, ex: ex, diet: diet, less: 1, giorni: giorni };
    }
    function cassaFinta() {
      var d = db(), cambiato = false;
      Object.keys(d.ordini).forEach(function (k) {
        var o = d.ordini[k];
        if (o.stato === "nuovo" && Date.now() - o.at > 1500) {
          d.n = d.n >= 99 ? 1 : d.n + 1; o.stato = "accettato"; o.num = "T" + d.n; cambiato = true;
        }
      });
      if (cambiato) salva(d);
    }
    setInterval(cassaFinta, 700);
    var ritardo = function (v) { return new Promise(function (r) { setTimeout(function () { r(v); }, 300); }); };

    return {
      modalita: "prova",
      avvia: function () { avvisa(profilo(db())); return Promise.resolve(); },
      accedi: function (tipo) {
        var d = db(), uid = "prova-" + (d.ospite || (d.ospite = Date.now().toString(36)));
        d.clienti[uid] = d.clienti[uid] || { email: "cliente.prova@gmail.com", nome: "Cliente di prova" };
        d.sessione = uid; salva(d); avvisa(profilo(d)); return ritardo(true);
      },
      esci: function () { var d = db(); delete d.sessione; salva(d); avvisa(null); return Promise.resolve(); },
      salvaProfilo: function (x) {
        var d = db(), u = d.clienti[d.sessione]; if (!u) return Promise.reject("permission-denied");
        u.nome = x.nome.trim(); u.tel = x.telefono.trim(); Object.assign(u, consensi(u, x)); u.privacyAt = u.privacyAt || Date.now();
        salva(d); avvisa(profilo(d)); return ritardo(true);
      },
      disponibilita: function (cb) { var f = function () { cb(pub()); }; f(); var t = setInterval(f, 3000); return function () { clearInterval(t); }; },
      inviaOrdine: function (o) {
        var d = db(), u = d.clienti[d.sessione]; if (!u) return Promise.reject("permission-denied");
        var id = "w" + Date.now().toString(36);
        d.ordini[id] = Object.assign({}, o, { id: id, uid: d.sessione, nome: u.nome, tel: u.tel, email: u.email, stato: "nuovo", at: Date.now() });
        salva(d); return ritardo({ id: id });
      },
      annullaOrdine: function (id) {
        var d = db(), o = d.ordini[id]; if (!o) return Promise.reject("not-found");
        o.annulla = Date.now();
        if (o.stato === "nuovo" || o.stato === "accettato") { o.stato = "annullato"; o.annullaVisto = true; o.motivo = "Hai annullato l'ordine dal sito."; }
        else o.annullaNo = "La pizza è già in preparazione: chiamaci.";
        salva(d); return ritardo(true);
      },
      ascoltaOrdine: function (id, cb) { var f = function () { var o = db().ordini[id]; if (o) cb(o); }; f(); var t = setInterval(f, 800); return function () { clearInterval(t); }; },
      mieiOrdini: function () {
        var d = db(); return Promise.resolve(Object.keys(d.ordini).map(function (k) { return d.ordini[k]; }).filter(function (o) { return o.uid === d.sessione; }).sort(function (a, b) { return b.at - a.at; }));
      },
      esportaDati: function () { var d = db(); return this.mieiOrdini().then(function (o) { return { profilo: d.clienti[d.sessione], ordini: o }; }); },
      eliminaAccount: function () {
        var d = db();
        if (Object.keys(d.ordini).some(function (k) { var o = d.ordini[k]; return o.uid === d.sessione && ATTIVI.indexOf(o.stato) !== -1 && o.due > Date.now() - 3 * 3600000; })) return Promise.reject("ATTIVI");
        Object.keys(d.ordini).forEach(function (k) { if (d.ordini[k].uid === d.sessione) delete d.ordini[k]; });
        delete d.clienti[d.sessione]; delete d.sessione; salva(d); avvisa(null); return Promise.resolve(true);
      }
    };
  }

  /* consensi alle offerte: uno per canale, mai obbligatori. Si salva anche quando sono stati dati o tolti e per quale testo (prova del consenso, art. 7 GDPR) */
  var TESTO_CONSENSI = "2026-12-26", DURATA_CONSENSO = 730 * 864e5;
  /* il consenso vale 24 mesi: poi la casella torna vuota e si può rimettere */
  function vale(p, si, at) { var t = +p[at] || +p.creato || 0; return p[si] === true && (!t || Date.now() - t < DURATA_CONSENSO); }
  function consensi(prima, x) {
    var c = { marketing: !!x.marketing, mktTel: !!x.marketingTel };
    if (c.marketing !== vale(prima, "marketing", "mktAt")) { c.mktAt = Date.now(); c.mktV = TESTO_CONSENSI; }
    if (c.mktTel !== vale(prima, "mktTel", "mktTelAt")) { c.mktTelAt = Date.now(); c.mktV = TESTO_CONSENSI; }
    return c;
  }

  /* ============ MOTORE FIREBASE ============ */
  function motoreFirebase() {
    var base = "/js/fb/";   /* SDK ospitato sul sito: nessun collegamento a gstatic.com */
    var A, S, auth, fs, M = { modalita: "firebase" };
    function profilo(user) {
      if (!user) return Promise.resolve(null);
      return S.getDoc(S.doc(fs, "clienti", user.uid)).then(function (s) {
        var p = s.exists() ? s.data() : {};
        return { uid: user.uid, email: user.email, nome: p.nome || user.displayName || "", telefono: p.tel || "", marketing: vale(p, "marketing", "mktAt"), marketingTel: vale(p, "mktTel", "mktTelAt"), completo: !!(s.exists() && p.nome && p.tel), foto: user.photoURL || "" };
      }).catch(function () { return { uid: user.uid, email: user.email, nome: user.displayName || "", telefono: "", marketing: false, marketingTel: false, completo: false }; });
    }
    M.avvia = function () {
      return Promise.all(["app", "auth", "firestore"].map(function (n) { return import(base + "firebase-" + n + ".js"); })).then(function (m) {
        var app = m[0].initializeApp(CFG.firebaseConfig, "sito");
        A = m[1]; S = m[2]; auth = A.getAuth(app); fs = S.getFirestore(app);
        try { auth.languageCode = "it"; } catch (e) {}
        return A.getRedirectResult(auth).catch(function () {}).then(function () {
          return new Promise(function (ok) {
            var primo = true;
            A.onAuthStateChanged(auth, function (u) { profilo(u).then(function (p) { avvisa(p); if (primo) { primo = false; ok(); } }); });
          });
        });
      });
    };
    /* accesso del cliente: Google, Facebook o Apple (solo quelli attivi in firebase-config.js) */
    function fornitore(tipo) {
      if (tipo === "facebook") { var f = new A.FacebookAuthProvider(); f.addScope("email"); return f; }
      if (tipo === "apple") { var a = new A.OAuthProvider("apple.com"); a.addScope("email"); a.addScope("name"); a.setCustomParameters({ locale: "it_IT" }); return a; }
      var g = new A.GoogleAuthProvider(); g.setCustomParameters({ prompt: "select_account" }); return g;
    }
    function tipoDi(u) { var p = ((u && u.providerData) || []).map(function (x) { return x.providerId; }); return p.indexOf("apple.com") !== -1 ? "apple" : p.indexOf("facebook.com") !== -1 ? "facebook" : "google"; }
    M.accedi = function (tipo) {
      var prov = fornitore(tipo);
      return A.signInWithPopup(auth, prov).catch(function (e) {
        if (String(e && e.code).indexOf("popup-blocked") !== -1) return A.signInWithRedirect(auth, prov);
        throw e;
      });
    };
    M.esci = function () { return A.signOut(auth); };
    M.salvaProfilo = function (x) {
      var u = auth.currentUser; if (!u) return Promise.reject("permission-denied");
      var ref = S.doc(fs, "clienti", u.uid);
      return S.getDoc(ref).then(function (s) {
        var dati = { nome: x.nome.trim().slice(0, 60), tel: x.telefono.trim().slice(0, 20), email: u.email || "" };
        Object.assign(dati, consensi(s.exists() ? s.data() : {}, x));
        if (!s.exists()) { dati.privacyAt = Date.now(); dati.creato = Date.now(); return S.setDoc(ref, dati); }
        return S.updateDoc(ref, dati);
      }).then(function () { return profilo(u); }).then(function (p) { avvisa(p); return true; });
    };
    /* menu e orari liberi: li legge il server del sito (/api/sito), così il visitatore non si collega a Google */
    M.disponibilita = function (cb) {
      var fermo = false, t = null, ultimo;
      function giro() {
        fetch("/api/sito", { cache: "no-store" }).then(function (r) { var h = Date.parse(r.headers.get("date") || ""); if (h && window.PL_FORNO && PL_FORNO.tara) PL_FORNO.tara(h); return r.ok ? r.json() : ultimo === undefined ? null : ultimo; })
          .catch(function () { return ultimo === undefined ? null : ultimo; })
          .then(function (d) { if (fermo) return; ultimo = d; cb(d); clearTimeout(t); t = setTimeout(giro, document.hidden ? 60000 : document.querySelector("[data-orari]") ? 5000 : 10000); });
      }
      /* quando il cliente torna sulla pagina, il forno si rilegge subito */
      function torna() { if (!document.hidden && !fermo) { clearTimeout(t); giro(); } }
      document.addEventListener("visibilitychange", torna);
      M.ricontrolla = function () { return new Promise(function (ok) { var cb0 = cb; cb = function (d) { cb = cb0; cb0(d); ok(d); }; clearTimeout(t); giro(); }); };
      giro();
      return function () { fermo = true; clearTimeout(t); document.removeEventListener("visibilitychange", torna); };
    };
    M.inviaOrdine = function (o) {
      var u = auth.currentUser, p = utente; if (!u) return Promise.reject("permission-denied");
      if (!p || !p.completo) return Promise.reject("PROFILO");
      return S.addDoc(S.collection(fs, "webOrders"), {
        uid: u.uid, nome: p.nome, tel: p.telefono, email: u.email || "",
        righe: o.righe, due: o.due, note: o.note || "", totaleStimato: o.totaleStimato || 0,
        stato: "nuovo", at: Date.now(), scade: S.Timestamp.fromDate(new Date(Date.now() + 730 * 864e5))
      }).then(function (r) { return { id: r.id }; });
    };
    /* il cliente chiede di annullare: la cassa decide (solo se la pizza non è ancora in preparazione) */
    M.annullaOrdine = function (id) { return S.updateDoc(S.doc(fs, "webOrders", id), { annulla: Date.now() }); };
    M.ascoltaOrdine = function (id, cb, no) { return S.onSnapshot(S.doc(fs, "webOrders", id), function (d) { if (d.exists()) cb(Object.assign({ id: d.id }, d.data())); else if (no) no(); }, function () { if (no) no(); }); };
    M.mieiOrdini = function () {
      var u = auth.currentUser; if (!u) return Promise.resolve([]);
      return S.getDocs(S.query(S.collection(fs, "webOrders"), S.where("uid", "==", u.uid))).then(function (q) {
        var l = []; q.forEach(function (d) { l.push(Object.assign({ id: d.id }, d.data())); });
        return l.sort(function (a, b) { return b.at - a.at; });
      });
    };
    M.esportaDati = function () {
      var u = auth.currentUser;
      return Promise.all([S.getDoc(S.doc(fs, "clienti", u.uid)), M.mieiOrdini()]).then(function (r) {
        return { profilo: r[0].exists() ? r[0].data() : null, ordini: r[1].map(function (o) { var x = Object.assign({}, o); delete x.scade; return x; }) };
      });
    };
    M.eliminaAccount = function () {
      var u = auth.currentUser; if (!u) return Promise.reject("permission-denied");
      return A.reauthenticateWithPopup(u, fornitore(tipoDi(u))).then(M.mieiOrdini).then(function (l) {
        if (l.some(function (o) { return ATTIVI.indexOf(o.stato) !== -1 && o.due > Date.now() - 3 * 3600000; })) throw "ATTIVI";
        var b = S.writeBatch(fs);
        l.forEach(function (o) { b.delete(S.doc(fs, "webOrders", o.id)); });
        b.delete(S.doc(fs, "clienti", u.uid));
        return b.commit();
      }).then(function () { return A.deleteUser(u); }).then(function () { avvisa(null); return true; });
    };
    return M;
  }

  var motore = CFG.firebaseConfig ? motoreFirebase() : motoreProva(), avvio = null;
  window.PL = {
    modalita: motore.modalita,
    pronto: function () { if (!avvio) avvio = motore.avvia(); return avvio; },
    utente: function () { return utente; },
    suUtente: function (cb) { ascoltatori.push(cb); cb(utente); },
    errore: errore
  };
  ["accedi", "esci", "salvaProfilo", "inviaOrdine", "annullaOrdine", "mieiOrdini", "esportaDati", "eliminaAccount"].forEach(function (n) {
    window.PL[n] = function () { var a = arguments; return window.PL.pronto().then(function () { return motore[n].apply(motore, a); }); };
  });
  window.PL.ascoltaOrdine = function (id, cb, no) {
    var stop = null, fermo = false;
    window.PL.pronto().then(function () { if (!fermo) stop = motore.ascoltaOrdine(id, cb, no); });
    return function () { fermo = true; if (stop) stop(); };
  };
  /* modulo «nome, email, telefono» del primo accesso: lo stesso nella pagina account e dentro l'ordine */
  window.PL.moduloDati = function (form, fatto) {
    var es = form.querySelector(".modulo__esito"), bt = form.querySelector("button[type=submit]");
    function no(t, campo) { es.className = "modulo__esito errore"; es.textContent = t; if (campo) campo.focus(); }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault(); es.textContent = "";
      if (!form.nome.value.trim()) return no("Scrivi nome e cognome.", form.nome);
      if (!/^[+0-9 ]{6,20}$/.test(form.telefono.value.trim())) return no("Scrivi un numero di telefono valido.", form.telefono);
      if (!form.privacy.checked) return no("Per ordinare serve aver letto l'informativa privacy.", form.privacy);
      bt.disabled = true;
      window.PL.salvaProfilo({ nome: form.nome.value, telefono: form.telefono.value, marketing: form.marketing.checked, marketingTel: form.marketingTel.checked })
        .then(function () { if (fatto) fatto(); }).catch(function (x) { no(errore(x)); }).finally(function () { bt.disabled = false; });
    });
    return function (u) {   // riempie i campi senza cancellare quello che il cliente ha già scritto
      if (!form.nome.value) form.nome.value = u.nome || "";
      if (!form.telefono.value) form.telefono.value = u.telefono || "";
      form.querySelector("[data-email-google]").value = u.email || "";
    };
  };
  window.PL.accediGoogle = function () { return window.PL.accedi("google"); };
  window.PL.accessi = (CFG.accessi && CFG.accessi.length ? CFG.accessi : ["google"]);
  /* non serve avviare Firebase per leggere menu e orari */
  window.PL.disponibilita = function (cb) { return motore.disponibilita(cb); };
  /* rilegge subito il forno (prima di inviare); nella prova non serve */
  window.PL.ricontrolla = function () { return motore.ricontrolla ? motore.ricontrolla() : Promise.resolve(); };
})();
