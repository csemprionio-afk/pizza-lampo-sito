/* =========================================================
   PIZZA LAMPO – Dati del locale
   ---------------------------------------------------------
   Modifica qui orari, telefono, email e modulo contatti.
   Il sito si aggiorna da solo su tutte le pagine.
   ========================================================= */

window.PIZZA_LAMPO = {
  telefono: "0744 461582",
  telefonoLink: "+390744461582",    // stesso numero, formato internazionale senza spazi
  email: "eaglecompanysrls1@gmail.com",

  /* ORARI DEL LOCALE (per entrare e comprare in pizzeria). [] = giorno di chiusura. */
  orari: {
    lun: [["19:15", "22:30"]],
    mar: [["19:15", "22:30"]],
    mer: [["19:15", "22:30"]],
    gio: [["19:15", "22:30"]],
    ven: [["19:15", "22:30"]],
    sab: [["19:15", "22:30"]],
    dom: [["19:15", "22:30"]]
  },
  /* ORDINI DAL SITO: si possono inviare in questa fascia; fuori, il sito dice di chiamare. */
  ordiniOnline: ["17:00", "22:30"],
  /* orari di ritiro: li decide SOLO il forno della cassa (nessun filtro qui, così sito e cassa sono sempre uguali) */
  ritiro: null,
  /* MODULO CONTATTI
     Se lasci vuoto "chiaveModulo", il modulo apre l'app email del cliente
     con il messaggio già scritto (serve "email" qui sopra).
     Per ricevere i messaggi direttamente, crea una chiave gratuita su
     web3forms.com e incollala qui (vedi DOCUMENTAZIONE.md). */
  chiaveModulo: ""
};
