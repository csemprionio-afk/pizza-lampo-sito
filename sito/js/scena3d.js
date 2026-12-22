/* =========================================================
   PIZZA LAMPO – Scena 3D degli ingredienti (homepage)
   ---------------------------------------------------------
   Ingredienti disegnati in codice e posizionati in uno spazio
   3D vero (prospettiva). Scorrendo la pagina la "telecamera"
   vola in avanti in mezzo agli ingredienti.
   Nessuna libreria esterna: funziona anche offline.

   Impostazioni modificabili: oggetto IMPOSTAZIONI qui sotto.
   ========================================================= */
(function () {
  "use strict";

  var IMPOSTAZIONI = {
    quantitaComputer: 54,   // ingredienti su schermi grandi
    quantitaTelefono: 26,   // ingredienti su telefono (più leggero)
    profondita: 2600,       // quanto è lunga la "galleria" di ingredienti
    velocitaRotazione: 1,   // 0 = fermi, 2 = doppia velocità
    scintille: true         // braci arancioni che salgono alla fine
  };

  var tela = document.querySelector("[data-scena-3d]");
  if (!tela || !tela.getContext) return;
  var ctx = tela.getContext("2d");
  var contenitore = tela.closest("[data-volo]") || tela.parentElement;
  var pocoMoto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var telefono = window.matchMedia("(max-width: 760px)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);   // se il telefono fa fatica si abbassa da solo (vedi «misura»)

  /* ---------- Disegno degli ingredienti (una volta sola) ---------- */
  function nuovaTela(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  /* gli ingredienti si disegnano più grandi del necessario, così da vicino restano nitidi */
  var NITIDO = telefono ? 2 : 3;
  function telaNitida(w, h) { var c = nuovaTela(w * NITIDO, h * NITIDO); c.getContext("2d").scale(NITIDO, NITIDO); return c; }

  function pomodoro() {
    var c = telaNitida(256, 256), g = c.getContext("2d");
    var r = g.createRadialGradient(95, 85, 10, 128, 135, 120);
    r.addColorStop(0, "#FF8A6E"); r.addColorStop(.35, "#E8352A"); r.addColorStop(.8, "#A5150F"); r.addColorStop(1, "#5E0806");
    g.fillStyle = r; g.beginPath(); g.ellipse(128, 135, 112, 104, 0, 0, Math.PI * 2); g.fill();
    // riflesso
    var s = g.createRadialGradient(88, 80, 0, 88, 80, 34);
    s.addColorStop(0, "rgba(255,255,255,.85)"); s.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = s; g.beginPath(); g.arc(88, 80, 34, 0, Math.PI * 2); g.fill();
    // picciolo a stella
    g.fillStyle = "#3D7A2C"; g.save(); g.translate(128, 42);
    for (var i = 0; i < 5; i++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, 14, 7, 20, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#2B5A1F"; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill(); g.restore();
    return c;
  }

  function mozzarella(seme) {
    var c = telaNitida(256, 256), g = c.getContext("2d"), n = 14, pts = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, rr = 92 + Math.sin(i * 2.3 + seme) * 14 + Math.cos(i * 1.7 + seme * 2) * 10;
      pts.push([128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr * .82]);
    }
    g.beginPath();
    for (var j = 0; j < n; j++) {
      var p = pts[j], q = pts[(j + 1) % n];
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if (j === 0) g.moveTo(mx, my); else g.quadraticCurveTo(p[0], p[1], mx, my);
    }
    g.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
    var r = g.createRadialGradient(100, 95, 8, 128, 128, 120);
    r.addColorStop(0, "#FFFFFF"); r.addColorStop(.55, "#F6EFE1"); r.addColorStop(1, "#CFC2A8");
    g.fillStyle = r; g.fill();
    // bolle di cottura
    g.fillStyle = "rgba(214,160,80,.35)";
    for (var k = 0; k < 5; k++) { g.beginPath(); g.arc(90 + k * 19, 110 + (k % 2) * 30, 6 + k % 3 * 3, 0, Math.PI * 2); g.fill(); }
    return c;
  }

  function basilico() {
    var c = telaNitida(256, 256), g = c.getContext("2d");
    g.translate(128, 128); g.rotate(-.5);
    var l = g.createLinearGradient(-60, -100, 60, 100);
    l.addColorStop(0, "#6BBF4E"); l.addColorStop(.5, "#3E8E33"); l.addColorStop(1, "#1F5420");
    g.fillStyle = l; g.beginPath();
    g.moveTo(0, -112); g.bezierCurveTo(78, -70, 70, 60, 0, 112); g.bezierCurveTo(-70, 60, -78, -70, 0, -112); g.fill();
    g.strokeStyle = "rgba(200,240,170,.55)"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, -100); g.quadraticCurveTo(6, 0, 0, 108); g.stroke();
    g.lineWidth = 2.5;
    for (var i = -3; i <= 3; i++) {
      if (!i) continue;
      g.beginPath(); g.moveTo(2, i * 24); g.quadraticCurveTo(28 * Math.sign(i), i * 24 - 12, 46 * Math.sign(i), i * 24 - 30); g.stroke();
      g.beginPath(); g.moveTo(-2, i * 24); g.quadraticCurveTo(-28, i * 24 - 12, -46, i * 24 - 30); g.stroke();
    }
    var s = g.createRadialGradient(-20, -40, 0, -20, -40, 60);
    s.addColorStop(0, "rgba(255,255,255,.25)"); s.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = s; g.fillRect(-80, -110, 160, 220);
    return c;
  }

  function oliva() {
    var c = telaNitida(160, 160), g = c.getContext("2d");
    var r = g.createRadialGradient(60, 55, 4, 80, 80, 70);
    r.addColorStop(0, "#6A5A55"); r.addColorStop(.5, "#2A1E1C"); r.addColorStop(1, "#0E0908");
    g.fillStyle = r; g.beginPath(); g.ellipse(80, 80, 66, 52, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#160E0C"; g.beginPath(); g.ellipse(80, 80, 24, 18, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(56, 54, 14, 7, -.5, 0, Math.PI * 2); g.fill();
    return c;
  }

  function spicchio() {
    var c = telaNitida(320, 320), g = c.getContext("2d");
    g.translate(40, 40);
    // forma: triangolo con bordo curvo (crosta)
    g.beginPath(); g.moveTo(0, 0); g.lineTo(240, 30); g.arc(0, 0, 242, .124, 1.446); g.closePath();
    var cr = g.createLinearGradient(0, 0, 240, 240);
    cr.addColorStop(0, "#E9B062"); cr.addColorStop(1, "#A8601F");
    g.fillStyle = cr; g.fill();
    // pomodoro
    g.beginPath(); g.moveTo(14, 10); g.lineTo(205, 38); g.arc(0, 0, 208, .186, 1.385); g.closePath();
    var pm = g.createRadialGradient(80, 80, 10, 90, 90, 200);
    pm.addColorStop(0, "#E2462C"); pm.addColorStop(1, "#9C1610");
    g.fillStyle = pm; g.fill();
    g.save(); g.clip();
    // formaggio fuso
    var fm = [[70, 50, 30], [130, 70, 26], [60, 120, 28], [150, 140, 30], [100, 170, 22], [40, 175, 20], [175, 95, 18]];
    fm.forEach(function (f) {
      var r = g.createRadialGradient(f[0] - 6, f[1] - 6, 2, f[0], f[1], f[2]);
      r.addColorStop(0, "#FFFDF4"); r.addColorStop(1, "#EADFC4");
      g.fillStyle = r; g.beginPath(); g.ellipse(f[0], f[1], f[2], f[2] * .8, f[0], 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = "#3E8E33";
    [[110, 115], [55, 85]].forEach(function (b) { g.beginPath(); g.ellipse(b[0], b[1], 14, 7, .7, 0, Math.PI * 2); g.fill(); });
    g.restore();
    // macchie di cottura sulla crosta
    g.fillStyle = "rgba(60,30,10,.45)";
    for (var i = 0; i < 9; i++) { var a = .2 + i * .13; g.beginPath(); g.arc(Math.cos(a) * 226, Math.sin(a) * 226, 4 + (i % 3) * 2, 0, Math.PI * 2); g.fill(); }
    return c;
  }

  function farina() {
    var c = nuovaTela(64, 64), g = c.getContext("2d");
    var r = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    r.addColorStop(0, "rgba(255,248,236,.9)"); r.addColorStop(1, "rgba(255,248,236,0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return c;
  }

  var SPRITE = {
    pomodoro: [pomodoro()],
    mozzarella: [mozzarella(1), mozzarella(4), mozzarella(7)],
    basilico: [basilico()],
    oliva: [oliva()],
    spicchio: [spicchio()],
    farina: [farina()]
  };
  /* spicchi VERI di Lampo d'oro e Lampo arancione, già ritagliati ad alta definizione (img/pizze/spicchio-*.webp).
     Si caricano a pagina pronta; fino ad allora si vede lo spicchio disegnato. */
  var SPESSORE = {};   // sagoma scura dello spicchio: fa il bordo, cioè lo spessore della pizza
  function sagoma(img) {
    var l = 370, c = nuovaTela(l, l), g = c.getContext("2d");
    g.drawImage(img, 0, 0, l, l); g.globalCompositeOperation = "source-in";
    var r = g.createLinearGradient(0, 0, l, 0); r.addColorStop(0, "#7A4A1C"); r.addColorStop(.75, "#9A5C22"); r.addColorStop(1, "#4A230C");
    g.fillStyle = r; g.fillRect(0, 0, l, l);
    return c;
  }
  var FOTO_SPICCHI = ["img/pizze/spicchio-oro-1.webp", "img/pizze/spicchio-arancione-1.webp", "img/pizze/spicchio-oro-2.webp", "img/pizze/spicchio-arancione-2.webp"];
  function caricaSpicchi() {
    var pronti = [];
    FOTO_SPICCHI.slice(0, telefono ? 3 : 4).forEach(function (f, n) {
      var im = new Image(); im.decoding = "async";
      im.onload = function () {
        im.__vero = true; SPESSORE[im.src] = sagoma(im); pronti[n] = im;
        var l = pronti.filter(Boolean), k = 0;
        SPRITE.spicchio = l;
        oggetti.forEach(function (o) { if (o.tipo === "spicchio" && o !== protagonista) o.img = l[k++ % l.length]; });
        protagonista.img = pronti[0] || l[0];
        richiedi();
      };
      im.src = f;
    });
  }
  if (document.readyState === "complete") caricaSpicchi(); else window.addEventListener("load", caricaSpicchi);
  SPRITE.spicchio[0].__disegnato = true;
  // proporzioni: [tipo, peso, dimensione]
  var TIPI = [["pomodoro", 4, 85], ["mozzarella", 3, 95], ["basilico", 5, 95], ["oliva", 3, 42], ["spicchio", 3, 230], ["farina", 6, 22]];

  /* ---------- Creazione della scena ---------- */
  function casuale(a, b) { return a + Math.random() * (b - a); }
  function scegliTipo() {
    var tot = 0, i; for (i = 0; i < TIPI.length; i++) tot += TIPI[i][1];
    var x = Math.random() * tot;
    for (i = 0; i < TIPI.length; i++) { x -= TIPI[i][1]; if (x <= 0) return TIPI[i]; }
    return TIPI[0];
  }

  var oggetti = [], braci = [];
  var N = telefono ? IMPOSTAZIONI.quantitaTelefono : IMPOSTAZIONI.quantitaComputer;
  for (var i = 0; i < N; i++) {
    var t = scegliTipo();
    var z = 150 + Math.pow(Math.random(), 1.25) * IMPOSTAZIONI.profondita;
    // distribuiti attorno al centro (il rapporto larghezza/altezza viene applicato al disegno)
    if (t[0] === "spicchio") z = Math.max(z, 900);      // all'inizio nessuno spicchio a metà svanimento davanti agli occhi
    var ang = Math.random() * Math.PI * 2, dist = casuale(140, 720);
    oggetti.push({
      tipo: t[0], img: SPRITE[t[0]][i % SPRITE[t[0]].length], dim: t[2] * casuale(.75, 1.3),
      x: Math.cos(ang) * dist, y: Math.sin(ang) * dist * .9, z: z,
      rot: Math.random() * 6.28, vRot: casuale(-.4, .4) * IMPOSTAZIONI.velocitaRotazione,
      giro: Math.random() * 6.28, vGiro: casuale(.3, 1.1) * IMPOSTAZIONI.velocitaRotazione,
      fase: Math.random() * 6.28
    });
  }
  // uno spicchio "protagonista" al centro, davanti alla telecamera
  var protagonista = telefono
    ? { tipo: "spicchio", img: SPRITE.spicchio[0], dim: 285, x: 95, y: 470, z: 520, rot: -.6, vRot: .12, giro: 0, vGiro: .35, fase: 0 }
    : { tipo: "spicchio", img: SPRITE.spicchio[0], dim: 330, x: 145, y: 30, z: 600, rot: -.6, vRot: .12, giro: 0, vGiro: .35, fase: 0 };
  oggetti.push(protagonista);

  /* ---------- Dimensioni e scorrimento ---------- */
  var W = 0, H = 0, focale = 700, aspetto = 1, ingrandisci = 1;
  function ridimensiona() {
    var r = tela.getBoundingClientRect();
    W = r.width; H = r.height;
    tela.width = Math.round(W * DPR); tela.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingQuality = "high";
    focale = Math.min(W, H) * 1.1;
    aspetto = Math.max(.55, W / H);          // allarga la scena sugli schermi larghi
    ingrandisci = W < 760 ? 1.3 : 1;          // ingredienti un po' più grandi su telefono
  }
  window.addEventListener("resize", ridimensiona);
  ridimensiona();

  var progresso = 0, progressoMorbido = 0;
  function leggiScorrimento() {
    var r = contenitore.getBoundingClientRect();
    var corsa = r.height - window.innerHeight;
    progresso = corsa > 0 ? Math.min(1, Math.max(0, -r.top / corsa)) : 0;
    contenitore.style.setProperty("--volo", progresso.toFixed(4));
    // testi del volo: si accendono in base al progresso
    passi.forEach(function (p) {
      var da = parseFloat(p.getAttribute("data-da")), a = parseFloat(p.getAttribute("data-a"));
      p.classList.toggle("attivo", progresso >= da && progresso < a);
    });
  }
  var passi = Array.prototype.slice.call(contenitore.querySelectorAll("[data-da]"));
  window.addEventListener("scroll", leggiScorrimento, { passive: true });
  leggiScorrimento();

  var mx = 0, my = 0, mxM = 0, myM = 0;
  if (!telefono) {
    window.addEventListener("pointermove", function (e) {
      mx = (e.clientX / window.innerWidth - .5) * 2; my = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });
  }

  /* ---------- Disegno di ogni fotogramma ---------- */
  var visibile = true, ultimo = performance.now(), tempo = 0;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (v) { visibile = v[0].isIntersecting; if (visibile) richiedi(); }).observe(tela);
  }

  /* se i fotogrammi sono lenti si abbassa la definizione, un gradino alla volta: prima la fluidità */
  var lenti = 0, contati = 0;
  function misura(ms) {
    if (ms > 70 || document.hidden) return;     // scheda nascosta o rallentata dal browser: non è colpa della scena
    contati++; if (ms > 26) lenti++;
    if (contati < 60) return;
    if (lenti > 30 && DPR > 1.25) { DPR = Math.max(1.25, DPR - .4); ridimensiona(); }
    contati = lenti = 0;
  }
  /* zona del titolo: finché si legge, gli ingredienti dietro al testo restano in penombra */
  var testo = contenitore.querySelector(".volo__passo--eroe"), zona = null;
  function misuraZona() {
    if (!testo) { zona = null; return; }
    var t = (testo.querySelector("h1") || testo).getBoundingClientRect(), r = tela.getBoundingClientRect(), p = testo.getBoundingClientRect();
    /* telefono: il testo occupa tutta la larghezza, dall'inizio del titolo in giù */
    zona = telefono ? { x: 0, y: t.top - r.top - 10, w: W, h: p.bottom - t.top - 40 }
      : { x: t.left - r.left - 30, y: p.top - r.top, w: Math.min(t.width, W * .5) + 60, h: p.height };
  }
  function penombra(x, y) {
    if (!zona || progressoMorbido > .24) return 1;
    var fx = Math.max(zona.x - x, 0, x - zona.x - zona.w), fy = Math.max(zona.y - y, 0, y - zona.y - zona.h);
    var forza = 1 - Math.max(0, progressoMorbido - .16) / .08;                  // quando il titolo se ne va tornano pieni
    return 1 - (telefono ? .7 : .82) * Math.min(1, forza) * (1 - Math.min(1, Math.sqrt(fx * fx + fy * fy) / (telefono ? 60 : 140)));
  }

  var appoggio = nuovaTela(2, 2);
  function disegna(adesso) {
    misura(adesso - ultimo);
    var dt = Math.min(.05, (adesso - ultimo) / 1000); ultimo = adesso;
    if (!pocoMoto) tempo += dt;
    progressoMorbido += (progresso - progressoMorbido) * (pocoMoto ? 1 : Math.min(1, dt * 6));
    mxM += (mx - mxM) * Math.min(1, dt * 3); myM += (my - myM) * Math.min(1, dt * 3);

    var camZ = progressoMorbido * (IMPOSTAZIONI.profondita - 300);
    var camX = mxM * 60, camY = myM * 40;
    var cx = W / 2, cy = H / 2;

    ctx.clearRect(0, 0, W, H);

    // ordina dal più lontano al più vicino
    var lista = [];
    for (var i = 0; i < oggetti.length; i++) {
      var o = oggetti[i];
      var dz = o.z - camZ;
      if (dz < 40 || dz > 2400) continue;
      lista.push([dz, o]);
    }
    lista.sort(function (a, b) { return b[0] - a[0]; });

    for (var k = 0; k < lista.length; k++) {
      var dzz = lista[k][0], ob = lista[k][1];
      var s = focale / dzz;
      var galleggia = Math.sin(tempo * .8 + ob.fase) * 18;
      var sx = cx + (ob.x * aspetto - camX) * s, sy = cy + (ob.y + galleggia - camY) * s;
      var d = ob.dim * s * ingrandisci;
      if (sx < -d || sx > W + d || sy < -d || sy > H + d) continue;
      // nebbia: più lontano = più scuro e trasparente; troppo vicino = svanisce
      var a = Math.min(1, (2400 - dzz) / 900) * Math.min(1, (dzz - 40) / 160) * penombra(sx, sy);
      // mai sgranati: chi si avvicina oltre la propria definizione svanisce
      var grana = d * DPR / (ob.img.naturalWidth || ob.img.width);
      var soglia = ob === protagonista ? 1.35 : 1.05;
      if (grana > soglia) a *= Math.max(0, 1 - (grana - soglia) / .45);
      // gli ingredienti disegnati restano di contorno: da vicino lasciano la scena agli spicchi veri
      if (!ob.img.__vero) { var g = d / (Math.min(W, H) * .22); if (g > 1) a *= Math.max(0, 1 - (g - 1) / .5); }
      if (a < .01) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.translate(sx, sy);
      ctx.rotate(ob.rot + tempo * ob.vRot);
      // rotazione sull'asse verticale: l'ingrediente "si gira" mostrando il profilo
      if (ob.img.__vero) {
        // lo spicchio dondola nello spazio e mostra lo spessore: prima il bordo, poi la foto davanti
        var ang = Math.sin(ob.giro + tempo * ob.vGiro) * .95, stretto = Math.cos(ang), lato = Math.sin(ang) * d * .055, bordo = SPESSORE[ob.img.src], n = d * DPR > 500 ? 9 : 5;
        /* se è in trasparenza si compone prima a parte e poi si sfuma tutto insieme: se no i bordi si sommano e diventa una sagoma marrone */
        var g2 = ctx, m = d * .08, lungo = Math.ceil((d + 2 * m) * DPR), sfuma = a < .985;
        if (sfuma) {
          if (appoggio.width < lungo) appoggio.width = appoggio.height = lungo;
          g2 = appoggio.getContext("2d"); g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, lungo, lungo);
          g2.imageSmoothingQuality = "high"; g2.setTransform(DPR, 0, 0, DPR, lungo / 2, lungo / 2);
        }
        for (var q = n; q > 0; q--) g2.drawImage(bordo, -d * stretto / 2 - lato * q / n, -d / 2 + d * .012 * q / n, d * stretto, d);
        g2.drawImage(ob.img, -d * stretto / 2, -d / 2, d * stretto, d);
        if (sfuma) ctx.drawImage(appoggio, 0, 0, lungo, lungo, -lungo / DPR / 2, -lungo / DPR / 2, lungo / DPR, lungo / DPR);
        ctx.restore(); continue;
      }
      var giro = Math.cos(ob.giro + tempo * ob.vGiro);
      var sxScala = ob.tipo === "farina" ? 1 : (.25 + .75 * Math.abs(giro));
      ctx.scale(sxScala * (giro < 0 && ob.tipo !== "pomodoro" ? -1 : 1), 1);
      ctx.drawImage(ob.img, -d / 2, -d / 2, d, d);
      ctx.restore();
    }

    // braci che salgono nella parte finale del volo
    if (IMPOSTAZIONI.scintille && progressoMorbido > .45 && !pocoMoto) {
      if (braci.length < (telefono ? 40 : 90)) braci.push({ x: Math.random() * W, y: H + 10, v: casuale(40, 140), r: casuale(1, 3.2), f: Math.random() * 6 });
      ctx.globalCompositeOperation = "lighter";
      for (var b = braci.length - 1; b >= 0; b--) {
        var br = braci[b];
        br.y -= br.v * dt; br.x += Math.sin(tempo * 2 + br.f) * .6;
        if (br.y < -10) { braci.splice(b, 1); continue; }
        ctx.globalAlpha = Math.min(1, (progressoMorbido - .45) * 3) * (br.y / H);
        ctx.fillStyle = "#FFB347"; ctx.beginPath(); ctx.arc(br.x, br.y, br.r, 0, 6.28); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    }

    if (visibile && !pocoMoto) richiedi();
  }
  var inAttesa = false;
  function richiedi() { if (!inAttesa) { inAttesa = true; requestAnimationFrame(function (t) { inAttesa = false; disegna(t); }); } }
  richiedi();
  window.addEventListener("load", function () { ridimensiona(); misuraZona(); richiedi(); });
  window.addEventListener("resize", misuraZona);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(misuraZona);
  if (pocoMoto) window.addEventListener("scroll", richiedi, { passive: true });

  window.PIZZA_LAMPO_SCENA = { oggetti: oggetti, disegna: disegna }; // utile per i test
})();
