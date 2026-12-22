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
  /* L'ora che conta è quella della pizzeria: sempre ora italiana, e corretta con il server
     se l'orologio del telefono del cliente è sbagliato (scarto = quanto è avanti o indietro). */
  var scarto = 0, FMT = null;
  try { FMT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); } catch (e) {}
  function adesso() { return Date.now() + scarto; }
  function roma(t) {
    var d = new Date(t), r = { a: d.getFullYear(), m: d.getMonth() + 1, g: d.getDate(), hh: d.getHours(), mm: d.getMinutes() };
    if (FMT && FMT.formatToParts) FMT.formatToParts(d).forEach(function (p) {
      if (p.type === "year") r.a = +p.value; else if (p.type === "month") r.m = +p.value; else if (p.type === "day") r.g = +p.value;
      else if (p.type === "hour") r.hh = +p.value % 24; else if (p.type === "minute") r.mm = +p.value;
    });
    return r;
  }
  function ora(t) { var r = roma(t); return pad(r.hh) + ":" + pad(r.mm); }
  function giornoN(t) { var r = roma(t); return Math.round(Date.UTC(r.a, r.m - 1, r.g) / 864e5); }   // numero del giorno, per i confronti
  function minuti(hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }
  function durata(m) {
    var h = Math.floor(m / 60), r = m % 60, o = h ? h + (h === 1 ? " ora" : " ore") : "", n = r ? r + (r === 1 ? " minuto" : " minuti") : "";
    return o && n ? o + " e " + n : o || n;
  }
  /* posti che servono nel forno, come li conta la cassa: tonda 1, famiglia 2, metro 3, sotto lu focu 2 */
  function posti(b) { return b.tonde + 2 * b.fam + 3 * b.metro + 2 * (b.focu || 0); }
  var ANTICIPO = 20;   // minuti tra l'ordine e il ritiro: lo stesso della cassa

  window.PL_FORNO = {
    ora: ora,
    adesso: adesso,
    durata: durata,
    anticipo: ANTICIPO,
    /* ora del server del sito: si corregge solo se il telefono sbaglia di più di un minuto */
    tara: function (server) { var d = server - Date.now(); scarto = isFinite(d) && Math.abs(d) > 60000 ? d : 0; },
    euro: function (v) { return "€ " + (Math.round(v * 100) / 100).toFixed(2).replace(".", ","); },
    /* la cassa è accesa e accetta ordini? */
    attivo: function (pub) { return !!(pub && pub.aperto && pub.at && adesso() - pub.at < MAX_VECCHIO && pub.giorni && pub.giorni.length); },
    /* cosa serve al forno per questo carrello */
    bisogno: function (righe, categoriaDi) {
      var b = { tonde: 0, fam: 0, metro: 0, focu: 0 }, forno = window.PIZZA_LAMPO_MENU.forno;
      righe.forEach(function (r) {
        var c = categoriaDi(r.n); if (forno.indexOf(c) === -1) return;
        if (/al metro|\bmetro\b/i.test(r.n)) b.metro += r.q;
        else if (/famiglia/i.test(r.n)) b.fam += r.q;
        else if (c === "focu") b.focu += r.q;
        else b.tonde += r.q;
      });
      return b;
    },
    /* si possono inviare ordini dal sito adesso? (dati.js → ordiniOnline, es. 17:00–22:30) */
    finestraOrdini: function () {
      var O = (window.PIZZA_LAMPO || {}).ordiniOnline; if (!O) return { aperta: true };
      var n = roma(adesso()), mm = n.hh * 60 + n.mm, da = minuti(O[0]), a = minuti(O[1]);
      return { aperta: mm >= da && mm <= a, prima: mm < da, dopo: mm > a, mancano: Math.max(0, da - mm), da: O[0], a: O[1] };
    },
    giorni: function (pub) {
      var o0 = giornoN(adesso());
      return (pub.giorni || []).map(function (g) {
        var d = roma(g.d), diff = giornoN(g.d) - o0;
        /* ogni fascia arriva come {t,n,f,m} (Firestore non accetta liste dentro liste); accetta anche il vecchio [t,n,f,m] */
        var s = (g.s || []).map(function (x) { return Array.isArray(x) ? x : [x.t, x.n, x.f, x.m]; });
        /* solo gli orari di ritiro del locale (dati.js → ritiro); se è null decide solo la cassa */
        var R = (window.PIZZA_LAMPO || {}).ritiro;
        if (R) s = s.filter(function (x) { var t = roma(x[0]), mm = t.hh * 60 + t.mm; return mm >= minuti(R[0]) && mm <= minuti(R[1]); });
        return { d: g.d, s: s, etichetta: diff === 0 ? "Oggi" : diff === 1 ? "Domani" : NOMI_GIORNI[(giornoN(g.d) + 4) % 7], sotto: d.g + " " + MESI[d.m - 1], diff: diff };
      }).filter(function (g) { return g.diff >= 0; });
    },
    /* orari di un giorno per questo carrello */
    orari: function (giorno, b) {
      var limite = adesso() + ANTICIPO * 60000, serve = posti(b), tutte = giorno.s;
      return tutte.map(function (s, i) {
        /* due pizze al metro non entrano nella stessa fascia: una si cuoce prima. Serve posto anche nella fascia precedente */
        var p = tutte[i - 1], dueMetro = b.metro < 2 || (b.metro === 2 && p && p[3] && s[1] >= serve + 2 && (s[1] - p[1] >= 6 || p[1] >= 24));
        var ok = !!(s[1] >= serve && (!b.fam || s[2]) && (!b.metro || (s[3] && dueMetro)));
        var liberi = s[1];
        if (s[0] < limite) return null;
        return { t: s[0], ora: ora(s[0]), liberi: liberi, ok: ok, livello: !ok ? "pieno" : liberi - serve <= 2 ? "quasi" : "libero" };
      }).filter(Boolean);
    },
    /* UN SOLO messaggio, uguale in tutto il sito: posso ordinare adesso? quando ritiro? fino a che ora?
       fase: controllo · prima · aperto · domani · pieno · spento · dopo */
    situazione: function (pub, b) {
      var S = window.PL_FORNO, f = S.finestraOrdini(), D = window.PIZZA_LAMPO || {}, sigla = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
      if (pub === undefined) return { fase: "controllo", titolo: "Controllo il forno…", testo: "" };
      if (!f.aperta) {
        var g = ((D.orari || {})[sigla[(giornoN(adesso()) + 4) % 7]] || [])[0];
        if (f.prima) return { fase: "prima", titolo: "Si ordina dalle " + f.da, testo: "Tra " + durata(f.mancano) + "." + (g ? " Il ritiro parte dalle " + g[0] + "." : "") };
        return { fase: "dopo", titolo: "Per stasera abbiamo chiuso", testo: "Dal sito si ordina di nuovo domani dalle " + f.da + "." };
      }
      if (!S.attivo(pub)) return { fase: "spento", titolo: "Ordini dal sito in pausa", testo: "La pizzeria adesso non riceve ordini dal sito. Questa pagina si aggiorna da sola." };
      b = b || { tonde: 1, fam: 0, metro: 0, focu: 0 }; if (!posti(b)) b = { tonde: 1, fam: 0, metro: 0, focu: 0 };
      var giorni = S.giorni(pub), r = null, oggi = giorni.filter(function (x) { return x.diff === 0; })[0];
      giorni.some(function (x) { var o = S.orari(x, b).filter(function (y) { return y.ok; })[0]; if (o) r = { g: x, o: o }; return !!o; });
      var resta = oggi ? S.orari(oggi, b) : [], ultimo = resta.length ? resta[resta.length - 1].t - ANTICIPO * 60000 : 0;
      if (!r) return { fase: "pieno", titolo: "Il forno è al completo", testo: "Per questo ordine non c'è più posto: togli qualcosa o chiamaci." };
      if (r.g.diff === 0) return { fase: "aperto", titolo: "Puoi ordinare adesso", testo: "Primo ritiro oggi alle " + r.o.ora + ". Per stasera ordina entro le " + ora(ultimo) + ".", ritiro: r.o.t, quando: "oggi alle " + r.o.ora };
      return { fase: "domani", titolo: resta.length ? "Stasera il forno è pieno" : "Per stasera è tardi", testo: "Puoi ordinare per " + r.g.etichetta.toLowerCase() + ": primo ritiro alle " + r.o.ora + ".", ritiro: r.o.t, quando: r.g.etichetta.toLowerCase() + " alle " + r.o.ora };
    }
  };
})();
