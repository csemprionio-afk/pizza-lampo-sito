# «Lampo Promo»: app a parte (promo.html) per mandare offerte SOLO a chi ha dato il consenso. Non tocca la cassa.
_T = testa("Lampo Promo – messaggi ai clienti", "App riservata alla pizzeria.", "promo", NOINDEX).replace("site.webmanifest", "promo.webmanifest").replace("img/icon-180.png", "img/promo-192.png").replace('<link rel="stylesheet" href="css/style.css">', '<link rel="stylesheet" href="css/style.css">\n  <link rel="stylesheet" href="css/promo.css">')
_T = _T.replace("<body>", '<body class="promo-app">', 1)
assert "css/promo.css" in _T
scrivi("promo.html", _T + '''
<header class="pr-testa"><img src="img/logo-320.webp" width="320" height="244" alt="Pizza Lampo"><div><h1>Lampo Promo</h1><p data-chi>Offerte solo a chi le ha chieste</p></div><button type="button" class="pr-esci" data-esci hidden>Esci</button></header>
<main id="contenuto" class="pr">
  <p class="pr-prova" data-prova hidden><strong>Prova.</strong> Clienti inventati: puoi provare tutto senza scrivere a nessuno.</p>

  <section data-vista="ospite" class="pr-scheda" hidden>
    <h2>Entra</h2>
    <p><strong>Titolare</strong>:</p>
    <button class="pulsante pulsante--rosso pulsante--largo" type="button" data-google>Entra con Google</button>
    <hr>
    <p><strong>Account della cassa</strong>: stessa email e password della cassa. Con questo account non usare «Entra con Google».</p>
    <form class="modulo" data-form novalidate>
      <div class="campo"><label for="pr-email">Email</label><input id="pr-email" type="email" autocomplete="username" required></div>
      <div class="campo"><label for="pr-pass">Password</label><input id="pr-pass" type="password" autocomplete="current-password" required></div>
      <button class="pulsante pulsante--contorno" type="submit">Entra</button>
    </form>
    <p class="modulo__esito" role="alert" data-esito></p>
  </section>
  <section data-vista="attesa" class="pr-scheda"><p>Mi collego…</p></section>
  <section data-vista="negato" class="pr-scheda" hidden><h2>Accesso non consentito</h2><p>Questo account non è della pizzeria.</p><button class="pulsante pulsante--contorno" type="button" data-esci>Esci</button></section>

  <div data-vista="staff" hidden>
    <nav class="pr-nav" aria-label="Sezioni"><button type="button" data-vai="scrivi" aria-current="page">Scrivi</button><button type="button" data-vai="contatti">Contatti</button><button type="button" data-vai="registro">Registro</button></nav>

    <section data-parte="scrivi">
      <fieldset class="pr-canali"><legend>Dove lo mandi?</legend>
        <label><input type="radio" name="canale" value="wa" checked><span><b>WhatsApp</b><small data-n="wa">–</small></span></label>
        <label><input type="radio" name="canale" value="sms"><span><b>SMS</b><small data-n="sms">–</small></span></label>
        <label><input type="radio" name="canale" value="mail"><span><b>Email</b><small data-n="mail">–</small></span></label>
      </fieldset>
      <p class="pr-nota" data-esclusi></p>
      <div class="pr-modelli" role="group" aria-label="Messaggi pronti" data-modelli></div>
      <div class="campo" data-oggetto-box hidden><label for="pr-ogg">Oggetto dell'email</label><input id="pr-ogg" maxlength="80"></div>
      <div class="campo"><label for="pr-testo">Il tuo messaggio</label><textarea id="pr-testo" rows="6" maxlength="600" placeholder="Ciao {nome}, stasera…"></textarea><p class="piccolo" data-conta></p></div>
      <div class="campo"><label for="pr-fine">L'offerta vale fino al (facoltativo)</label><input id="pr-fine" type="date"></div>
      <h2 class="pr-t2">Così lo vede il cliente</h2>
      <div class="pr-bolla" data-anteprima></div>
      <p class="piccolo">Nome della pizzeria e modo per dire basta si aggiungono da soli: li chiede la legge.</p>
      <div class="campo campo--consenso"><input id="pr-salta" type="checkbox" checked><label for="pr-salta">Salta chi ha già ricevuto un'offerta negli ultimi 7 giorni</label></div>
      <button class="pulsante pulsante--rosso pulsante--grande pulsante--largo" type="button" data-prepara disabled>Prepara l'invio</button>
      <p class="modulo__esito" role="alert" data-esito-scrivi></p>
    </section>

    <section data-parte="invio" hidden>
      <button type="button" class="pr-indietro" data-torna>Torna al messaggio</button>
      <h2 class="pr-t2" data-inv-titolo></h2>
      <div class="pr-barra" aria-hidden="true"><i data-inv-barra></i></div>
      <p data-inv-nota></p>
      <div data-inv-prossimo></div>
      <ol class="pr-lista" data-inv-lista></ol>
    </section>

    <section data-parte="contatti" hidden>
      <h2 class="pr-t2">Chi ha detto sì alle offerte</h2>
      <p class="pr-nota" data-riepilogo></p>
      <div class="campo"><label for="pr-cerca">Cerca per nome, telefono o email</label><input id="pr-cerca" type="search" autocomplete="off"></div>
      <ul class="pr-lista" data-contatti></ul>
    </section>

    <section data-parte="registro" hidden>
      <h2 class="pr-t2">Messaggi mandati</h2>
      <div class="pr-lista" data-registro></div>
      <h2 class="pr-t2">Prova dei consensi</h2>
      <p>Elenco con data e versione del testo di ogni consenso, da mostrare se il Garante o un cliente lo chiede.</p>
      <button type="button" class="pulsante pulsante--contorno" data-csv>Scarica i consensi (CSV)</button>
    </section>
  </div>
</main>
<script src="js/dati.js" defer></script>
<script src="js/firebase-config.js" defer></script>
<script type="module" src="js/promo.js"></script>
</body>
</html>
''')
scrivi("promo.webmanifest", json.dumps({"name": "Lampo Promo", "short_name": "Lampo Promo", "lang": "it", "id": "/promo", "start_url": "/promo", "scope": "/promo", "display": "standalone", "background_color": "#FFF8EE", "theme_color": "#33171A",
  "icons": [{"src": f"/img/promo-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": "any"} for n in (192, 512)]}, indent=2, ensure_ascii=False))
