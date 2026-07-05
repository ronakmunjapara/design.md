# DESIGN.md Extractor — Web App

> Extract design tokens (colors, typography, spacing, shadows, motion) from **any live website** and generate `DESIGN.md` or `SKILL.md` files for AI coding agents.

Created by **[Ronak Munjapara](https://github.com/RonakMunjapara)** — [Chrome extension original](https://github.com/RonakMunjapara/Designmdchromeextension)

---

## Features

- **URL-based extraction** — Enter any URL and extract design tokens via server-side headless browser (Puppeteer)
- **Two output modes** — `DESIGN.md` (design system documentation) or `SKILL.md` (AI agent skill)
- **Comprehensive tokens** — Colors, typography scale, spacing, border radius, shadows, motion durations, and easing
- **Site profiling** — Automatic inference of audience (developer, consumer, etc.) and product surface (documentation, ecommerce, dashboard, etc.)
- **Color palette visualization** — See extracted color swatches with hex values and usage frequency
- **Validation** — Checks output against required headings, WCAG 2.2 AA targets, state references, and wording standards
- **Download & Copy** — Download as `.md` file or copy to clipboard

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js](https://nextjs.org/) 14 (App Router) |
| UI | React 18, CSS, SVG icons |
| Extraction | [Puppeteer](https://pptr.dev/) + [@sparticuz/chromium](https://github.com/sparticuz/chromium) |
| Styling | Custom CSS with dark theme, no external UI library |

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Chrome or Chromium (for local dev — auto-detected on macOS/Linux)

### Install & Run

```bash
cd webapp
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment

### Vercel

The app is ready for Vercel. `@sparticuz/chromium` provides a compatible Chromium binary at runtime. The first request will cold-start (~5s), subsequent requests are faster.

### Other environments

The app auto-detects Chrome in this order:

1. `PUPPETEER_EXECUTABLE_PATH` or `CHROME_PATH` environment variable
2. Common system paths (macOS: `/Applications/Google Chrome.app/...`, Linux: `/usr/bin/google-chrome`, etc.)
3. `@sparticuz/chromium` (serverless — Vercel, AWS Lambda)

To set a custom Chrome path:

```bash
export PUPPETEER_EXECUTABLE_PATH=/path/to/chrome
npm run dev
```

### Troubleshooting

**Error: `Could not find Chrome`** — Chrome is not available in the environment.

- **Local dev:** `npx puppeteer browsers install chrome` downloads a compatible version
- **Vercel:** No action needed — `@sparticuz/chromium` handles it
- **Custom server:** Set `PUPPETEER_EXECUTABLE_PATH` to your Chrome binary

**Note:** This package uses `puppeteer-core` (not full `puppeteer`), so no bundled browser is downloaded during `npm install`.

## How It Works

1. **Enter a URL** — Paste any public website URL
2. **Headless extraction** — Puppeteer renders the page and runs the same extraction script from the Chrome extension, using `window.getComputedStyle()` on up to 400 visible DOM elements
3. **Token normalization** — Raw CSS values are deduplicated and grouped into semantic tokens (color palette, typography scale, spacing scale, radius tokens, shadow tokens, motion tokens)
4. **Site profiling** — URL patterns, metadata, headings, navigation, and CTAs are analyzed to infer audience and product surface
5. **Markdown assembly** — Content is assembled into a structured DESIGN.md or SKILL.md file with mission, brand, style foundations, accessibility, rules, and quality gates
6. **Validation** — The output is checked against required headings, WCAG 2.2 AA targets, component state references, and must/should wording standards

## API

### `POST /api/extract`

```json
{ "url": "https://example.com", "mode": "design" }
```

Returns generated markdown, normalized token data, validation results, and stats.

## Project Structure

```
webapp/
├── app/
│   ├── api/extract/route.js    # Puppeteer extraction API
│   ├── globals.css             # Global styles (dark theme)
│   ├── layout.js               # Root layout
│   └── page.js                 # Main page (React client component)
├── lib/
│   ├── extractor.js            # Browser-side extraction script (injected via Puppeteer)
│   ├── normalize.js            # Token normalization pipeline
│   ├── generate-design.js      # DESIGN.md markdown generator
│   ├── generate-skill.js       # SKILL.md markdown generator
│   └── validate.js             # Output validation
├── scripts/
│   └── ensure-browser.js       # Postinstall browser check
├── .gitignore
├── LICENSE
├── next.config.mjs
├── package.json
└── README.md
```

## License

MIT — see [LICENSE](LICENSE).

---

**Created by [Ronak Munjapara](https://github.com/RonakMunjapara)** | [GitHub](https://github.com/RonakMunjapara/Designmdchromeextension) | [Portfolio](https://ronakmunjapara.dev)
