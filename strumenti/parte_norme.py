# v31 – NORME: privacy, cookie, condizioni, garanzia legale, accessibilità (aggiornate a dicembre 2026)
# Dati della società: quando arrivano dalla visura si scrivono qui e compaiono da soli in tutte le pagine.
import os as _os
SOCIETA = {"nome": "", "sede": "", "rea": "", "pec": ""}
CHI = (f"{SOCIETA['nome']}, con l'insegna Pizza Lampo" if SOCIETA["nome"] else "Pizza Lampo") + f" – P.IVA {PIVA}" + (f" – REA {SOCIETA['rea']}" if SOCIETA["rea"] else "") \
    + (f" – sede legale {SOCIETA['sede']}" if SOCIETA["sede"] else "") + f" – {VIA}, {CAP} {CITTA} (TR)" + (f" – PEC {SOCIETA['pec']}" if SOCIETA["pec"] else "")
CONT = f'Telefono <a href="tel:{TEL_LINK}">{TEL}</a>, email <a href="mailto:{EMAIL}">{EMAIL}</a>'
AGG = '<p class="piccolo">Ultimo aggiornamento: 26 dicembre 2026.</p>'
def _legale(nome, titolo_pagina, descr, occhiello, titolo, sotto, corpo):
    scrivi(nome + ".html", testa(titolo_pagina, descr, nome) + intestazione("") + testata(occhiello, titolo, sotto) + f'''
  <section class="sezione"><div class="contenitore testo-legale">
{corpo}
  </div></section>
</main>
''' + PIEDE)
def _righe(l): return "<dl class=\"legale-dati\">" + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in l) + "</dl>"

