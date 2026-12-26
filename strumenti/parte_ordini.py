
# ================= MENU (completo, con carrello) =================
MENU_DATI = json.load(open(QUI + "/menu.json"))
ALL = MENU_DATI["allergeni"]
I_PIU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
I_CARRELLO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>'
I_GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>'
I_UTENTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'

def euro(v): return ("€ %.2f" % v).replace(".", ",")
def voce_menu(v):
    nome, ing, prezzo, al = v["n"], v.get("i", ""), v["p"], v.get("a", [])
    al_txt = ", ".join(ALL[str(a)] for a in al) if al else "Nessuno dei 14 allergeni principali"
    da = "da " if v.get("md") == "parti" else ""
    testo = (nome + " " + ing).lower().replace('"', "").replace("’", "'")
    attr = nome.replace('"', "&quot;")
    return f"""        <li class="voce" data-testo="{testo}">
          <span class="voce__foto" data-foto-voce="{attr}" aria-hidden="true"></span>
          <div class="voce__info">
            <span class="voce__nome">{nome}</span>
            <span class="voce__ingredienti">{ing}</span>
            <span class="voce__allergeni">Allergeni: {al_txt}</span>
          </div>
          <span class="voce__prezzo">{da}{euro(prezzo)}</span>
          <button class="pulsante-aggiungi" type="button" data-aggiungi="{attr}" aria-label="Aggiungi {attr} al carrello">{I_PIU}</button>
        </li>"""

cat_nav = "\n".join(f'      <li><a href="#{c["id"]}">{c["nome"]}</a></li>' for c in MENU_DATI["categorie"])
cat_html = "\n".join(f"""    <section class="categoria" id="{c['id']}">
      <h2 class="rivela">{c['nome']}</h2>
      <ul class="voci">
{chr(10).join(voce_menu(v) for v in c['voci'])}
      </ul>
    </section>""" for c in MENU_DATI["categorie"])

BARRA_CARRELLO = f"""
<div class="barra-carrello" data-barra-carrello>
  <a class="barra-carrello__link" href="ordina.html">
    <span class="barra-carrello__icona">{I_CARRELLO}</span>
    <span><strong data-pezzi>0 prodotti</strong><br><span data-totale>€ 0,00</span></span>
    <span class="barra-carrello__vai">Ordina {I_FRECCIA}</span>
  </a>
</div>
<p class="sr-only" role="status" aria-live="polite" data-annuncio-carrello></p>
"""
SCRIPT_ORDINI = '<script src="js/firebase-config.js" defer></script>\n<script src="js/motore-forno.js" defer></script>\n<script src="js/forno.js" defer></script>\n<script src="js/servizio.js" defer></script>\n'

