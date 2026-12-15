# Pizza Lampo – sito web

Sito di Pizza Lampo, Via Mentana 32/A, Terni: https://pizza-lampo.pages.dev

- `sito/` – i file pubblicati su Cloudflare Pages (progetto `pizza-lampo`).
- `strumenti/` – lo script che genera le pagine HTML (`python3 strumenti/genera.py`).

Questo repository contiene **solo il sito**. La cassa della pizzeria sta nel repository
`pizza-lampo` e non viene mai toccata da qui: sito e cassa si parlano solo tramite
Firebase (progetto `pizza-lampo-81991`), con le regole di sicurezza di Firestore.
