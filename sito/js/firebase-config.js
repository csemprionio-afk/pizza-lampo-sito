/* =========================================================
   PIZZA LAMPO – Collegamento a Firebase (progetto dell'app: pizza-lampo-81991)
   ---------------------------------------------------------
   Questa configurazione è PUBBLICA per natura (è la stessa che usa l'app):
   la sicurezza la fanno le regole di Firestore (firestore.rules).
   Il sito usa Firebase solo sugli indirizzi elencati in "domini";
   altrove (es. anteprima) parte in MODALITÀ PROVA con una cassa finta.
   ========================================================= */
window.PIZZA_LAMPO_FIREBASE = (function () {
  var domini = ["pizzalampoterni.it", "www.pizzalampoterni.it", ".pages.dev"];
  var h = location.hostname, attivo = domini.some(function (d) { return d.charAt(0) === "." ? h.slice(-d.length) === d : h === d; });
  return {
    firebaseConfig: attivo ? {
      apiKey: "AIzaSyCh8Giz9BfdIO_SS1duCnjMv3MyWFm7qbI",
      authDomain: "pizza-lampo-81991.firebaseapp.com",
      projectId: "pizza-lampo-81991",
      storageBucket: "pizza-lampo-81991.firebasestorage.app",
      messagingSenderId: "1072102775187",
      appId: "1:1072102775187:web:5d24903d89c0e94462f066"
    } : null,
    versioneSdk: "12.11.0",  // stessa versione dell'app
    /* metodi di accesso per i clienti. Aggiungi "facebook" o "apple" SOLO dopo averli
       attivati in Firebase (Authentication > Metodo di accesso) e nelle regole (cliente()). */
    accessi: ["google"]
  };
})();