_legale("privacy", "Informativa privacy – Pizza Lampo Terni", "Come Pizza Lampo tratta nome, telefono, email e ordini dei clienti (artt. 13 GDPR e 130 Codice privacy).", "Privacy", "Informativa privacy",
  "Quali dati usiamo, perché, per quanto tempo e come li controlli tu (art. 13 GDPR).", f'''
    <div class="in-breve"><strong>In breve</strong><ul><li>Nome, telefono ed email servono <strong>solo per l'ordine</strong>.</li><li>Le offerte arrivano <strong>solo se le hai scelte tu</strong>, e le fermi quando vuoi.</li><li>Niente pubblicità di terzi, niente profilazione, niente vendita di dati.</li><li>Dal tuo account scarichi i dati o elimini tutto da solo.</li></ul></div>
    {AGG}
    <h2>Chi è il titolare</h2>
    <p>{CHI}. {CONT}. Scrivi qui per qualsiasi domanda sui tuoi dati.</p>

    <h2>Quali dati usiamo e perché</h2>
    {_righe([
      ("Nome e cognome", "Per intestare l'ordine e consegnarlo alla persona giusta. Ce lo dà Google quando accedi e puoi correggerlo. <em>Base: contratto (art. 6.1.b GDPR).</em>"),
      ("Numero di telefono", "Lo scrivi tu. Serve per chiamarti se c'è un problema con l'ordine. Non lo usiamo per le offerte se non hai messo la spunta. <em>Base: contratto (art. 6.1.b).</em>"),
      ("Email", "È quella del tuo account Google: serve per l'accesso e per riconoscere i tuoi ordini. Non la usiamo per le offerte se non hai messo la spunta. <em>Base: contratto (art. 6.1.b).</em>"),
      ("Foto del profilo", "Google la mostra all'accesso. Non la salviamo nei nostri archivi."),
      ("Ordini", "Prodotti, modifiche, orario di ritiro, note e totale: per preparare l'ordine e mostrarti lo storico. <em>Base: contratto (art. 6.1.b).</em>"),
      ("Offerte e novità", "Email, oppure SMS e WhatsApp: due caselle separate, mai già spuntate. <em>Base: il tuo consenso (art. 6.1.a GDPR e art. 130 Codice privacy).</em>"),
      ("Dati tecnici", "Indirizzo IP, browser e pagina richiesta, per consegnare il sito e proteggerlo. <em>Base: legittimo interesse alla sicurezza (art. 6.1.f).</em>"),
    ])}
    <p>Nome, telefono ed email sono <strong>necessari per ordinare online</strong>: senza, puoi sempre ordinare al telefono o in pizzeria. Il consenso alle offerte è <strong>facoltativo</strong>: senza, ordini lo stesso e allo stesso prezzo.</p>

    <h2>Offerte e novità</h2>
    <ul>
      <li>Ti scriviamo solo sul canale che hai scelto, a nome di Pizza Lampo.</li>
      <li>Salviamo data della scelta e testo che hai accettato, per poterlo dimostrare.</li>
      <li>Il consenso vale <strong>24 mesi</strong>: poi smettiamo, a meno che tu non lo confermi di nuovo.</li>
      <li>Lo togli quando vuoi, gratis: da «Il mio account», rispondendo STOP al messaggio o scrivendoci. I messaggi già ricevuti restano leciti.</li>
      <li>Teniamo un registro di quali messaggi ti abbiamo mandato e quando, per non scriverti troppo spesso.</li>
      <li>Nelle email non mettiamo pixel di tracciamento: non sappiamo se le apri.</li>
      <li>Il consenso può darlo chi ha almeno 14 anni.</li>
    </ul>

    <h2>Allergie e salute</h2>
    <p>Un'allergia è un dato sulla salute, che la legge protegge di più (art. 9 GDPR). Per questo ti chiediamo di <strong>parlarne al telefono</strong> prima di ordinare e di non scriverla nelle note. Se la scrivi lo stesso, la usiamo solo per quell'ordine, perché ce lo hai chiesto tu.</p>

    <h2>Chi riceve i dati</h2>
    <ul>
      <li>Il personale della pizzeria: l'ordine arriva alla cassa con nome e telefono.</li>
      <li><strong>Google Ireland Ltd</strong> (Firebase): accesso, profilo e ordini. Archivio degli ordini nell'Unione europea; il servizio di accesso può trattare i dati anche negli Stati Uniti.</li>
      <li><strong>Cloudflare, Inc.</strong>: consegna e protezione del sito.</li>
      <li><strong>WhatsApp Ireland Ltd</strong>, il tuo operatore telefonico o il servizio email: solo se hai scelto di ricevere le offerte su quel canale.</li>
    </ul>
    <p>Per i trasferimenti verso gli Stati Uniti valgono il Data Privacy Framework UE-USA e le clausole contrattuali standard. Non vendiamo né cediamo i dati a nessuno. Non prendiamo decisioni automatiche su di te e non facciamo profilazione.</p>

    <h2>Per quanto tempo</h2>
    {_righe([("Profilo", "Finché tieni l'account: lo elimini tu quando vuoi."), ("Ordini dal sito", "24 mesi, poi si cancellano."), ("Consenso alle offerte", "24 mesi, o meno se lo togli."), ("Registro dei messaggi inviati", "24 mesi."), ("Messaggi che ci scrivi", "Il tempo di risponderti, al massimo 12 mesi."), ("Dati tecnici", "I tempi previsti da Cloudflare per la sicurezza.")])}
    <p>Restano salvi i documenti fiscali, che la legge ci obbliga a tenere 10 anni.</p>

    <h2>I tuoi diritti</h2>
    <p>Puoi vedere i tuoi dati, correggerli, cancellarli, averne una copia, limitarne l'uso e opporti (artt. 15–22 GDPR). Da «<a href="account.html">Il mio account</a>» fai da solo quasi tutto: cambi nome e telefono, scegli le offerte, scarichi i dati, elimini l'account. Per il resto scrivi a <a href="mailto:{EMAIL}">{EMAIL}</a>: rispondiamo entro un mese.</p>
    <p>Se pensi che qualcosa non vada puoi fare reclamo al <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">Garante per la protezione dei dati personali</a>.</p>

    <h2>Se ci scrivi</h2>
    <p>Il modulo contatti apre la tua app di posta: sei tu a inviare il messaggio. Usiamo nome, recapito e testo solo per risponderti (art. 6.1.b).</p>
''')

