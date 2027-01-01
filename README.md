# FORMA CAD Studio 5.1 · RC1

Slovenská výučbová aplikácia pre študentov technických zariadení budov. Knižnica obsahuje 6 pôdorysov a 168 blokov. V energetickom module môžeš porovnať dva návrhy a vytlačiť výpočet.

[English guide](docs/EN.md) · [Zmeny](CHANGELOG.md) · [Ako prispieť](CONTRIBUTING.md)

![Knižnica výkresov](docs/cad.png)

## Prvá úloha na 5 minút

1. Otvor index.html a zvoľ **Energetické výpočty**. Modul sa otvorí na novej karte. Pôvodné kalkulačky zostávajú v hlavnom okne.
2. Vyber **Fotovoltika**. Pri 450 Wp a rovnakom mernom výnose 1 050 kWh/kWp za rok vyrobí 10 panelov odhadom 4 725 kWh, 12 panelov 5 670 kWh. Rozdiel je 945 kWh ročne (+20 %).
3. Zmeň výnos variantu B na 875. Výroba sa vyrovná. Prečo môže viac panelov na horšie orientovanej streche vyrobiť rovnako veľa energie?
4. Klikni na **Tlačiť / PDF** a v systémovom dialógu zvoľ uloženie do PDF, ak ho zariadenie podporuje. Vstupy modulu sa po obnovení stránky vrátia na vzorové hodnoty.

![Porovnanie výroby](docs/lab.png)

## Predpoklady

| Model | Čo zadáš | Výsledok |
|---|---|---|
| Fotovoltika | počet, Wp a ročný výnos po stratách | ročná energia bez časového profilu |
| Batéria | kWh, využitá hĺbka vybitia, účinnosť a odber | čas pri stálom výkone |
| Ohrev vody | litre, dve teploty a účinnosť | energia na jednorazový ohrev |
| Prestup tepla | m², U a dve teploty | okamžitá strata jednej konštrukcie |

Vzorce sú priamo pod výpočtom. Zmena v percentách sa vzťahuje na A. Desatinná čiarka aj bodka fungujú. Hodnoty slúžia na výučbu. Značky a modely nemajú overenie podľa STN.

## Spustenie a zálohy

Na počítači s Pythonom 3 spusti v tomto priečinku `python -m http.server 8000 --bind 127.0.0.1` a otvor http://127.0.0.1:8000/. Pre 3D treba WebGL. Na mobile otvor nasadenú HTTPS stránku, počkaj na **Offline pripravené** a cez ponuku prehliadača pridaj aplikáciu na plochu. Pri otvorení zo súboru nefunguje inštalácia PWA.

Pred aktualizáciou zálohuj projekty ako JSON. Vo VirtualHome použi DXF / JSON. Vymazaním údajov prehliadača môžeš prísť o lokálne údaje. Synchronizácia medzi zariadeniami nie je súčasťou aplikácie.

## Vydanie a licencia

Pred zlúčením s hlavnou vetvou porovnaj zmeny podľa [postupu vydania](docs/RELEASE.md). Licencia MIT v LICENSE-MODEL sa vzťahuje na nové súbory energia.html, model.js, lab.js, model.test.js a smoke.py. Vložený kód Arjuna Barretta a Three.js si zachováva pôvodné oznámenia MIT v index.html a VirtualHome. Tento balík neudeľuje novú licenciu na ostatné staršie súbory, výkresy ani grafiku.
