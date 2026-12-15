"""Genera una volta le pagine HTML del sito Pizza Lampo (poi si modificano a mano)."""
import math, json, pathlib

import os
QUI = os.path.dirname(os.path.abspath(__file__))
OUT = pathlib.Path(__file__).resolve().parent.parent / "sito"
SITO = "https://www.pizzalampoterni.it"   # dominio da confermare
TEL, TEL_LINK = "0744 461582", "+390744461582"
VIA, CAP, CITTA = "Via Mentana, 32/A", "05100", "Terni"
MAPS = "https://www.google.com/maps/search/?api=1&query=Pizza+Lampo+Via+Mentana+32%2FA+05100+Terni"
MAPS_EMBED = "https://www.google.com/maps?q=Pizza+Lampo+Via+Mentana+32%2FA+Terni&output=embed"
RECENSIONI = "https://share.google/dyxHJTzcALgBbcPX9"
PIVA, EMAIL = "01735880559", "eaglecompanysrls1@gmail.com"
VER = "12"   # cambia a ogni pubblicazione: i browser riscaricano CSS e JS

# ---------- icone ----------
I_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
I_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'
I_FRECCIA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
STELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F2A23A" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>'
STELLA_MEZZA = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="mz"><stop offset="40%" stop-color="#F2A23A"/><stop offset="40%" stop-color="#5A3A33"/></linearGradient></defs><path fill="url(#mz)" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>'
TACCHE = '<div class="tacche tacche--anim" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'

