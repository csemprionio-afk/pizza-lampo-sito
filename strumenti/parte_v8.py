
# ================= CONDIZIONI DI VENDITA (ordini online con ritiro) =================
condizioni = testa("Condizioni di vendita – Pizza Lampo Terni", "Condizioni per gli ordini online con ritiro in pizzeria da Pizza Lampo, Terni.", "condizioni") \
  + intestazione("") + testata("Ordini online", "Condizioni di vendita", "Come funzionano gli ordini dal sito: semplice, chiaro, senza sorprese.") + f"""
  <section class="sezione"><div class="contenitore testo-legale">
    <div class="in-breve"><strong>In breve</strong><ul><li>Ordini online, ritiri e <strong>paghi in pizzeria</strong>. Niente consegna.</li><li>L'ordine vale quando ricevi il tuo <strong>numero di ritiro</strong>.</li><li>Cibo preparato al momento: <strong>niente recesso di 14 giorni</strong>; puoi annullare dal sito finché la pizza non è in preparazione.</li></ul></div>
    <p class="piccolo">Ultimo aggiornamento: dicembre 2026.</p>

    <h2>1. Chi vende</h2>
    <p>Pizza Lampo – P.IVA {PIVA} – {VIA}, {CAP} {CITTA} (TR). Telefono <a href="tel:{TEL_LINK}">{TEL}</a>, email <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>

    <h2>2. Come si ordina</h2>
    <p>Scegli i prodotti dal menu, eventuali modifiche agli ingredienti, l'orario di ritiro e invia la richiesta. La pizzeria la controlla e risponde sul sito in pochi secondi:</p>
    <ul>
      <li><strong>Confermato</strong>: ricevi il numero di ritiro (es. T12). Da quel momento l'ordine è accettato.</li>
      <li><strong>Non confermato</strong>: per esempio se il forno è pieno a quell'ora o un prodotto non è più disponibile. Ti proponiamo un altro orario; nessun obbligo per te.</li>
    </ul>
    <p>Per ordinare serve un account (accesso con Google) e un numero di telefono, che usiamo per avvisarti se c'è un problema con l'ordine. Offerte e novità te le mandiamo solo se lo scegli tu: non serve per ordinare.</p>

    <h2>3. Prezzi e pagamento</h2>
    <p>I prezzi sono in euro e comprendono l'IVA. Il totale mostrato prima dell'invio è calcolato con i prezzi del menu della pizzeria; quello valido è il totale indicato nella conferma. Ingredienti aggiunti o raddoppiati costano quanto indicato accanto a ciascuno; togliendo un ingrediente il prezzo può scendere, ma mai sotto la metà del prezzo della pizza (senza pomodoro il prezzo resta uguale). Si paga <strong>al ritiro, in pizzeria</strong>: sul sito non chiediamo né conserviamo dati di pagamento.</p>

    <h2>4. Ritiro</h2>
    <p>Il ritiro è in pizzeria, in {VIA}, all'orario confermato. Gli orari disponibili dipendono dal carico del forno e sono aggiornati in tempo reale. Se tardi, la pizza ti aspetta, ma potrebbe non essere più appena sfornata.</p>

    <h2>5. Annullare o cambiare un ordine</h2>
    <p>Puoi annullare dal sito, dalla pagina dell'ordine o da «Il mio account», finché la pizza non è in preparazione. Per cambiare qualcosa chiamaci al <a href="tel:{TEL_LINK}">{TEL}</a> il prima possibile.</p>

    <h2>6. Diritto di recesso</h2>
    <p>Pizze e altri alimenti preparati al momento sono beni che si deteriorano rapidamente e, se modificati su tua richiesta, personalizzati: per questo, come previsto dall'art. 59, comma 1, lettere c) e d) del Codice del consumo (D.Lgs. 206/2005), per gli ordini online di cibo non si applica il diritto di recesso di 14 giorni. Resta sempre possibile annullare prima della preparazione (punto 5).</p>

    <h2>7. Allergeni</h2>
    <p>Per ogni prodotto il menu indica gli allergeni (Reg. UE 1169/2011). Gli ingredienti aggiunti possono portarne altri. Nella nostra cucina si lavorano farina di grano, latte e altri allergeni: non possiamo escludere tracce. In caso di allergie o intolleranze scrivilo nelle note e, prima di ordinare, chiedi al personale: <a href="tel:{TEL_LINK}">{TEL}</a>.</p>

    <h2>8. Se qualcosa non va</h2>
    <p>Se l'ordine non è quello che hai chiesto, dillo subito al ritiro o chiamaci: rimediamo. Per reclami scrivi a <a href="mailto:{EMAIL}">{EMAIL}</a>; rispondiamo entro 7 giorni. Restano salvi tutti i diritti che la legge riconosce al consumatore, compresa la garanzia legale.</p>

    <h2>9. Dati personali</h2>
    <p>Come trattiamo i dati è spiegato nell'<a href="privacy.html">informativa privacy</a>.</p>

    <h2>10. Legge applicabile</h2>
    <p>Si applica la legge italiana. Per le controversie con un consumatore è competente il giudice del luogo in cui il consumatore risiede o ha domicilio, se si trova in Italia.</p>
  </div></section>
</main>
""" + PIEDE
scrivi("condizioni.html", condizioni)
