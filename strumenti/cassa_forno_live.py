import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
import re
V=int(re.search(r"const APPVER = (\d+);",s).group(1)); N=V+1   # si applica sempre sull'ultima versione
r(f">versione {V}<",f">versione {N}<"); r(f"const APPVER = {V};",f"const APPVER = {N};")
r("k: kindOf(m), fx: fixedPizza(m) ? 1 : 0, ip: kindOf(m) === 'pizza' ? ingsOf(m).map(x => +extraPrice(x) || 0) : [] }));",
"""k: kindOf(m), fx: fixedPizza(m) ? 1 : 0, ip: kindOf(m) === 'pizza' ? ingsOf(m).map(x => +extraPrice(x) || 0) : [] },
          /* sito: come il prodotto occupa il forno (solo se diverso dal normale) */
          m.half ? { h: 1 } : {}, m.u != null ? { u: m.u } : {}, m.fp != null ? { fp: m.fp } : {}, m.fm != null ? { fm: m.fm } : {}));""")
r(".map(m => ({ n: m.name, c: m.cat || ''",".map(m => Object.assign({ n: m.name, c: m.cat || ''")
r("      return { d: d0, s: out };\n    }\n    function pubblica(forza){","""      /* sito: stato vero di ogni fascia (usato e capacità di squadra, forno e friggitrice): il sito fa il conto con lo STESSO motore della cassa */
      const g = b.slots.slice(Math.max(0, b.cur)).map(s => ({ a: s.t0, b: s.t1, w: s.w, o: s.o, f: s.f, x: s.capW, y: s.capO, z: s.capF }));
      return { d: d0, s: out, g };
    }
    function pubblica(forza){""")
r("slot: fornoCfgRaw().slot || 15, menu: menuPub()","slot: fornoCfgRaw().slot || 15, fn: FN.cfgOf(fornoCfgRaw()), menu: menuPub()")
r("(o.items || []).length]), state.forno && state.forno[dayKey(Date.now())]]);","(o.items || []).map(i => i.name + '×' + i.q).join()]), state.forno && state.forno[dayKey(Date.now())], fornoCfgRaw()]);")
open(p,'w').write(s)
