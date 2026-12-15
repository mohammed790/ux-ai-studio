<div align="center">

# 🎯 UX-AI Studio — Accessibility & Heuristic Design Auditor

**AI-assisted UI/UX critique engine, WCAG 2.1 contrast calculator, and W3C JSON Design Token exporter built with React 19, TypeScript, Tailwind CSS v4, and Vitest.**

![React 19](https://img.shields.io/badge/React-19-0B1120?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-0B1120?style=for-the-badge&logo=typescript&logoColor=3178C6)
![WCAG 2.1](https://img.shields.io/badge/WCAG%202.1-AA%20%2F%20AAA-0B1120?style=for-the-badge&logoColor=34D399)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-0B1120?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Vitest](https://img.shields.io/badge/Vitest-Tested-0B1120?style=for-the-badge&logo=vitest&logoColor=6E9F18)

</div>

---

## ✨ Features

- **🎨 Real-Time WCAG 2.1 Contrast Engine:** Computes exact relative luminance and contrast ratios (`1:1` – `21:1`) with instant `AA`, `AA Large`, and `AAA` grading for surface/text and primary CTA pairs.
- **🤖 Automated Heuristic & Usability Critique:** Scores interfaces (`0–100`) against Nielsen's Usability Heuristics, Fitts's Law touch targets (`44×44px`), Miller's Law navigation complexity, keyboard focus-visible support, and error recovery patterns.
- **✨ One-Click AI Auto-Fix:** Automatically resolves contrast, typography, tap-target, and accessibility violations while updating the live interactive component preview.
- **📦 W3C Design Tokens JSON Export:** Generates copy-ready Design Tokens JSON (`$value`, `$type`) for seamless handoff between Figma/Product Design and Engineering.
- **🧪 Tested & CI-Verified:** Core luminance, grading, heuristic scoring, and token serialization functions are unit-tested with **Vitest** and verified on every commit via GitHub Actions.

---

## 🚀 Getting Started

```bash
npm install
npm run dev      # Start development server
npm test         # Run Vitest accessibility & heuristic test suite
npm run build    # Strict TypeScript check + production bundle
```
