# Akhil Ram's portfolio

One Next.js (App Router) project with two designs of the same portfolio:

- `/`: the notebook design, styled as a notebook / IDE.
- `/paper`: the paper design. One set of flying engineering documents (three.js) forms every picture on the page and moves from one to the next as you scroll.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

All facts live in `app/data.ts`, shared by both. Add LinkedIn, GitHub and Kaggle URLs there; empty links are hidden. Résumé: `public/Akhil_Ram_Resume.pdf`.

Each design has its own root layout and styles, so neither affects the other. The top bar of each links to the other one; the notebook's command palette does too.

## Notebook design

- Live demos in `components/`: `NeuralField` (hero canvas), `OcrPipeline`, `KnowledgeGraph`, `BertQA`, `GitLog`, `ModelZoo` + `Plots`, `Terminal`, `Chrome` (⌘K palette + status bar).
- Styles: `app/(home)/globals.css`.
- Demo content (certificate, turbine graph, lessons note, scores, plots) is illustrative and labelled on the page.

## Paper design

- The page and its styles: `app/paper/`. Its components: `components/paper/`.
- Career steps: `lib/stops.ts`. The windmill's parts, links, questions and answers: `lib/turbine.ts`.
- Paper scenes: `components/paper/Scene.tsx` moves the sheets, `lib/paper/scenes.ts` decides where they go, `lib/paper/pages.ts` draws what is printed on them. Any element with `data-scene` is a place they gather.
- The windmill comes apart into one small pile of sheets per part. The scene places the piles; `components/paper/Turbine.tsx` draws the names, lines and link words at the same spots.
- The certificate, turbine and note demos use made-up or textbook content and say so on the page.
- The share image, `app/paper/opengraph-image.png`, is a picture of the opening. Replace it if the name or headline changes.
- Design notes: `DESIGN.md`.

Deploys as static pages on Vercel, Netlify or any static host.
