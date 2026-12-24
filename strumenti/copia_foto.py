"""Copia nel sito il «compositore» delle foto della cassa (v118): basi e ingredienti veri per le pizze SENZA foto.
   Il codice è identico a quello della cassa, così la stessa pizza è uguale in cassa e sul sito.
   Uso: python3 strumenti/copia_foto.py /percorso/cassa"""
import sys, os, re, shutil
D = sys.argv[1]; S = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sito")
s = open(os.path.join(D, "index.html"), encoding="utf-8").read()
def pezzo(da, a, compreso=False):
    assert s.count(da) == 1, (s.count(da), da); i = s.index(da); j = s.index(a, i); return s[i:j + (len(a) if compreso else 0)]
P = [pezzo("  const TPK = function(){", "  const PIT = TPK();"),
     pezzo('  const TP_N = "', "  /* nome nell'elenco"),
     pezzo("  const TP = [[", "  let tpImg = null"),
     pezzo("  function cmpIng(x, seed, pre){", "  /* ingredienti + modifiche"),
     pezzo("  function cmpPart(it, lv, ex, flat){", "  const modeOf"),
     pezzo("  const modeOf = ", "\n", True),
     pezzo("  function hash(s){", "\n", True),
     pezzo("  const norm = x =>", "\n", True)]
testa = '''/* PIZZA LAMPO – foto composte: COPIA di quelle della cassa (index.html dell'app, «ingredienti veri sopra la pizza e foto composte»).
   Le pizze senza foto si compongono con basi e ingredienti veri. Non modificare qui: si aggiorna con strumenti/copia_foto.py */
(function () {
  "use strict";
'''
coda = '''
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
      const g = r && r.gusti && r.gusti.length ? r.gusti : ["Diavola", "Vegetariana", "Capricciosa"], parts = g.slice(0, 6).map((nome, i) => { const m = trova && trova(nome); return (m && cmpPart(item(m), null, null, "\\u00b7" + i)) || { b: 1, L: [] }; });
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
'''
os.makedirs(S + "/img/composte", exist_ok=True)
for f in ("basi.webp", "ingredienti.webp", "fritti.webp", "bevande.webp"): shutil.copy(os.path.join(D, f), S + "/img/composte/" + f)
open(S + "/js/pizza-composta.js", "w", encoding="utf-8").write(testa + "".join(P) + coda)
print("copiato", sum(map(len, P)), "caratteri")
