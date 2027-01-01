# Kontrola pred nasadením

Základom je Forma_CAD_5_GitHub.zip. Zhoda so živou vetvou main nebola overená.

1. V aktuálnej lokálnej kópii repozitára vytvor vetvu git switch -c energy-5-1. Pracuj s čistým pracovným stromom.
2. Porovnaj index.html a sw.js s aktuálnou verziou. Ak už obsahujú novšie zmeny, prenes len odkaz na energia.html, verziu v hlavičke a doplnenia zoznamu súborov v sw.js. Zmeň identifikátor cache. Zachovaj novšie pôvodné dáta. Skontroluj aj rozdiely README.
3. Doplň nové súbory vrátane skrytého priečinka .github. Pred zverejnením skontroluj pôvod a práva ku kresbám, šablónam, kódu a ikonám. Nepridávaj osobné projekty. Ak chceš vydať len modul, potrebuje energia.html, lab.js, model.js a LICENSE-MODEL. Uprav spätný odkaz na existujúcu stránku.
4. Spusti testy podľa CONTRIBUTING.md. Vytvor pull request a skontroluj rozdiely a výsledky. Po zlúčení skontroluj nasadenie v Settings → Pages. Ak používaš publikovanie z vetvy, zvoľ main a koreň.
5. Over načítanie, stiahnutie DXF, 3D, obnovu zálohy, tlač a offline štart na cieľových zariadeniach. Až potom označ vydanie. Pri chybe vráť zmeny cez revert a použi nový identifikátor cache.