_legale("cookie", "Cookie – Pizza Lampo Terni", "Quali strumenti tecnici usa il sito di Pizza Lampo e perché non serve un banner.", "Cookie", "Informativa cookie",
  "Solo strumenti tecnici: niente pubblicità, niente statistiche, niente profilazione.", f'''
    {AGG}
    <h2>Perché non vedi un banner</h2>
    <p>Le Linee guida del Garante privacy del 10 giugno 2021 chiedono il consenso solo per cookie e strumenti che non sono tecnici. Qui ci sono solo quelli necessari al servizio che chiedi: basta questa pagina (art. 122 Codice privacy).</p>
    <h2>Cosa resta nel tuo browser</h2>
    {_righe([("Carrello", "«pl_carrello_v2»: i prodotti scelti, finché non svuoti il carrello."), ("Ordine in corso", "Orario e note che stai scrivendo: si cancellano quando chiudi la scheda o invii l'ordine."), ("Accesso", "Solo se accedi: i dati di Firebase che ti tengono collegato, finché non premi «Esci»."), ("Sicurezza", "Cloudflare può usare cookie tecnici per bloccare il traffico malevolo.")])}
    <h2>Servizi esterni, solo se li apri tu</h2>
    <ul>
      <li><strong>Mappa di Google</strong>: si carica solo se premi «Mostra la mappa».</li>
      <li><strong>Accesso con Google</strong>: si collega a Google quando apri la pagina dell'ordine o il tuo account.</li>
    </ul>
    <p>Caratteri, menu, foto e orari del forno arrivano dal nostro stesso indirizzo.</p>
    <h2>Come cancellarli</h2>
    <p>Premi «Esci» nel tuo account, svuota il carrello, oppure usa «cancella dati dei siti» nelle impostazioni del browser.</p>
''')

