
# ================= FOTO: il giro della pizzeria con Lampino =================
FOTO = [
  ("forno", 960, 1280, "Il forno", "Qui dentro si fa sul serio: forno caldo e maioliche colorate.", "Benvenuto! Io abito qui, vicino al forno. Vieni che ti faccio fare un giro!"),
  ("banco", 960, 1280, "Il banco", "L'impasto si stende al momento, davanti a te.", "Guarda: la tua pizza nasce qui, stesa a mano al momento."),
  ("pizza", 1442, 1600, "Appena sfornata", "Bordo alto, mozzarella che fila, salame piccante.", "Questa è appena uscita dal forno. Senti il profumo?"),
  ("fritti", 1066, 1600, "I fritti", "Crocchette, olive ascolane, anelli di cipolla, frittelle.", "Croccanti fuori, morbidi dentro: prendine un cestino!"),
  ("dolci", 960, 1280, "I dolci", "Le torte della vetrina, per chiudere in bellezza.", "E alla fine... il dolce! Ci vediamo in Via Mentana!"),
]
carte_foto = "\n".join(f"""        <figure class="f3d" data-f3d data-lampino="{l}">
          <div class="f3d__carta"><div class="f3d__tilt" data-tilt>
            <img src="img/foto/{n}.webp" data-prof="img/foto/{n}-prof.webp" width="{w}" height="{h}" alt="{t}: {d}" loading="{'eager' if i == 0 else 'lazy'}" decoding="async">
            <span class="f3d__luce" aria-hidden="true"></span>
          </div></div>
          <figcaption><span class="f3d__num">0{i+1}</span><strong>{t}</strong><span>{d}</span></figcaption>
        </figure>""" for i, (n, w, h, t, d, l) in enumerate(FOTO))
foto = testa("Foto – Pizza Lampo Terni | Il forno, le pizze, la pizzeria",
             "Fai un giro dentro Pizza Lampo in Via Mentana a Terni: il forno, il banco, le pizze appena sfornate, i fritti e i dolci.",
             "foto") + intestazione("foto.html") + testata("Foto", "Dentro Pizza Lampo", "Fai un giro con Lampino: il forno, il banco, le pizze appena sfornate, i fritti e i dolci.") + f"""
  <section class="giro" data-giro aria-label="Il giro della pizzeria">
    <div class="contenitore giro__griglia">
      <aside class="giro__guida" aria-hidden="true">
        <div class="giro__lampino" data-giro-lampino>
          <p class="giro__fumetto" data-giro-fumetto>Benvenuto! Vieni che ti faccio fare un giro!</p>
          <div class="giro__mascotte lampino-vola">{LAMPINO}</div>
          <div class="giro__punti" data-giro-punti></div>
        </div>
      </aside>
      <div class="giro__foto">
{carte_foto}
      </div>
    </div>
  </section>

  <section class="sezione" data-bacheca-wrap hidden>
    <div class="contenitore">
      <p class="occhiello">Dalla pizzeria</p>
      <h2>Le ultime foto</h2>
      <div class="galleria" data-galleria aria-live="polite"></div>
    </div>
  </section>

  <section class="sezione sezione--crema invito">
    <div class="contenitore">
      <h2>Ti è venuta fame?</h2>
      <div class="azioni"><a class="pulsante pulsante--rosso" href="menu.html">Ordina online {I_FRECCIA}</a><a class="pulsante pulsante--contorno" href="dove-siamo.html">{I_PIN}Come arrivare</a></div>
    </div>
  </section>
</main>
""" + PIEDE.replace('<script src="js/main.js" defer></script>', '<script src="js/main.js" defer></script>\n<script src="js/foto.js" defer></script>')
scrivi("foto.html", foto)

