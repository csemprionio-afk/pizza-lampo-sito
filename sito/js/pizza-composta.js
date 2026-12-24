/* PIZZA LAMPO – foto composte: COPIA di quelle della cassa (index.html dell'app, «ingredienti veri sopra la pizza e foto composte»).
   Le pizze senza foto si compongono con basi e ingredienti veri. Non modificare qui: si aggiorna con strumenti/copia_foto.py */
(function () {
  "use strict";
  const TPK = function(){
    const rng = seed => { let s = seed || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
    const AR = 400 / 130, TAU = Math.PI * 2;
    /* G = { m: metro, n: quante parti, i: quale parte, mode: 'full' | 'cal' | 'rim' }; misure rispetto alla pizza (metro: rispetto all'altezza) */
    function size(s, G){ return G.mode === 'cal' ? s * .82 : G.mode === 'rim' ? s * .8 : G.m ? s * (s > .3 ? .85 : .95) : G.n > 2 ? s * .78 : G.n === 2 ? s * (s > .3 ? .8 : .92) : s; }
    function many(s, num, G){
      const big = s > .3;
      if (G.mode === 'cal') return big ? 1 : Math.min(6, num);
      if (G.mode === 'rim') return big ? 1 : Math.min(9, num + 1);
      if (G.m) return big ? Math.max(1, Math.round(3 / G.n)) : Math.max(3, Math.min(40, Math.round(num * 4.4 / G.n)));
      if (G.n < 2) return big ? 1 : G.w ? Math.round(num * G.w) : num;
      return big ? 1 : Math.max(2, Math.round(num * (G.n === 2 ? 1.3 : 1.9) / G.n));
    }
    function spot(sz, big, G, r){
      if (G.mode === 'cal') return G.w ? [.22 + r() * .56, .665 + r() * .13] : [.24 + r() * .52, .72 + r() * .14];   /* calzone: gli ingredienti stanno davanti, non sopra la pasta chiusa */
      if (G.mode === 'rim'){ const a = r() * TAU, d = .455 - sz * .3 + r() * .012; return [.5 + Math.cos(a) * d, .5 + Math.sin(a) * d]; }   /* focaccia chiusa: spuntano dal bordo */
      if (G.m){
        const w = (AR - .34) / G.n, x0 = .17 + w * G.i, l = G.i ? sz * .34 : sz * .22, q = G.i < G.n - 1 ? sz * .34 : sz * .22, t = .17 + sz * .28;
        if (big) return [x0 + w * (.3 + r() * .4), .5 + (r() - .5) * .16];
        return [x0 + l + r() * Math.max(.01, w - l - q), t + r() * (1 - t * 2)];
      }
      if (G.n > 1){
        const st = TAU / G.n, a0 = -Math.PI / 2 + st * G.i;
        if (big){ const a = a0 + st / 2 + (r() - .5) * .3; return [.5 + Math.cos(a) * .18, .5 + Math.sin(a) * .18]; }
        for (let k = 0; ; k++){
          const u = r() * st, d = Math.sqrt(r()) * (.365 - sz * .36), e = Math.min(u, st - u);
          if (k > 14 || d * Math.sin(Math.min(e, Math.PI / 2)) >= sz * .36) return [.5 + Math.cos(a0 + u) * d, .5 + Math.sin(a0 + u) * d];
        }
      }
      const a = r() * TAU, d = Math.sqrt(r()) * (big ? .05 : G.w ? .365 - sz * .36 : .315 - sz * .32); return [.5 + Math.cos(a) * d, .5 + Math.sin(a) * d];
    }
    function place(t, G, all, r){
      const big = t.s > .3, sz = size(t.s, G), num = many(t.s, t.n, G), pts = [];
      for (let i = 0; i < num; i++){
        let best = null, bd = -1e9;
        for (let j = 0; j < 26; j++){
          const p = spot(sz, big, G, r); let m = 9;
          for (const q of pts) m = Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1]) - sz * .5 - q[2] * .5);
          for (const q of all) m = Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1]) - sz * .28 - q[2] * .28);
          if (m > bd){ bd = m; best = [p[0], p[1], sz]; }
        }
        pts.push(best);
      }
      return pts;
    }
    function draw(g, img, U, t, pts, r){
      if (t.ix[0] === -9){ g.fillStyle = '#FFFDF7'; pts.forEach(q => { for (let i = 0; i < 34; i++){ const a = r() * TAU, d = Math.pow(r(), .7) * q[2] * U * .8; g.globalAlpha = .25 + r() * .6; g.beginPath(); g.arc(q[0] * U + Math.cos(a) * d, q[1] * U + Math.sin(a) * d, U * (.0012 + r() * .0028), 0, TAU); g.fill(); } }); g.globalAlpha = 1; return; }
      const big = t.s > .3;
      g.shadowColor = 'rgba(35,8,0,.5)'; g.shadowBlur = U * .014; g.shadowOffsetY = U * .007;
      pts.forEach((q, i) => {
        const ix = t.ix[i % t.ix.length]; if (ix < 0) return;
        const S = q[2] * U * (big ? 1 : .88 + r() * .24);
        g.save(); g.translate(q[0] * U, q[1] * U); g.rotate(big ? 0 : r() * 6.2832); g.drawImage(img, (ix % 10) * 176, Math.floor(ix / 10) * 176, 176, 176, -S / 2, -S / 2, S, S); g.restore();
      });
      g.shadowColor = 'transparent';
    }
    /* la base: 0 rossa, 1 margherita, 2 bianca, 3 vuota, 4 nutella, 5 focaccia, 6 sotto lu focu, 7 calzone */
    function base(g, bs, W, H, m, bb, mode){
      const n = bb.length;
      bb.forEach((b, i) => {
        g.save();
        if (m){
          if (b > 3) b = 3;
          const w = (AR - .34) / n, U = H; g.beginPath();
          const x0 = i ? (.17 + w * i) * U - .4 : 0, x1 = i < n - 1 ? (.17 + w * (i + 1)) * U + .4 : W; g.rect(x0, 0, x1 - x0, H); if (n > 1) g.clip();
          g.drawImage(bs, (b % 2) * 1024, 1024 + (b >> 1) * 336, 1024, 336, 0, 0, W, H);
        } else {
          if (n > 1){ const st = TAU / n, a0 = -Math.PI / 2 + st * i; g.beginPath(); g.moveTo(W / 2, W / 2); g.arc(W / 2, W / 2, W, a0 - .003, a0 + st + .003); g.closePath(); g.clip(); }
          const f = mode === 'rim' ? .88 : 1, o = (1 - f) / 2, dy = b === 7 ? -.06 : 0;
          if (f < 1){ g.shadowColor = 'rgba(35,8,0,.55)'; g.shadowBlur = W * .02; g.shadowOffsetY = W * .008; }
          g.drawImage(bs, (b % 4) * 512, (b >> 2) * 512, 512, 512, o * W, (o + dy) * W, f * W, f * W);
        }
        g.restore();
      });
    }
    const zOf = t => t.s > .3 ? 60 : Math.round(50 - t.s * 100);   /* fette grandi sotto, pezzi piccoli sopra, burrata e uovo in cima */
    /* gli ingredienti di una parte, già ordinati da sotto a sopra; pos ricorda dove sono i pezzi già messi */
    function part(g, img, U, L, G, pos){
      const all = []; L.forEach(t => { const o = pos.get(t.k); if (o) all.push(...o); });
      L.forEach(t => { if (!pos.has(t.k)){ const p = place(t, G, all, rng(t.sd)); pos.set(t.k, p); all.push(...p); } });
      L.map((t, i) => [zOf(t), i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(x => draw(g, img, U, x[2], pos.get(x[2].k), rng(x[2].sd ^ 77)));
    }
    function all(g, img, bs, W, H, sp){
      const go = () => sp.parts.forEach((p, i) => part(g, img, sp.m ? H : W, p.L, { m: sp.m, n: sp.parts.length, i, mode: sp.mode, w: sp.w }, new Map()));
      if (sp.mode === 'rim') go();
      base(g, bs, W, H, sp.m, sp.parts.map(p => p.b), sp.mode);
      if (sp.mode !== 'rim') go();
    }
    /* v119: fritti (piatti e pezzi singoli) e bevande, già pronti nei due fogli */
    function item(g, img, W, sp){
      g.shadowColor = 'rgba(20,16,12,.5)';
      if (sp.f === 2){ const S = W * .97 * sp.z, o = (W - S) / 2; g.shadowBlur = W * .012; g.shadowOffsetY = W * .005; g.drawImage(img, (sp.ix % 4) * 360, (sp.ix >> 2) * 360, 360, 360, o, o, S, S); return; }
      const h = W * .985 * sp.z, w = h * 240 / 520; g.shadowBlur = W * .014; g.drawImage(img, (sp.ix % 8) * 240, (sp.ix >> 3) * 520, 240, 520, (W - w) / 2, W * .992 - h - (1 - sp.z) * W * .3, w, h);
    }
    return { AR, item, place, draw, base, part, all, zOf, rng };
  };
  const TP_N = "basilico broccoli carciofo cicoria cipolla cipollar datterino fiori friarielli friggitello champignon mais melanzana oliva peperone pomodorino acciuga bresaola gambero guanciale mortadella nduja pancetta porchetta cotto crudo salame salsiccia speck tonno wurstel uovo burrata mozzarella bufala gorgonzola parmigiano pecorino ricotta scamorza affumicata stracciatella stracchino taleggio cpecorino ccarciofi cfunghi cpistacchio pomsecco patata patatine porcino radicchio rucola spinaci zucchina prezzemolo rosmarino origano pepe tartufo noce pinoli pera alici gnocciola gpistacchio wafer rosa tartufata balsamico miele olio pomodoro sale tgrattugiato cioccolato mela fragola banana".split(' ');
  const TP = [[/^(crema|salsa).*tartuf|tartufata/, 'tartufata', .13, 6], [/tartufo/, 'tgrattugiato', .15, 6], [/crema di pecorino/, 'cpecorino', .12, 6], [/crema di carciof/, 'ccarciofi', .12, 6], [/crema.*funghi/, 'cfunghi', .12, 6], [/crema di pistacchio/, 'cpistacchio', .13, 6],
    [/granella di pistacchio|^pistacchi/, 'gpistacchio', .15, 7], [/nocciol/, 'gnocciola', .15, 7], [/kinder/, 'wafer', .13, 6], [/nutella|cioccolat/, 'cioccolato', .14, 6], [/fragol/, 'fragola', .13, 7], [/banan/, 'banana', .12, 7],
    [/salsa rosa/, 'rosa', .13, 5], [/balsamic/, 'balsamico', .22, 4], [/miele/, 'miele', .22, 4], [/^olio/, 'olio', .15, 5], [/^sale$/, 'sale', .15, 6], [/zucchero/, 'zucchero', .16, 8], [/^pepe\b/, 'pepe', .18, 6],
    [/acciug/, 'acciuga', .17, 7], [/^alici/, 'alici', .17, 7], [/bresaola/, 'bresaola', .22, 6], [/gamber/, 'gambero', .13, 8], [/guanciale/, 'guanciale', .16, 7], [/mortadella/, 'mortadella', .23, 5], [/nduja/, 'nduja', .11, 7], [/pancetta|bacon/, 'pancetta', .19, 6], [/porchetta/, 'porchetta', .21, 5],
    [/cotto/, 'cotto', .22, 6], [/prosciutto|crudo/, 'crudo', .23, 6], [/salame|salamino/, 'salame', .15, 9], [/salsiccia/, 'salsiccia', .1, 10], [/speck/, 'speck', .21, 6], [/tonno/, 'tonno', .14, 7], [/wurstel|würstel/, 'wurstel', .1, 10], [/^uov/, 'uovo', .34, 1],
    [/burrata/, 'burrata', .36, 1], [/bufala/, 'bufala', .14, 6], [/gorgonzola/, 'gorgonzola', .11, 7], [/stracciatella/, 'stracciatella', .17, 5], [/stracchino/, 'stracchino', .16, 6], [/taleggio/, 'taleggio', .15, 6], [/ricotta/, 'ricotta', .12, 7], [/affumicata/, 'affumicata', .15, 6], [/scamorza/, 'scamorza', .16, 6], [/parmigian|grana/, 'parmigiano', .13, 8], [/pecorino/, 'pecorino', .13, 8], [/mozzarella|fior ?di ?latte|formagg/, 'mozzarella', .17, 6],
    [/basilico/, 'basilico', .13, 6], [/broccol/, 'broccoli', .13, 7], [/carciof/, 'carciofo', .14, 7], [/cicoria/, 'cicoria', .16, 6], [/cipolla rossa/, 'cipollar', .15, 8], [/cipoll/, 'cipolla', .15, 8], [/datterin/, 'datterino', .1, 9], [/fiori/, 'fiori', .18, 6], [/friarielli/, 'friarielli', .17, 6], [/friggitell/, 'friggitello', .16, 6], [/porcin/, 'porcino', .14, 7], [/fungh|champignon/, 'champignon', .13, 9], [/^mais/, 'mais', .13, 7],
    [/verdure/, ['melanzana', 'zucchina', 'peperone'], .16, 8], [/melanzan/, 'melanzana', .19, 6], [/zucchin/, 'zucchina', .16, 7], [/peperon(?!cin)/, 'peperone', .17, 7], [/oliv/, 'oliva', .075, 11], [/secch/, 'pomsecco', .12, 7], [/pomodorin|pachino|ciliegin/, 'pomodorino', .1, 9], [/pomodor/, 'pomodoro', .15, 6], [/patatine|fritte/, 'patatine', .18, 7], [/patat/, 'patata', .14, 7],
    [/radicchio/, 'radicchio', .17, 6], [/rucola/, 'rucola', .16, 10], [/spinac/, 'spinaci', .15, 7], [/prezzemolo/, 'prezzemolo', .1, 8], [/rosmarino/, 'rosmarino', .13, 6], [/origano/, 'origano', .17, 6], [/\bnoci?\b/, 'noce', .09, 8], [/pinoli/, 'pinoli', .12, 6], [/\bper[ae]\b/, 'pera', .15, 6], [/\bmel[ae]\b/, 'mela', .15, 6]];
  const tpFind = nm => { const k = norm(nm); return TP.find(t => t[0].test(k)); };
  function cmpIng(x, seed, pre){
    let l = tpFind(x) ? [x] : []; const sp = String(x).split(/\s+(?:e|con)\s+|[·+\/&]/).map(s => s.trim()).filter(Boolean);
    if (sp.length > 1 && !/^(crema|granella|mix|misto)/i.test(x)){ const f = sp.filter(tpFind); if (f.length > 1) l = f; }
    return l.map((nm, j) => { const t = tpFind(nm); return { k: (pre || '') + x + (j ? '#' + j : ''), ix: [].concat(t[1]).map(n => n === 'zucchero' ? -9 : TP_N.indexOf(n)), s: t[2], n: t[3], sd: hash((pre || '') + nm + '|' + seed) }; });
  }
  const isOil = k => /^(olio|sale)\b/.test(k), isPom = k => /^(pomodoro|passata|salsa di pomodoro)\b/.test(k), isMoz = k => /^(mozzarella|fior ?di ?latte)\b(?!.*(bufala|affumicat))/.test(k);
  function cmpPart(it, lv, ex, flat){
    lv = lv || {}; const has = ingsOf(it), ings = has.filter(x => lv[x] !== 0), ks = ings.map(norm), nm = norm(it.name);
    const shut = flat ? 0 : /calzone/.test(nm) || it.cat === 'calzoni' ? 7 : it.cat === 'focacce' ? 5 : it.cat === 'focu' ? 6 : 0;
    const nut = it.cat === 'dolci' && ks.some(k => /nutella|gianduia/.test(k));
    const pom = ks.some(isPom), moz = ks.some(isMoz), L = []; let bad = 0;
    has.forEach((x, i) => {
      const k = norm(x); if (lv[x] === 0) return;
      const inBase = !shut && (isPom(k) || isMoz(k) || isOil(k) || (nut && /nutella|gianduia/.test(k)));
      if (!inBase && !(shut && isPom(k))){ const t = cmpIng(x, nm + (flat || '')); if (t.length) L.push(...t); else bad++; }
      if (lv[x] === 2 && !isOil(k)) L.push(...cmpIng(x, nm + (flat || ''), '2 '));
    });
    if (bad && bad > L.length) return null;
    (ex || []).forEach(n => L.push(...cmpIng(n, nm + (flat || ''), '+ ')));
    return { w: L.filter(t => t.s < .3).length < 3 ? 1.35 : 1.1, b: shut || (nut ? 4 : pom ? (moz ? 1 : 0) : moz ? 2 : 3), L };
  }
  /* v119: quale foto per ogni fritto e per ogni bevanda (null = resta il disegno). Le bevande sono generiche, senza marchi: per quelle vere c'è «Foto» nel Menu */
  const FRI = [[/patat.*w[uü]rstel|w[uü]rstel.*patat/, 6], [/patatin/, 5], [/suppl/, 1], [/carbonara/, 12], [/cacio/, 13], [/crocch/, 2], [/olive/, 3], [/stick/, 10], [/mozzarell/, 4], [/fiori/, 7], [/verdur|pastellat|tempura/, 8], [/jalape/, 9], [/anelli/, 11], [/nugget|bocconcin.*pollo/, 14], [/frit\w* mist|mist\w* frit/, 15]];
  function itemSpec(it){
    const n = norm(it.name), t = n + ' ' + norm(it.ing || '');
    if (kindOf(it) === 'fritto'){ const f = it.basket ? [0, 0] : FRI.find(x => x[0].test(n)); return f ? { f: 2, ix: f[1], z: /piccol/.test(n) ? .84 : 1 } : null; }
    let i = -1, z = 1; const can = /lattin/.test(t), zero = /zero|light|diet|senza zucch/.test(n);
    if (/acqua/.test(n)){ i = /frizz|gassat|gasat/.test(n) ? 1 : 0; z = /1[,.]5|\b[12] ?(l|lt|litr)/.test(n) ? 1 : .8; }
    else if (can && /birra/.test(t)) return null;
    else if (/birra|bionda|lager|ipa\b/.test(t)){ i = /analcol|0[,.]0/.test(t) ? 13 : /senza glutine/.test(t) ? 14 : /corona|desperados/.test(n) ? 11 : /heineken|beck|tuborg|carlsberg/.test(n) ? 10 : /tennent|doppio malto|rossa|strong/.test(n) ? 12 : 9; z = /66|75/.test(n) ? 1 : .86; }
    else if (/cola\b|pepsi/.test(n)) i = can ? (zero ? 15 : 2) : zero ? 6 : 5;
    else if (/fanta|aranciata/.test(n)) i = can ? 3 : 7;
    else if (/sprite|limonata|gassosa|7 ?up/.test(n)) i = can ? 4 : 8;
    if (can) z = .8;
    return i < 0 ? null : { f: 3, ix: i, z };
  }
  const modeOf = b => b === 7 ? 'cal' : b === 5 || b === 6 ? 'rim' : 'full';
  function hash(s){ let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  const norm = x => String(x).toLowerCase().replace(/[’']/g, '').trim();

  /* ----- parte del sito ----- */
  const ingsOf = it => String(it.ing || "").split(",").map(x => x.trim()).filter(Boolean);
  /* fritto o bevanda: serve a itemSpec, come nella cassa */
  const kindOf = it => it.cat === "fritti" ? "fritto" : it.cat === "bevande" ? "bevanda" : "";
  const K = TPK(), FOGLI = ["ingredienti.webp", "basi.webp", "fritti.webp", "bevande.webp"], IMG = {}, attese = {};
  const PIZZE = { speciali: 1, base: 1, rosse: 1, bianche: 1, focacce: 1, calzoni: 1, focu: 1, dolci: 1 };
  function foglio(i) {
    if (attese[i]) return attese[i];
    attese[i] = new Promise((ok, no) => { const im = new Image(); im.decoding = "async"; im.onload = () => { IMG[i] = im; ok(true); }; im.onerror = no; im.src = "img/composte/" + FOGLI[i]; });
    attese[i].catch(() => { setTimeout(() => { delete attese[i]; }, 30000); });
    return attese[i];
  }
  const fogliDi = sp => sp && sp.f ? [sp.f] : [0, 1];
  /* carica solo i fogli che servono a questa voce (senza voce: quelli delle pizze) */
  function carica(v, r, trova) { let sp = null; if (v) try { sp = ricetta(v, r, trova); } catch (e) {} return Promise.all(fogliDi(sp).map(foglio)).then(() => true); }
  const item = v => ({ name: v.n, ing: v.i, cat: v.c, basket: /cestin/i.test(v.i || "") });
  function parte(v, r, flat) {
    const it = item(v), n = x => norm(x), lv = {}; r = r || {};
    ingsOf(it).forEach(x => { if ((r.t || []).some(y => n(y) === n(x))) lv[x] = 0; else if ((r.d || []).some(y => n(y) === n(x))) lv[x] = 2; });
    return cmpPart(it, lv, r.e || [], flat);
  }
  /* voce del menu + modifiche → come comporla. null = non si può (resta il disegno) */
  function ricetta(v, r, trova) {
    if (!v) return null;
    if (v.md === "parti") {
      const g = r && r.gusti && r.gusti.length ? r.gusti : ["Diavola", "Vegetariana", "Capricciosa"], parts = g.slice(0, 6).map((nome, i) => { const m = trova && trova(nome); return (m && cmpPart(item(m), null, null, "\u00b7" + i)) || { b: 1, L: [] }; });
      return { m: v.sh === "metro" ? 1 : 0, mode: "full", parts };
    }
    if (v.c === "fritti" || v.c === "bevande") return itemSpec(item(v));
    if (!PIZZE[v.c] || !ingsOf(item(v)).length) return null;
    const p = parte(v, r); return p && { m: 0, mode: modeOf(p.b), w: p.w, parts: [p] };
  }
  /* disegna sulla tela; vero = fatto. Le immagini devono essere già caricate (carica()) */
  function componi(canvas, v, r, opz) {
    let sp; try { sp = ricetta(v, r, opz && opz.trova); } catch (e) { return false; }
    if (!sp || fogliDi(sp).some(i => !IMG[i])) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), lato = Math.round(((opz && opz.lato) || canvas.clientWidth || 300) * dpr), Q = lato <= 256 ? 256 : 512, W = sp.m ? Q * 2 : Q, H = sp.m ? Math.round(W * 333 / 1024) : Q;
    const t = document.createElement("canvas"); t.width = W; t.height = H; const g = t.getContext("2d"); g.imageSmoothingQuality = "high";
    if (sp.f) K.item(g, IMG[sp.f], W, sp); else K.all(g, IMG[0], IMG[1], W, H, sp);
    if (canvas.width !== lato || canvas.height !== lato) { canvas.width = lato; canvas.height = lato; }
    const c = canvas.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lato, lato); c.imageSmoothingQuality = "high";
    const h = lato * H / W; c.drawImage(t, 0, (lato - h) / 2, lato, h);
    return true;
  }
  window.PL_COMPOSTE = { carica, si: (v, r, trova) => { try { return !!ricetta(v, r, trova); } catch (e) { return false; } }, componi };
})();
