# v28 – apertura «palco»: pizze vere a tutto schermo, ingredienti ritagliati dalle locandine, componi la tua, firma di casa
import re as _r
def _ing(lista):
    # nome file, x% y% (computer), x% y% (telefono), lato in vmin, rotazione, profondità
    return "".join(f'<img class="palco__ing" src="img/ingredienti/{f}.webp" alt="" data-p="{x},{y},{mx},{my},{l},{rot},{z}" decoding="async">' for f, x, y, mx, my, l, rot, z in lista)
PALCO = [
 dict(n="Pizza Lampo", a="Pizza", b="Lampo", f="lampo", tinta="rosso", d="Pomodoro, mozzarella, friggitelli, salame piccante, pancetta", p="9,50",
      i=[("grappolo1",27,20,12,33,27,-18,2),("pancetta1",73,74,91,60,22,20,3),("pomodoro2",67,18,86,31,12,30,1),("pomodoro2",30,70,9,59,14,-40,3),("rosmarino",79,36,93,45,22,60,1),("pancetta3",20,48,4,47,18,-60,1)]),
 dict(n="Lampo d'oro", a="Lampo", b="d'oro", f="doro", tinta="arancio", d="Datterino giallo, fiordilatte, speck, pomodorini, rucola, parmigiano, melograno", p="10,00",
      i=[("melograno",26,24,11,33,24,-12,3),("grappolo2",76,28,91,34,27,14,2),("rucola1",31,72,8,58,21,-20,3),("rucola2",69,17,80,29,20,40,1),("parmigiano1",72,74,91,60,17,18,3),("parmigiano2",22,52,4,47,10,-30,1),("giallo6",80,54,95,48,11,10,1)]),
 dict(n="Lampo arancione", a="Lampo", b="arancione", f="arancione", tinta="oliva", d="Datterino giallo, fiordilatte, pancetta, patate dolci", p="10,00",
      i=[("patata1",25,24,12,33,28,-8,3),("cubo5",32,72,10,59,13,10,3),("cubo3",22,55,4,47,10,-20,1),("cucchiaio",77,34,92,36,34,10,2),("pancetta2",71,75,91,60,20,-10,3),("giallo4",68,17,82,29,11,20,1),("cubo1",82,60,96,49,10,30,1)]),
]
def _quadro(q, primo):
    im = f'<img class="palco__pizza" src="img/palco/{q["f"]}.webp" srcset="img/palco/{q["f"]}-600.webp 600w, img/palco/{q["f"]}.webp 1040w" sizes="(max-width: 760px) 92vw, 46vw" width="1040" height="1040" alt="{q["n"]}, vista dall\'alto"' + (' fetchpriority="high">' if primo else ' loading="lazy" decoding="async">')
    return f'''        <article class="quadro{' attivo' if primo else ''}" data-quadro data-tinta="{q['tinta']}" data-nome="{q['n']}"{'' if primo else ' hidden'}>
          <p class="quadro__nome" aria-hidden="true"><span>{q['a']} </span><span>{q['b']}</span></p>
          <div class="quadro__pizza">{im}</div>
          <div class="quadro__volanti" aria-hidden="true">{_ing(q['i']) if primo else '<template>' + _ing(q['i']) + '</template>'}</div>
          <div class="quadro__scheda">
            <h2 class="quadro__titolo">{q['n']}</h2>
            <p>{q['d']}</p>
            <div class="quadro__compra"><strong data-home-prezzo="{q['n']}">€ {q['p']}</strong><button type="button" class="palco__tasto" data-metti="{q['n']}">Aggiungi</button></div>
          </div>
        </article>
'''
SEZ_PALCO = f'''<!-- 1. PALCO: una pizza vera alla volta, a tutto schermo -->
  <section class="palco" data-palco data-tinta="rosso" aria-roledescription="carosello" aria-label="Le nostre pizze">
    <h1 class="palco__h1">Pizza al forno a legna, da asporto a Terni</h1>
    <div class="palco__quadri" data-quadri>
{"".join(_quadro(q, k == 0) for k, q in enumerate(PALCO))}    </div>
    <div class="palco__vivo"><span class="stato" data-stato-apertura>Orari in aggiornamento · chiamaci</span><a class="pill-forno" href="ordina.html" data-primo-ritiro hidden></a></div>
    <nav class="palco__elenco" aria-label="Scegli la pizza" data-elenco></nav>
    <div class="palco__comandi">
      <button type="button" data-prec aria-label="Pizza precedente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" data-pausa aria-label="Ferma lo scorrimento" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="i-pausa" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/><path class="i-vai" d="M8 5l11 7-11 7z"/></svg></button>
      <button type="button" data-succ aria-label="Pizza successiva"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <p class="sr-only" aria-live="polite" data-palco-voce></p>
  </section>

  <!-- 2. COMPONI: si parte dalla Margherita, ingredienti e prezzi veri della cassa -->
  <section class="componi" data-componi aria-labelledby="titolo-componi">
    <div class="componi__dentro">
      <div class="componi__testi">
        <div class="componi__capo"><h2 id="titolo-componi">Componi <br>la tua</h2>
        <p>Parti dalla Margherita e tocca quello che vuoi sopra. Prezzi e ingredienti sono quelli della cassa.</p></div>
        <div class="componi__scelte" data-scelte role="group" aria-label="Ingredienti da aggiungere"></div>
        <div class="componi__fine">
          <p class="componi__totale" aria-live="polite"><span data-comp-testo>Margherita</span><strong data-comp-totale>€ 7,00</strong></p>
          <button type="button" class="palco__tasto palco__tasto--grande" data-comp-metti>Aggiungi al carrello</button>
          <a class="componi__menu" href="menu.html">Tutte le pizze e gli altri ingredienti</a>
        </div>
      </div>
      <div class="componi__piatto" aria-hidden="true"><div class="componi__pizza" data-pizza-comp><img src="img/palco/base.webp" srcset="img/palco/base-600.webp 600w, img/palco/base.webp 1040w" sizes="(max-width: 760px) 92vw, 48vw" width="1040" height="1040" alt="" loading="lazy" decoding="async"></div></div>
    </div>
  </section>

  <!-- 2b. FIRMA: la Pizza Lampo fotografata in pizzeria -->
  <section class="firma" aria-labelledby="titolo-firma">
    <div class="firma__testi">
      <h2 id="titolo-firma">Questa è la nostra</h2>
      <p>La Pizza Lampo, fotografata al banco appena uscita dal forno: salame piccante, friggitelli e pancetta.</p>
      <a class="pulsante pulsante--rosso" href="menu.html">Vedi il menu</a>
    </div>
    <img class="firma__foto" data-firma src="img/palco/lampo-vera.webp" srcset="img/palco/lampo-vera-800.webp 800w, img/palco/lampo-vera.webp 1442w" sizes="100vw" width="1442" height="930" alt="La Pizza Lampo appena sfornata, con salame piccante, friggitelli e pancetta" loading="lazy" decoding="async">
  </section>

  '''
def _taglia(h, da, a, nuovo):
    i, j = h.index(da), h.index(a, h.index(da)); return h[:i] + nuovo + h[j:]
home = _taglia(home, "<!-- 1. VOLO 3D", "<!-- 3. VIDEO CHE SI ALLARGA", SEZ_PALCO)
home = _taglia(home, "<!-- 4. MENU IN ORIZZONTALE", "<!-- 4b. PER TUTTI", "")
for _x in ("home", "scena3d"): home = home.replace(f'<script src="js/{_x}.js" defer></script>\n', "")
home = home.replace('<script src="js/disponibilita.js" defer></script>', '<script src="js/pizza-disegno.js" defer></script>\n<script src="js/carrello.js" defer></script>\n<script src="js/disponibilita.js" defer></script>\n<script src="js/palco.js" defer></script>')
home = home.replace("</main>", "</main>\n" + BARRA_CARRELLO, 1)
scrivi("index.html", home)
