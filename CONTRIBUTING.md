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
