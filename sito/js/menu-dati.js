/* =========================================================
   PIZZA LAMPO – Menu del sito
   ---------------------------------------------------------
   Copia del menu dell'app Pizza Lampo, usata per la pagina menu.html
   (anche da Google) e quando la cassa è spenta.
   Quando la cassa è accesa con «Ordini dal sito», il sito usa il menu
   VERO pubblicato dalla cassa: prezzi e prodotti tolti si aggiornano da soli.
   Campi: n nome, p prezzo, i ingredienti, a allergeni,
          md "parti" = pizza a gusti (pp prezzo per gusto, gs gusti massimi), sh forma.
   Allergeni (Reg. UE 1169/2011): 1 glutine, 2 crostacei, 3 uova, 4 pesce, 7 latte, 8 frutta a guscio.
   ========================================================= */
window.PIZZA_LAMPO_MENU = {
  allergeni: { 1: "Glutine", 2: "Crostacei", 3: "Uova", 4: "Pesce", 5: "Arachidi", 6: "Soia", 7: "Latte", 8: "Frutta a guscio", 9: "Sedano", 10: "Senape", 11: "Sesamo", 12: "Solfiti", 13: "Lupini", 14: "Molluschi" },
  forno: ["speciali", "base", "rosse", "bianche", "focacce", "calzoni", "focu", "formati", "dolci"],
  categorie: [
    { id: "speciali", nome: "Le speciali Lampo", voci: [
      {"n": "Lampo d'oro", "p": 10, "i": "datterino giallo, fiordilatte, speck, pomodorini, rucola, parmigiano, melograno", "a": [1, 7]},
      {"n": "Lampo arancione", "p": 10, "i": "datterino giallo, fiordilatte, pancetta, patate dolci", "a": [1, 7]},
      {"n": "Pizza Lampo", "p": 9.5, "i": "Pomodoro, mozzarella, friggitelli, salame piccante, pancetta", "a": [1, 7]},
      {"n": "Lampo Rossa", "p": 10, "i": "Pomodoro, mozzarella, nduja, salame piccante, cipolla rossa, miele piccante", "a": [1, 7]},
      {"n": "Lampo Gialla", "p": 9.5, "i": "Mozzarella, datterini gialli, prosciutto crudo, stracciatella", "a": [1, 7]},
      {"n": "Cuore Umbro", "p": 12, "i": "Fior di latte, porcini, porchetta arrosto, tartufo nero grattugiato", "a": [1, 7]},
      {"n": "Imperatrice", "p": 10, "i": "Mozzarella, porcini, bresaola, salsa tartufata", "a": [1, 7]},
      {"n": "Pistacchiosa", "p": 10, "i": "Mozzarella, crema di pistacchio, burrata, mortadella, granella di pistacchio", "a": [1, 7, 8]},
      {"n": "Speciale", "p": 9.5, "i": "Pomodoro, mozzarella, burrata, prosciutto crudo, pomodori secchi", "a": [1, 7]},
      {"n": "Lampo Estate", "p": 10, "i": "Mozzarella, verdure grigliate, stracciatella, basilico", "a": [1, 7]},
      {"n": "Lampo del Bosco", "p": 10, "i": "Mozzarella, scamorza affumicata, prezzemolo, guanciale, porcini", "a": [1, 7]},
      {"n": "Lampo Rustica", "p": 10, "i": "Mozzarella, patate al forno, mortadella, stracciatella, rosmarino", "a": [1, 7]},
      {"n": "Il Sapore della Campagna", "p": 10, "i": "Mozzarella, fiori di zucca, salsiccia, scaglie di pecorino", "a": [1, 3, 7]},
      {"n": "La Nostalgia", "p": 10, "i": "Mozzarella, fiori di zucca, prosciutto cotto, stracciatella, pepe nero", "a": [1, 3, 7]},
      {"n": "Halloween", "p": 10, "i": "fiordilatte, taleggio, zucca, salsiccia", "a": [1, 7]},
      {"n": "Lampo Autunno", "p": 10, "i": "mozzarella, gorgonzola, noci, miele", "a": [1, 7, 8]}
    ]},
    { id: "base", nome: "Pizze base", voci: [
      {"n": "Pizza Olio", "p": 3.5, "i": "Olio extravergine d’oliva, sale", "a": [1]},
      {"n": "Schiacciata", "p": 4.5, "i": "Olio extravergine d’oliva, sale", "a": [1]},
      {"n": "Pizza Olio e Cipolla", "p": 5.5, "i": "Olio extravergine d’oliva, sale, cipolla", "a": [1]}
    ]},
    { id: "rosse", nome: "Pizze rosse", voci: [
      {"n": "Marinara", "p": 6, "i": "Pomodoro, origano, olio", "a": [1]},
      {"n": "Pomodoro", "p": 6, "i": "Pomodoro", "a": [1]},
      {"n": "Margherita", "p": 7, "i": "Pomodoro, fiordilatte", "a": [1, 7]},
      {"n": "Napoli", "p": 8, "i": "Pomodoro, fiordilatte, acciughe", "a": [1, 4, 7]},
      {"n": "Prosciutto", "p": 8, "i": "Pomodoro, fiordilatte, prosciutto crudo", "a": [1, 7]},
      {"n": "Prosciutto e Funghi", "p": 9, "i": "Pomodoro, fiordilatte, prosciutto crudo, funghi", "a": [1, 7]},
      {"n": "Funghi", "p": 8, "i": "Pomodoro, fiordilatte, funghi", "a": [1, 7]},
      {"n": "Wurstel", "p": 8, "i": "Pomodoro, fiordilatte, wurstel", "a": [1, 7]},
      {"n": "Salsiccia", "p": 8, "i": "Pomodoro, fiordilatte, salsiccia", "a": [1, 7]},
      {"n": "Bufala", "p": 8, "i": "Pomodoro, mozzarella di bufala", "a": [1, 7]},
      {"n": "Peperoni", "p": 8, "i": "Pomodoro, fiordilatte, peperoni", "a": [1, 7]},
      {"n": "Diavola", "p": 8, "i": "Pomodoro, fiordilatte, salame piccante", "a": [1, 7]},
      {"n": "Quattro Salumi", "p": 9.5, "i": "Pomodoro, fiordilatte, prosciutto crudo, salame piccante, wurstel, salsiccia", "a": [1, 7]},
      {"n": "Quattro Stagioni", "p": 10, "i": "Pomodoro, fiordilatte, prosciutto crudo, funghi, olive, carciofi", "a": [1, 7]},
      {"n": "Capricciosa", "p": 10, "i": "Pomodoro, fiordilatte, prosciutto crudo, funghi, olive, carciofi, uovo", "a": [1, 3, 7]},
      {"n": "Matriciana", "p": 9, "i": "Pomodoro, pancetta, cipolla", "a": [1]},
      {"n": "Americana", "p": 9.5, "i": "Pomodoro, fiordilatte, wurstel, patatine, uovo", "a": [1, 3, 7]},
      {"n": "Boscaiola", "p": 9, "i": "Pomodoro, fiordilatte, funghi, salsiccia", "a": [1, 7]},
      {"n": "Spinaci e Salsiccia", "p": 9, "i": "Pomodoro, fiordilatte, spinaci, salsiccia", "a": [1, 7]},
      {"n": "Pancetta e Cipolla", "p": 9, "i": "Pomodoro, fiordilatte, pancetta, cipolla", "a": [1, 7]},
      {"n": "Porcini", "p": 9, "i": "Pomodoro, fiordilatte, porcini", "a": [1, 7]},
      {"n": "Porcini e Salsiccia", "p": 9.5, "i": "Pomodoro, fiordilatte, salsiccia, porcini", "a": [1, 7]},
      {"n": "Pizza ai Carciofi", "p": 8, "i": "Pomodoro, fiordilatte, carciofi", "a": [1, 7]},
      {"n": "Satanica", "p": 9.5, "i": "Pomodoro, fiordilatte, salame piccante, cipolla, gorgonzola", "a": [1, 7]},
      {"n": "Trentina", "p": 9.5, "i": "Pomodoro, fiordilatte, gorgonzola, pinoli, speck", "a": [1, 7]},
      {"n": "Birichina", "p": 10, "i": "Pomodoro, fiordilatte, prosciutto cotto, friarielli, uovo, parmigiano", "a": [1, 3, 7]},
      {"n": "O’Sole Mio", "p": 9.5, "i": "Pomodoro, fiordilatte, pomodori secchi, salame piccante, olive, rucola", "a": [1, 7]},
      {"n": "Pirata", "p": 9.5, "i": "Pomodoro, fiordilatte, taleggio, salame piccante, rucola", "a": [1, 7]},
      {"n": "Rosso di Sera", "p": 9.5, "i": "Pomodoro, fiordilatte, pomodorini secchi, salame piccante, parmigiano", "a": [1, 7]},
      {"n": "Biancaneve", "p": 9.5, "i": "Pomodoro, mozzarella di bufala, ricotta, salame piccante, pepe", "a": [1, 7]},
      {"n": "Contadino", "p": 10, "i": "Pomodoro, fiordilatte, radicchio, salsiccia, pancetta, cipolla", "a": [1, 7]},
      {"n": "Tonno", "p": 8, "i": "Pomodoro, fiordilatte, tonno", "a": [1, 4, 7]},
      {"n": "Tonno e Cipolla", "p": 9, "i": "Pomodoro, fiordilatte, tonno, cipolla", "a": [1, 4, 7]},
      {"n": "Acciughe e Cipolla", "p": 9, "i": "Pomodoro, fiordilatte, acciughe, cipolla", "a": [1, 4, 7]},
      {"n": "Vecchia Roma", "p": 9.5, "i": "Pomodoro, fiordilatte, tonno, carciofi, olive", "a": [1, 4, 7]},
      {"n": "Melanzane", "p": 8, "i": "Pomodoro, fiordilatte, melanzane", "a": [1, 7]},
      {"n": "Zucchine", "p": 8, "i": "Pomodoro, fiordilatte, zucchine", "a": [1, 7]},
      {"n": "Bufala e Rucola", "p": 9, "i": "Pomodoro, mozzarella di bufala, rucola", "a": [1, 7]},
      {"n": "Diavola Gorgonzola", "p": 9, "i": "Pomodoro, fiordilatte, gorgonzola, salame piccante", "a": [1, 7]}
    ]},
    { id: "bianche", nome: "Pizze bianche", voci: [
      {"n": "Mozzarella", "p": 7, "i": "Mozzarella", "a": [1, 7]},
      {"n": "Gran Biscotto", "p": 8, "i": "Fiordilatte, prosciutto cotto", "a": [1, 7]},
      {"n": "Vegetariana", "p": 9, "i": "Fiordilatte, zucchine, melanzane, pomodorini, mais, rucola", "a": [1, 7]},
      {"n": "Cacio e Pepe", "p": 9.5, "i": "Fiordilatte, guanciale, crema di pecorino, pepe", "a": [1, 7]},
      {"n": "Gamberetti e Zucchine", "p": 9.5, "i": "Fiordilatte, gamberetti, zucchine", "a": [1, 2, 7]},
      {"n": "Fiori di Zucca e Alici", "p": 9, "i": "Fiordilatte, fiori di zucca, alici", "a": [1, 3, 4, 7]},
      {"n": "Delice", "p": 9.5, "i": "Fiordilatte, gamberetti, rucola, salsa rosa", "a": [1, 2, 3, 7]},
      {"n": "Mari e Monti", "p": 9.5, "i": "Fiordilatte, funghi, gamberetti", "a": [1, 2, 7]},
      {"n": "Norcina", "p": 10, "i": "Fiordilatte, salsiccia, porcini", "a": [1, 7]},
      {"n": "Calabrese", "p": 9.5, "i": "Fiordilatte, salame piccante, porcini, olive, rucola", "a": [1, 7]},
      {"n": "Quattro Formaggi", "p": 8.5, "i": "Fiordilatte, stracchino, gorgonzola, parmigiano", "a": [1, 7]},
      {"n": "Quattro Formaggi e Mais", "p": 9.5, "i": "Fiordilatte, stracchino, gorgonzola, parmigiano, mais", "a": [1, 7]},
      {"n": "Quattro Formaggi e Rucola", "p": 9.5, "i": "Fiordilatte, stracchino, gorgonzola, parmigiano, rucola", "a": [1, 7]},
      {"n": "Quattro Formaggi e Porcini", "p": 10, "i": "Fiordilatte, stracchino, gorgonzola, parmigiano, porcini", "a": [1, 7]},
      {"n": "Stracchino e Rucola", "p": 8.5, "i": "Fiordilatte, stracchino, rucola", "a": [1, 7]},
      {"n": "Gorgonzola Pere e Noci", "p": 9.5, "i": "Fiordilatte, gorgonzola, pere, noci", "a": [1, 7, 8]},
      {"n": "Gorgonzola e Salame Piccante", "p": 9.5, "i": "Fiordilatte, gorgonzola, salame piccante", "a": [1, 7]},
      {"n": "Scamorza Affumicata e Tartufo", "p": 9.5, "i": "Fiordilatte, scamorza affumicata, salsa tartufata", "a": [1, 7]},
      {"n": "Patate e Tartufo", "p": 9.5, "i": "Fiordilatte, patate, salsa tartufata", "a": [1, 7]},
      {"n": "Carbonara", "p": 9.5, "i": "Fiordilatte, pancetta, uovo, pecorino", "a": [1, 3, 7]},
      {"n": "Valtellinese", "p": 9.5, "i": "Fiordilatte, speck, scamorza", "a": [1, 7]},
      {"n": "Primavera", "p": 9, "i": "Fiordilatte, rucola, pachino, scaglie di parmigiano", "a": [1, 7]},
      {"n": "Bismark", "p": 9, "i": "Fiordilatte, patate fritte, uovo", "a": [1, 3, 7]},
      {"n": "Friarielli e Salsiccia", "p": 9.5, "i": "Fiordilatte, friarielli, salsiccia", "a": [1, 7]},
      {"n": "Guglielmo Tell", "p": 9.5, "i": "Fiordilatte, ricotta, mela, gorgonzola", "a": [1, 7]},
      {"n": "Campagnola", "p": 9.5, "i": "Fiordilatte, crema mix funghi, crema di pecorino, ricotta", "a": [1, 7]},
      {"n": "Pizza Casareccia", "p": 9.5, "i": "Fiordilatte, pancetta, funghi champignon, pecorino", "a": [1, 7]},
      {"n": "La Baita", "p": 10, "i": "Fiordilatte, bresaola, rucola, scaglie di parmigiano", "a": [1, 7]},
      {"n": "Piccantina", "p": 9.5, "i": "Fiordilatte, friarielli, alici, salame piccante", "a": [1, 4, 7]},
      {"n": "La Soleggiata", "p": 8.5, "i": "Fiordilatte, rucola, pomodorini", "a": [1, 7]},
      {"n": "Guancia a Guancia", "p": 9.5, "i": "Fiordilatte, crema di carciofi, guanciale, crema di pecorino", "a": [1, 7]},
      {"n": "Patate e Salsiccia", "p": 9, "i": "Fiordilatte, patate, salsiccia", "a": [1, 7]},
      {"n": "Pizza al Volo", "p": 9, "i": "Fiordilatte, salsa tartufata, pancetta", "a": [1, 7]},
      {"n": "La Modenese", "p": 9.5, "i": "Fiordilatte, prosciutto crudo, scaglie di parmigiano, glassa di aceto balsamico", "a": [1, 7]},
      {"n": "Broccoli e Salsiccia", "p": 9.5, "i": "Fiordilatte, broccoli, salsiccia", "a": [1, 7]}
    ]},
    { id: "focacce", nome: "Focacce", voci: [
      {"n": "Focaccia Prosciutto Cotto", "p": 8.5, "i": "Fiordilatte, prosciutto cotto", "a": [1, 7]},
      {"n": "Focaccia Salsiccia", "p": 8.5, "i": "Fiordilatte, salsiccia", "a": [1, 7]},
      {"n": "Focaccia Speck e Scamorza", "p": 8.5, "i": "Fiordilatte, speck, scamorza", "a": [1, 7]},
      {"n": "Focaccia Salame Piccante", "p": 8.5, "i": "Fiordilatte, salame piccante", "a": [1, 7]},
      {"n": "Focaccia Quattro Formaggi", "p": 9.5, "i": "Fiordilatte, stracchino, gorgonzola, parmigiano", "a": [1, 7]}
    ]},
    { id: "calzoni", nome: "Calzoni", voci: [
      {"n": "Calzone Farcito", "p": 8, "i": "Fiordilatte, prosciutto cotto", "a": [1, 7]},
      {"n": "Calzone Piccante", "p": 8, "i": "Fiordilatte, salame piccante", "a": [1, 7]},
      {"n": "Calzone Salsiccia e Formaggi", "p": 8, "i": "Fiordilatte, salsiccia, formaggi", "a": [1, 7]},
      {"n": "Calzone Quattro Formaggi", "p": 8, "i": "Fiordilatte, stracchino, gorgonzola, parmigiano", "a": [1, 7]},
      {"n": "Calzone mozzarella", "p": 7, "i": "fiordilatte", "a": [1, 7]}
    ]},
    { id: "focu", nome: "Sotto lu focu", voci: [
      {"n": "Cicoria e Salsiccia sotto lu focu", "p": 12, "i": "Cicoria, salsiccia", "a": [1]},
      {"n": "Spinaci e Salsiccia sotto lu focu", "p": 12, "i": "Spinaci, salsiccia", "a": [1]}
    ]},
    { id: "formati", nome: "Famiglia e al metro", voci: [
      {"n": "Pizza famiglia", "p": 12, "i": "Base Margherita € 12,00. Ogni parte condita + € 2,00. Fino a 5 gusti", "a": [1], "md": "parti", "pp": 2, "gs": 5, "sh": "tonda"},
      {"n": "Pizza al metro", "p": 20, "i": "Base Margherita € 20,00. Ogni parte condita + € 2,50. Fino a 5 gusti", "a": [1], "md": "parti", "pp": 2.5, "gs": 5, "sh": "metro"}
    ]},
    { id: "dolci", nome: "Pizze dolci", voci: [
      {"n": "Pizza Nutella", "p": 6, "i": "Nutella", "a": [1, 6, 7, 8]},
      {"n": "Pizza Kinder", "p": 10, "i": "Velo di Nutella, pezzetti di Kinder Bueno, granella di nocciola, zucchero a velo", "a": [1, 6, 7, 8]},
      {"n": "Calzone Nutella", "p": 6, "i": "Nutella", "a": [1, 6, 7, 8]}
    ]},
    { id: "fritti", nome: "Fritti", voci: [
      {"n": "Supplì classico", "p": 1.5, "i": "1 pezzo · riso, sugo di pomodoro, mozzarella", "a": [1, 3, 7]},
      {"n": "Crocchette di patate", "p": 5, "i": "8 pezzi · patate, formaggio, panatura", "a": [1, 3, 7]},
      {"n": "Olive ascolane", "p": 5, "i": "10 pezzi · olive ripiene di carne, panatura", "a": [1, 3, 7]},
      {"n": "Mozzarelline fritte", "p": 5, "i": "10 pezzi · mozzarella, panatura", "a": [1, 3, 7]},
      {"n": "Patatine fritte piccole", "p": 3.5, "i": "Patate", "a": []},
      {"n": "Patatine fritte grandi", "p": 5, "i": "Patate", "a": []},
      {"n": "Patatine fritte e wurstel", "p": 6, "i": "Patate, wurstel", "a": []},
      {"n": "Fiori di zucca", "p": 5.5, "i": "4 pezzi · fiori di zucca, mozzarella, alici", "a": [1, 3, 4, 7]},
      {"n": "Verdure pastellate", "p": 5, "i": "Verdure miste in pastella", "a": [1]},
      {"n": "Jalapeños", "p": 5, "i": "8 pezzi · peperoncini ripieni, panatura", "a": [1]},
      {"n": "Stick di mozzarella", "p": 5, "i": "8 pezzi · mozzarella, panatura", "a": [1, 7]},
      {"n": "Anelli di cipolla", "p": 5, "i": "12 pezzi · cipolla, pastella", "a": [1]},
      {"n": "Crocchè carbonara", "p": 2.5, "i": "1 pezzo · ripieno di crema alla carbonara con uovo, guanciale e pecorino", "a": [1, 3, 7]},
      {"n": "Crocchè cacio e pepe", "p": 2.5, "i": "1 pezzo · ripieno di crema al pecorino e pepe nero", "a": [1, 7]},
      {"n": "Nuggets di pollo", "p": 5, "i": "10 pezzi · bocconcini di pollo impanati e fritti", "a": [1]},
      {"n": "Fritto misto", "p": 8.5, "i": "Fritti misti", "a": [1]}
    ]},
    { id: "bevande", nome: "Bevande", voci: [
      {"n": "Acqua naturale 50 cl", "p": 1, "i": "Bottiglia", "a": []},
      {"n": "Acqua frizzante 50 cl", "p": 1, "i": "Bottiglia", "a": []},
      {"n": "Acqua naturale 1,5 L", "p": 2, "i": "Bottiglia", "a": []},
      {"n": "Acqua frizzante 1,5 L", "p": 2, "i": "Bottiglia", "a": []},
      {"n": "Coca-Cola lattina 33 cl", "p": 2, "i": "Lattina", "a": []},
      {"n": "Fanta lattina 33 cl", "p": 2, "i": "Lattina", "a": []},
      {"n": "Sprite lattina 33 cl", "p": 2, "i": "Lattina", "a": []},
      {"n": "Coca-Cola bottiglia", "p": 4, "i": "Bottiglia", "a": []},
      {"n": "Coca-Cola Zero bottiglia", "p": 4, "i": "Bottiglia", "a": []},
      {"n": "Fanta bottiglia", "p": 4, "i": "Bottiglia", "a": []},
      {"n": "Sprite bottiglia", "p": 4, "i": "Bottiglia", "a": []},
      {"n": "Peroni 33 cl", "p": 2.5, "i": "Birra", "a": [1]},
      {"n": "Ceres 33 cl", "p": 3, "i": "Birra", "a": [1]},
      {"n": "Beck’s 33 cl", "p": 2.5, "i": "Birra", "a": [1]},
      {"n": "Heineken 33 cl", "p": 2.5, "i": "Birra", "a": [1]},
      {"n": "Corona 33 cl", "p": 3.5, "i": "Birra", "a": [1]},
      {"n": "Tennent’s 33 cl", "p": 3.5, "i": "Birra", "a": [1]},
      {"n": "Peroni 66 cl", "p": 3.5, "i": "Birra", "a": [1]},
      {"n": "Heineken 66 cl", "p": 4, "i": "Birra", "a": [1]},
      {"n": "Birra analcolica", "p": 3, "i": "Birra analcolica", "a": [1]},
      {"n": "Birra senza glutine", "p": 3, "i": "Birra senza glutine", "a": [1]}
    ]}
  ]
};
