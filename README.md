# vinodanbalagan · personal site

Astro static site, deployed on Vercel. Every push to `main` redeploys; pull requests get a preview link.

## Run locally

```bash
cd ~/Website
npm install
npm run dev        # http://localhost:4321
```

## Add something new

| To add | Edit | What updates |
| --- | --- | --- |
| A project or job | one entry in `src/data/cv.ts` | Career chart, skills chart, plain CV and PDF |
| An essay | one line in `writing`, `src/data/site.ts` | Writing page (an even row by `group`), home page, a tick on the career chart |
| A small tool | one line in `tools`, `src/data/site.ts`, and a screenshot in `public/img/pai` | the grid of tools on the home page, which runs each one live in a panel |
| A certificate | one line in `certs`, `src/data/cv.ts`, with a short `mark` for its seal | Resume |
| A news item | one line in `news`, `src/data/site.ts` | Home page |
| Work shown on the home page | one entry in `work`, `src/data/site.ts` | Home page. Give it a `thumb`, or a `figure` for an interactive one |
| What you are heading towards | `next` in `src/data/cv.ts` | The branches at the end of the career chart |
| Bio | `site.about` in `src/data/site.ts` | Home page |

A CV entry needs `from` / `to` dates, a `field` (its row on the chart) and `skills` (its marks on the skills chart).
The charts lay themselves out, so labels find their own space. A misspelt field or skill is underlined in the editor.

A new interactive figure is a component in `src/components/figures/`, listed at the top of `src/pages/index.astro`.

## How the moving parts work

- **Home page brush** (`src/scripts/world-model.ts`): a real, small world model. It learns hidden currents online with
  Bayesian regression, and plans by imagining. The fan is one plan rolled out in 16 worlds sampled from what it believes,
  so it is wide only where the model is unsure.
- **Ink** (`src/scripts/ink-fluid.ts`): a WebGL fluid solver. Without WebGL the brush is drawn as a plain line.
- **Career chart** (`src/scripts/career.ts`): SVG drawn from `src/data/cv.ts`.
- **Trust Horizon and Notch figures**: data copied from those repositories (`src/data/trust-survival.json`, `src/data/notch-points.json`).

Visitors who ask their device for reduced motion get still frames. Colours and themes are in `src/styles/global.css`.