# prima pizza della vetrina: la novità con la foto (uguale alla cassa: Speciali Lampo)
_P0 = {"n": "Lampo d'oro", "p": 10, "i": "datterino giallo, fiordilatte, speck, pomodorini, rucola, parmigiano, melograno", "a": [1, 7]}
_ALL0 = ", ".join(MENU_DATI["allergeni"][str(x)] if isinstance(MENU_DATI["allergeni"], dict) else MENU_DATI["allergeni"][x] for x in _P0.get("a", []))
_N0 = len(MENU_DATI["categorie"][0]["voci"])
VETRINA = f"""
<main id="contenuto">
  <section class="vetrina" aria-label="Le nostre pizze, una alla volta" data-vetrina>
    <div class="contenitore vetrina__griglia">
      <div class="vetrina__testa">
        <h1 class="vetrina__h1">Il menu di Pizza Lampo <span>Scegli, ordina, ritira</span></h1>
        <p class="pill-forno" data-primo-ritiro></p>
        <div class="vetrina__tipi" data-vt-cat aria-label="Tipi di pizza" role="group"><button type="button" class="vetrina__tipo-btn" data-tipo="speciali" aria-pressed="true">Speciali Lampo</button><button type="button" class="vetrina__tipo-btn" data-tipo="base" aria-pressed="false">Base</button><button type="button" class="vetrina__tipo-btn" data-tipo="rosse" aria-pressed="false">Rosse</button><button type="button" class="vetrina__tipo-btn" data-tipo="bianche" aria-pressed="false">Bianche</button><button type="button" class="vetrina__tipo-btn" data-tipo="focacce" aria-pressed="false">Focacce</button><button type="button" class="vetrina__tipo-btn" data-tipo="calzoni" aria-pressed="false">Calzoni</button><button type="button" class="vetrina__tipo-btn" data-tipo="focu" aria-pressed="false">Sotto lu focu</button><button type="button" class="vetrina__tipo-btn" data-tipo="dolci" aria-pressed="false">Dolci</button></div>
      </div>
      <div class="vetrina__testo">
        <div class="vetrina__scheda" data-vt-testo aria-live="polite">
          <p class="vetrina__dove"><span data-vt-tipo>Speciali Lampo</span> <span aria-hidden="true">·</span> <span data-vt-pos>01 / {_N0:02d}</span></p>
          <h2 class="vetrina__nome" data-vt-nome>{_P0["n"]}</h2>
          <p class="vetrina__ing" data-vt-ing>{_P0["i"]}</p>
          <p class="vetrina__all" data-vt-all>Allergeni: {_ALL0}</p>
        </div>
        <div class="vetrina__azioni">
          <strong class="vetrina__prezzo" data-vt-prezzo>{_eur(_P0["p"])}</strong>
          <button class="pulsante pulsante--rosso vetrina__aggiungi" type="button" data-vt-aggiungi data-aggiungi="{_P0["n"]}">{I_PIU}Aggiungi</button>
          <button class="pulsante pulsante--contorno" type="button" data-vt-ing-btn>Ingredienti</button>
        </div>
        <div class="vetrina__nav">
          <button class="vetrina__freccia vetrina__freccia--testo" type="button" data-vt-prec aria-label="Pizza precedente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
          <button class="vetrina__freccia vetrina__freccia--testo" type="button" data-vt-succ aria-label="Pizza successiva"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
          <a class="vetrina__tutto" href="#menu-lista">Tutto il menu, con la ricerca</a>
        </div>
        <div class="vetrina__ordine" data-vt-ok hidden role="status">
          <strong>Il tuo ordine</strong> <span data-vt-ok-n></span> · <span data-vt-ok-tot></span>
          <a class="pulsante pulsante--arancio" href="ordina.html">Vai all'ordine</a>
        </div>
      </div>
      <div class="vetrina__palco" data-vt-palco>
        <canvas class="vetrina__dopo" data-vt-dopo aria-hidden="true" hidden></canvas>
        <img class="vetrina__primo" src="img/pizze/lampo-doro.webp" width="720" height="720" alt="" aria-hidden="true" fetchpriority="high" data-vt-primo>
        <canvas class="vetrina__pizza" data-vt-c1 aria-hidden="true"></canvas>
        <canvas class="vetrina__pizza" data-vt-c2 aria-hidden="true"></canvas>
        <button class="vetrina__freccia vetrina__freccia--palco vetrina__freccia--sx" type="button" data-vt-prec aria-label="Pizza precedente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
        <button class="vetrina__freccia vetrina__freccia--palco vetrina__freccia--dx" type="button" data-vt-succ aria-label="Pizza successiva"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        <p class="vetrina__nota" data-vt-nota>Foto della pizza Lampo d'oro</p>
      </div>
    </div>
  </section>
"""
menu = testa("Menu – Pizza Lampo Terni | Ordina online pizze da asporto",
             "Il menu completo di Pizza Lampo a Terni: pizze speciali, rosse, bianche, focacce, calzoni, fritti e bevande. Ordina online e ritira in Via Mentana all'orario che scegli.",
             "menu").replace("<link rel=\"stylesheet\"", "<link rel=\"stylesheet\"") + intestazione("menu.html").replace("<body>", '<body class="con-carrello">') + VETRINA + f"""
  <nav class="menu-categorie" id="menu-lista" aria-label="Categorie del menu">
    <div class="contenitore">
      <label class="cerca"><span class="sr-only">Cerca nel menu</span><input type="search" placeholder="Cerca una pizza o un ingrediente" data-cerca-menu></label>
      <ul>
{cat_nav}
      </ul>
    </div>
  </nav>

  <div class="contenitore spazio-sotto">
{cat_html}
    <p class="avviso">Allergie o intolleranze? Scrivilo nelle note dell'ordine o chiamaci: ti diciamo cosa c'è in ogni prodotto. Le bevande alcoliche si vendono solo ai maggiorenni: al ritiro potremmo chiederti un documento.</p>
  </div>
</main>

<dialog class="dialogo" data-dialogo-gusti aria-labelledby="titolo-gusti">
  <form method="dialog" class="dialogo__corpo">
    <h2 id="titolo-gusti" data-titolo-gusti>Scegli i gusti</h2>
    <p>Scegli fino a <strong data-max-gusti>5</strong> gusti. Senza gusti è una Margherita.</p>
    <div class="lista-gusti" data-lista-gusti></div>
    <div class="diete-gusti" data-diete-gusti hidden></div>
    <div class="dialogo__piede">
      <span class="dialogo__prezzo" data-prezzo-gusti>€ 0,00</span>
      <button class="pulsante pulsante--contorno" type="button" data-chiudi>Annulla</button>
      <button class="pulsante pulsante--rosso" type="button" data-conferma-gusti>Aggiungi</button>
    </div>
  </form>
</dialog>
{BARRA_CARRELLO}""" + PIEDE.replace('<script src="js/main.js" defer></script>', '<script src="js/main.js" defer></script>\n<script src="js/menu-dati.js" defer></script>\n' + SCRIPT_ORDINI + '<script src="js/carrello.js" defer></script>\n<script src="js/pizza-composta.js" defer></script>\n<script src="js/pizza-disegno.js" defer></script>\n<script src="js/vetrina.js" defer></script>\n<script src="js/menu-foto.js" defer></script>\n<script src="js/disponibilita.js" defer></script>')
scrivi("menu.html", menu)

