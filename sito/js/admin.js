/* =========================================================
   PIZZA LAMPO – Area riservata (admin.html)
   Solo gli account della pizzeria (regole di Firestore: staff).
   - Oggi: numeri e ordini dal sito in tempo reale
   - Ordini: ultimi 30 giorni, con ricerca
   - Clienti: elenco e CSV (le offerte solo a chi ha dato il consenso)
   - Foto del sito: carica, rinomina, ordina, togli (vanno nella pagina «Foto»)
   Non tocca ordini, menu o impostazioni della cassa.
   ========================================================= */
const CFG = window.PIZZA_LAMPO_FIREBASE || {};
const STAFF = ["danaproietti3@gmail.com", "csemprionio@gmail.com"];
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const euro = v => "€ " + (Math.round((+v || 0) * 100) / 100).toFixed(2).replace(".", ",");
const ora = t => new Date(t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
const giorno = t => new Date(t).toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
const oggi0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const STATI = { nuovo: "In attesa della cassa", accettato: "Confermato", in_forno: "In forno", pronto: "Pronto", ritirato: "Ritirato", rifiutato: "Rifiutato", annullato: "Annullato" };
const BUONI = ["accettato", "in_forno", "pronto", "ritirato"];

function vista(n) { ["ospite", "negato", "staff"].forEach(v => { const el = $("[data-a-" + v + "]"); if (el) el.hidden = v !== n; }); }
function esito(t, ok) { const e = $("[data-a-esito]"); e.textContent = t || ""; e.className = "modulo__esito" + (ok ? " ok" : t ? " errore" : ""); }

if (!CFG.firebaseConfig) {
  vista("ospite");
  $("[data-a-ospite]").innerHTML = "<h2>Area riservata</h2><p>Funziona solo sul sito pubblicato (pizza-lampo.pages.dev o il dominio della pizzeria).</p>";
} else avvia();

async function avvia() {
  const [AP, A, S] = await Promise.all(["app", "auth", "firestore"].map(n => import("/js/fb/firebase-" + n + ".js")));
  const app = AP.initializeApp(CFG.firebaseConfig, "admin");
  const auth = A.getAuth(app), fs = S.getFirestore(app);
  try { auth.languageCode = "it"; } catch (e) {}
  let stop = [];
  const ferma = () => { stop.forEach(f => { try { f(); } catch (e) {} }); stop = []; };

  $("[data-a-google]").addEventListener("click", async () => {
    esito("");
    const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account", login_hint: "csemprionio@gmail.com" });
    try { await A.signInWithPopup(auth, p); } catch (e) { esito(String(e.code || e).includes("popup-closed") ? "Accesso annullato." : "Accesso non riuscito: riprova."); }
  });
  $("[data-a-form]").addEventListener("submit", async e => {
    e.preventDefault(); esito("");
    try { await A.signInWithEmailAndPassword(auth, $("#a-email").value.trim(), $("#a-pass").value); $("#a-pass").value = ""; }
    catch (x) { esito("Email o password non corrette."); }
  });
  $$("[data-a-esci]").forEach(b => b.addEventListener("click", () => A.signOut(auth)));

  A.onAuthStateChanged(auth, u => {
    ferma();
    if (!u) return vista("ospite");
    const em = String(u.email || "").toLowerCase(), google = u.providerData.some(p => p.providerId === "google.com");
    const ok = STAFF.includes(em) && (u.emailVerified || !google || em === "danaproietti3@gmail.com");
    if (!ok) { $("[data-a-chi]").textContent = u.email || "senza email"; return vista("negato"); }
    $("[data-a-chi-2]").textContent = u.email;
    vista("staff");
    staff(S, fs, stop);
  });

  /* schede */
  $$("[data-scheda]").forEach(b => b.addEventListener("click", () => {
    $$("[data-scheda]").forEach(x => x.setAttribute("aria-selected", x === b));
    $$("[data-pannello]").forEach(p => { p.hidden = p.getAttribute("data-pannello") !== b.getAttribute("data-scheda"); });
  }));
}

function staff(S, fs, stop) {
  let ordini = [], clienti = [], foto = [];

  /* cassa collegata? (la cassa pubblica pub/sito ogni pochi minuti) */
  stop.push(S.onSnapshot(S.doc(fs, "pub", "sito"), s => {
    const p = s.exists() ? s.data() : null, el = $("[data-a-cassa]");
    const viva = p && p.at && Date.now() - p.at < 12 * 60000;
    el.textContent = !p ? "Cassa mai collegata al sito" : viva && p.aperto ? "Cassa collegata: ordini online aperti" : viva ? "Cassa collegata, ordini online chiusi" : "Cassa non collegata (ultimo segnale " + giorno(p.at) + " " + ora(p.at) + ")";
    el.classList.toggle("aperto", !!(viva && p.aperto));
  }, () => {}));

  /* ordini dal sito degli ultimi 30 giorni, in tempo reale */
  const da = Date.now() - 30 * 864e5;
  stop.push(S.onSnapshot(S.query(S.collection(fs, "webOrders"), S.where("at", ">=", da), S.orderBy("at", "desc"), S.limit(500)), q => {
    ordini = q.docs.map(d => Object.assign({ id: d.id }, d.data()));
    disegnaOggi(); disegnaOrdini(); disegnaClienti();
  }, e => { $("[data-a-oggi]").innerHTML = "<p>Non riesco a leggere gli ordini (" + esc(e.code || e) + ").</p>"; }));

  /* clienti */
  S.getDocs(S.collection(fs, "clienti")).then(q => { clienti = q.docs.map(d => Object.assign({ uid: d.id }, d.data())); disegnaOggi(); disegnaClienti(); }).catch(() => {});

  /* privacy: le richieste d'ordine più vecchie di 24 mesi si cancellano da sole quando si apre l'area riservata
     (il piano gratuito di Firebase non ha la cancellazione automatica) */
  S.getDocs(S.query(S.collection(fs, "webOrders"), S.where("scade", "<", S.Timestamp.now()), S.limit(300))).then(q => {
    if (q.empty) return;
    const b = S.writeBatch(fs); q.forEach(d => b.delete(d.ref)); return b.commit();
  }).catch(() => {});

  /* foto del sito */
  stop.push(S.onSnapshot(S.collection(fs, "sitoFoto"), q => {
    foto = q.docs.map(d => { const x = d.data(); return { id: d.id, th: x.th, cap: x.cap || "", ord: x.ord || 0, at: x.at || 0 }; }).sort((a, b) => a.ord - b.ord || b.at - a.at);
    disegnaFoto();
  }, () => {}));

  function righe(o) {
    return (o.righe || []).map(r => {
      const m = (r.gusti || []).concat((r.k || []), (r.t || []).map(x => "senza " + x), (r.d || []).map(x => "doppio " + x), (r.e || []).map(x => "+ " + x));
      return "<li>" + (+r.q || 0) + "× " + esc(r.n) + (m.length ? " <small>(" + esc(m.join(", ")) + ")</small>" : "") + (r.nota ? " <small>· " + esc(r.nota) + "</small>" : "") + "</li>";
    }).join("");
  }
  function scheda(o) {
    const tot = o.totale != null ? o.totale : o.totaleStimato;
    return '<article class="adm-ordine" data-stato="' + esc(o.stato) + '">' +
      "<div><strong>" + esc(o.num ? o.num + " · " : "") + esc(o.nome) + "</strong><br><small>Ritiro " + giorno(o.due) + " alle " + ora(o.due) + " · " + esc(o.tel) + " · inviato alle " + ora(o.at) + "</small></div>" +
      '<span class="adm-tag">' + esc(STATI[o.stato] || o.stato) + "</span>" +
      "<ul>" + righe(o) + "</ul>" +
      (o.note ? "<small class=\"adm-pieno\">Note: " + esc(o.note) + "</small>" : "") +
      (o.motivo ? "<small class=\"adm-pieno\">Motivo: " + esc(o.motivo) + "</small>" : "") +
      "<small class=\"adm-pieno\"><b>" + euro(tot) + "</b>" + (o.totale == null ? " (stima)" : "") + "</small></article>";
  }
  function disegnaOggi() {
    const t0 = oggi0(), og = ordini.filter(o => o.at >= t0 || (o.due >= t0 && o.due < t0 + 864e5));
    const buoni = og.filter(o => BUONI.includes(o.stato)), rif = og.filter(o => o.stato === "rifiutato");
    const n = (v, l) => '<div class="adm-numero"><b>' + v + "</b><span>" + l + "</span></div>";
    $("[data-a-numeri]").innerHTML =
      n(og.length, "richieste oggi") + n(buoni.length, "confermate") + n(rif.length, "rifiutate") +
      n(euro(buoni.reduce((t, o) => t + (+o.totale || +o.totaleStimato || 0), 0)), "incasso dal sito oggi") +
      n(clienti.length, "clienti registrati") + n(clienti.filter(c => c.marketing).length, "offerte via email") + n(clienti.filter(c => c.mktTel).length, "offerte sul telefono");
    $("[data-a-oggi]").innerHTML = og.length ? og.sort((a, b) => a.due - b.due).map(scheda).join("") : '<div class="fumetto">' + (($(".lampino-testata svg") || {}).outerHTML || "") + "<p>Ancora nessun ordine dal sito oggi.</p></div>";
    const top = {};
    ordini.filter(o => BUONI.includes(o.stato)).forEach(o => (o.righe || []).forEach(r => { top[r.n] = (top[r.n] || 0) + (+r.q || 0); }));
    $("[data-a-top]").innerHTML = Object.keys(top).sort((a, b) => top[b] - top[a]).slice(0, 12).map(k => "<tr><td>" + esc(k) + "</td><td>" + top[k] + "</td></tr>").join("") || '<tr><td colspan="2">Nessun dato</td></tr>';
  }
  const cerca = $("[data-a-cerca-ordini]");
  cerca.addEventListener("input", disegnaOrdini);
  function disegnaOrdini() {
    const q = cerca.value.trim().toLowerCase();
    const l = ordini.filter(o => !q || [o.nome, o.tel, o.email, o.num].concat((o.righe || []).map(r => r.n)).join(" ").toLowerCase().includes(q));
    $("[data-a-ordini]").innerHTML = l.length ? l.map(scheda).join("") : "<p>Nessun ordine.</p>";
  }
  function disegnaClienti() {
    const conta = {}; ordini.forEach(o => { conta[o.uid] = (conta[o.uid] || 0) + 1; });
    $("[data-a-clienti]").innerHTML = clienti.sort((a, b) => (b.creato || 0) - (a.creato || 0)).map(c =>
      "<tr><td>" + esc(c.nome) + "</td><td><a href=\"tel:" + esc(String(c.tel || "").replace(/\s/g, "")) + "\">" + esc(c.tel) + "</a></td><td>" + esc(c.email) + "</td><td>" + (c.marketing ? "sì" : "no") + "</td><td>" + (c.mktTel ? "sì" : "no") + "</td><td>" + (c.creato ? giorno(c.creato) : "") + "</td><td>" + (conta[c.uid] || 0) + "</td></tr>").join("") || '<tr><td colspan="7">Nessun cliente ancora.</td></tr>';
  }
  $("[data-a-csv]").addEventListener("click", () => {
    /* un nome che comincia con = + - @ in Excel diventerebbe una formula: davanti ci va un apostrofo (il telefono con +39 resta com'è) */
    const sic = v => /^[=+\-@\t\r]/.test(v) && !/^\+[0-9 ]+$/.test(v) ? "'" + v : v;
    const q = v => '"' + sic(String(v == null ? "" : v)).replace(/"/g, '""') + '"';
    const g = t => t ? new Date(t).toLocaleDateString("it-IT") : "";
    const csv = "﻿Nome;Telefono;Email;Offerte email;Data scelta email;Offerte telefono (SMS-WhatsApp);Data scelta telefono;Iscritto\n" + clienti.map(c => [c.nome, c.tel, c.email, c.marketing ? "si" : "no", g(c.mktAt), c.mktTel ? "si" : "no", g(c.mktTelAt), g(c.creato)].map(q).join(";")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "clienti-pizza-lampo.csv"; a.click();
  });

  /* ---------- foto ---------- */
  function disegnaFoto() {
    const box = $("[data-a-foto]");
    box.innerHTML = foto.map((f, i) => '<figure data-id="' + esc(f.id) + '"><img src="' + esc(f.th) + '" alt=""><figcaption>' +
      '<input value="' + esc(f.cap) + '" maxlength="80" placeholder="Didascalia (facoltativa)" data-cap>' +
      '<div class="azioni"><button type="button" data-su ' + (i ? "" : "disabled") + '>↑</button><button type="button" data-giu ' + (i < foto.length - 1 ? "" : "disabled") + '>↓</button><button type="button" class="via" data-via>Togli</button></div></figcaption></figure>').join("")
      || "<p>Nessuna foto ancora: caricane una qui sopra.</p>";
  }
  $("[data-a-foto]").addEventListener("change", e => {
    const fig = e.target.closest("figure"); if (!fig || !e.target.hasAttribute("data-cap")) return;
    S.updateDoc(S.doc(fs, "sitoFoto", fig.getAttribute("data-id")), { cap: e.target.value.trim().slice(0, 80) }).catch(() => alertino("Didascalia non salvata."));
  });
  $("[data-a-foto]").addEventListener("click", e => {
    const fig = e.target.closest("figure"); if (!fig) return;
    const id = fig.getAttribute("data-id"), i = foto.findIndex(f => f.id === id);
    if (e.target.hasAttribute("data-via")) {
      if (confirm("Togliere questa foto dal sito?")) S.deleteDoc(S.doc(fs, "sitoFoto", id)).catch(() => alertino("Foto non tolta."));
    } else if (e.target.hasAttribute("data-su") || e.target.hasAttribute("data-giu")) {
      const j = i + (e.target.hasAttribute("data-su") ? -1 : 1); if (j < 0 || j >= foto.length) return;
      const b = S.writeBatch(fs);
      foto.forEach((f, k) => { const pos = k === i ? j : k === j ? i : k; b.update(S.doc(fs, "sitoFoto", f.id), { ord: pos }); });
      b.commit().catch(() => alertino("Ordine non salvato."));
    }
  });
  function alertino(t, ok) { const e = $("[data-a-esito-foto]"); e.textContent = t; e.className = "modulo__esito" + (ok ? " ok" : " errore"); }

  /* rimpicciolisce la foto nel browser: grande ≤ 1600 px (sotto ~800 KB) e miniatura 480 px */
  async function riduci(file, lato, qualita, max) {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    let q = qualita, l = lato, url, w, h;
    for (let i = 0; i < 7; i++) {
      const k = Math.min(1, l / Math.max(bmp.width, bmp.height)); w = Math.round(bmp.width * k); h = Math.round(bmp.height * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(bmp, 0, 0, w, h);
      url = c.toDataURL("image/webp", q);
      if (!url.startsWith("data:image/webp")) url = c.toDataURL("image/jpeg", q);
      if (url.length <= max) break;
      q = Math.max(.5, q - .1); l = Math.round(l * .85);
    }
    return { url, w, h };
  }
  async function carica(files) {
    const l = Array.from(files || []).filter(f => /^image\//.test(f.type)).slice(0, 20);
    let fatte = 0;
    for (const f of l) {
      alertino("Carico la foto " + (fatte + 1) + " di " + l.length + "…", true);
      try {
        const g = await riduci(f, 1600, .82, 820000), t = await riduci(f, 480, .72, 70000);
        await S.addDoc(S.collection(fs, "sitoFoto"), { img: g.url, th: t.url, w: g.w, h: g.h, cap: "", ord: foto.length + fatte, at: Date.now() });
        fatte++;
      } catch (e) { alertino("Una foto non è stata caricata (" + esc(e.code || e.message || e) + ")."); return; }
    }
    if (fatte) alertino(fatte === 1 ? "Foto caricata: è già nella pagina «Foto» del sito (entro un minuto)." : fatte + " foto caricate: sono già nella pagina «Foto» del sito (entro un minuto).", true);
  }
  const zona = $("[data-a-carica]");
  $("[data-a-file]").addEventListener("change", e => { carica(e.target.files); e.target.value = ""; });
  zona.addEventListener("dragover", e => { e.preventDefault(); zona.classList.add("sopra"); });
  zona.addEventListener("dragleave", () => zona.classList.remove("sopra"));
  zona.addEventListener("drop", e => { e.preventDefault(); zona.classList.remove("sopra"); carica(e.dataTransfer.files); });
}
