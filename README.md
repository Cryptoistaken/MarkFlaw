<div align="center">

<br/>

```
╔╦╗╔═╗╦═╗╦╔═╔═╗╦  ╔═╗╦ ╦
║║║╠═╣╠╦╝╠╩╗╠╣ ║  ╠═╣║║║
╩ ╩╩ ╩╩╚═╩ ╩╚  ╩═╝╩ ╩╚╩╝
```

**A minimal, beautiful Markdown editor — clean, fast, distraction-free.**

[![Live](https://img.shields.io/badge/Live%20Demo-markflaw.vercel.app-E8A33A?style=flat-square&logo=vercel&logoColor=white)](https://markflaw.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Cryptoistaken%2FMarkFlaw-181717?style=flat-square&logo=github)](https://github.com/Cryptoistaken/MarkFlaw)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Built with React](https://img.shields.io/badge/Built%20with-React%2019-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Powered%20by-Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)

<br/>

![MarkFlaw Screenshot](https://markflaw.vercel.app/og-preview.png)

</div>

---

## ✦ What is MarkFlaw?

MarkFlaw is a **free, open-source, browser-based Markdown editor** that runs entirely in your browser. No accounts, no servers, no tracking — just you and your words.

It was born from a simple frustration: most Markdown editors are either too bloated or too bare. MarkFlaw finds the sweet spot — a focused writing environment with just enough power to be genuinely useful.

> **Everything you write stays on your device.** Nothing is ever sent to a server.

---

## ✦ Features

| Feature | Description |
|---|---|
| ⚡ **Live Split Preview** | See rendered Markdown update instantly as you type |
| 🎨 **Light & Dark Mode** | Persisted across sessions via `localStorage` |
| 📐 **Resizable Panes** | Drag the divider to the perfect split ratio |
| 🧮 **Math Rendering** | Inline `$...$` and block `$$...$$` via KaTeX |
| 💻 **Syntax Highlighting** | Clean, readable code blocks with language labels |
| 📁 **Upload & Download** | Open `.md` files from disk, save back instantly |
| 📋 **Copy to Clipboard** | One-click copy of your raw Markdown |
| 🔤 **Editable Title** | Name your document inline in the toolbar |
| 📊 **Word & Char Count** | Live stats in the status bar |
| 💾 **Session Persistence** | Remembers your last active tab (Editor/Split/Preview) |

---

## ✦ Live Demo

🌐 **[markflaw.vercel.app](https://markflaw.vercel.app/)**

No installation needed — open it in any modern browser and start writing.

---

## ✦ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/Cryptoistaken/MarkFlaw.git

# Navigate into the project
cd MarkFlaw

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder, ready to deploy anywhere.

---

## ✦ Tech Stack

- **[React 19](https://react.dev/)** — UI framework
- **[Vite 7](https://vite.dev/)** — Build tool & dev server
- **[KaTeX](https://katex.org/)** — Math expression rendering
- **[Google Fonts](https://fonts.google.com/)** — Sora, Lora, DM Mono typography
- Zero runtime dependencies beyond React — the Markdown parser is hand-rolled

---

## ✦ Supported Markdown

MarkFlaw renders the full CommonMark core plus useful extras:

```
# Headings H1–H6          **bold** / *italic* / ~~strike~~
> Blockquotes              `inline code` / fenced code blocks
- Unordered lists          | Tables |
1. Ordered lists           ![Images](url)
[Links](url)               ---  Horizontal rules
$inline math$              $$block math$$
```

---

## ✦ Project Structure

```
MarkFlaw/
├── public/
│   └── vite.svg
├── src/
│   ├── App.jsx          # Main app — editor, preview, modals, state
│   ├── main.jsx         # React entry point
│   └── index.css        # Global resets (minimal)
├── index.html           # HTML shell + KaTeX CDN
├── vite.config.js       # Vite configuration
└── package.json
```

---

## ✦ Contributing

Contributions are warmly welcome! Whether it's a bug fix, a new feature, or a typo in the docs — all PRs are appreciated.

```bash
# Fork the repo, then:
git checkout -b feature/your-feature-name
git commit -m "feat: add your feature"
git push origin feature/your-feature-name
# Open a Pull Request on GitHub
```

Please keep PRs focused and small. If you're planning a large change, open an issue first to discuss it.

---

## ✦ Roadmap

- [ ] Syntax highlighting with Prism.js or Shiki
- [ ] Vim keybinding mode
- [ ] Export to HTML / PDF
- [ ] Custom themes / accent colors
- [ ] Auto-save to `localStorage`
- [ ] Table of contents generation
- [ ] Focus / typewriter mode

Have an idea? [Open an issue](https://github.com/Cryptoistaken/MarkFlaw/issues) — let's build it.

---

## ✦ License

Released under the **MIT License** — free to use, modify, and distribute.  
See [`LICENSE`](LICENSE) for the full text.

---

<div align="center">

Made with ☕ and ♥ by **[Cryptoistaken](https://github.com/Cryptoistaken)**

⭐ If MarkFlaw is useful to you, a star on GitHub means a lot.

[markflaw.vercel.app](https://markflaw.vercel.app/) · [GitHub](https://github.com/Cryptoistaken/MarkFlaw) · [Issues](https://github.com/Cryptoistaken/MarkFlaw/issues)

</div>
