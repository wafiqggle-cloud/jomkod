# JomKod

Duolingo-style coding prep for post-SPM Computer Science students (Matriculation, Foundation, Diploma, Degree year 1, including UniKL). Bilingual BM/EN, with Cil, an original kancil (mouse-deer) mascot drawn as inline SVG and animated in CSS.

- `src/` English content (lessons, practice, glossary, courses); `src2/` JomKod app, Malay content and UI words
- `src2/assets/` app icons; regenerate them from the mascot with `NODE_PATH=$(npm root -g) node tools/icons.js`
- `build2.py` builds `dist2/` (one `index.html` + `assets/`); add `--test` for the test build
- `test/` content checks (Node) and Playwright UI tests

Build: `python3 build2.py`. Python in lessons runs through Pyodide from jsDelivr.

## Deploy (Cloudflare Pages)

Pages: build command none, output `dist2`. Workers: `wrangler.jsonc` serves `dist2` (deploy command `npx wrangler deploy`). Rebuild with `python3 build2.py` and commit `dist2/` after changes.
