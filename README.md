# Aritra Naharay portfolio

A static, responsive portfolio based on `assets/Aritra_Naharay_Resume.pdf`. The interactive hero is built with Three.js and committed as a browser-ready bundle.

Open `index.html` directly, or run:

```sh
cd /Users/aritranaharay/CodeBasket/aritra-portfolio
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

To rebuild the Three.js scene after editing `scene.js`:

```sh
npm install
npm run build
```

Drag the system, click its nine résumé-based nodes, or use the node picker and keyboard-accessible tabs. The project filters and motion switch are also interactive. The page-wide CRT effect can be turned off at any scroll position from the sticky header. Core content remains readable when JavaScript or WebGL is unavailable. Google Fonts supply the display faces when online; local fallbacks are defined in `tokens.css`.
