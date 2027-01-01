# Ako prispieť / Contributing

Pri chybe uveď zariadenie, verziu prehliadača, postup, vstupy s jednotkami a očakávaný aj skutočný výsledok. Použi vymyslené dáta. Pri zmene výpočtu pridaj test s nezávislým ručným výpočtom a aktualizuj obidva jazyky.

Report reproducible examples with units, expected and actual output. Omit private drawings and personal information. Include a numerical regression test, update SK/EN labels and bump the cache version in sw.js when changing cached files.

Run from repository root with Node 22 and Python 3.12:

```sh
node --test model.test.js
python -m pip install playwright
python -m playwright install chromium
python smoke.py
```

Use python smoke.py --docs to refresh README images. Browser tests cover the library opening, room area, comparison controls, validation, language switch, PDF generation and offline reload. Manually check DXF exports and WebGL separately.

## Krátky používateľský test / Quick usability check

1. Otvor [spotrebiče](https://anton762.github.io/forma-cad/energia.html?tool=cost), skopíruj A do B a zmeň čas v B z 5 na 3 hodiny denne. Pri rovnakom príkone 60 W má byť B o 40 % lacnejší.
2. Skopíruj odkaz, otvor ho na inej karte a over, že hodnoty oboch variantov zostali zachované.
3. Ak výsledok nesedí alebo ťa niečo zmiatlo, [opíš konkrétny krok](https://github.com/anton762/forma-cad/issues/new?template=bug.md). Pred pridaním odkazu skontroluj, či chceš vstupy zverejniť.

In Appliances, copy A to B and reduce B from five hours a day to three. Cost should fall by 40%. Check that a copied link restores the same comparison in a fresh tab. Report any mismatch with sample values.