_legale("condizioni", "Condizioni di vendita – Pizza Lampo Terni", "Condizioni per gli ordini online con ritiro in pizzeria da Pizza Lampo, Terni.", "Ordini online", "Condizioni di vendita",
  "Come funzionano gli ordini dal sito: semplice, chiaro, senza sorprese.", f'''
    <div class="in-breve"><strong>In breve</strong><ul><li>Ordini online, ritiri e <strong>paghi in pizzeria</strong>. Niente consegna.</li><li>L'ordine vale quando ricevi il tuo <strong>numero di ritiro</strong>.</li><li>Cibo preparato al momento: <strong>niente recesso di 14 giorni</strong>, ma puoi annullare finché la pizza non è in preparazione.</li></ul></div>
    {AGG}
    <h2>1. Chi vende</h2>
    <p>{CHI}. {CONT}.</p>
    <h2>2. Come si ordina</h2>
    <p>Scegli i prodotti, le modifiche e l'orario; controlli il riepilogo e puoi ancora correggere tutto; poi premi «Ordina con obbligo di pagare». La pizzeria risponde sul sito in pochi secondi:</p>
    <ul>
      <li><strong>Confermato</strong>: ricevi il numero di ritiro (es. T12). In quel momento il contratto è concluso.</li>
      <li><strong>Non confermato</strong>: per esempio se il forno è pieno. Ti proponiamo un altro orario, senza obblighi per te.</li>
    </ul>
    <p>La conferma si può salvare dalla pagina dell'ordine e resta in «Il mio account» per 24 mesi. Il contratto è in italiano. Servono un account Google e un numero di telefono. Le offerte sono facoltative e non cambiano il prezzo.</p>
    <h2>3. Prezzi e pagamento</h2>
    <p>I prezzi sono in euro, IVA compresa. Vale il totale indicato nella conferma. Ogni ingrediente in più costa quanto scritto accanto; togliendone uno il prezzo può scendere, ma mai sotto la metà del prezzo della pizza (senza pomodoro resta uguale). Non ci sono altri costi. Paghi <strong>al ritiro, in pizzeria</strong>: sul sito non chiediamo dati di pagamento.</p>
    <h2>4. Ritiro</h2>
    <p>In {VIA}, {CITTA}, all'orario confermato. Gli orari dipendono dal forno, in tempo reale. Se tardi la pizza ti aspetta, ma potrebbe non essere più appena sfornata.</p>
    <h2>5. Annullare o cambiare</h2>
    <p>Annulli dal sito finché la pizza non è in preparazione, senza spese. Per cambiare qualcosa chiama il <a href="tel:{TEL_LINK}">{TEL}</a>.</p>
    <h2>6. Diritto di recesso</h2>
    <p>Pizze e cibi preparati al momento si deteriorano in fretta e spesso sono personalizzati: per questo il recesso di 14 giorni non si applica (art. 59, comma 1, lettere c e d, Codice del consumo). Per le bevande confezionate e sigillate, se sono l'unico contenuto dell'ordine, puoi recedere entro 14 giorni dalla pagina «<a href="recesso.html">Recedere dal contratto qui</a>».</p>
    <h2>7. Allergeni e ingredienti</h2>
    <p>Accanto a ogni prodotto trovi ingredienti e allergeni (Reg. UE 1169/2011). Gli ingredienti che aggiungi possono portarne altri. In cucina lavoriamo farina di grano, latte e altri allergeni: <strong>non possiamo escludere tracce</strong>. Se hai un'allergia chiamaci prima di ordinare: <a href="tel:{TEL_LINK}">{TEL}</a>.</p>
    <h2>8. Immagini</h2>
    <p>Le immagini dei prodotti sono illustrative e in parte create o composte con l'aiuto dell'intelligenza artificiale. Contano gli ingredienti scritti: la pizza vera può essere diversa nell'aspetto.</p>
    <h2>9. Garanzia e reclami</h2>
    <p>Se l'ordine non è quello che hai chiesto dillo subito al ritiro o chiamaci: rimediamo. Vale la <a href="garanzia.html">garanzia legale di conformità</a>. Per i reclami scrivi a <a href="mailto:{EMAIL}">{EMAIL}</a>: rispondiamo entro 7 giorni.</p>
    <h2>10. Offerte</h2>
    <p>Ogni offerta indica cosa comprende e fino a quando vale. Salvo indicazione diversa, le offerte non si sommano.</p>
    <h2>11. Dati personali</h2>
    <p>Li spieghiamo nell'<a href="privacy.html">informativa privacy</a>.</p>
    <h2>12. Legge e controversie</h2>
    <p>Si applica la legge italiana. È competente il giudice del luogo dove vive il consumatore. Prima del giudice puoi provare una soluzione extragiudiziale (ADR), per esempio la conciliazione presso la Camera di commercio.</p>
''')

_legale("recesso", "Recedere dal contratto qui – Pizza Lampo Terni", "Funzione di recesso online di Pizza Lampo (art. 54-bis del Codice del consumo).", "Ordini online", "Recedere dal contratto qui",
  "Per le bevande confezionate e sigillate, entro 14 giorni dal ritiro.", f'''
    <h2>Quando si può</h2>
    <p>Il recesso di 14 giorni <strong>non vale per pizze, fritti e altri cibi freschi</strong> (art. 59 del Codice del consumo). Vale per bevande e prodotti confezionati ancora sigillati. Se la pizza non è ancora in preparazione, annulla invece l'ordine da «<a href="account.html">Il mio account</a>».</p>
    <h2>Dichiarazione di recesso</h2>
    <form class="modulo" data-recesso novalidate>
      <div class="campo"><label for="re-nome">Nome e cognome</label><input id="re-nome" name="nome" autocomplete="name" maxlength="60" required></div>
      <div class="campo"><label for="re-num">Numero e giorno dell'ordine (es. T12, 26 dicembre)</label><input id="re-num" name="ordine" maxlength="60" required></div>
      <div class="campo"><label for="re-cosa">Prodotti da restituire</label><input id="re-cosa" name="prodotti" maxlength="120" required></div>
      <div class="campo"><label for="re-email">La tua email</label><input id="re-email" name="email" type="email" autocomplete="email" maxlength="100" required></div>
      <button class="pulsante pulsante--rosso" type="submit">Conferma recesso</button>
      <p class="modulo__esito" role="alert"></p>
    </form>
    <p class="piccolo">Si apre la tua app di posta con la dichiarazione già scritta per noi, in copia a te: premi invia. Ti confermiamo per email di averla ricevuta. Poi riporti i prodotti in pizzeria e ti rimborsiamo entro 14 giorni.</p>
''')

