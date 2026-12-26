/* =========================================================
   LAMPO PROMO – messaggi e promozioni ai clienti che hanno dato il consenso (v1)
   - si vedono e si scelgono SOLO i clienti con la spunta per quel canale, data da meno di 24 mesi;
   - l'elenco è in tempo reale: chi toglie la spunta sparisce subito, anche a invio iniziato;
   - mittente e «rispondi STOP» si aggiungono sempre; niente pixel e niente link tracciati;
   - le email partono in copia nascosta: nessun cliente vede gli indirizzi degli altri;
   - il registro degli invii (promoInvii) si cancella dopo 24 mesi.
   Chi può entrare lo decidono le regole di Firestore: qui non è scritto nessun indirizzo.
   Non tocca ordini, menu o impostazioni della cassa. Nessun servizio a pagamento.
   ========================================================= */
const CFG = window.PIZZA_LAMPO_FIREBASE || {}, PROVA = !CFG.firebaseConfig;   /* in prova i tasti non aprono nessuna app: i numeri sono finti */
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const G = 864e5, DURATA = 730 * G, SITO = "https://pizza-lampo.pages.dev";
const CANALI = { wa: { nome: "WhatsApp", si: "mktTel", at: "mktTelAt" }, sms: { nome: "SMS", si: "mktTel", at: "mktTelAt" }, mail: { nome: "Email", si: "marketing", at: "mktAt" } };
const MODELLI = [
  ["Offerta di stasera", "Ciao {nome}, stasera da Pizza Lampo: SCRIVI QUI L'OFFERTA. Ordini online e la ritiri quando vuoi: " + SITO],
  ["Pizza nuova", "Ciao {nome}, abbiamo sfornato una pizza nuova: NOME DELLA PIZZA. Vieni a provarla! " + SITO + "/menu"],
  ["Regalo", "Ciao {nome}, per te da Pizza Lampo: SCRIVI QUI IL REGALO. Mostra questo messaggio al ritiro. " + SITO],
  ["Orari delle feste", "Ciao {nome}, ecco i nostri orari delle feste: SCRIVI QUI GLI ORARI. Buone feste da tutti noi!"]
];
const el = (tag, t, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };
const tasto = (t, cls, f) => { const b = el("button", t, cls); b.type = "button"; b.onclick = f; return b; };
const giorno = t => new Date(t).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
const plur = (n, uno, piu) => n + " " + (n === 1 ? uno : piu);
let clienti = [], invii = [], DB = null, corrente = null, salvataggio = Promise.resolve();

/* ---------- numeri e consensi ---------- */
function cellulare(t) {
  let n = String(t || "").replace(/[^\d+]/g, "").replace(/^00/, "+");
  if (n[0] !== "+") n = /^393\d{8,9}$/.test(n) && n.length > 10 ? "+" + n : "+39" + n;
  if (n.startsWith("+39")) return /^\+393\d{8,9}$/.test(n) ? n : null;   // i fissi non ricevono messaggi
  return /^\+\d{8,15}$/.test(n) ? n : null;
}
const quando = (c, k) => +c[CANALI[k].at] || +c.creato || +c.privacyAt || 0;
function recapito(c, k) { return k === "mail" ? (/^[^\s@,;?&]+@[^\s@,;?&]+\.[^\s@,;?&]+$/.test(c.email || "") ? c.email : null) : cellulare(c.tel); }
function stato(c, k) { if (c[CANALI[k].si] !== true) return "no"; const t = quando(c, k); if (!t || Date.now() - t > DURATA) return "scaduto"; return recapito(c, k) ? "ok" : "recapito"; }
const perNome = (a, b) => (a.nome || "").localeCompare(b.nome || "", "it");
const validi = k => clienti.filter(c => stato(c, k) === "ok").sort(perNome);
function ultimo(uid) { let t = 0; invii.forEach(i => { const x = i.a && +i.a[uid]; if (x > t) t = x; }); return t; }
const canale = () => $('input[name="canale"]:checked').value;
function destinatari(k) { const salta = $("#pr-salta").checked; return validi(k).filter(c => !salta || Date.now() - ultimo(c.uid) > 7 * G); }

