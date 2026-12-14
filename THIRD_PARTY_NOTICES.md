# Third-party notices

BondWriter bundles the following open-source software so that it runs without any CDN. Each keeps its own license.

## Libraries (`vendor/`)

| Library | Version | License | Used for |
| --- | --- | --- | --- |
| [Lucide](https://lucide.dev) | 0.460.0 | ISC | Toolbar icons |
| [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) | 0.10.1 | MIT | One-click PDF download (the bundle includes html2canvas and jsPDF; their licenses are in `vendor/html2pdf.bundle.min.js.LICENSE.txt`) |
| [JSZip](https://stuk.github.io/jszip/) | 3.10.1 | MIT or GPL-3.0-or-later (used under MIT) | Building `.docx` files |

## Fonts (`fonts/`)

Self-hosted from the [Fontsource](https://fontsource.org) packages (Latin subset, regular and bold, plus italics where the font has them).

- **SIL Open Font License 1.1:** Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Nunito, Source Sans 3, Oswald, Bebas Neue, Carlito, Gelasio, Lora, Merriweather, Playfair Display, EB Garamond, Libre Baskerville, Crimson Text, Cormorant Garamond, Fira Code, JetBrains Mono, Caveat, Dancing Script.
- **Apache License 2.0:** Arimo, Tinos, Cousine (metric-compatible stand-ins for Arial, Times New Roman and Courier New).

Please check each font's upstream repository for the full license text if you redistribute them.

## Logo

The BondWriter logo (`favicon.svg`, `icons/`) was created for this project and is covered by the project's MIT license.