# ================= AREA RISERVATA (solo per la pizzeria) =================
admin = testa("Area riservata – Pizza Lampo", "Area riservata della pizzeria.", "admin", NOINDEX) \
  + intestazione("") + testata("Solo per la pizzeria", "Area riservata", "Ordini dal sito in tempo reale, clienti, numeri e foto del sito.") + f"""
  <div class="contenitore spazio-sotto adm" data-admin>
    <div class="riquadro" data-a-ospite hidden>
      <h2>Entra</h2>
      <p><strong>Titolare</strong> (csemprionio@gmail.com): entra con Google.</p>
      <button class="pulsante pulsante--google" type="button" data-a-google>{I_GOOGLE}Entra con Google</button>
      <hr>
      <p><strong>Account della cassa</strong> (danaproietti3@gmail.com): entra con la <strong>stessa email e password della cassa</strong>. Per questo account non usare «Entra con Google».</p>
      <form class="modulo" data-a-form novalidate>
        <div class="campo"><label for="a-email">Email</label><input id="a-email" type="email" autocomplete="username" required></div>
        <div class="campo"><label for="a-pass">Password</label><input id="a-pass" type="password" autocomplete="current-password" required></div>
        <button class="pulsante pulsante--rosso" type="submit">Entra</button>
      </form>
      <p class="modulo__esito" role="alert" data-a-esito></p>
    </div>

    <div class="riquadro" data-a-negato hidden>
      <h2>Accesso non consentito</h2>
      <p>L'account <strong data-a-chi></strong> non è della pizzeria.</p>
      <button class="pulsante pulsante--contorno" type="button" data-a-esci>Esci</button>
    </div>

    <div data-a-staff hidden>
      <div class="area__testa">
        <h2>Ciao! <small data-a-chi-2></small></h2>
        <div class="azioni"><span class="stato" data-a-cassa>Controllo la cassa…</span><button class="pulsante pulsante--contorno" type="button" data-a-esci>Esci</button></div>
      </div>
      <div class="adm-schede" role="tablist">
        <button role="tab" data-scheda="oggi" aria-selected="true">Oggi</button>
        <button role="tab" data-scheda="ordini" aria-selected="false">Ordini</button>
        <button role="tab" data-scheda="clienti" aria-selected="false">Clienti</button>
        <button role="tab" data-scheda="foto" aria-selected="false">Foto del sito</button>
      </div>

      <section data-pannello="oggi">
        <div class="adm-numeri" data-a-numeri></div>
        <h3 class="spazio-sopra">Ordini di oggi, in tempo reale</h3>
        <div class="adm-lista" data-a-oggi></div>
        <h3 class="spazio-sopra">Più ordinati (30 giorni)</h3>
        <div class="adm-scorri"><table class="adm-tabella"><thead><tr><th>Prodotto</th><th>Pezzi</th></tr></thead><tbody data-a-top></tbody></table></div>
      </section>

      <section data-pannello="ordini" hidden>
        <label class="cerca"><span class="sr-only">Cerca</span><input type="search" placeholder="Cerca nome, telefono o prodotto" data-a-cerca-ordini></label>
        <div class="adm-lista spazio-sopra" data-a-ordini></div>
      </section>

      <section data-pannello="clienti" hidden>
        <div class="azioni"><button class="pulsante pulsante--contorno" type="button" data-a-csv>Scarica elenco (CSV)</button></div>
        <p class="piccolo">Per mandare offerte usa <a href="promo.html"><strong>Lampo Promo</strong></a>: sceglie da sola chi ha dato il consenso. L'elenco qui serve solo per gli ordini. Offerte: <strong>email</strong> solo a chi ha «Offerte email» su sì, <strong>SMS e WhatsApp</strong> solo a chi ha «Offerte telefono» su sì. Prima di ogni invio scarica l'elenco aggiornato: chi ha tolto la spunta non va più contattato.</p>
        <div class="adm-scorri spazio-sopra"><table class="adm-tabella"><thead><tr><th>Nome</th><th>Telefono</th><th>Email</th><th>Offerte email</th><th>Offerte telefono</th><th>Iscritto</th><th>Ordini</th></tr></thead><tbody data-a-clienti></tbody></table></div>
      </section>

      <section data-pannello="foto" hidden>
        <label class="carica" data-a-carica>
          <input type="file" accept="image/*" multiple data-a-file>
          <strong>Tocca qui per caricare foto</strong>
          <span class="piccolo">Dal telefono puoi anche scattarle al momento. Le rimpicciolisco io: in un attimo sono sul sito, nella pagina «Foto».</span>
        </label>
        <p class="modulo__esito" role="status" data-a-esito-foto></p>
        <div class="adm-foto spazio-sopra" data-a-foto></div>
        <p class="piccolo">I video mandali a chi cura il sito: li mettiamo noi, così il sito resta veloce.</p>
      </section>
    </div>
  </div>
</main>
""" + PIEDE.replace('<script src="js/main.js" defer></script>', '<script src="js/main.js" defer></script>\n<script src="js/firebase-config.js" defer></script>\n<script type="module" src="js/admin.js"></script>')
scrivi("admin.html", admin)
