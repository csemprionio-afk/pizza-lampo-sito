/* =========================================================
   PIZZA LAMPO – Orari di ritiro dal forno (lato sito)
   La cassa pubblica (pub/sito) lo stato vero di ogni fascia del forno: squadra, forno e friggitrice, usati e capacità.
   Qui si prova il carrello con lo STESSO motore della cassa (motore-forno.js, copia identica): stessa risposta, sempre.
   Il motore si controlla da solo con i numeri della cassa (n, f, m di ogni fascia): se non tornano, o se la cassa
   è una versione vecchia, si usa il riassunto [ora di ritiro, tonde che ci stanno, famiglia sì/no, metro sì/no].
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

  /* ---------- Motore della cassa ---------- */
  var FN = window.PLForno, UNA = [{ name: "__tonda__", q: 1, g: "pizze" }];
  var motPub = null, motOk = false, indice = null;
  function tonde(q) { return [{ name: "__tonda__", q: q, g: "pizze" }]; }
  function base(pub, g, ora) {
    var sl = (g.g || []).map(function (x) { return { t0: x.a, t1: x.b, w: x.w, o: x.o, f: x.f, capW: x.x, capO: x.y, capF: x.z, metros: [], orders: [] }; });
    var cur = 0; while (cur < sl.length && sl[cur].t1 <= ora) cur++;
    return { slots: sl, cur: cur, cfg: pub.fn, now: ora, delay: 0, busy: 0 };
  }
  /* i dati nuovi si accettano solo se il motore, qui, ritrova esattamente i numeri calcolati dalla cassa */
  function motore(pub) {
    if (pub === motPub) return motOk;
    motPub = pub; motOk = false; indice = null;
    try {
      if (!FN || !pub || !pub.fn || !pub.giorni) return false;
      indice = new Map(); (pub.menu || []).forEach(function (m) { indice.set(String(m.n).toLowerCase(), { name: m.n, cat: m.c, shape: m.sh, half: m.h, ing: m.i, u: m.u, fp: m.fp, fm: m.fm }); });
      motOk = pub.giorni.every(function (g) {
        if (!g.g) return false;
        var b = base(pub, g, pub.at), si = function (it, j) { return FN.fitAt(b, it, indice, j) === "verde"; };
        return (g.s || []).every(function (x) {
          var j = b.slots.findIndex(function (s) { return s.t1 === x.t; }); if (j < 0) return false;
          return (!x.n || si(tonde(x.n), j)) && (x.n >= 30 || !si(tonde(x.n + 1), j)) && si([{ name: "Pizza famiglia", q: 1, g: "pizze" }], j) === !!x.f && si([{ name: "Pizza al metro", q: 1, g: "pizze" }], j) === !!x.m;
        });
      });
    } catch (e) { motOk = false; }
    return motOk;
  }

  window.PL_FORNO = {
    motoreOk: function (pub) { return motore(pub); },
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
    bisogno: function (righe, categoriaDi, voceDi) {
      var b = { tonde: 0, fam: 0, metro: 0, focu: 0 }, forno = window.PIZZA_LAMPO_MENU.forno;
      /* le stesse righe che la cassa scrive nell'ordine: anche i fritti e gli ingredienti fritti contano */
      if (voceDi) b.righe = righe.map(function (r) {
        var v = voceDi(r.n) || {}, i = { name: v.n || r.n, q: r.q, g: v.k === "fritto" ? "fritti" : v.k === "bevanda" ? "bevande" : "pizze" };
        if (r.t && r.t.length) i.tolti = r.t; if (r.e && r.e.length) i.extra = r.e.map(function (n) { return { n: n }; });
        if (v.i && v.k === "pizza") i.ing = v.i;
        if (r.gusti && r.gusti.length) i.gIng = r.gusti.map(function (n) { return { n: n, ing: (voceDi(n) || {}).i || "" }; });
        return i;
      });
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
        return { d: g.d, s: s, pub: pub, g: g.g, etichetta: diff === 0 ? "Oggi" : diff === 1 ? "Domani" : NOMI_GIORNI[(giornoN(g.d) + 4) % 7], sotto: d.g + " " + MESI[d.m - 1], diff: diff };
      }).filter(function (g) { return g.diff >= 0; });
    },
    /* orari di un giorno per questo carrello */
    orari: function (giorno, b) {
      var limite = adesso() + ANTICIPO * 60000, serve = posti(b), tutte = giorno.s;
      if (giorno.pub && motore(giorno.pub)) {
        var B = base(giorno.pub, giorno, adesso()), it = b.righe && b.righe.length ? b.righe : UNA;
        return tutte.map(function (s) {
          var j = B.slots.findIndex(function (x) { return x.t1 === s[0]; }); if (j < B.cur || s[0] < limite) return null;
          var ok = FN.fitAt(B, it, indice, j) === "verde";
          return { t: s[0], ora: ora(s[0]), liberi: s[1], cap: B.slots[j].capW || 12, ok: ok, livello: !ok ? "pieno" : FN.fitAt(B, it.concat(tonde(3)), indice, j) !== "verde" ? "quasi" : "libero" };
        }).filter(Boolean);
      }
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
      if (!b || !(posti(b) || (b.righe && b.righe.length))) b = { tonde: 1, fam: 0, metro: 0, focu: 0 };
      var giorni = S.giorni(pub), r = null, oggi = giorni.filter(function (x) { return x.diff === 0; })[0];
      giorni.some(function (x) { var o = S.orari(x, b).filter(function (y) { return y.ok; })[0]; if (o) r = { g: x, o: o }; return !!o; });
      var resta = oggi ? S.orari(oggi, b) : [], ultimo = resta.length ? resta[resta.length - 1].t - ANTICIPO * 60000 : 0;
      if (!r) return { fase: "pieno", titolo: "Il forno è al completo", testo: "Per questo ordine non c'è più posto: togli qualcosa o chiamaci." };
      if (r.g.diff === 0) return { fase: "aperto", titolo: "Puoi ordinare adesso", testo: "Primo ritiro oggi alle " + r.o.ora + ". Per stasera ordina entro le " + ora(ultimo) + ".", ritiro: r.o.t, quando: "oggi alle " + r.o.ora };
      return { fase: "domani", titolo: resta.length ? "Stasera il forno è pieno" : "Per stasera è tardi", testo: "Puoi ordinare per " + r.g.etichetta.toLowerCase() + ": primo ritiro alle " + r.o.ora + ".", ritiro: r.o.t, quando: r.g.etichetta.toLowerCase() + " alle " + r.o.ora };
    }
  };
})();
