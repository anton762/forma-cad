# FORMA CAD Studio 5.2

[Otvoriť aplikáciu](https://anton762.github.io/forma-cad/) · [English calculators](https://anton762.github.io/forma-cad/energia.html?lang=en) · [Nahlásiť chybu](https://github.com/anton762/forma-cad/issues/new?template=bug.md)

Slovenská výučbová aplikácia pre študentov technických zariadení budov. Knižnica obsahuje 6 pôdorysov a 168 blokov. V energetickom module môžeš porovnať dva návrhy a vytlačiť výpočet.

[English guide](docs/EN.md) · [Zmeny](CHANGELOG.md) · [Ako prispieť](CONTRIBUTING.md)

## Spotreba domácnosti

[Otvoriť plánovač](https://anton762.github.io/forma-cad/domov.html) · [English version](https://anton762.github.io/forma-cad/domov.html?lang=en)

![Plánovanie spotreby domácnosti s hodinovým grafom](docs/household.png)

**Čo sa zmení, ak sa voda ohrieva v lacnejšej tarife?**

1. Otvor vzorový plán A. Stlač **Kopírovať A → B**. Potvrdením prepíšeš plán B.
2. V pláne B nájdi **Čo sa dá presunúť?** a vyskúšaj navrhnutý presun ohrevu vody z 18.00 na 22.00.
3. Porovnaj grafy. Pri výkone 1,6 kW počas 2 h denne ostáva spotreba 3,2 kWh denne. Rozdiel ročných nákladov je 3,2 × (0,22 − 0,14) × 365 = **93,44 €**. Ide o príklad so vzorovými cenami. Model neovláda zariadenia.
4. Pre vlastný výpočet použi **Projekt → Prázdny plán**, nastav tarifu, pridaj spotrebiče. Rátaj s priemerným príkonom počas prevádzky. Každý spotrebič má jeden denný interval. Pri viacerých intervaloch pridaj samostatné položky.

Model opakuje rovnaký deň 365-krát. Štvrťhodinové intervaly môžu prechádzať polnocou. Druhá cena platí od začiatku zadaného intervalu po jeho koniec, rovnaké časy ju vypnú. Ročné náklady zahŕňajú 12 paušálov. Algoritmus porovná všetkých 96 štartov jednotlivých zariadení. Prevádzkové obmedzenia, sezónnosť a dostupnosť konkrétnej tarify musí zohľadniť používateľ.

**Záloha** cez Projekt → Stiahnuť JSON obsahuje oba plány. CSV a tlač sa týkajú vybraného plánu. Údaje ostávajú v prehliadači, vymazaním úložiska o ne môžeš prísť.

## Vyskúšaj bez znalosti CAD

- [Koľko stojí svietenie?](https://anton762.github.io/forma-cad/energia.html?tool=cost) Porovnaj žiarovky s príkonom 60 W a 9 W pri piatich hodinách denne. Za 365 dní je rozdiel 93,075 kWh. Pri vzorovej cene 0,20 €/kWh ušetríš po zaokrúhlení 18,62 €.
- [Kedy sa vráti investícia do fotovoltiky?](https://anton762.github.io/forma-cad/energia.html?tool=payback) Zmeň podiel výroby využitej doma z 50 % na 75 %. Ostatné vstupy nechaj rovnaké. Porovnaj čistý ročný prínos a čas návratnosti.

Tlačidlo **Kopírovať A do B** prepíše druhý variant hodnotami prvého. Zmeň jeden údaj a sleduj jeho vplyv. **Kopírovať odkaz** uloží do odkazu čísla oboch variantov a zvolený jazyk. Ktokoľvek s odkazom hodnoty uvidí.

![Porovnanie energie](docs/lab.png)

## Knižnica pre technické školy

![Knižnica výkresov](docs/cad.png)

## Prvá úloha na 5 minút

1. Otvor index.html a zvoľ **Energetické výpočty**. Modul sa otvorí na novej karte. Pôvodné kalkulačky zostávajú v hlavnom okne.
2. Vyber **Fotovoltika**. Pri 450 Wp a rovnakom mernom výnose 1 050 kWh/kWp za rok vyrobí 10 panelov odhadom 4 725 kWh, 12 panelov 5 670 kWh. Rozdiel je 945 kWh ročne (+20 %).
3. Zmeň výnos variantu B na 875. Výroba sa vyrovná. Prečo môže viac panelov na horšie orientovanej streche vyrobiť rovnako veľa energie?
4. Klikni na **Tlačiť / PDF** a v systémovom dialógu zvoľ uloženie do PDF, ak ho zariadenie podporuje. Vstupy modulu sa po obnovení stránky vrátia na vzorové hodnoty.



## Predpoklady

| Model | Čo zadáš | Výsledok |
|---|---|---|
| Spotrebiče | príkon, hodiny denne, počet dní, cena za kWh | spotreba a cena bez fixných poplatkov |
| Návratnosť FV | čistá investícia, výroba, vlastná spotreba, ceny a ročné náklady | jednoduchá návratnosť bez úrokov a degradácie |
| Fotovoltika | počet, Wp a ročný výnos po stratách | ročná energia bez časového profilu |
| Batéria | kWh, využitá hĺbka vybitia, účinnosť a odber | čas pri stálom výkone |
| Ohrev vody | litre, dve teploty a účinnosť | energia na jednorazový ohrev |
| Prestup tepla | m², U a dve teploty | okamžitá strata jednej konštrukcie |

Vzorce sú priamo pod výpočtom. Zmena v percentách sa vzťahuje na A. Desatinná čiarka aj bodka fungujú. Hodnoty slúžia na výučbu. Značky a modely nemajú overenie podľa STN.

## Spustenie a zálohy

Na počítači s Pythonom 3 spusti v tomto priečinku `python -m http.server 8000 --bind 127.0.0.1` a otvor http://127.0.0.1:8000/. Pre 3D treba WebGL. Na mobile otvor nasadenú HTTPS stránku, počkaj na **Offline pripravené** a cez ponuku prehliadača pridaj aplikáciu na plochu. Pri otvorení zo súboru nefunguje inštalácia PWA.

Pred aktualizáciou zálohuj projekty ako JSON. Vo VirtualHome použi DXF / JSON. Vymazaním údajov prehliadača môžeš prísť o lokálne údaje. Synchronizácia medzi zariadeniami nie je súčasťou aplikácie.

## Vydanie a licencia

[Kontrola vydania](docs/RELEASE.md) · [Rozsah licencií](docs/LICENSES.md) Licencia MIT v LICENSE-MODEL sa vzťahuje na nové súbory energia.html, model.js, lab.js, model.test.js, smoke.py, domov.html, domov.css, domov.js a household.js. Vložený kód Arjuna Barretta a Three.js si zachováva pôvodné oznámenia MIT v index.html a VirtualHome. Tento balík neudeľuje novú licenciu na ostatné staršie súbory, výkresy ani grafiku.
