/* =========================================================
   PIZZA LAMPO – Orari di ritiro dal forno (lato sito)
   Gli orari liberi NON si calcolano qui: li pubblica la cassa (pub/sito)
   con la sua Linea del forno. Qui si confrontano con il carrello.
   Ogni fascia pubblicata: [ora di ritiro, pizze tonde che ci stanno, famiglia sì/no, metro sì/no]
   ========================================================= */
(function () {
  "use strict";
  var NOMI_GIORNI = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
  var MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  var MAX_VECCHIO = 12 * 60000; // se la cassa non aggiorna da 12 minuti, gli ordini online si fermano

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ora(t) { var d = new Date(t); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function oggi0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }

  window.PL_FORNO = {
    ora: ora,
    euro: function (v) { return "€ " + (Math.round(v * 100) / 100).toFixed(2).replace(".", ","); },
    /* la cassa è accesa e accetta ordini? */
    attivo: function (pub) { return !!(pub && pub.aperto && pub.at && Date.now() - pub.at < MAX_VECCHIO && pub.giorni && pub.giorni.length); },
    /* cosa serve al forno per questo carrello */
    bisogno: function (righe, categoriaDi) {
      var b = { tonde: 0, fam: 0, metro: 0 }, forno = window.PIZZA_LAMPO_MENU.forno;
      righe.forEach(function (r) {
        var c = categoriaDi(r.n); if (forno.indexOf(c) === -1) return;
        if (/al metro|\bmetro\b/i.test(r.n)) b.metro += r.q;
        else if (/famiglia/i.test(r.n)) b.fam += r.q;
        else b.tonde += r.q;
      });
      return b;
    },
    /* si possono inviare ordini dal sito adesso? (dati.js → ordiniOnline, es. 17:00–22:30) */
    finestraOrdini: function () {
      var O = (window.PIZZA_LAMPO || {}).ordiniOnline; if (!O) return { aperta: true };
      var m = function (hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }, n = new Date(), mm = n.getHours() * 60 + n.getMinutes();
      return { aperta: mm >= m(O[0]) && mm <= m(O[1]), da: O[0], a: O[1] };
    },
    giorni: function (pub) {
      var o0 = oggi0();
      return (pub.giorni || []).map(function (g) {
        var d = new Date(g.d), diff = Math.round((g.d - o0) / 864e5);
        /* ogni fascia arriva come {t,n,f,m} (Firestore non accetta liste dentro liste); accetta anche il vecchio [t,n,f,m] */
        var s = (g.s || []).map(function (x) { return Array.isArray(x) ? x : [x.t, x.n, x.f, x.m]; });
        /* solo gli orari di ritiro del locale (dati.js → ritiro); se è null decide solo la cassa */
        var R = (window.PIZZA_LAMPO || {}).ritiro;
        if (R) { var m = function (hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }, da = m(R[0]), a = m(R[1]);
          s = s.filter(function (x) { var t = new Date(x[0]), mm = t.getHours() * 60 + t.getMinutes(); return mm >= da && mm <= a; }); }
        return { d: g.d, s: s, etichetta: diff === 0 ? "Oggi" : diff === 1 ? "Domani" : NOMI_GIORNI[d.getDay()], sotto: d.getDate() + " " + MESI[d.getMonth()] };
      }).filter(function (g) { return g.d >= o0; });
    },
    /* orari di un giorno per questo carrello */
    orari: function (giorno, b) {
      var adesso = Date.now();
      /* stesso anticipo della cassa (20 minuti tra adesso e il ritiro) */
      return giorno.s.filter(function (s) { return s[0] >= adesso + 20 * 60000; }).map(function (s) {
        /* stima: una famiglia vale circa 2 tonde, una metro circa 3; la cassa poi controlla con precisione */
        var ok = s[1] >= b.tonde + 2 * b.fam + 3 * b.metro && (!b.fam || s[2]) && (!b.metro || (s[3] && b.metro <= 1));
        var liberi = s[1];
        return { t: s[0], ora: ora(s[0]), liberi: liberi, ok: ok, livello: !ok ? "pieno" : liberi - (b.tonde + 2 * b.fam + 3 * b.metro) <= 2 ? "quasi" : "libero" };
      });
    }
  };
})();
