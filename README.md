<p align="center">
  <img src="icons/logo-512.png" alt="BondWriter logo" width="120" />
</p>

<h1 align="center">BondWriter</h1>

<p align="center">
  A free, zero-build word processor that runs entirely in your browser.<br />
  Real bond paper sizes, 25 bundled fonts, tables, shapes, and PDF / Word export. Your documents never leave your device.<br />
  [Use BondWriter Now](https://bondwriter.vercel.app)
</p>

<p align="center">
  <img src="docs/screenshot-light.png" alt="BondWriter in light mode" width="860" />
</p>

---

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [Deploy your own copy](#deploy-your-own-copy)
- [How to use it](#how-to-use-it)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Where your documents are stored](#where-your-documents-are-stored)
- [Project structure](#project-structure)
- [Customizing](#customizing)
- [Browser support](#browser-support)
- [Known limitations](#known-limitations)
- [Contributing](#contributing)
- [Third-party software and license](#third-party-software-and-license)

## Features

**Paper and layout**
- Bond paper presets: Short / US Letter (8.5 × 11 in), Long / Folio (8.5 × 13 in), US Legal (8.5 × 14 in), A4, A5, Executive, plus **Custom** sizes in inches, millimeters or centimeters.
- Portrait / landscape, custom margins, header and footer, live multi-page flow with automatic pagination, zoom, a visual ruler, and a "Fit to 1 page" helper.

**Typography**
- 25 **self-hosted fonts** (sans-serif, serif, monospace, handwriting), previewed in the dropdown. They load from the app itself, so they look the same on every device and in exports. Arial, Calibri, Times New Roman, Georgia, Garamond and Courier New use the real font if installed and a matching bundled lookalike if not.
- Add any other font: download from the Google Fonts library inside the app, or upload your own `.ttf`, `.otf`, `.woff` or `.woff2` file. Added fonts are kept in your browser.
- Exact point sizes, bold, italic, underline, strikethrough, sub/superscript, text and highlight colors.
- Paragraph styles (Title, Heading 1-3, Quote, Code), alignment, lists, line spacing, first-line / hanging / left / right indents.

**Tables**
- Insert tables with a design. 8 Word-style presets (Grid, Banded Rows, Accent Grid, Clean Lines, Minimal, Dark Header, Soft Tint, Banded Columns).
- Options for header row, total row, first / last column, banded rows / columns, and a custom **accent color**.
- Select several cells (drag, Shift+click, Ctrl/Cmd+click, or "current row / column / whole table") and apply fill, borders or text formatting to all of them at once.
- Add or delete rows and columns, per-side borders, border style and thickness.

**Text boxes and shapes**
- Floating, movable, resizable text boxes plus 11 shapes: rectangle, rounded rectangle, ellipse, triangle, diamond, star, pentagon, hexagon, line, arrow and double arrow.
- Fill, outline, text color, font, size, bold, bring to front / send to back, duplicate, delete, and arrow-key nudging.

**Documents**
- Autosave, a **Save** button (Ctrl/Cmd + S) and a searchable **Documents** list with open, duplicate, delete and *Save a copy*.
- **Undo / Redo** that covers text, formatting, tables, shapes, page setup and images, with a 2 MB history budget (unchanged pages and images are stored once, so that goes a long way). Starting a new change after undoing clears the redo steps, like any editor.
- Find & replace, insert link / image / table / page break / date, focus mode, light and **pure-black dark** theme, word, character and reading-time counts.

**Export**
- **PDF**: one-click download, or Print / Save as vector PDF at your exact paper size and margins.
- **Word (.docx)**, **HTML**, **Markdown** and **plain text**.
- Open `.txt`, `.md` and `.html` files.

<p align="center">
  <img src="docs/screenshot-dark.png" alt="Dark mode with a table and a shape" width="420" />
  &nbsp;
  <img src="docs/screenshot-table-styles.png" alt="Table style editor" width="420" />
</p>

## Quick start

No install and no build step. It is plain HTML, CSS and JavaScript.

Run it locally (any static file server works):

```bash
git clone https://github.com/Bond-Writer/BondWriter.git
cd BondWriter
npm start            # serves http://localhost:3000   (or: python3 -m http.server 3000)
```

Opening `index.html` directly from disk also works in most browsers, but a local server is recommended (some browsers restrict font loading from `file://`).

## Deploy your own copy

BondWriter is a static site, so it works on any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages, or your own server).

**Vercel (one click):**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FBond-Writer%2FBondWriter)

Or do it manually:

1. Fork this repository (or use it as the source for your own repository).
2. Go to [vercel.com/new](https://vercel.com/new), choose **Import Git Repository** and select your fork.
3. Keep the defaults: **Framework Preset: Other**, with **Build Command**, **Output Directory** and **Install Command** left empty. No environment variables are needed.
4. Click **Deploy**. Every push to your main branch redeploys automatically.

`vercel.json` already sets clean URLs, long-term caching for the font and library files, and a few safe security headers. On other hosts, publish the repository root (the folder that contains `index.html`) as-is.

## How to use it

| Task | How |
| --- | --- |
| Change paper size / margins | **Paper Size** in the top bar (or click the paper label under the title) |
| Change font | Font dropdown in the toolbar (works at the caret, on a selection, and on empty lines). **Fonts** adds more |
| Insert a table with a design | Table button, then pick a **Design** |
| Restyle a table | **Table Style**: pick a design, toggle options, choose an accent color |
| Edit several cells at once | Drag across cells, Shift+click for a range, Ctrl/Cmd+click to add cells, then use the toolbar or **Table Style > Apply To: Selected cells** |
| Add a text box or shape | **Text Box** / **Shapes** in the toolbar. Drag to move, use the handles to resize, double-click or press Enter to type inside, Delete to remove |
| Save | **Save** button or Ctrl/Cmd + S (autosave is always on) |
| Switch or manage documents | **Documents** in the top bar |
| Export | **Export / PDF** menu |

## Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Bold / Italic / Underline | Ctrl/Cmd + B / I / U |
| Undo / Redo | Ctrl/Cmd + Z / Y (or Ctrl/Cmd + Shift + Z) |
| Save document | Ctrl/Cmd + S |
| Find & replace | Ctrl/Cmd + F |
| Print / Save vector PDF | Ctrl/Cmd + P |
| Indent / outdent paragraph | Tab / Shift + Tab |
| Move / delete selected shape | Arrow keys / Delete |
| Deselect shape or cells | Esc |

## Where your documents are stored

Everything is stored **locally in your browser** (`localStorage` for documents, IndexedDB for downloaded fonts). Nothing is uploaded to a server and there is no account or backend.

- Documents are tied to one browser on one device. Clearing site data, using a private window, or switching browsers or devices means they won't be there.
- Browsers limit local storage (usually about 5 MB), and large embedded images use it up quickly. If saving fails the app warns you.
- **Back up anything important** with Export (Word, HTML, Markdown or PDF).

## Project structure

```
.
├── index.html                 App markup (toolbar, dialogs, page container)
├── styles.css                 All styling, light and dark themes, print rules
├── app.js                     All behavior (editor, pagination, tables, shapes, storage, export)
├── favicon.svg                Browser tab icon
├── icons/                     Logo PNGs / SVG, Apple touch icon
├── fonts/                     Self-hosted fonts (woff2) and fonts.css
├── vendor/                    Bundled libraries: Lucide icons, html2pdf.js, JSZip
├── docs/                      README screenshots
├── vercel.json                Vercel config (clean URLs, caching, security headers)
├── package.json               Metadata and helper scripts (no dependencies)
├── .github/workflows/         Syntax / file check run on every push
├── LICENSE                    MIT
└── THIRD_PARTY_NOTICES.md     Licenses of bundled fonts and libraries
```

## Customizing

- **Brand colors:** edit the CSS variables at the top of `styles.css` (`--accent`, `--bg-surface` and so on, plus the `body[data-theme="dark"]` block).
- **Logo:** replace `favicon.svg`, `icons/logo.svg` and the PNGs in `icons/`.
- **Fonts:** add a `.woff2` file to `fonts/`, add an `@font-face` rule to `fonts/fonts.css`, and add an `<option>` to the `#tb-font` select in `index.html`. Then run `python3 scripts/build-pdf-fonts.py` (needs `pip install fonttools brotli`) to create the TrueType copy in `fonts/pdf/` that Download PDF embeds, and add the family to `PDF_BUNDLED_FAMILIES` in `app.js`.
- **Table designs:** see `TABLE_PRESETS` in `app.js`.

## Browser support

Current Chrome, Edge, Firefox and Safari. Chromium browsers give the most accurate printing.

## Known limitations

- Text boxes and shapes appear in the editor, in **Print / PDF** and in **Download PDF**, but are not included in Word, HTML, Markdown or plain-text export.
- Shapes stay on the page where they were added.
- Undo history is kept for the open document only and is cleared when you switch documents or reload the page.
- Word export is a lightweight `.docx` writer. Complex formatting may differ slightly from the on-screen layout.
- The editor uses the browser's built-in rich-text editing, so small differences between browsers are possible.
- The in-app **Google Fonts** search needs an internet connection (the bundled fonts do not).

## Contributing

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to run and check the project, and please [open an issue](https://github.com/Bond-Writer/BondWriter/issues) for bugs or feature requests.

## Third-party software and license

BondWriter is released under the [MIT License](LICENSE), Copyright (c) 2026 Jacob D. Dubal. Bundled fonts and libraries keep their own licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