NOINDEX = '  <meta name="robots" content="noindex">\n'

# nome, email, telefono: lo stesso modulo nella pagina account e dentro l'ordine
MODULO_DATI = """      <div class="campo"><label for="c-nome">Nome e cognome</label><input id="c-nome" name="nome" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="next" required maxlength="60"></div>
      <div class="campo"><label for="c-email">Email</label><input id="c-email" type="email" data-email-google readonly aria-describedby="c-email-nota"><small id="c-email-nota">È quella del tuo account Google.</small></div>
      <div class="campo"><label for="c-tel">Telefono</label><input id="c-tel" name="telefono" type="tel" autocomplete="tel" inputmode="tel" enterkeyhint="done" placeholder="es. 333 123 4567" required maxlength="20"><small>Serve per l'ordine: ti chiamiamo se c'è un problema.</small></div>
      <div class="campo campo--consenso"><input id="c-privacy" name="privacy" type="checkbox" required><label for="c-privacy">Ho letto l'<a href="privacy.html" target="_blank">informativa privacy</a>.</label></div>
      <fieldset class="consensi"><legend>Offerte e novità <span>(facoltativo)</span></legend>
        <div class="campo campo--consenso"><input id="c-mkt" name="marketing" type="checkbox"><label for="c-mkt">Sì, voglio ricevere offerte e novità di Pizza Lampo via <strong>email</strong></label></div>
        <div class="campo campo--consenso"><input id="c-mkt-tel" name="marketingTel" type="checkbox"><label for="c-mkt-tel">Sì, voglio ricevere offerte e novità di Pizza Lampo via <strong>SMS o WhatsApp</strong></label></div>
        <p class="piccolo">Per ordinare non serve. Vale 24 mesi; lo togli quando vuoi da «Il mio account» o rispondendo STOP. Dai 14 anni in su.</p>
      </fieldset>
      <button class="pulsante pulsante--rosso pulsante--largo" type="submit">Salva e continua """ + I_FRECCIA + """</button>
      <p class="modulo__esito" role="alert"></p>
"""