/* ---------- testo ---------- */
function componi(k, c, testo, fine) {
  let t = testo; const nome = c && c.nome ? c.nome.trim().split(/\s+/)[0] : "";
  t = nome ? t.replace(/\{nome\}/gi, () => nome) : t.replace(/\s*\{nome\}/gi, "");
  if (fine) t += "\nValida fino al " + giorno(fine + "T12:00:00") + ".";
  if (k === "sms") return t + "\nPizza Lampo Terni. Per non ricevere più offerte rispondi STOP";
  return t + "\n\nPizza Lampo, Via Mentana 32/A, Terni, tel. 0744 461582.\nNon vuoi più offerte? Rispondi STOP" + (k === "mail" ? " o togli la spunta dal tuo account: " + SITO + "/account" : ".");
}
const testoOra = () => $("#pr-testo").value.trim();
const daCompletare = () => /SCRIVI QUI|NOME DELLA PIZZA/.test($("#pr-testo").value);

function mostraScrivi() {
  Object.keys(CANALI).forEach(k => { $('[data-n="' + k + '"]').textContent = plur(validi(k).length, "cliente", "clienti"); });
  const k = canale(), quanti = s => clienti.filter(c => stato(c, k) === s).length, no = quanti("no"), sc = quanti("scaduto"), re = quanti("recapito"), d = destinatari(k), rec = validi(k).length - d.length, p = [];
  if (no) p.push(no + " senza consenso"); if (sc) p.push(sc + " con consenso scaduto"); if (re) p.push(re + (k === "mail" ? " senza email valida" : " senza cellulare")); if (rec) p.push(rec + (rec === 1 ? " già contattato" : " già contattati") + " questa settimana");
  $("[data-esclusi]").textContent = p.length ? "Esclusi in automatico: " + p.join(", ") + "." : "";
  $("[data-oggetto-box]").hidden = k !== "mail";
  const t = testoOra(), es = d[0] || { nome: "Maria" }, a = $("[data-anteprima]"), pieno = componi(k, k === "mail" ? null : es, t, $("#pr-fine").value);
  a.textContent = t ? pieno : "Scrivi il messaggio o scegline uno pronto."; a.classList.toggle("vuota", !t);
  /* accenti fuori dall'alfabeto SMS: il messaggio passa a 70 caratteri per SMS */
  const lungo = pieno.length, uni = /[^\n\r A-Za-z0-9@£$¥èéùìòÇØøÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ!"#¤%&'()*+,\-./:;<=>?¡ÄÖÑÜ§¿äöñüà€^{}\\[\]~|]/.test(pieno), u = uni ? 70 : 160, v = uni ? 67 : 153, sms = lungo <= u ? 1 : Math.ceil(lungo / v);
  $("[data-conta]").textContent = !t ? "" : k === "sms" ? lungo + " caratteri, " + sms + " SMS a cliente: il costo dipende dal tuo piano telefonico" : k === "mail" ? "Parte in copia nascosta: il nome del cliente non si può mettere, si toglie da solo." : "";
  const bt = $("[data-prepara]"); bt.disabled = !t || !d.length; bt.textContent = !d.length ? "Nessun cliente da contattare" : "Prepara l'invio a " + plur(d.length, "cliente", "clienti");
}

/* ---------- invio ---------- */
function linkMessaggio(k, c, testo) {
  const n = recapito(c, k), e = encodeURIComponent(testo);
  if (k === "wa") return "https://wa.me/" + n.slice(1) + "?text=" + e;
  return "sms:" + n + (/iPad|iPhone|Macintosh/.test(navigator.userAgent) ? "&body=" : "?body=") + e;
}
/* gruppi in copia nascosta: l'indirizzo «mailto» deve restare corto o alcune app lo tagliano */
const baseMail = c => "mailto:" + ((window.PIZZA_LAMPO || {}).email || "") + "?subject=" + encodeURIComponent(c.ogg) + "&body=" + encodeURIComponent(componi("mail", null, c.testo, c.fine)) + "&bcc=";
function dividi(l, c) {
  const base = baseMail(c).length, out = []; let g = [], lun = base;
  l.forEach(x => { const n = encodeURIComponent(x.email).length + 1; if (g.length && (g.length >= 40 || lun + n > 1950)) { out.push(g); g = []; lun = base; } g.push(x.uid); lun += n; });
  if (g.length) out.push(g); return out;
}
function prepara() {
  const es = $("[data-esito-scrivi]"), k = canale(), ora = new Date().getHours(), fine = $("#pr-fine").value, no = (t, c) => { es.textContent = t; $(c).focus(); };
  es.className = "modulo__esito errore"; es.textContent = "";
  if (daCompletare()) return no("Completa le parti scritte in MAIUSCOLO prima di inviare.", "#pr-testo");
  if (k === "mail" && !$("#pr-ogg").value.trim()) return no("Scrivi l'oggetto dell'email.", "#pr-ogg");
  if (fine && new Date(fine + "T23:59:59") < new Date()) return no("La data di fine offerta è già passata.", "#pr-fine");
  const l = destinatari(k); if (!l.length) return;
  corrente = { id: null, k, testo: testoOra(), ogg: $("#pr-ogg").value.trim(), fine, uid: l.map(c => c.uid), a: {}, tardi: ora < 9 || ora >= 21 };
  if (k === "mail") corrente.gruppi = dividi(l, corrente);
  vai("invio"); mostraInvio(); scrollTo(0, 0);
}
function segna(uids, fatto) {
  const c = corrente; if (!c) return; const t = Date.now(); uids.forEach(u => { if (fatto) c.a[u] = t; else delete c.a[u]; });
  if (!c.id) { c.id = "i" + t.toString(36) + Math.random().toString(36).slice(2, 7); c.at = t; }
  const d = { at: c.at, canale: c.k, testo: c.testo, ogg: c.ogg, a: Object.assign({}, c.a), n: Object.keys(c.a).length }, id = c.id;
  salvataggio = salvataggio.then(() => DB.salvaInvio(id, d)).then(() => { c.guasto = false; }, () => { c.guasto = true; }).then(() => { if (corrente === c) mostraInvio(); });
  mostraInvio();
}
function mostraInvio() {
  const c = corrente; if (!c) return;
  const vivi = u => { const x = clienti.find(y => y.uid === u); return x && stato(x, c.k) === "ok" ? x : null; };
  const tot = c.uid.filter(u => c.a[u] || vivi(u)), fatti = tot.filter(u => c.a[u]).length, resto = tot.filter(u => !c.a[u]), box = $("[data-inv-prossimo]"), via = c.uid.length - tot.length;
  $("[data-inv-titolo]").textContent = fatti === tot.length ? "Fatto: " + plur(fatti, "cliente", "clienti") : fatti + " di " + tot.length + " aperti";
  $("[data-inv-barra]").style.setProperty("--p", tot.length ? fatti / tot.length : 1);
  $("[data-inv-nota]").textContent = (c.guasto ? "Non riesco a salvare nel registro: controlla internet. " : "") + (via ? plur(via, "cliente ha", "clienti hanno") + " tolto il consenso adesso: non compare più. " : "") + (c.tardi && resto.length ? "È tardi: meglio scrivere tra le 9 e le 21." : "");
  box.textContent = "";
  if (c.k === "mail") {
    c.gruppi.forEach((g, i) => {
      const l = g.map(vivi).filter(Boolean), ok = g.some(u => c.a[u]); if (!l.length && !ok) return;
      const r = el("div", null, "pr-gruppo");
      if (ok) r.append(el("p", "Gruppo " + (i + 1) + ": email aperta"), tasto("Non l'ho inviata", "pr-piccolo", () => segna(g, false)));
      else { const a = el("a", "Apri l'email" + (c.gruppi.length > 1 ? " del gruppo " + (i + 1) : "") + " (" + plur(l.length, "cliente", "clienti") + ")", "pulsante pulsante--rosso pulsante--largo"); a.href = baseMail(c) + l.map(x => encodeURIComponent(x.email)).join(","); a.onclick = e => { if (PROVA) e.preventDefault(); setTimeout(() => segna(l.map(x => x.uid), true), 400); }; r.append(a); }
      box.append(r);
    });
    if (resto.length) box.append(el("p", "Gli indirizzi sono in «Ccn»: non spostarli in «A», altrimenti i clienti vedono le email degli altri.", "piccolo"));
  } else if (resto.length) {
    const x = vivi(resto[0]), a = el("a", "Apri " + CANALI[c.k].nome + " per " + ((x.nome || "").trim().split(/\s+/)[0] || "il cliente"), "pulsante pulsante--rosso pulsante--grande pulsante--largo");
    a.href = linkMessaggio(c.k, x, componi(c.k, x, c.testo, c.fine)); if (c.k === "wa") { a.target = "_blank"; a.rel = "noopener"; }
    a.onclick = e => { if (PROVA) e.preventDefault(); setTimeout(() => segna([x.uid], true), 400); };
    box.append(a, el("p", PROVA ? "Nella prova non parte nulla. Dal vivo si apre l'app con il messaggio già scritto: premi invio e torni qui." : "Il messaggio è già scritto: premi invio, poi torna qui per il prossimo.", "piccolo"));
  }
  const li = $("[data-inv-lista]"); li.textContent = "";
  tot.filter(u => c.a[u]).sort((p, q) => c.a[q] - c.a[p]).forEach(u => { const x = clienti.find(y => y.uid === u), e = el("li"); e.append(el("span", (x && x.nome) || "Cliente")); if (c.k !== "mail") e.append(tasto("Non inviato", "pr-piccolo", () => segna([u], false))); li.append(e); });
}

/* ---------- contatti e registro ---------- */
function mostraContatti() {
  const si = (c, k) => stato(c, k) === "ok", q = $("#pr-cerca").value.trim().toLowerCase(), l = clienti.filter(c => si(c, "mail") || si(c, "wa")).sort(perNome), ul = $("[data-contatti]");
  $("[data-riepilogo]").textContent = plur(l.length, "cliente riceve", "clienti ricevono") + " le offerte, su " + plur(clienti.length, "iscritto", "iscritti") + " al sito. Gli altri non compaiono: non si possono contattare.";
  ul.textContent = "";
  l.filter(c => !q || [c.nome, c.tel, c.email].join(" ").toLowerCase().includes(q)).slice(0, 200).forEach(c => {
    const li = el("li"), d = el("div"), can = [si(c, "mail") && "Email", si(c, "wa") && "SMS e WhatsApp"].filter(Boolean).join(", "), u = ultimo(c.uid), dal = Math.max(si(c, "mail") ? quando(c, "mail") : 0, si(c, "wa") ? quando(c, "wa") : 0);
    d.append(el("strong", c.nome || "Cliente"), el("small", can + ". Consenso del " + giorno(dal) + (u ? ". Ultima offerta: " + giorno(u) : "")));
    const b = tasto("Ha scritto STOP", "pr-piccolo", () => {
      if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = "Tocca ancora per confermare"; b.classList.add("pr-forte"); setTimeout(() => { if (b.disabled) return; delete b.dataset.ok; b.textContent = "Ha scritto STOP"; b.classList.remove("pr-forte"); }, 5000); return; }
      b.disabled = true; b.textContent = "Tolgo…"; DB.stop(c).catch(() => { b.disabled = false; b.textContent = "Riprova"; });
    });
    li.append(d, b); ul.append(li);
  });
  if (!l.length) ul.append(el("li", "Ancora nessuno. Quando un cliente mette la spunta sul sito, compare qui."));
}
function mostraRegistro() {
  const box = $("[data-registro]"); box.textContent = "";
  invii.slice().sort((a, b) => b.at - a.at).forEach(i => { const e = el("article", null, "pr-voce"); e.append(el("strong", giorno(i.at) + ", " + (CANALI[i.canale] || {}).nome + ": " + plur(Object.keys(i.a || {}).length, "cliente", "clienti")), el("p", i.testo), tasto("Usa di nuovo", "pr-piccolo", () => { $("#pr-testo").value = i.testo; $("#pr-ogg").value = i.ogg || ""; vai("scrivi"); mostraScrivi(); })); box.append(e); });
  if (!invii.length) box.append(el("p", "Ancora nessun messaggio."));
}
function csv() {
  const sic = v => /^[=+\-@\t\r]/.test(v) && !/^\+[0-9 ]+$/.test(v) ? "'" + v : v, q = v => '"' + sic(String(v == null ? "" : v)).replace(/"/g, '""') + '"', g = t => t ? new Date(t).toLocaleString("it-IT") : "";
  const r = clienti.map(c => [c.nome, c.email, c.tel, c.marketing ? "si" : "no", g(c.mktAt || (c.marketing && c.creato)), c.mktTel ? "si" : "no", g(c.mktTelAt || (c.mktTel && c.creato)), c.mktV || "", g(c.privacyAt)].map(q).join(";"));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeffNome;Email;Telefono;Offerte email;Data scelta email;Offerte SMS-WhatsApp;Data scelta telefono;Versione del testo;Informativa letta il\n" + r.join("\n")], { type: "text/csv" })); a.download = "consensi-pizza-lampo.csv"; document.body.append(a); a.click(); a.remove();
}

/* ---------- navigazione ---------- */
function vai(p) { $$("[data-parte]").forEach(s => { s.hidden = s.dataset.parte !== p; }); $$("[data-vai]").forEach(b => { if (b.dataset.vai === (p === "invio" ? "scrivi" : p)) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); }
function vista(v) { $$("[data-vista]").forEach(e => { e.hidden = e.dataset.vista !== v; }); $(".pr-testa [data-esci]").hidden = v !== "staff" || !CFG.firebaseConfig; }
function tutto() { mostraScrivi(); mostraContatti(); mostraRegistro(); if (corrente && !$('[data-parte="invio"]').hidden) mostraInvio(); }
MODELLI.forEach(m => $("[data-modelli]").append(tasto(m[0], "", () => { $("#pr-testo").value = m[1]; if (!$("#pr-ogg").value) $("#pr-ogg").value = m[0] + " da Pizza Lampo"; mostraScrivi(); $("#pr-testo").focus(); })));
["#pr-testo", "#pr-ogg", "#pr-fine", "#pr-salta"].forEach(s => $(s).addEventListener("input", mostraScrivi));
$$('input[name="canale"]').forEach(i => i.addEventListener("change", mostraScrivi));
$('[data-parte="scrivi"]').addEventListener("input", () => { $("[data-esito-scrivi]").textContent = ""; });
$("[data-prepara]").addEventListener("click", prepara); $("[data-torna]").addEventListener("click", () => { vai("scrivi"); mostraScrivi(); });
$$("[data-vai]").forEach(b => b.addEventListener("click", () => { vai(b.dataset.vai); tutto(); }));
$("#pr-cerca").addEventListener("input", mostraContatti); $("[data-csv]").addEventListener("click", csv);

/* ---------- dati: Firebase, oppure prova con clienti inventati ---------- */
if (!CFG.firebaseConfig) {
  const o = Date.now(), f = (i, nome, tel, m, t, gg) => ({ uid: "u" + i, nome, tel, email: "cliente" + i + "@esempio.it", marketing: m, mktTel: t, mktAt: o - gg * G, mktTelAt: o - gg * G, mktV: "prova", creato: o - gg * G, privacyAt: o - gg * G });
  clienti = [f(1, "Cliente Uno", "333 000 0001", true, true, 3), f(2, "Cliente Due", "347 000 0002", true, false, 20), f(3, "Cliente Tre", "+39 320 000 0003", false, true, 45), f(4, "Cliente Quattro", "0744 000004", true, true, 60), f(5, "Cliente Cinque", "328 000 0005", false, false, 5), f(6, "Cliente Sei", "339 000 0006", true, true, 800)];
  invii = [{ id: "x", at: o - 2 * G, canale: "wa", testo: "Ciao {nome}, esempio di offerta già mandata.", a: { u3: o - 2 * G } }];
  DB = { salvaInvio: (id, d) => { invii = invii.filter(i => i.id !== id); if (d.n) invii.push(Object.assign({ id }, d)); return Promise.resolve(); }, stop: c => { Object.assign(c, { marketing: false, mktTel: false }); tutto(); return Promise.resolve(); } };
  $("[data-prova]").hidden = false; vista("staff"); tutto();
} else avvia().catch(() => { vista("ospite"); $("[data-esito]").textContent = "Non riesco a collegarmi. Controlla internet e ricarica."; });

async function avvia() {
  const [AP, A, S] = await Promise.all(["app", "auth", "firestore"].map(n => import("/js/fb/firebase-" + n + ".js")));
  const app = AP.initializeApp(CFG.firebaseConfig, "promo"), auth = A.getAuth(app), fs = S.getFirestore(app), es = $("[data-esito]");
  try { auth.languageCode = "it"; } catch (e) {}
  let stop = [], giro = 0;
  const errore = t => { es.className = "modulo__esito errore"; es.textContent = t; };
  $("[data-google]").addEventListener("click", async () => { es.textContent = ""; const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); try { await A.signInWithPopup(auth, p); } catch (e) { errore(String(e.code || e).includes("popup-closed") ? "Accesso annullato." : "Accesso non riuscito: riprova."); } });
  $("[data-form]").addEventListener("submit", async e => { e.preventDefault(); es.textContent = ""; try { await A.signInWithEmailAndPassword(auth, $("#pr-email").value.trim(), $("#pr-pass").value); $("#pr-pass").value = ""; } catch (x) { errore("Email o password non corrette."); } });
  $$("[data-esci]").forEach(b => b.addEventListener("click", () => A.signOut(auth)));
  A.onAuthStateChanged(auth, u => {
    stop.forEach(f => { try { f(); } catch (e) {} }); stop = []; clienti = []; invii = []; corrente = null; const mio = ++giro;
    if (!u) return vista("ospite");
    vista("attesa"); let dentro = false;
    DB = { salvaInvio: (id, d) => d.n ? S.setDoc(S.doc(fs, "promoInvii", id), d) : S.deleteDoc(S.doc(fs, "promoInvii", id)),
      stop: c => { const t = Date.now(); return S.updateDoc(S.doc(fs, "clienti", c.uid), { marketing: false, mktTel: false, mktAt: t, mktTelAt: t, mktV: "STOP dal cliente" }); } };
    /* le regole del database danno l'elenco dei clienti solo allo staff: se rifiutano, l'account non è della pizzeria */
    const guasto = e => { if (mio !== giro) return; if (/permission-denied/.test(String((e && e.code) || e))) { clienti = []; return vista("negato"); } if (!dentro) { vista("ospite"); errore("Non riesco a leggere i clienti. Controlla internet e ricarica."); } else $("[data-esclusi]").textContent = "Collegamento perso: ricarica la pagina."; };
    stop.push(S.onSnapshot(S.collection(fs, "clienti"), q => {
      if (mio !== giro) return;
      clienti = q.docs.map(d => Object.assign({}, d.data(), { uid: d.id }));
      if (!dentro) {
        dentro = true; vista("staff"); vai("scrivi");
        stop.push(S.onSnapshot(S.collection(fs, "promoInvii"), r => {
          if (mio !== giro) return; invii = r.docs.map(d => Object.assign({}, d.data(), { id: d.id })); tutto();
          invii.filter(i => Date.now() - i.at > DURATA).forEach(i => S.deleteDoc(S.doc(fs, "promoInvii", i.id)).catch(() => {}));
        }, guasto));
      }
      tutto();
    }, guasto));
  });
}