# ---------- illustrazioni pizza (SVG originali) ----------
def spicchio(cx, cy, r, a0, a1):
    p = lambda a: (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
    x0, y0 = p(a0); x1, y1 = p(a1)
    return f"M{cx},{cy} L{x0:.1f},{y0:.1f} A{r},{r} 0 0 1 {x1:.1f},{y1:.1f} Z"

def condimenti(cx, cy, r, a0, a1, seme, tipo):
    """punti di condimento dentro uno spicchio"""
    import random
    rnd = random.Random(seme); out = []
    colori = {"margherita": [("#FFF8EE", 9), ("#FFF8EE", 7), ("#5D6B2F", 5)],
              "diavola": [("#8E1216", 10), ("#FFF8EE", 7), ("#8E1216", 9)],
              "capricciosa": [("#FFF8EE", 8), ("#33171A", 6), ("#F2A23A", 7), ("#5D6B2F", 5)],
              "marinara": [("#F7E3C4", 3), ("#5D6B2F", 4)]}[tipo]
    for i in range(7):
        a = math.radians(rnd.uniform(a0 + 8, a1 - 8)); d = rnd.uniform(.25, .8) * r
        col, rr = colori[i % len(colori)]
        out.append(f'<circle cx="{cx + d*math.cos(a):.1f}" cy="{cy + d*math.sin(a):.1f}" r="{rr}" fill="{col}"/>')
    return "".join(out)

def pizza_svg(tipo="margherita", stacca=True, classe_ruota=True, dim=400):
    c, R, r = 200, 190, 160
    pezzi_fissi, pezzo_mobile = [], ""
    for i in range(6):
        a0, a1 = -90 + i * 60, -30 + i * 60
        g = (f'<path d="{spicchio(c, c, R, a0, a1)}" fill="#E9A752" stroke="#33171A" stroke-width="5" stroke-linejoin="round"/>'
             f'<path d="{spicchio(c, c, r, a0+1, a1-1)}" fill="#BE1A1F"/>' + condimenti(c, c, r, a0, a1, i + len(tipo), tipo))
        if stacca and i == 0:
            pezzo_mobile = f'<g class="pizza-spicchio">{g}</g>'
        else:
            pezzi_fissi.append(g)
    ruota = ' class="pizza-ruota"' if classe_ruota else ""
    return (f'<svg viewBox="0 0 {dim} {dim}" role="img" aria-label="Illustrazione di una pizza {tipo}">'
            f'<g{ruota}>{"".join(pezzi_fissi)}{pezzo_mobile}</g></svg>')

LAMPINO = '<svg class="lampino" viewBox="0 0 100 140" aria-hidden="true"><path d="M30 70 Q16 64 12 50" stroke="#FFD23F" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M72 62 Q86 58 90 44" stroke="#FFD23F" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 4 L16 78 H44 L34 132 L84 54 H56 Z" fill="#FFD23F" stroke="#0E1630" stroke-width="4" stroke-linejoin="round"/><circle cx="37" cy="68" r="3.2" fill="#FF8A6B"/><circle cx="65" cy="65" r="3.2" fill="#FF8A6B"/><g class="eyes"><ellipse cx="44" cy="60" rx="4" ry="5.5" fill="#0E1630"/><ellipse cx="58" cy="58" rx="4" ry="5.5" fill="#0E1630"/><circle cx="45.4" cy="58" r="1.3" fill="#fff"/><circle cx="59.4" cy="56" r="1.3" fill="#fff"/></g><path d="M45 70 Q51 77 58 69" stroke="#0E1630" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
LAMPO_PICCOLO = '<svg class="motto__lampo" viewBox="0 0 60 90" aria-hidden="true"><path d="M36 2 6 50h20l-6 38 34-52H32z" fill="#F2A23A" stroke="#33171A" stroke-width="4" stroke-linejoin="round"/></svg>'
LAMPO = '<svg class="hero__lampo" viewBox="0 0 60 90" aria-hidden="true"><path d="M36 2 6 50h20l-6 38 34-52H32z" fill="#F2A23A" stroke="#33171A" stroke-width="4" stroke-linejoin="round"/></svg>'

# ---------- parti comuni ----------
I_UTENTE_H = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
NAV = [("index.html", "Home"), ("menu.html", "Menu"), ("chi-siamo.html", "Chi siamo"), ("foto.html", "Foto"), ("dove-siamo.html", "Dove siamo")]

def testa(titolo, descrizione, percorso, extra_head=""):
    canon = SITO + ("/" if percorso == "" else "/" + percorso)
    return f"""<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{titolo}</title>
  <meta name="description" content="{descrizione}">
  <link rel="canonical" href="{canon}">
  <meta name="theme-color" content="#BE1A1F">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="it_IT">
  <meta property="og:site_name" content="Pizza Lampo Terni">
  <meta property="og:title" content="{titolo}">
  <meta property="og:description" content="{descrizione}">
  <meta property="og:url" content="{canon}">
  <meta property="og:image" content="{SITO}/img/og-pizza-lampo.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="favicon.ico" sizes="any">
  <link rel="icon" href="img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="img/icon-180.png">
  <link rel="manifest" href="site.webmanifest">
  <link rel="preload" href="fonts/anton.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="css/style.css">
{extra_head}</head>
"""

def intestazione(attiva):
    voci = "\n".join(
        f'        <li><a href="{h}"{" aria-current=\"page\"" if h == attiva else ""}>{n}</a></li>' for h, n in NAV)
    return f"""<body>
<a class="salta-al-contenuto" href="#contenuto">Vai al contenuto</a>

<header class="intestazione">
  <div class="contenitore intestazione__barra">
    <a class="intestazione__logo" href="index.html" aria-label="Pizza Lampo – torna alla home">
      <img src="img/logo-320.webp" width="320" height="244" alt="Logo Pizza Lampo, pizza da asporto">
    </a>
    <nav class="navigazione" id="navigazione" aria-label="Menu principale">
      <ul>
{voci}
      </ul>
      <div class="navigazione__extra">
        <a class="pulsante pulsante--arancio" href="menu.html">Ordina online</a>
        <a class="pulsante pulsante--contorno" href="account.html">{I_UTENTE_H}Il mio account</a>
        <a class="pulsante pulsante--contorno" href="tel:{TEL_LINK}" data-telefono>{I_TEL}Chiama</a>
      </div>
    </nav>
    <div class="intestazione__azioni">
      <a class="intestazione__account" href="account.html" aria-label="Il mio account" data-link-account>{I_UTENTE_H}</a>
      <a class="pulsante pulsante--arancio intestazione__chiama" href="menu.html">Ordina online</a>
    </div>
    <button class="pulsante-menu" type="button" aria-expanded="false" aria-controls="navigazione" aria-label="Apri il menu"><span></span></button>
  </div>
</header>
"""

PIEDE = f"""
<footer class="piede">
  <div class="contenitore">
    <div class="piede__griglia">
      <div>
        <a class="piede__logo" href="index.html"><img src="img/logo-320.webp" width="320" height="244" alt="Pizza Lampo" loading="lazy"></a>
        <p>Pizza da asporto a Terni.<br>A conduzione familiare da circa 25 anni.</p>
      </div>
      <div>
        <h3>Dove siamo</h3>
        <address>{VIA}<br>{CAP} {CITTA} (TR)</address>
        <p><a href="tel:{TEL_LINK}" data-telefono data-mostra-numero>{TEL}</a><br>
        <a href="mailto:{EMAIL}" data-email>{EMAIL}</a></p>
      </div>
      <div>
        <h3>Pagine</h3>
        <ul>
          <li><a href="menu.html">Menu</a></li>
          <li><a href="chi-siamo.html">Chi siamo</a></li>
          <li><a href="foto.html">Foto</a></li>
          <li><a href="dove-siamo.html">Dove siamo e contatti</a></li>
          <li><a href="{RECENSIONI}" target="_blank" rel="noopener">Recensioni su Google</a></li>
        </ul>
      </div>
    </div>
    <div class="piede__fondo">
      <p class="piede__legale">© <span data-anno>2026</span> Pizza Lampo · P.IVA {PIVA} · {VIA}, {CAP} {CITTA} (TR) · Tutti i diritti riservati</p>
      <p><a href="privacy.html">Privacy</a> · <a href="cookie.html">Cookie</a> · <a href="condizioni.html">Condizioni di vendita</a></p>
    </div>
  </div>
  <p class="gigante" data-gigante aria-hidden="true">Pizza Lampo</p>
</footer>

<div class="barra-mobile">
  <a class="pulsante pulsante--arancio" href="tel:{TEL_LINK}" data-telefono>{I_TEL}Chiama</a>
  <a class="pulsante pulsante--rosso" href="menu.html">Ordina online</a>
</div>

<script src="js/dati.js" defer></script>
<script src="js/main.js" defer></script>
</body>
</html>
"""

def testata(occhiello, titolo, testo):
    return f"""
<main id="contenuto">
  <section class="testata">
    <div class="contenitore">
      {TACCHE}
      <p class="occhiello">{occhiello}</p>
      <h1>{titolo}</h1>
      <p>{testo}</p>
    </div>
    <div class="lampino-testata lampino-vola">{LAMPINO}</div>
  </section>
"""

def scrivi(nome, html):
    if nome in ("account.html", "ordina.html", "admin.html"):
        html = html.replace("<body>", '<body class="pagina-modulo">', 1)
    if nome.endswith(".html"):
        import re as _re
        html = _re.sub(r'((?:src|href)="/?(?:js|css)/[a-z0-9-]+\.(?:js|css))"', r'\1?v=' + VER + '"', html)
    (OUT / nome).write_text(html, encoding="utf-8")

# ---------- dati strutturati ----------
LD = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": SITO + "/#pizzeria",
    "name": "Pizza Lampo",
    "description": "Pizzeria da asporto a conduzione familiare a Terni: pizza cotta nel forno a legna, impasto classico, integrale e senza glutine.",
    "url": SITO + "/",
    "image": SITO + "/img/og-pizza-lampo.jpg",
    "logo": SITO + "/img/logo-640.webp",
    "telephone": TEL_LINK,
    "email": EMAIL,
    "vatID": "IT" + PIVA,
    "servesCuisine": ["Pizza", "Italiana"],
    "priceRange": "€",
    "address": {"@type": "PostalAddress", "streetAddress": VIA, "postalCode": CAP,
                "addressLocality": CITTA, "addressRegion": "TR", "addressCountry": "IT"},
    "hasMenu": SITO + "/menu",
    "openingHoursSpecification": [{"@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "19:30", "closes": "22:30"}],
    "sameAs": [RECENSIONI]
}
LD_SCRIPT = '  <script type="application/ld+json">\n' + json.dumps(LD, ensure_ascii=False, indent=2) + "\n  </script>\n"

# ================= HOME =================
# ================= HOME (versione cinematografica) =================
MENU_JSON = json.load(open(QUI + "/menu.json", encoding="utf-8"))
_VOCI = {v["n"]: v for c in MENU_JSON["categorie"] for v in c["voci"]}
def _eur(x): return ("€ %.2f" % x).replace(".", ",")
carte = [("margherita", "Margherita"), ("marinara", "Marinara"), ("capricciosa", "Capricciosa"), ("diavola", "Diavola"), ("margherita", "Quattro Formaggi")]
carte_html = "\n".join(f"""          <article class="carta-orizz">
            <div class="carta-orizz__img">{pizza_svg(t, stacca=False, classe_ruota=False)}</div>
            <span class="carta-orizz__num">0{i+1}</span>
            <h3>{n}</h3>
            <p>{_VOCI[n]["i"]}.</p>
            <a class="prezzo" href="menu.html" data-home-prezzo="{n}">{_eur(_VOCI[n]["p"])}</a>
          </article>""" for i, (t, n) in enumerate(carte))

home = testa("Pizza Lampo – Pizzeria a Terni | Pizza da asporto",
             "Pizza cotta nel forno a legna in Via Mentana 32/A a Terni. Pizza da asporto con impasto integrale e senza glutine. Ordina online o chiama lo 0744 461582.",
             "", LD_SCRIPT) + intestazione("index.html").replace("<body>", '<body class="home">') + f"""
<main id="contenuto">

  <!-- 1. VOLO 3D: gli ingredienti fluttuano; scorrendo la telecamera vola in avanti -->
  <section class="volo" data-volo aria-label="Benvenuto da Pizza Lampo">
    <div class="volo__fisso">
      <canvas class="volo__tela" data-scena-3d aria-hidden="true"></canvas>
      <div class="volo__bagliore" aria-hidden="true"></div>
      <div class="contenitore volo__testi">
        <div class="volo__passo volo__passo--eroe attivo" data-da="0" data-a="0.2">
          <p class="occhiello">Pizzeria da asporto · Terni</p>
          <h1 class="volo__titolo volo__titolo--lungo"><span>Pizza cotta a legna a Terni,</span><br><span class="volo__accento">pronta in pochi minuti.</span></h1>
          <p class="volo__sotto">Da asporto, impastata e condita solo quando ordini. Ti aspettiamo in Via Mentana 32/A.</p>
          <div class="azioni">
            <a class="pulsante pulsante--arancio" href="menu.html">Ordina online {I_FRECCIA}</a>
            <a class="pulsante pulsante--contorno" href="tel:{TEL_LINK}" data-telefono>{I_TEL}Chiama lo {TEL}</a>
          </div>
          <p class="volo__orari">Ordini online dalle 18:30 alle 22:30 <span aria-hidden="true">·</span> In pizzeria dalle 19:30 alle 22:30</p>
          <p class="volo__stato"><span class="stato" data-stato-apertura>Orari in aggiornamento · chiamaci</span><span class="pill-forno" data-primo-ritiro hidden></span></p>
        </div>
        <p class="volo__passo volo__parola" data-da="0.24" data-a="0.46"><span>Impasto</span><small>che riposa il tempo giusto</small></p>
        <p class="volo__passo volo__parola" data-da="0.48" data-a="0.7"><span>Forno</span><small>caldo, sempre acceso</small></p>
        <p class="volo__passo volo__parola volo__parola--rossa" data-da="0.72" data-a="1.01"><span>Lampo!</span><small>e la porti a casa</small></p>
      </div>
      <div class="volo__scorri" aria-hidden="true"><span>Scorri</span><i></i></div>
      <div class="volo__barra" aria-hidden="true"></div>
    </div>
  </section>

  <!-- 2. LA PIZZERIA -->
  <section class="sezione sezione--crema racconto">
    <div class="contenitore racconto__griglia">
      <div class="racconto__testa">
        <p class="occhiello">Chi siamo</p>
        <h2>La pizzeria di Via Mentana per chi ha fame stasera</h2>
      </div>
      <div class="racconto__corpo">
        <p class="racconto__attacco rivela">Pizza Lampo è una pizzeria da asporto di Terni, a conduzione familiare.</p>
        <p class="rivela">Iniziamo a preparare la tua pizza solo quando arriva l'ordine: stendiamo l'impasto, la condiamo con ingredienti scelti e la cuociamo nel forno a legna, davanti a te. Poi la chiudiamo nel cartone e te la consegniamo al banco, ancora calda.</p>
        <blockquote class="motto rivela">{LAMPO_PICCOLO}<p>Il nome dice già tutto: la cena è pronta in pochi minuti. <strong>Facciamo in fretta, ma la pizza non la facciamo di fretta.</strong></p></blockquote>
        <a class="link-freccia rivela" href="chi-siamo.html">La nostra storia {I_FRECCIA}</a>
      </div>
    </div>
  </section>

  <!-- 3. VIDEO CHE SI ALLARGA: inserire qui il video vero del forno
       Sostituisci il blocco <div class="segnaposto-video">…</div> con:
       <video data-auto muted loop playsinline preload="none" poster="img/forno.webp">
         <source src="video/forno.mp4" type="video/mp4">
       </video>
  -->
  <section class="cresci" data-cresci aria-label="Il nostro forno">
    <div class="cresci__fisso">
      <div class="cresci__media">
        <img class="cresci__sfondo" src="img/foto/forno-sfondo.webp" width="240" height="320" alt="" aria-hidden="true" loading="lazy" decoding="async">
        <img class="cresci__foto" src="img/foto/forno.webp" width="960" height="1280" alt="Il forno di Pizza Lampo con le maioliche colorate" loading="lazy" decoding="async">
      </div>
      <h2 class="cresci__titolo"><span>Dal forno</span><br><span>alle tue mani.</span></h2>
    </div>
  </section>

  <!-- 3b. IL FORNO A LEGNA -->
  <section class="sezione sezione--notte forno-testo">
    <div class="contenitore racconto__griglia">
      <div class="racconto__testa">
        <p class="occhiello">Il cuore della pizzeria</p>
        <h2>Il forno a legna, la prima cosa che vedi</h2>
        <p class="neon rivela" aria-label="La scritta al neon: L'unica difficoltà sarà scegliere">«L'unica difficoltà sarà scegliere»</p>
      </div>
      <div class="racconto__corpo">
        <p class="racconto__attacco rivela">Appena entri, il forno è lì davanti: un arco di mattoni rossi incassato in una parete di maioliche colorate.</p>
        <p class="rivela">Sopra c'è la scritta al neon che è un po' il nostro motto. Bruciamo ciocchi di legna: con la fiamma viva e la platea rovente la pizza cuoce in pochi istanti, il cornicione si gonfia e prende le sue bruciature leggere.</p>
        <p class="rivela">Banco, pale e vetrina sono tutti a vista, quindi puoi guardare la tua pizza mentre prende forma.</p>
      </div>
    </div>
  </section>

  <!-- 3c. IL MENU IN DUE PAROLE -->
  <section class="sezione sezione--crema">
    <div class="contenitore racconto__griglia">
      <div class="racconto__testa">
        <p class="occhiello">Il menu</p>
        <h2>Pizze classiche e speciali Lampo</h2>
      </div>
      <div class="racconto__corpo">
        <p class="racconto__attacco rivela">Ci sono le ricette che non tradiscono mai, a cominciare dalla margherita.</p>
        <p class="rivela">Poi ci sono le nostre: Pizza Lampo, Lampo Rossa e Lampo Gialla, insieme a Lampo Rustica, Lampo del Bosco e Lampo Estate. Se ti piace il piccante qualcosa con carattere lo trovi, se preferisci i gusti delicati e cremosi pure.</p>
        <a class="pulsante pulsante--rosso rivela" href="menu.html">Guarda il menu {I_FRECCIA}</a>
      </div>
    </div>
  </section>

  <!-- 4. MENU IN ORIZZONTALE (su telefono si sfoglia col dito) -->
  <section class="orizzontale" data-orizzontale aria-labelledby="titolo-classiche">
    <div class="orizzontale__fisso">
      <div class="contenitore orizzontale__testa">
        <p class="occhiello">Dal nostro forno</p>
        <h2 id="titolo-classiche" data-rimescola>Le classiche</h2>
      </div>
      <div class="orizzontale__binario" data-binario>
{carte_html}
          <a class="carta-orizz carta-orizz--fine" href="menu.html">
            <span>Tutto<br>il menu</span>{I_FRECCIA}
          </a>
      </div>
    </div>
  </section>

  <!-- 4b. PER TUTTI -->
  <section class="sezione sezione--crema">
    <div class="contenitore">
      <div class="schede-due">
        <article class="scheda-testo rivela">
          <p class="occhiello">In compagnia</p>
          <h2>Pizza al metro e pizza famiglia per le serate in compagnia</h2>
          <p>Se siete in tanti, la pizza al metro e la pizza famiglia mettono insieme fino a cinque gusti in un unico ordine, così ognuno trova il suo. Le ordini come tutte le altre pizze e arrivano pronte da dividere.</p>
          <a class="link-freccia" href="menu.html#formati">Vedi formati e prezzi {I_FRECCIA}</a>
        </article>
        <article class="scheda-testo rivela" data-ritardo="1">
          <p class="occhiello">Impasti e varianti</p>
          <h2>Impasto integrale, senza glutine e mozzarella senza lattosio</h2>
          <p>La serata pizza deve andare bene a tutti. Oltre all'impasto classico puoi scegliere quello integrale o quello senza glutine, e su qualsiasi pizza puoi chiedere la mozzarella senza lattosio. Basta dirlo quando ordini e la prepariamo come ci chiedi.</p>
          <div class="avviso-allergeni" role="note">
            <strong>Allergeni</strong>
            <p>L'impasto senza glutine viene lavorato e cotto in un locale dove si usa farina di grano. Non possiamo escludere tracce di glutine, quindi <strong>non è adatto a chi è celiaco</strong>. Per allergie e intolleranze chiedi al nostro staff.</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- 4c. ASPORTO -->
  <section class="sezione sezione--notte asporto">
    <div class="contenitore racconto__griglia">
      <div class="racconto__testa">
        <p class="occhiello">Come funziona</p>
        <h2>Pizza da asporto a Terni</h2>
      </div>
      <div class="racconto__corpo">
        <ol class="passi-ritiro">
          <li class="rivela"><span>1</span><p><strong>Ordini</strong> online o per telefono.</p></li>
          <li class="rivela" data-ritardo="1"><span>2</span><p><strong>Scegli l'orario</strong> in cui passare.</p></li>
          <li class="rivela" data-ritardo="2"><span>3</span><p><strong>Ritiri al banco</strong> la pizza appena uscita dal forno.</p></li>
        </ol>
        <p class="rivela">Ordina online dalle 18:30 alle 22:30, oppure chiamaci allo <a href="tel:{TEL_LINK}" data-telefono>{TEL}</a>.</p>
        <div class="azioni rivela">
          <a class="pulsante pulsante--arancio" href="menu.html">Ordina online {I_FRECCIA}</a>
          <a class="pulsante pulsante--contorno" href="tel:{TEL_LINK}" data-telefono>{I_TEL}Chiama</a>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. RECENSIONI -->
  <section class="sezione sezione--notte">
    <div class="contenitore voto">
      <div class="voto__numero" data-conta="4.4">4,4</div>
      <div class="rivela">
        <p class="occhiello">Dicono di noi</p>
        <div class="voto__stelle" role="img" aria-label="4,4 stelle su 5">{STELLA*4}{STELLA_MEZZA}</div>
        <p class="voto__fonte"><span data-conta="108">108</span> recensioni su Google</p>
        <p>Leggi cosa ne pensano i nostri clienti e, se sei passato da noi, lasciaci la tua.</p>
        <a class="pulsante pulsante--arancio" href="{RECENSIONI}" target="_blank" rel="noopener">Leggi le recensioni {I_FRECCIA}</a>
      </div>
      <div class="recensioni" aria-label="Alcune recensioni dei clienti">
        <figure class="recensione rivela">
          <div class="recensione__stelle" aria-label="5 stelle su 5">★★★★★</div>
          <blockquote>«Per me è una delle migliori pizzerie di Terni. Le pizze sono pronte in pochi minuti, non ho mai aspettato più di un quarto d'ora. La pasta della pizza è buonissima, la mangerei anche senza condimento.»</blockquote>
          <figcaption><strong>Luigi N.</strong><span>Recensione Google · 2 anni fa</span></figcaption>
        </figure>
        <figure class="recensione rivela">
          <div class="recensione__stelle" aria-label="5 stelle su 5">★★★★★</div>
          <blockquote>«Una delle più buone pizze a Terni, leggera, croccante, ottimi ingredienti! Da anni una garanzia!»</blockquote>
          <figcaption><strong>Camilla M.</strong><span>Recensione Google · 4 anni fa</span></figcaption>
        </figure>
        <figure class="recensione rivela">
          <div class="recensione__stelle" aria-label="5 stelle su 5">★★★★★</div>
          <blockquote>«Personale cortese e professionale.... Pizze buonissime…»</blockquote>
          <figcaption><strong>Alessandro M.</strong><span>Recensione Google · 1 mese fa</span></figcaption>
        </figure>
        <figure class="recensione rivela">
          <div class="recensione__stelle" aria-label="5 stelle su 5">★★★★★</div>
          <blockquote>«Pizza sottile, buona, ben condita e digeribile. Provato anche l'impasto integrale, mi è piaciuto molto»</blockquote>
          <figcaption><strong>Giorgia C.</strong><span>Recensione Google · 7 anni fa</span></figcaption>
        </figure>
        <figure class="recensione rivela">
          <div class="recensione__stelle" aria-label="5 stelle su 5">★★★★★</div>
          <blockquote>«Pizza molto buona. Prezzi ottimi.»</blockquote>
          <figcaption><strong>Roberto B.</strong><span>Recensione Google · 2 anni fa</span></figcaption>
        </figure>
        <figure class="recensione rivela">
          <div class="recensione__stelle" aria-label="5 stelle su 5">★★★★★</div>
          <blockquote>«Ordine delle pizze veloce e di ottima qualità!»</blockquote>
          <figcaption><strong>Caterina M.</strong><span>Recensione Google · un anno fa</span></figcaption>
        </figure>
      </div>
    </div>
  </section>

  <!-- 5b. DOMANDE FREQUENTI -->
  <section class="sezione sezione--crema domande">
    <div class="contenitore racconto__griglia">
      <div class="racconto__testa">
        <p class="occhiello">Hai una domanda?</p>
        <h2>Domande frequenti</h2>
      </div>
      <div class="racconto__corpo">
        <details class="domanda rivela"><summary>Fate pizza a domicilio a Terni?</summary><p>No, siamo una pizzeria da asporto. Ordini online o per telefono, scegli l'orario e passi a ritirarla calda in Via Mentana 32/A.</p></details>
        <details class="domanda rivela"><summary>Che orari avete?</summary><p>In pizzeria ti aspettiamo tutti i giorni dalle 19:30 alle 22:30. Online puoi ordinare dalle 18:30 alle 22:30.</p></details>
        <details class="domanda rivela"><summary>Avete la pizza senza glutine?</summary><p>Sì, abbiamo un impasto senza glutine. Lo prepariamo però in un locale dove si usa farina di grano, quindi non è adatto ai celiaci.</p></details>
        <details class="domanda rivela"><summary>Si può mangiare in pizzeria?</summary><p>Pizza Lampo è pensata per l'asporto: entri, ordini o ritiri e porti la cena a casa.</p></details>
        <details class="domanda rivela"><summary>Fate la pizza al metro?</summary><p>Sì, insieme alla pizza famiglia. Sono perfette per gruppi e feste in casa.</p></details>
      </div>
    </div>
  </section>

  <!-- 6. DOVE SIAMO -->
  <section class="sezione sezione--crema">
    <div class="contenitore">
      <p class="occhiello">Vieni a trovarci</p>
      <h2 data-rimescola>Via Mentana 32/A</h2>
      <div class="info-griglia spazio-sopra">
        <div class="riquadro rivela">
          <h3>Indirizzo</h3>
          <address>{VIA}<br>{CAP} {CITTA} (TR)</address>
          <div class="azioni">
            <a class="pulsante pulsante--rosso" href="{MAPS}" target="_blank" rel="noopener">{I_PIN}Indicazioni</a>
            <a class="pulsante pulsante--contorno" href="tel:{TEL_LINK}" data-telefono>{I_TEL}Chiama</a>
          </div>
        </div>
        <div class="riquadro rivela" data-ritardo="1">
          <h3>Orari</h3>
          <table class="tabella-orari"><tbody data-tabella-orari></tbody></table>
        </div>
      </div>
    </div>
  </section>

  <!-- 7. CHIUSURA -->
  <section class="chiusura">
    <div class="contenitore chiusura__dentro">
      <p class="chiusura__frase rivela">Stasera la cena la fa il forno.</p>
      <p class="chiusura__dati rivela">Pizza Lampo · Via Mentana 32/A, 05100 Terni · <a href="tel:{TEL_LINK}" data-telefono>{TEL}</a></p>
      <div class="azioni rivela">
        <a class="pulsante pulsante--arancio" href="menu.html">Ordina online {I_FRECCIA}</a>
        <a class="pulsante pulsante--contorno" href="tel:{TEL_LINK}" data-telefono>{I_TEL}Chiama ora</a>
      </div>
    </div>
  </section>
</main>
""" + PIEDE.replace('<script src="js/main.js" defer></script>',
                    '<script src="js/main.js" defer></script>\n<script src="js/scena3d.js" defer></script>\n<script src="js/effetti.js" defer></script>\n<script src="js/menu-dati.js" defer></script>\n<script src="js/firebase-config.js" defer></script>\n<script src="js/forno.js" defer></script>\n<script src="js/servizio.js" defer></script>\n<script src="js/disponibilita.js" defer></script>')
scrivi("index.html", home)


exec(open(QUI + "/parte_ordini.py").read())

# ================= CHI SIAMO =================
chi = testa("Chi siamo – Pizza Lampo Terni | Pizzeria di famiglia da 25 anni",
            "La storia di Pizza Lampo, pizzeria da asporto a conduzione familiare a Terni da circa 25 anni.",
            "chi-siamo") + intestazione("chi-siamo.html") + testata("Chi siamo", "Una pizzeria di famiglia", "Da circa 25 anni a Terni, con lo stesso obiettivo: una pizza buona, preparata bene e pronta quando arrivi.") + f"""
  <section class="sezione">
    <div class="contenitore storia">
      <div class="rivela">
        <div class="grande-numero">25 anni</div>
        <h2>La nostra storia</h2>
        <!-- RACCONTA QUI LA VOSTRA STORIA: chi ha aperto la pizzeria, quando, cosa vi rende diversi. -->
        <p class="da-completare">Qui raccontiamo come è nata Pizza Lampo: chi l'ha aperta, in che anno, e cosa è cambiato (e cosa no) in tutti questi anni.</p>
        <p>Siamo una pizzeria da asporto a conduzione familiare. Al banco trovi sempre qualcuno di noi, pronto a consigliarti e a preparare la tua pizza al momento.</p>
        <p>Il nome dice tutto: ci piace che la pizza sia buona <strong>e</strong> pronta in fretta, così non devi aspettare.</p>
        <a class="pulsante pulsante--rosso" href="dove-siamo.html">Vieni a trovarci {I_FRECCIA}</a>
      </div>
      <div class="storia__foto rivela" data-ritardo="1">
        <img src="img/foto/banco.webp" width="960" height="1280" alt="Il banco di Pizza Lampo: la pizza si stende al momento" loading="lazy" decoding="async">
      </div>
    </div>
  </section>

  <section class="sezione sezione--scura">
    <div class="contenitore">
      <div class="punti">
        <article class="punto rivela"><div class="punto__numero">01</div><h3>Fatta al momento</h3><p class="da-completare">Racconta qui il vostro impasto: farine, lievitazione, cottura.</p></article>
        <article class="punto rivela" data-ritardo="1"><div class="punto__numero">02</div><h3>Ingredienti</h3><p class="da-completare">Quali ingredienti usate e da dove arrivano.</p></article>
        <article class="punto rivela" data-ritardo="2"><div class="punto__numero">03</div><h3>Il quartiere</h3><p>Siamo in Via Mentana da anni: molti clienti li conosciamo per nome.</p></article>
      </div>
    </div>
  </section>
</main>
""" + PIEDE
scrivi("chi-siamo.html", chi)

# ================= DOVE SIAMO E CONTATTI =================
dove = testa("Dove siamo e contatti – Pizza Lampo, Via Mentana 32/A Terni",
             "Pizza Lampo è in Via Mentana 32/A a Terni. Indirizzo, orari, telefono e modulo per scriverci.",
             "dove-siamo", LD_SCRIPT) + intestazione("dove-siamo.html") + testata("Dove siamo", "Passa a ritirarla", f"Ci trovi in {VIA}, a {CITTA}. Chiama per ordinare e trovi la pizza pronta al tuo arrivo.") + f"""
  <section class="sezione">
    <div class="contenitore info-griglia">
      <div class="riquadro rivela">
        <h2 class="sr-only">Indirizzo e orari</h2>
        <h3>Indirizzo</h3>
        <address>Pizza Lampo<br>{VIA}<br>{CAP} {CITTA} (TR)</address>
        <div class="azioni">
          <a class="pulsante pulsante--rosso" href="{MAPS}" target="_blank" rel="noopener">{I_PIN}Indicazioni</a>
          <a class="pulsante pulsante--contorno" href="tel:{TEL_LINK}" data-telefono>{I_TEL}<span data-telefono data-mostra-numero>{TEL}</span></a>
        </div>
        <h3 class="spazio-sopra">Orari</h3>
        <table class="tabella-orari"><tbody data-tabella-orari></tbody></table>
      </div>
      <div class="mappa rivela" data-ritardo="1" data-src="{MAPS_EMBED}">
        <div>
          <p><strong>Mappa di Google</strong><br>La carichiamo solo se vuoi: Google potrebbe usare dei cookie.</p>
          <button class="pulsante pulsante--rosso" type="button" data-carica-mappa>{I_PIN}Mostra la mappa</button>
        </div>
      </div>
    </div>
  </section>

  <section class="sezione sezione--rossa" id="contatti">
    <div class="contenitore info-griglia">
      <div class="rivela">
        <p class="occhiello">Scrivici</p>
        <h2>Hai una domanda?</h2>
        <p>Per ordinare è più veloce chiamare. Per tutto il resto (feste, ordini grandi, informazioni) scrivici qui.</p>
        <p>Email: <a href="mailto:{EMAIL}" data-email>{EMAIL}</a></p>
      </div>
      <div class="riquadro rivela" data-ritardo="1">
        <form class="modulo" data-modulo-contatti novalidate>
          <div class="campo"><label for="nome">Nome</label><input id="nome" name="nome" type="text" autocomplete="name" required></div>
          <div class="campo"><label for="contatto">Email o telefono</label><input id="contatto" name="contatto" type="text" autocomplete="email" required></div>
          <div class="campo"><label for="messaggio">Messaggio</label><textarea id="messaggio" name="messaggio" required></textarea></div>
          <div class="campo-trappola" aria-hidden="true"><label for="sito">Lascia vuoto</label><input id="sito" name="sito" type="text" tabindex="-1" autocomplete="off"></div>
          <div class="campo campo--consenso"><input id="consenso" name="consenso" type="checkbox" required><label for="consenso">Ho letto l'<a href="privacy.html">informativa privacy</a> e acconsento all'uso dei miei dati per ricevere una risposta.</label></div>
          <button class="pulsante pulsante--rosso" type="submit">Invia messaggio {I_FRECCIA}</button>
          <p class="modulo__esito" role="status" aria-live="polite"></p>
        </form>
      </div>
    </div>
  </section>
</main>
""" + PIEDE
scrivi("dove-siamo.html", dove)

# ================= PRIVACY / COOKIE =================
privacy = testa("Informativa privacy – Pizza Lampo Terni", "Informativa sul trattamento dei dati personali del sito di Pizza Lampo, Terni.", "privacy") \
  + intestazione("") + testata("Privacy", "Informativa privacy", "Come trattiamo i dati di chi visita il sito, ordina online o ci scrive (art. 13 GDPR).") + f"""
  <section class="sezione"><div class="contenitore testo-legale">
    <p class="piccolo">Ultimo aggiornamento: dicembre 2026.</p>
    <h2>Titolare del trattamento</h2>
    <p>Pizza Lampo – P.IVA {PIVA} – {VIA}, {CAP} {CITTA} (TR). Telefono <a href="tel:{TEL_LINK}">{TEL}</a>, email <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>

    <h2>Visita del sito</h2>
    <p>Quando apri una pagina, il tuo browser comunica con il server che ospita il sito (Cloudflare, Inc.), che tratta dati tecnici come indirizzo IP, browser e pagina richiesta per consegnare le pagine e proteggere il sito da attacchi. Base giuridica: legittimo interesse a un sito funzionante e sicuro (art. 6.1.f GDPR). Non usiamo strumenti di statistica, pubblicità o profilazione.</p>
    <p>Caratteri tipografici, menu, orari liberi del forno e foto vengono consegnati dal nostro stesso indirizzo: guardando il sito il tuo browser <strong>non</strong> si collega a Google né ad altri servizi esterni.</p>

    <h2>Account e ordini online</h2>
    <p>Solo se scegli di ordinare online accedi con il tuo account Google. Da Google riceviamo nome, email e foto del profilo (non la password); il numero di telefono lo inserisci tu. Usiamo questi dati e il contenuto degli ordini (prodotti, modifiche agli ingredienti, orario di ritiro, note) per preparare l'ordine, che arriva alla cassa della pizzeria con il tuo nome e telefono, per avvisarti se c'è un problema e per mostrarti lo storico. Base giuridica: esecuzione del contratto e di misure richieste da te (art. 6.1.b GDPR).</p>
    <p>Le offerte via email le inviamo solo se hai spuntato la casella facoltativa (consenso, art. 6.1.a), che puoi togliere quando vuoi dall'area cliente.</p>
    <p>Account e ordini sono gestiti con Google Firebase (Google Ireland Ltd), responsabile del trattamento ai sensi dell'art. 28 GDPR; il database si trova nell'Unione europea. Eventuali trasferimenti verso gli Stati Uniti sono coperti dal Data Privacy Framework UE-USA e dalle clausole contrattuali standard. Le pagine «Ordina» e «Il mio account» si collegano a Firebase solo quando le apri per ordinare o accedere.</p>
    <p>Le note su allergie o intolleranze che scrivi in un ordine servono solo a preparare quell'ordine: scrivi solo ciò che è necessario.</p>

    <h2>Contatti</h2>
    <p>Se ci scrivi dal modulo contatti, il messaggio si apre nella tua app di posta e sei tu a inviarlo al nostro indirizzo: trattiamo nome, recapito e testo solo per risponderti (art. 6.1.b).</p>

    <h2>Per quanto tempo</h2>
    <ul>
      <li>Profilo cliente: finché tieni l'account. Lo puoi eliminare da solo in qualsiasi momento.</li>
      <li>Richieste d'ordine dal sito: 24 mesi, poi vengono cancellate automaticamente.</li>
      <li>Messaggi: il tempo necessario a rispondere e comunque non oltre 12 mesi.</li>
      <li>Dati tecnici di navigazione: per il tempo previsto da Cloudflare per sicurezza e funzionamento.</li>
    </ul>

    <h2>Chi vede i dati</h2>
    <p>Solo il personale della pizzeria e i fornitori tecnici indicati sopra (Cloudflare per il sito, Google Firebase per account e ordini). Non vendiamo né cediamo i dati a terzi.</p>

    <h2>I tuoi diritti</h2>
    <p>Puoi chiedere di accedere ai tuoi dati, correggerli, cancellarli, limitarne l'uso, opporti al trattamento basato sul legittimo interesse e riceverli in un formato leggibile (artt. 15–22 GDPR). Dall'area cliente puoi scaricare tutti i tuoi dati ed eliminare l'account da solo. Per tutto il resto scrivi a <a href="mailto:{EMAIL}">{EMAIL}</a>. Hai anche il diritto di presentare reclamo al Garante per la protezione dei dati personali (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">garanteprivacy.it</a>).</p>
  </div></section>
</main>
""" + PIEDE
scrivi("privacy.html", privacy)

cookie = testa("Cookie – Pizza Lampo Terni", "Informativa sui cookie del sito di Pizza Lampo, Terni.", "cookie") \
  + intestazione("") + testata("Cookie", "Informativa cookie", "Usiamo solo strumenti tecnici: niente pubblicità, niente statistiche, niente profilazione.") + f"""
  <section class="sezione"><div class="contenitore testo-legale">
    <p class="piccolo">Ultimo aggiornamento: dicembre 2026.</p>
    <h2>Perché non vedi un banner</h2>
    <p>Secondo le Linee guida cookie del Garante privacy del 10 giugno 2021, il banner per il consenso serve solo se un sito usa cookie o strumenti di profilazione o di terze parti. Questo sito usa esclusivamente strumenti tecnici, necessari al servizio che chiedi: per questi basta questa informativa e non serve il consenso.</p>
    <h2>Cosa salviamo nel tuo browser</h2>
    <table class="tabella-orari"><tbody>
      <tr><th>Carrello</th><td>I prodotti che aggiungi (memoria locale del browser «pl_carrello_v2»), finché non svuoti il carrello.</td></tr>
      <tr><th>Accesso all'account</th><td>Solo se accedi: i dati tecnici di Firebase che ti tengono collegato, finché non esci.</td></tr>
      <tr><th>Sicurezza</th><td>Cloudflare può usare cookie tecnici per bloccare il traffico malevolo.</td></tr>
    </tbody></table>
    <h2>Servizi esterni</h2>
    <p><strong>Mappa di Google</strong>: nella pagina «Dove siamo» si carica solo se premi «Mostra la mappa». Da quel momento Google può usare i propri cookie secondo la sua informativa.</p>
    <p><strong>Accesso con Google</strong>: la finestra di Google si apre solo quando premi «Accedi con Google».</p>
    <p><strong>Font</strong>: i caratteri sono ospitati sul nostro sito; nessun dato va a Google Fonts.</p>
    <h2>Come cancellarli</h2>
    <p>Puoi cancellare carrello e accesso in qualsiasi momento dalle impostazioni del browser («cancella dati dei siti») o premendo «Esci» nell'area cliente.</p>
  </div></section>
</main>
""" + PIEDE
scrivi("cookie.html", cookie)

exec(open(QUI + "/parte_v5.py").read())
exec(open(QUI + "/parte_v8.py").read())

# ================= 404 (percorsi assoluti: viene mostrata su qualsiasi indirizzo) =================
e404 = testa("Pagina non trovata – Pizza Lampo", "Questa pagina non esiste.", "404").replace('href="css/', 'href="/css/').replace('href="fonts/', 'href="/fonts/').replace('href="img/', 'href="/img/').replace('href="favicon', 'href="/favicon').replace('href="site.', 'href="/site.')
e404 = e404.replace("<head>", '<head>\n  <meta name="robots" content="noindex">')
e404 += intestazione("") + testata("Errore 404", "Questa pizza non c'è", "La pagina che cerchi non esiste o è stata spostata.") + f"""
  <section class="sezione"><div class="contenitore azioni">
    <div class="fumetto">{LAMPINO}<p>Lampino ha cercato dappertutto, ma questa pagina non c'è.</p></div>
    <a class="pulsante pulsante--rosso" href="/">Torna alla home</a>
    <a class="pulsante pulsante--contorno" href="/menu">Guarda il menu</a>
  </div></section>
</main>
""" + PIEDE
for a in ('src="img/', 'src="js/'):
    e404 = e404.replace(a, a.replace('="', '="/'))
for h, _ in NAV:
    e404 = e404.replace(f'href="{h}"', f'href="/{h}"')
e404 = e404.replace('href="/index.html"', 'href="/"').replace('href="privacy.html"', 'href="/privacy.html"').replace('href="cookie.html"', 'href="/cookie.html"').replace('href="dove-siamo.html"', 'href="/dove-siamo.html"').replace('href="menu.html"','href="/menu.html"').replace('href="chi-siamo.html"','href="/chi-siamo.html"')
scrivi("404.html", e404)

# ================= file tecnici =================
pagine = [("", "1.0"), ("menu", "0.9"), ("chi-siamo", "0.7"), ("foto", "0.6"), ("dove-siamo", "0.9"), ("condizioni", "0.3"), ("privacy", "0.2"), ("cookie", "0.2")]
scrivi("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
       + "".join(f"  <url><loc>{SITO}/{p}</loc><priority>{pr}</priority></url>\n" for p, pr in pagine) + "</urlset>\n")
scrivi("robots.txt", f"User-agent: *\nAllow: /\nDisallow: /account\nDisallow: /ordina\nDisallow: /admin\n\nSitemap: {SITO}/sitemap.xml\n")
scrivi("site.webmanifest", json.dumps({"name": "Pizza Lampo Terni", "short_name": "Pizza Lampo", "lang": "it",
       "start_url": "/", "display": "standalone", "background_color": "#BE1A1F", "theme_color": "#BE1A1F",
       "icons": [{"src": "/img/icon-192.png", "sizes": "192x192", "type": "image/png"},
                 {"src": "/img/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=2, ensure_ascii=False))
print("ok")