# ================= ORDINA =================
ordina = testa("Il tuo ordine – Pizza Lampo Terni", "Completa il tuo ordine da asporto da Pizza Lampo e scegli l'orario di ritiro.", "ordina", NOINDEX) \
  + intestazione("").replace("<body>", '<body class="con-carrello">') + testata("Ordina online", "Il tuo ordine", "Scegli l'orario e conferma. Paghi al ritiro.") + f"""
  <div class="contenitore spazio-sotto ordine" data-pagina-ordina>
    <p class="avviso avviso--prova" data-avviso-prova hidden>Modalità prova: gli ordini restano solo in questo browser e non arrivano in pizzeria.</p>

    <section class="quando" data-quando data-fase="controllo" aria-label="Quando puoi ordinare">
      <div class="quando__testo" role="status"><strong data-q-titolo>Controllo il forno…</strong><p data-q-testo></p></div>
      <a class="pulsante pulsante--rosso" href="tel:{TEL_LINK}" data-q-chiama hidden>{I_TEL}Chiama</a>
      <ol class="quando__linea">
        <li data-q-inizio><b>17:00</b><span>inizi a ordinare</span></li>
        <li data-q-ritiro><b>19:15</b><span>primo ritiro</span></li>
        <li data-q-fine><b>22:30</b><span>ultimo ritiro</span></li>
      </ol>
    </section>

    <section class="passo" aria-labelledby="passo-1">
      <h2 id="passo-1"><span class="passo__n">1</span>Carrello</h2>
      <div data-righe></div>
      <div class="vuoto" data-vuoto hidden>
        <div class="fumetto">{LAMPINO}<p>Lampino aspetta il tuo ordine: il carrello è vuoto.</p></div>
        <a class="pulsante pulsante--rosso" href="menu.html">Vai al menu {I_FRECCIA}</a>
      </div>
      <div class="totale" data-blocco-totale><span>Totale</span><strong data-totale-ordine>€ 0,00</strong></div>
      <label class="campo"><span>Note (es. ben cotta, già tagliata)</span><textarea data-note maxlength="300" rows="2"></textarea></label>
      <p class="piccolo">Hai un'allergia? Non scriverla qui: chiamaci prima di ordinare, <a href="tel:{TEL_LINK}">{TEL}</a>.</p>
    </section>

    <section class="passo" aria-labelledby="passo-2">
      <h2 id="passo-2"><span class="passo__n">2</span>Orario di ritiro</h2>
      <p class="passo__aiuto" data-info-forno></p>
      <div class="giorni" role="tablist" aria-label="Giorno di ritiro" data-giorni></div>
      <div class="orari" data-orari></div>
    </section>

    <section class="passo" aria-labelledby="passo-3">
      <h2 id="passo-3"><span class="passo__n">3</span>I tuoi dati</h2>
      <div data-blocco-ospite>
        <p>Entra con Google: un tocco, nessuna password nuova. Carrello e orario restano qui.</p>
        <button class="pulsante pulsante--google pulsante--largo" type="button" data-accedi-qui>{I_GOOGLE}Accedi per ordinare</button>
        <p class="modulo__esito" role="alert" data-esito-accesso></p>
      </div>
      <div data-blocco-profilo hidden>
        <p>Solo la prima volta: controlla il nome e scrivi il telefono.</p>
        <form class="modulo" data-modulo="completa" novalidate>
{MODULO_DATI}        </form>
      </div>
      <div data-blocco-utente hidden>
        <p class="riepilogo-utente"><strong data-u-nome></strong><br><span data-u-tel></span> · <span data-u-email></span></p>
        <a class="link" href="account.html">Modifica i dati</a>
      </div>
    </section>

    <p class="conferma-legale">La pizzeria ti conferma l'ordine in pochi secondi. Inviando accetti le <a href="condizioni.html">condizioni di vendita</a> (cibo fresco: niente recesso) e l'<a href="privacy.html">informativa privacy</a>.</p>
    <div class="conferma">
      <p class="conferma__riepilogo" data-riepilogo>Scegli un orario di ritiro.</p>
      <button class="pulsante pulsante--rosso pulsante--grande" type="button" data-invia disabled>Ordina con obbligo di pagare</button>
      <p class="modulo__esito" role="alert" data-esito></p>
    </div>
  </div>

  <div class="contenitore spazio-sotto fatto" data-fatto hidden tabindex="-1">
    <div class="fatto__scheda">
      <div data-f-nuovo>
        <p class="occhiello">Ordine inviato</p>
        <h2>Aspetta un attimo…</h2>
        <p>La pizzeria sta controllando il forno. <span class="attesa" aria-hidden="true"><i></i><i></i><i></i></span></p>
        <p class="avviso" data-f-lento role="status" hidden><strong>L'ordine non è ancora confermato.</strong> Ci vuole più del solito: tieni aperta questa pagina, oppure chiamaci al <a href="tel:{TEL_LINK}">{TEL}</a>.</p>
      </div>
      <div data-f-ok hidden>
        <p class="occhiello">Ordine confermato</p>
        <h2>Ci vediamo alle <span data-f-ora></span></h2>
        <p class="fatto__codice">Il tuo numero<br><strong data-f-num></strong></p>
        <p data-f-msg></p>
        <button class="link" type="button" data-f-salva>Salva la conferma sul telefono</button>
      </div>
      <div data-f-no hidden>
        <p class="occhiello">Ordine non accettato</p>
        <h2>Ci dispiace!</h2>
        <p data-f-motivo></p>
        <button class="pulsante pulsante--rosso" type="button" data-f-proposta hidden></button>
      </div>
      <ol class="stati" data-f-stati>
        <li data-stato="nuovo">Inviato</li><li data-stato="accettato">Confermato</li><li data-stato="in_forno">In forno</li><li data-stato="pronto">Pronto</li>
      </ol>
      <div class="annulla-box" data-f-annulla-box hidden>
        <button class="link link--rosso" type="button" data-f-annulla>Annulla l'ordine</button>
        <p class="piccolo" data-f-annulla-msg role="status"></p>
      </div>
      <div class="azioni"><a class="pulsante pulsante--contorno" href="account.html#ordini">I miei ordini</a><a class="pulsante pulsante--contorno" href="{MAPS}" target="_blank" rel="noopener">{I_PIN}Indicazioni</a></div>
    </div>
  </div>
</main>
""" + PIEDE.replace('<script src="js/main.js" defer></script>', '<script src="js/main.js" defer></script>\n<script src="js/menu-dati.js" defer></script>\n' + SCRIPT_ORDINI + '<script src="js/carrello.js" defer></script>\n<script src="js/ordina.js" defer></script>')
scrivi("ordina.html", ordina)

