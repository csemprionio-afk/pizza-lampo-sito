"""Copia nel sito il motore della «Linea del forno» della cassa, IDENTICO (nessuna riga cambiata).
   Uso: python3 strumenti/copia_motore.py /percorso/cassa/index.html [--controlla]"""
import sys, os, re
s = open(sys.argv[1], encoding="utf-8").read()
a = s.index("window.PLForno = (function(){"); b = s.index("\n})();", a) + len("\n})();")
testa = "/* PIZZA LAMPO – motore del forno: COPIA IDENTICA di quello della cassa (index.html dell'app, «LINEA DEL FORNO»).\n   Non modificare qui: si aggiorna con strumenti/copia_motore.py */\n"
f = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sito/js/motore-forno.js")
nuovo = testa + s[a:b] + "\n"
if "--controlla" in sys.argv:
    ok = os.path.exists(f) and open(f, encoding="utf-8").read() == nuovo
    print("motore identico alla cassa" if ok else "MOTORE DIVERSO"); sys.exit(0 if ok else 1)
open(f, "w", encoding="utf-8").write(nuovo); print("copiato", len(nuovo), "caratteri")