# L'avviso armonizzato ufficiale (Reg. UE 2025/1960) si mostra tale e quale, a colori: basta mettere il file in sito/img/avviso-garanzia.png
_AVV = _os.path.exists(str(OUT / "img/avviso-garanzia.png"))
AVVISO_PDF = "https://www.mimit.gov.it/images/stories/documenti/Legal_guarantee_notice_ITN.pdf"
_legale("garanzia", "Garanzia legale – Pizza Lampo Terni", "La garanzia legale di conformità sui prodotti di Pizza Lampo e l'avviso armonizzato dell'Unione europea.", "I tuoi diritti", "Garanzia legale",
  "Quello che compri deve essere come promesso. Lo dice la legge.", f'''
    {'<p><img class="avviso-ue" src="img/avviso-garanzia.png" alt="Avviso armonizzato dell\'Unione europea sulla garanzia legale di conformità"></p>' if _AVV else ''}
    <p><a class="pulsante pulsante--rosso" href="{AVVISO_PDF}" target="_blank" rel="noopener">Apri l'avviso ufficiale dell'Unione europea (PDF)</a></p>
    <h2>In parole semplici</h2>
    <p>Per legge il venditore risponde dei difetti dei beni venduti ai consumatori per due anni dalla consegna (artt. 128 e seguenti del Codice del consumo). Hai diritto alla sostituzione o, se non è possibile, a una riduzione del prezzo o al rimborso, senza spese.</p>
    <h2>Per una pizza cosa vuol dire</h2>
    <p>Il cibo fresco va consumato subito: controlla l'ordine al ritiro. Se manca qualcosa, è sbagliato o non va bene, diccelo subito o chiama il <a href="tel:{TEL_LINK}">{TEL}</a>: lo rifacciamo o ti rimborsiamo.</p>
''')

_legale("accessibilita", "Accessibilità – Pizza Lampo Terni", "Come rendiamo il sito di Pizza Lampo facile da usare per tutti e come segnalare un problema.", "Per tutti", "Accessibilità",
  "Vogliamo che chiunque riesca a ordinare.", f'''
    {AGG}
    <h2>Cosa abbiamo fatto</h2>
    <ul><li>Il sito si usa anche solo con la tastiera e con i lettori di schermo.</li><li>I testi si ingrandiscono con il telefono o il browser.</li><li>Le animazioni si fermano: con il tasto pausa, o da sole se nel telefono hai scelto «riduci movimento».</li><li>Le immagini importanti hanno una descrizione.</li></ul>
    <p>Prendiamo come riferimento le linee guida WCAG 2.1, livello AA. Il controllo lo facciamo noi con strumenti automatici: qualche punto può ancora sfuggire.</p>
    <h2>Hai trovato un ostacolo?</h2>
    <p>Dillo a noi: {CONT}. Al telefono puoi anche ordinare direttamente, allo stesso prezzo.</p>
''')
exec(open(QUI + "/parte_promo.py").read())
pagine = [("", "1.0"), ("menu", "0.9"), ("chi-siamo", "0.7"), ("foto", "0.6"), ("dove-siamo", "0.9"), ("condizioni", "0.3"), ("garanzia", "0.2"), ("recesso", "0.2"), ("privacy", "0.2"), ("cookie", "0.2"), ("accessibilita", "0.2")]
scrivi("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITO}/{p}</loc><priority>{pr}</priority></url>\n" for p, pr in pagine) + "</urlset>\n")
