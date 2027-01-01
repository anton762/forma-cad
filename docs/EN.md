# FORMA CAD Studio 5.1 · English guide

The main Slovak interface includes six floor plans, 168 CAD blocks, six basic calculators and VirtualHome. The energy comparison page supports English and Slovak.

Run `python -m http.server 8000 --bind 127.0.0.1` in the repository root. Open http://127.0.0.1:8000/ and select **Energetické výpočty**, then **EN**. On HTTPS, wait for the offline indicator on the main page before disconnecting. WebGL is required for 3D. Export projects to JSON before updates or clearing site data.

![Energy comparison, Slovak view](lab.png)

Try 10 and 12 panels at 450 Wp with an annual specific yield of 1,050 kWh/kWp after losses. Expect 4,725 and 5,670 kWh per year. Enter 875 in the second yield field to match A. Results update as you type. Print to PDF before reloading, which resets inputs.

Battery runtime assumes constant load, water heating uses 1 kg/L and 4.186 kJ/(kg·K), and heat loss covers one surface without thermal bridges or ventilation. Formulas appear below the inputs. These are classroom estimates. No standards compliance is claimed.

MIT covers the five new energy and test files listed in the [README](../README.md) only. Embedded third-party notices remain in place. Check rights separately for the existing CAD content. See [contribution instructions](../CONTRIBUTING.md).
