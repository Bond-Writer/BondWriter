# Changelog

## Unreleased

- Fix: Undo / Redo now work reliably for text, formatting, tables, shapes, page setup and images, using BondWriter's own history (2 MB budget) instead of the browser's, which broke after page re-rendering.

## 1.0.0

- Fonts: 25 self-hosted fonts in grouped dropdown with live previews; font changes apply instantly (caret, selection and empty lines) and survive indent / line-spacing changes.
- New green logo, favicon and Apple touch icon.
- Pure-black dark mode with the green accent.
- Text boxes and 11 shapes (movable, resizable, layered, saved with the document, included in PDF/print).
- Save button (Ctrl/Cmd + S), searchable Documents list, duplicate / delete / save a copy, local-only storage.
- Table designs: 8 Word-style presets, design options, accent color, multi-cell selection and group editing.
- All third-party libraries (icons, PDF, DOCX) bundled in `vendor/` so the app has no CDN dependency.
