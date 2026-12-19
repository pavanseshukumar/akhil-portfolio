# akhil-ram — portfolio

Next.js (App Router) single-page portfolio, styled as a notebook / IDE.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

- All facts live in `app/data.ts`. Add LinkedIn / GitHub / Kaggle URLs there; empty links are hidden.
- Live demos in `components/`: `NeuralField` (hero canvas), `OcrPipeline`, `KnowledgeGraph`, `BertQA`, `GitLog`, `ModelZoo` + `Plots`, `Terminal`, `Chrome` (⌘K palette + status bar).
- Styles: `app/globals.css`. Résumé: `public/Akhil_Ram_Resume.pdf`.
- Demo content (certificate, turbine graph, lessons note, scores, plots) is illustrative and labelled on the page.

Deploys as a static page on Vercel, Netlify or any static host.
