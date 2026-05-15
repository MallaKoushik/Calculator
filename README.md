# CALC-7X · Quantum Core Edition

> A next-generation futuristic calculator with a cyberpunk-inspired UI.

![CALC-7X Banner](https://img.shields.io/badge/CALC--7X-Quantum%20Core-00ffff?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzAwZmZmZiIgZD0iTTMgM2gxOHYxOEgzem0yIDJoMTR2MTRINXoiLz48L3N2Zz4=)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## Live Demo

Enable **GitHub Pages** on this repo (`Settings → Pages → Deploy from branch: main`) and visit:

```
https://<your-username>.github.io/<repo-name>/
```

---

## Project Structure

```
futuristic-calculator/
├── index.html          # Landing / intro page
├── calculator.html     # Full calculator application
├── FuturisticCalculator.jsx   # React version (for frameworks)
└── README.md
```

---

## Features

| Feature | Description |
|---|---|
| **Standard Mode** | Basic arithmetic — add, subtract, multiply, divide, percentage |
| **Scientific Mode** | sin, cos, tan, ln, log₁₀, √, x², 1/x, n!, abs, π, e, power (^) |
| **Memory Bank** | MC / MR / MS / M+ / M− with live memory indicator |
| **Operation Log** | Last 5 calculations — click any result to reuse it |
| **Keyboard Input** | Full keyboard support: digits, operators, Enter, Escape, Backspace |
| **Live Clock** | Real-time clock in the navigation bar |
| **Responsive** | Adapts to all screen sizes |

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `0–9` | Input digits |
| `+` `-` `*` `/` | Operators |
| `^` | Power (scientific mode) |
| `Enter` or `=` | Calculate result |
| `Escape` | Clear all |
| `Backspace` | Delete last digit |

---

## Getting Started

No build tools required. Just open `index.html` in any modern browser.

```bash
git clone https://github.com/<your-username>/futuristic-calculator.git
cd futuristic-calculator
open index.html
```

---

## Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "feat: initial CALC-7X launch"
git branch -M main
git remote add origin https://github.com/<your-username>/futuristic-calculator.git
git push -u origin main
```

Then go to **Settings → Pages → Source → Deploy from branch → main → / (root) → Save**.

---

## Tech Stack

- Vanilla HTML5, CSS3, JavaScript (zero dependencies)
- [Orbitron](https://fonts.google.com/specimen/Orbitron) + [Share Tech Mono](https://fonts.google.com/specimen/Share+Tech+Mono) — Google Fonts
- React JSX version available in `FuturisticCalculator.jsx` (requires React 18+)

---

<p align="center">
  Built with ◆ QUANTUM CORE · v7.0.1
</p>
