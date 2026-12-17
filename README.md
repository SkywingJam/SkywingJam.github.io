# SkywingJam.github.io

Personal website of Haochen Zhou, a software engineer in Melbourne, live at [skywingjam.com](https://skywingjam.com).

- **Index**: a quiet, gallery-style portfolio with a slow contour-field background.
- **Lab** (`/lab/`): a personal workshop: the homelab, small layers of code on top of other software, field notes and trade-offs, built around a frosted-acrylic wave. This is Vol. 01.
- **Lab Vol. 02** (`/lab/vol-02/`): four project write-ups and a page of shorts, printed as a two-plate proof.

Plain HTML, CSS and JavaScript, served by GitHub Pages (Jekyll). No build step on the server: the Vol. 02 pages are generated offline from drafts kept outside this repository and committed as plain HTML.

## Structure

| Path | Contents |
| --- | --- |
| `index.html`, `ambient-field.js` | Portfolio page and its background |
| `lab/` | Lab page (Vol. 01) and reusable components |
| `lab/vol-02/` | Lab Vol. 02: generated pages, stylesheets, scripts and images |
| `design/` | Design guides: [index](design/index.md), [lab](design/lab.md) |
| `docs/discovery/` | Lab design notes and measurements |
| `archive/` | Superseded Lab studies |
| `scripts/` | Playwright checks and benchmarks (`check-vol02.cjs` covers Vol. 02) |

## Run locally

```bash
python3 server.py
```

Then open http://localhost:8001 (the lab is at http://localhost:8001/lab/).

Co-create with: ChatGPT Codex and Claude Code