# ================= ACCOUNT =================
account = testa("Il mio account – Pizza Lampo Terni", "Accedi o registrati per ordinare online da Pizza Lampo.", "account", NOINDEX) \
  + intestazione("") + testata("Area cliente", "Il mio account", "Accedi per ordinare, rivedere i tuoi ordini e gestire i tuoi dati.") + f"""
  <div class="contenitore spazio-sotto area" data-pagina-account>
    <p class="avviso avviso--prova" data-avviso-prova hidden>Modalità prova: l'account resta solo in questo browser. Non usare una password vera.</p>

    <div data-vista-ospite class="accesso">
      <div class="riquadro accesso__carta">
        <p class="occhiello">Passo 1 di 2</p>
        <h2>Entra in un tocco</h2>
        <div class="accesso__pulsanti">
          <button class="pulsante pulsante--google pulsante--largo" type="button" data-accedi="google" data-google>{I_GOOGLE}Continua con Google</button>
          <button class="pulsante pulsante--facebook pulsante--largo" type="button" data-accedi="facebook" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M13.4 21v-7.2h2.4l.4-2.8h-2.8V9.2c0-.8.2-1.4 1.4-1.4h1.5V5.3c-.3 0-1.1-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7V11H8.2v2.8h2.3V21z" fill="#1877F2"/></svg>Continua con Facebook</button>
          <button class="pulsante pulsante--apple pulsante--largo" type="button" data-accedi="apple" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.2 1-4 2.5-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-4zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z"/></svg>Continua con Apple</button>
        </div>
        <p class="modulo__esito" role="alert" data-esito-google></p>
        <ul class="accesso__vantaggi">
          <li><b>Niente password nuove</b> – usi un account che hai già.</li>
          <li><b>Ordini in un minuto</b> – scegli le pizze e l'orario di ritiro.</li>
          <li><b>Ritrovi i tuoi ordini</b> – e li rifai con un tocco.</li>
        </ul>
        <p class="piccolo">Riceviamo solo nome, email e foto del profilo. Il telefono te lo chiediamo noi, per l'ordine. <a href="privacy.html">Privacy</a></p>
      </div>
      <div class="accesso__lampino" aria-hidden="true">
        <div class="fumetto fumetto--alto"><p>Entra, scegli la pizza e passa a prenderla: al resto ci penso io!</p></div>
        <div class="lampino-vola">{LAMPINO}</div>
      </div>
    </div>

    <form class="riquadro modulo" data-modulo="completa" data-vista-completa hidden novalidate>
      <p class="occhiello">Passo 2 di 2</p>
      <h2>Ultimo passo</h2>
{MODULO_DATI}    </form>

    <div data-vista-utente hidden>
      <div class="area__testa">
        <h2>Ciao, <span data-u-nome></span></h2>
        <div class="azioni"><a class="pulsante pulsante--rosso" href="ordina.html" data-continua hidden>Continua l'ordine <span data-continua-n></span>{I_FRECCIA}</a><a class="pulsante pulsante--rosso" href="menu.html" data-nuovo>Nuovo ordine {I_FRECCIA}</a><button class="pulsante pulsante--contorno" type="button" data-esci>Esci</button></div>
      </div>

      <nav class="salti" aria-label="In questa pagina"><a href="#ordini">Ordini</a><a href="#dati">I miei dati</a><a href="#privacy">Privacy</a></nav>

      <section id="ordini" class="area__sezione">
        <h3>I miei ordini</h3>
        <div data-lista-ordini><p>Caricamento…</p></div>
      </section>

      <section id="dati" class="area__sezione">
        <h3>I miei dati</h3>
        <form class="riquadro modulo" data-modulo="profilo" novalidate>
          <div class="campo"><label for="p-nome">Nome e cognome</label><input id="p-nome" name="nome" type="text" required maxlength="60"></div>
          <div class="campo"><label for="p-email">Email</label><input id="p-email" type="email" data-u-email-campo readonly aria-describedby="p-email-nota"><small id="p-email-nota">È quella del tuo account Google.</small></div>
          <div class="campo"><label for="p-tel">Telefono</label><input id="p-tel" name="telefono" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20"></div>
          <fieldset class="consensi"><legend>Offerte e novità <span>(facoltativo)</span></legend>
        <div class="campo campo--consenso"><input id="p-mkt" name="marketing" type="checkbox"><label for="p-mkt">Sì, voglio ricevere offerte e novità di Pizza Lampo via <strong>email</strong></label></div>
        <div class="campo campo--consenso"><input id="p-mkt-tel" name="marketingTel" type="checkbox"><label for="p-mkt-tel">Sì, voglio ricevere offerte e novità di Pizza Lampo via <strong>SMS o WhatsApp</strong></label></div>
        <p class="piccolo">Per ordinare non serve. Vale 24 mesi; lo togli quando vuoi: togli la spunta e salva, o rispondi STOP. Dai 14 anni in su.</p>
      </fieldset>
          <button class="pulsante pulsante--rosso" type="submit">Salva</button>
          <p class="modulo__esito" role="status"></p>
        </form>
      </section>

      <section id="privacy" class="area__sezione">
        <h3>Privacy</h3>
        <div class="riquadro">
          <p>Puoi scaricare una copia di tutti i tuoi dati o eliminare l'account. Eliminando l'account cancelliamo profilo e storico ordini.</p>
          <div class="azioni">
            <button class="pulsante pulsante--contorno" type="button" data-esporta>Scarica i miei dati</button>
            <button class="pulsante pulsante--pericolo" type="button" data-elimina>Elimina account</button>
          </div>
          <div class="spazio-sopra" data-conferma-elimina hidden>
            <p>Cancelliamo profilo e storico ordini. Google ti chiederà di confermare chi sei.</p>
            <button class="pulsante pulsante--pericolo" type="button">Elimina definitivamente</button>
            <p class="modulo__esito" role="alert"></p>
          </div>
          <pre class="esportazione" data-esportazione hidden></pre>
        </div>
      </section>
    </div>
  </div>
</main>
""" + PIEDE.replace('<script src="js/main.js" defer></script>', '<script src="js/main.js" defer></script>\n<script src="js/menu-dati.js" defer></script>\n' + SCRIPT_ORDINI + '<script src="js/carrello.js" defer></script>\n<script src="js/account.js" defer></script>')
scrivi("account.html", account)


