/* =========================================================
   PIZZA LAMPO – piccolo server del sito (Cloudflare Pages, "_worker.js")
   ---------------------------------------------------------
   Perché esiste: il browser del visitatore NON deve collegarsi a Google
   solo per vedere menu, orari liberi del forno e foto (GDPR, caso Google Fonts).
   Qui è Cloudflare a leggere i dati pubblici da Firestore e li consegna
   al visitatore dallo stesso indirizzo del sito.
   - /api/sito            menu, ingredienti e orari liberi (pub/sito)
   - /api/foto            elenco delle foto caricate dall'area riservata
   - /api/foto/<id>/<th|img>  la foto (miniatura o grande)
   - /api/foto-pizze      elenco delle foto delle pizze della cassa (solo nome e data)
   - /api/foto-pizza/<id> la foto della pizza (420×420, la stessa della cassa)
   Le foto delle pizze si LEGGONO soltanto: il sito non scrive mai nella cassa.
   Tutto il resto: i file del sito, come sempre.
   ========================================================= */
const PROGETTO = "pizza-lampo-81991";
const CHIAVE = "AIzaSyCh8Giz9BfdIO_SS1duCnjMv3MyWFm7qbI";   // chiave pubblica web di Firebase (è già nel sito)
const BASE = "https://firestore.googleapis.com/v1/projects/" + PROGETTO + "/databases/(default)/documents/";

const CSP = "default-src 'self'; img-src 'self' data: blob: https://*.googleusercontent.com; style-src 'self'; script-src 'self' https://apis.google.com; font-src 'self'; connect-src 'self' https://*.googleapis.com; frame-src https://www.google.com https://pizza-lampo-81991.firebaseapp.com https://accounts.google.com; form-action 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests";
const SICUREZZA = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains"
};

function valore(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return !!v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(valore);
  if ("mapValue" in v) return oggetto(v.mapValue.fields || {});
  return null;
}
function oggetto(f) { const o = {}; for (const k in f) o[k] = valore(f[k]); return o; }

function json(dati, stato, secondi) {
  return new Response(JSON.stringify(dati), {
    status: stato || 200,
    headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=" + (secondi || 0) }, SICUREZZA)
  });
}

/* legge da Firestore con una piccola cache sul bordo di Cloudflare */
async function leggi(url, secondi, ctx) {
  const cache = caches.default, chiave = new Request("https://cache.pizzalampo/" + encodeURIComponent(url));
  const c = await cache.match(chiave);
  if (c) return c.json();
  const r = await fetch(url, { headers: { "Accept": "application/json" } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("firestore " + r.status);
  const d = await r.json();
  const salva = new Response(JSON.stringify(d), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=" + secondi } });
  ctx.waitUntil(cache.put(chiave, salva));
  return d;
}

async function apiSito(ctx) {
  /* forno quasi in diretta: al massimo 5 secondi di ritardo */
  const d = await leggi(BASE + "pub/sito?key=" + CHIAVE, 5, ctx);
  return json(d && d.fields ? oggetto(d.fields) : null, 200, 0);
}

async function apiFoto(ctx) {
  const campi = ["cap", "ord", "at", "w", "h"].map(c => "mask.fieldPaths=" + c).join("&");
  const d = await leggi(BASE + "sitoFoto?pageSize=60&" + campi + "&key=" + CHIAVE, 60, ctx);
  const l = ((d && d.documents) || []).map(doc => Object.assign({ id: doc.name.split("/").pop() }, oggetto(doc.fields || {})));
  l.sort((a, b) => (a.ord || 0) - (b.ord || 0) || (b.at || 0) - (a.at || 0));
  return json(l, 200, 30);
}

async function apiUnaFoto(id, misura, ctx) {
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id) || (misura !== "th" && misura !== "img")) return json({ errore: "foto" }, 404);
  const d = await leggi(BASE + "sitoFoto/" + id + "?mask.fieldPaths=" + misura + "&key=" + CHIAVE, 3600, ctx);
  const s = d && d.fields && d.fields[misura] && d.fields[misura].stringValue;
  const m = /^data:(image\/(?:webp|jpeg|png));base64,(.+)$/.exec(s || "");
  if (!m) return json({ errore: "foto" }, 404);
  const bin = atob(m[2]), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new Response(b, { headers: Object.assign({ "Content-Type": m[1], "Cache-Control": "public, max-age=86400" }, SICUREZZA) });
}

/* foto delle pizze messe nella cassa (raccolta «media»): se Firestore non le lascia leggere, elenco vuoto
   e il sito continua con i disegni delle pizze, senza errori */
async function apiFotoPizze(ctx) {
  let d = null;
  try { d = await leggi(BASE + "media?pageSize=150&mask.fieldPaths=name&mask.fieldPaths=at&key=" + CHIAVE, 120, ctx); } catch (e) { d = null; }
  const l = ((d && d.documents) || []).map(doc => {
    const o = oggetto(doc.fields || {});
    return { id: doc.name.split("/").pop(), n: String(o.name || "").slice(0, 60), at: Number(o.at) || 0 };
  }).filter(x => /^p_[A-Za-z0-9_-]{1,60}$/.test(x.id) && x.n);
  return json(l, 200, 60);
}

async function apiFotoPizza(id, ctx) {
  if (!/^p_[A-Za-z0-9_-]{1,60}$/.test(id)) return json({ errore: "foto" }, 404);
  const d = await leggi(BASE + "media/" + id + "?mask.fieldPaths=d&key=" + CHIAVE, 600, ctx);
  const s = d && d.fields && d.fields.d && d.fields.d.stringValue;
  const m = /^data:(image\/(?:webp|jpeg|png));base64,(.+)$/.exec(s || "");
  if (!m) return json({ errore: "foto" }, 404);
  const bin = atob(m[2]), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new Response(b, { headers: Object.assign({ "Content-Type": m[1], "Cache-Control": "public, max-age=3600" }, SICUREZZA) });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      if (request.method !== "GET") return json({ errore: "metodo" }, 405);
      try {
        if (url.pathname === "/api/sito") return await apiSito(ctx);
        if (url.pathname === "/api/foto") return await apiFoto(ctx);
        if (url.pathname === "/api/foto-pizze") return await apiFotoPizze(ctx);
        const fp = /^\/api\/foto-pizza\/([^/]+)$/.exec(url.pathname);
        if (fp) return await apiFotoPizza(fp[1], ctx);
        const m = /^\/api\/foto\/([^/]+)\/(th|img)$/.exec(url.pathname);
        if (m) return await apiUnaFoto(m[1], m[2], ctx);
        return json({ errore: "non trovato" }, 404);
      } catch (e) {
        return json(null, 503);
      }
    }
    const r = await env.ASSETS.fetch(request);
    const out = new Response(r.body, r);
    for (const k in SICUREZZA) if (!out.headers.has(k)) out.headers.set(k, SICUREZZA[k]);
    if ((out.headers.get("Content-Type") || "").includes("text/html") && !out.headers.has("Content-Security-Policy")) out.headers.set("Content-Security-Policy", CSP);
    return out;
  }
};
