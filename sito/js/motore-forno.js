/* PIZZA LAMPO – motore del forno: COPIA IDENTICA di quello della cassa (index.html dell'app, «LINEA DEL FORNO»).
   Non modificare qui: si aggiorna con strumenti/copia_motore.py */
window.PLForno = (function(){
  const MIN = 60000;
  const DEF = { start: 19 * 60, end: 22 * 60 + 30, slot: 15, cap: { 2: 12, 3: 18, 4: 25 }, posti: 8, margin: 0.15, fry: 20,
    prod: { tonda: { u: 1, fp: 1, fm: 3.5 }, famiglia: { u: 2, fp: 2, fm: 6 }, metro: { u: 3, fp: 'tutto', fm: 7 }, focu: { u: 2, fp: 2, fm: 10 } } };
  const num = (v, d) => { const n = +v; return isFinite(n) && n >= 0 ? n : d; };
  /* impostazioni complete (valori mancanti = predefiniti) */
  function cfgOf(f){
    f = f || {};
    const prod = {};
    Object.keys(DEF.prod).forEach(k => { const p = Object.assign({}, DEF.prod[k], (f.prod || {})[k]); prod[k] = { u: num(p.u, DEF.prod[k].u), fp: p.fp === 'tutto' ? 'tutto' : num(p.fp, DEF.prod[k].fp), fm: num(p.fm, DEF.prod[k].fm) }; });
    const cap = {}; [2, 3, 4].forEach(k => { cap[k] = num((f.cap || {})[k], DEF.cap[k]) || DEF.cap[k]; });
    return { start: num(f.start, DEF.start), end: num(f.end, DEF.end), slot: [10, 15, 20, 30].includes(+f.slot) ? +f.slot : 15, cap,
      posti: num(f.posti, DEF.posti) || DEF.posti, margin: Math.min(.5, num(f.margin, DEF.margin)), fry: num(f.fry, DEF.fry) || DEF.fry, prod };
  }
  /* indice del menu per nome; si può passare già fatto (Map) per non ricostruirlo a ogni ordine */
  const indexMenu = menu => { if (menu instanceof Map) return menu; const m = new Map(); (menu || []).forEach(x => { if (x && x.name) m.set(String(x.name).toLowerCase(), x); }); return m; };
  const menuOf = (i, idx) => (idx && idx.get(String(i.name || '').toLowerCase())) || {};
  /* tipo di una riga: tonda (anche calzoni, focacce, dolci), famiglia, metro, focu, fritto, bevanda */
  function kindOfItem(i, idx){
    const g = i.g || 'pizze';
    if (g === 'fritti') return 'fritto';
    if (g === 'bevande') return 'bevanda';
    const m = menuOf(i, idx), n = String(i.name || '').toLowerCase();
    if (m.shape === 'metro' || /\bmetro\b/.test(n)) return 'metro';
    if (m.half || /met[aà] e met[aà]/.test(n)) return 'tonda';
    if (m.cat === 'formati' || /famiglia/.test(n)) return 'famiglia';
    if (m.cat === 'focu' || /sotto lu focu/.test(n)) return 'focu';
    return 'tonda';
  }
  /* una pizza: u = lavoro (come quante tonde), ov = posti-minuto di forno, whole = tutto il forno, fm = minuti di cottura.
     Ogni prodotto del menu può avere valori propri (u, fp, fm) da Menu → Modifica. */
  function unitOf(i, idx, cfg){
    const k = kindOfItem(i, idx);
    if (k === 'fritto' || k === 'bevanda') return null;
    const m = menuOf(i, idx), p = cfg.prod[k] || cfg.prod.tonda;
    const u = m.u != null ? num(m.u, p.u) : p.u, fp = m.fp != null ? (m.fp === 'tutto' ? 'tutto' : num(m.fp, p.fp)) : p.fp, fm = m.fm != null ? num(m.fm, p.fm) : p.fm;
    const whole = fp === 'tutto';
    return { kind: k, u, fm, whole, ov: (whole ? cfg.posti : fp) * fm };
  }
  /* friggitrice: una porzione di fritti = 1 (un pezzo singolo, es. supplì, = 0,5); una pizza con un fritto dentro (patatine) = 0,5 */
  const FRY_IN = /(patatin|patate fritte|fritt|crocch|nugget|anell[io] di cipolla|chips)/i;
  function fryUnit(i, idx){
    const g = i.g || 'pizze', m = menuOf(i, idx);
    if (g === 'fritti') return /^1 pezzo/i.test(m.ing || '') ? 0.5 : 1;
    if (g !== 'pizze') return 0;
    const tolti = (i.tolti || []).map(x => String(x).split(' › ').pop().toLowerCase().trim());
    const ings = [i.ing || m.ing || ''].concat((i.gIng || []).map(x => x.ing || '')).join(',').split(',').map(s => s.trim().toLowerCase());
    return ings.some(s => s && FRY_IN.test(s) && !tolti.includes(s)) || (i.extra || []).some(e => !e.d && FRY_IN.test(e.n)) ? 0.5 : 0;
  }
  const sumOf = (o, f) => (o.items || []).reduce((t, i) => t + (+i.q || 0) * f(i), 0);
  function workOf(o, menu, cfg){ const idx = indexMenu(menu); cfg = cfg || cfgOf(); return sumOf(o, i => { const u = unitOf(i, idx, cfg); return u ? u.u : 0; }); }
  function ovenOf(o, menu, cfg){ const idx = indexMenu(menu); cfg = cfg || cfgOf(); return sumOf(o, i => { const u = unitOf(i, idx, cfg); return u ? u.ov : 0; }); }
  function fryOf(o, menu){ const idx = indexMenu(menu); return sumOf(o, i => fryUnit(i, idx)); }
  /* le fasi già fatte dell'ordine (pulsante «Pizze fatte», «Fritti fatti»): quel lavoro non conta più */
  function doneStages(o){ const st = ['pizze', 'fritti', 'bevande'].filter(g => (o.items || []).some(i => (i.g || 'pizze') === g)); return st.slice(0, Math.min(+o.fase || 0, st.length)); }
  /* pezzi indivisibili di un ordine: ogni pizza è un pezzo (non si spezza mai), ogni porzione di fritti un pezzo di friggitrice */
  function unitsOf(o, idx, cfg, skipDone){
    const done = skipDone ? doneStages(o) : [], out = [];
    (o.items || []).forEach(i => {
      const g = i.g || 'pizze', q = Math.max(0, Math.round(+i.q || 0));
      if (done.includes(g)) return;
      if (g === 'fritti'){ const f = fryUnit(i, idx); for (let k = 0; k < q; k++) out.push({ u: 0, ov: 0, fr: f, kind: 'fritto', name: i.name }); return; }
      const u = unitOf(i, idx, cfg); if (!u) return;
      const fr = fryUnit(i, idx);
      for (let k = 0; k < q; k++) out.push({ u: u.u, ov: u.ov, fr, kind: u.kind, whole: u.whole, fm: u.fm, name: i.name });
    });
    return out.sort((a, b) => b.ov - a.ov || b.u - a.u);       // prima i pezzi grandi (metro, famiglia)
  }
  const dayStartOf = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  /* fasce del giorno: dall'inizio alla fine del servizio (allargate se ci sono ritiri fuori orario) */
  function slotsOf(day, cfg, squad, extraTimes){
    const sl = cfg.slot; let a = cfg.start, b = cfg.end;
    (extraTimes || []).forEach(t => { const m = (t - day) / MIN; if (m > 0 && m <= 1440){ a = Math.min(a, Math.floor((m - 1) / sl) * sl); b = Math.max(b, Math.ceil(m / sl) * sl); } });
    a = Math.max(0, Math.floor(a / sl) * sl); b = Math.max(a + sl, Math.ceil(b / sl) * sl);
    const capW = cfg.cap[squad] || cfg.cap[2], out = [];
    for (let m = a; m < b; m += sl) out.push({ t0: day + m * MIN, t1: day + (m + sl) * MIN, capW, capO: cfg.posti * sl, capF: cfg.fry * sl / 15, w: 0, o: 0, f: 0, pz: 0, by: { telefono: 0, banco: 0, chiosco: 0, sito: 0 }, orders: [], metros: [] });
    return out;
  }
  const lim = (s, cfg, green) => green ? { w: s.capW - Math.ceil(s.capW * cfg.margin), o: s.capO * (1 - cfg.margin), f: s.capF - Math.ceil(s.capF * cfg.margin) } : { w: s.capW, o: s.capO, f: s.capF };
  const EPS = 1e-9;
  const fits = (s, u, L) => s.w + u.u <= L.w + EPS && s.o + u.ov <= L.o + EPS && s.f + u.fr <= L.f + EPS;
  function put(s, u, o){
    s.w += u.u; s.o += u.ov; s.f += u.fr;
    if (u.kind !== 'fritto') s.pz += 1;
    const src = o && o.web ? 'sito' : o && o.src && s.by[o.src] != null ? o.src : 'chiosco'; s.by[src] += u.u;
    if (o && !s.orders.includes(o)) s.orders.push(o);
    if (u.whole) s.metros.push({ o, fm: u.fm, name: u.name });
  }
  /* indice della fascia che contiene (o finisce a) un orario */
  const slotAt = (slots, t) => { for (let k = 0; k < slots.length; k++) if (t > slots[k].t0 && t <= slots[k].t1) return k; return t <= (slots[0] || {}).t0 ? -1 : slots.length; };
  /* ritardo: toglie capacità alla fascia attuale e (se supera i 15 min) alla successiva; mai sotto zero */
  function applyDelay(slots, cur, delay, cfg){
    let d = Math.max(0, +delay || 0);
    for (let k = cur; k < slots.length && d > 0; k++){
      const take = Math.min(d, cfg.slot), f = 1 - take / cfg.slot, s = slots[k];
      s.capW = Math.max(0, Math.floor(s.capW * f)); s.capO *= f; s.capF *= f; d -= take;
    }
  }
  /* IL CUORE: mette ogni ordine nelle fasce.
     - già pronti/consegnati: nella fascia in cui sono usciti (readyAt) → storico e ritmo vero;
     - prenotati (due): all'indietro dalla fascia del ritiro, mai in fasce passate;
     - subito (banco, chiosco, telefono senza orario): in avanti dalla fascia di adesso.
     Restituisce le fasce piene, l'orario stimato (eta) di ogni ordine e i conflitti. */
  function placeAll(orders, menu, f, opt){
    const cfg = cfgOf(f), idx = indexMenu(menu), now = opt.now, day = dayStartOf(now), squad = opt.squad || 2;
    const delay = Math.max(0, +opt.delay || 0), busy = opt.busy ? 10 : 0;
    const today = (orders || []).filter(o => o && o.status !== 'annullato' && o.items);
    const inDay = t => t > day && t <= day + 86400000;
    const extra = today.map(o => o.due).filter(t => t && inDay(t));
    const slots = slotsOf(day, cfg, squad, extra);
    let cur = slots.findIndex(s => s.t1 > now); if (cur < 0) cur = slots.length;
    applyDelay(slots, cur, delay, cfg);
    const eta = {}, conflicts = [], placed = {};
    const mark = (o, k, s) => { (placed[o.id] = placed[o.id] || []).push(k); };
    /* v107: chi ha un orario di ritiro oggi resta nella fascia del ritiro anche se in cassa è stato iniziato, è pronto o consegnato */
    const hasDue = o => !!(o.due && inDay(o.due));
    /* 1) già usciti (solo quelli senza orario di ritiro): nella fascia in cui sono usciti */
    today.filter(o => (o.status === 'pronto' || o.status === 'ritirato') && o.readyAt && inDay(o.readyAt) && !hasDue(o)).forEach(o => {
      const k = Math.min(slots.length - 1, Math.max(0, slotAt(slots, o.readyAt)));
      unitsOf(o, idx, cfg, false).forEach(u => put(slots[k], u, o)); mark(o, k); eta[o.id] = o.readyAt;
    });
    const todo = today.filter(o => o.status === 'fila' || o.status === 'attesa');
    const booked = today.filter(o => hasDue(o) && (o.status === 'fila' || o.status === 'attesa' || o.status === 'pronto' || o.status === 'ritirato')).sort((a, b) => a.due - b.due);
    const later = todo.filter(o => o.due && o.due > day + 86400000);
    const now1 = todo.filter(o => !booked.includes(o) && !later.includes(o) && !(o.due && o.due <= day)).sort((a, b) => (a.paidAt || a.at || 0) - (b.paidAt || b.at || 0));
    /* 2) prenotati: all'indietro */
    booked.forEach(o => {
      const k0 = Math.min(slots.length - 1, Math.max(0, slotAt(slots, o.due)));
      let last = k0;
      if (k0 < cur){ unitsOf(o, idx, cfg, false).forEach(u => { put(slots[k0], u, o); mark(o, k0); }); eta[o.id] = o.due; return; }   /* fascia del ritiro già passata: resta lì */
      unitsOf(o, idx, cfg, false).forEach(u => {
        let k = k0; while (k >= cur && !fits(slots[k], u, lim(slots[k], cfg))) k--;
        if (k < cur){ k = k0; if (!conflicts.some(c => c.o === o)) conflicts.push({ o, k: k0 }); }
        put(slots[k], u, o); mark(o, k);
      });
      eta[o.id] = o.due; if (last < 0) last = 0;
    });
    /* 3) subito: in avanti */
    now1.forEach(o => {
      let lastK = cur;
      const us = unitsOf(o, idx, cfg, true);
      us.forEach(u => {
        let k = cur; while (k < slots.length && !fits(slots[k], u, lim(slots[k], cfg))) k++;
        if (k >= slots.length){ k = slots.length - 1; if (!conflicts.some(c => c.o === o)) conflicts.push({ o, k }); }
        if (k < 0) return;
        put(slots[k], u, o); mark(o, k); lastK = Math.max(lastK, k);
      });
      const end = us.length && slots[lastK] ? slots[lastK].t1 : now + cfg.slot * MIN;
      eta[o.id] = end + (delay + busy) * MIN;
    });
    return { slots, cur, eta, conflicts, placed, cfg, now, day, squad, delay, busy };
  }
  /* stato di una fascia: libera / margine / piena / troppo / passata, quale limite la riempie, quante tonde ci stanno ancora */
  function slotState(s, cfg, now){
    cfg = cfg.prod ? cfg : cfgOf(cfg);
    const tOv = cfg.prod.tonda.fp === 'tutto' ? cfg.posti * cfg.prod.tonda.fm : cfg.prod.tonda.fp * cfg.prod.tonda.fm;
    const mt = cfg.prod.metro, mOv = (mt.fp === 'tutto' ? cfg.posti : mt.fp) * mt.fm;
    const lvl = (used, cap, m) => used > cap + EPS ? 3 : (used >= cap - EPS && cap > 0) ? 2 : used > cap - m + EPS ? 1 : 0;
    const lw = lvl(s.w, s.capW, Math.ceil(s.capW * cfg.margin)), lo = lvl(s.o, s.capO, s.capO * cfg.margin), lf = lvl(s.f, s.capF, Math.ceil(s.capF * cfg.margin));
    const pw = s.capW ? s.w / s.capW : (s.w ? 9 : 0), po = s.capO ? s.o / s.capO : (s.o ? 9 : 0), pf = s.capF ? s.f / s.capF : (s.f ? 9 : 0);
    const pct = Math.max(pw, po, pf), by = pct === 0 ? '' : pw >= po && pw >= pf ? 'squadra' : po >= pf ? 'forno' : 'friggitrice';
    const level = Math.max(lw, lo, lf);
    const freeW = Math.floor(s.capW - s.w + EPS), freeO = Math.floor((s.capO - s.o) / tOv + EPS);
    const free = Math.max(0, Math.min(freeW, freeO));
    const over = Math.max(0, Math.ceil(s.w - s.capW - EPS), Math.ceil((s.o - s.capO) / tOv - EPS), Math.ceil(s.f - s.capF - EPS));
    const past = s.t1 <= now;
    return { st: past ? 'passata' : ['libera', 'margine', 'piena', 'troppo'][level], level, pct, pw, po, pf, by, free, over,
      metroOk: s.capW - s.w >= mt.u - EPS && s.capO - s.o >= mOv - EPS, fryFree: Math.max(0, Math.floor(s.capF - s.f + EPS)), past };
  }
  /* «a che ora posso promettere N pizze?»: i primi 3 orari di ritiro, prima i verdi poi i gialli (marcati), mai oltre la capacità.
     kind = 'tonda' | 'famiglia' | 'metro'. minLead = minuti minimi da adesso. */
  function suggestSlots(base, n, kind, opt){
    opt = opt || {}; const cfg = base.cfg, idx = indexMenu([]);
    const p = cfg.prod[kind] || cfg.prod.tonda, whole = p.fp === 'tutto';
    const unit = { u: p.u, ov: (whole ? cfg.posti : p.fp) * p.fm, fr: 0, kind, whole, fm: p.fm };
    const earliest = base.now + ((opt.minLead != null ? opt.minLead : 15) + base.delay) * MIN;
    const S = base.slots, green = [], yellow = [];
    const tryAt = (j, gr) => {
      const use = S.map(s => ({ w: s.w, o: s.o, f: s.f, capW: s.capW, capO: s.capO, capF: s.capF }));
      for (let q = 0; q < n; q++){
        let k = j; while (k >= base.cur && !fits(use[k], unit, lim(use[k], cfg, gr))) k--;
        if (k < base.cur) return false;
        use[k].w += unit.u; use[k].o += unit.ov;
      }
      return true;
    };
    for (let j = Math.max(0, base.cur); j < S.length && green.length < 3; j++){
      if (S[j].t1 < earliest) continue;
      if (tryAt(j, true)) green.push({ t: S[j].t1, tone: 'verde' });
      else if (tryAt(j, false) && yellow.length < 3) yellow.push({ t: S[j].t1, tone: 'giallo' });
    }
    return green.concat(yellow).slice(0, 3).sort((a, b) => (a.tone === b.tone ? a.t - b.t : a.tone === 'verde' ? -1 : 1));
  }
  /* «Subito»: quando è pronto un carrello aggiunto adesso (stesse regole degli ordini, + ritardo e modalità piena) */
  function etaNow(base, items, menu){
    const cfg = base.cfg, idx = indexMenu(menu), us = unitsOf({ items }, idx, cfg, false);
    if (!us.length) return base.now + (cfg.slot + base.delay + base.busy) * MIN;
    const use = base.slots.map(s => ({ w: s.w, o: s.o, f: s.f, capW: s.capW, capO: s.capO, capF: s.capF }));
    let last = base.cur;
    us.forEach(u => { let k = base.cur; while (k < use.length && !fits(use[k], u, lim(use[k], cfg))) k++; if (k >= use.length) k = use.length - 1; if (k < 0) return; use[k].w += u.u; use[k].o += u.ov; use[k].f += u.fr; last = Math.max(last, k); });
    const s = base.slots[Math.min(last, base.slots.length - 1)];
    return (s ? s.t1 : base.now + cfg.slot * MIN) + (base.delay + base.busy) * MIN;
  }
  /* un carrello con ritiro alla fine della fascia j: 'verde' (sta tutto nel verde), 'giallo' (entra nel margine), '' (non ci sta) */
  function fitAt(base, items, menu, j){
    const cfg = base.cfg, us = unitsOf({ items }, indexMenu(menu), cfg, false);
    const tryIt = gr => {
      const use = base.slots.map(s => ({ w: s.w, o: s.o, f: s.f, capW: s.capW, capO: s.capO, capF: s.capF }));
      for (const u of us){
        let k = j; while (k >= base.cur && !fits(use[k], u, lim(use[k], cfg, gr))) k--;
        if (k < base.cur) return false;
        use[k].w += u.u; use[k].o += u.ov; use[k].f += u.fr;
      }
      return true;
    };
    return tryIt(true) ? 'verde' : tryIt(false) ? 'giallo' : '';
  }
  /* blocchi «forno intero» delle metro dentro una fascia: una dopo l'altra, attaccate alla fine della fascia */
  function metroBlocks(s){
    let t = s.t1; const out = [];
    s.metros.slice().reverse().forEach(m => { const a = t - m.fm * MIN; out.unshift({ a, b: t, o: m.o, name: m.name }); t = a; });
    return out;
  }
  return { DEF, cfgOf, kindOfItem, unitOf, fryUnit, workOf, ovenOf, fryOf, unitsOf, slotsOf, placeAll, slotState, suggestSlots, etaNow, fitAt, metroBlocks, indexMenu };
})();
