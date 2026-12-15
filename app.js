(() => {
  'use strict';

  const STORAGE_KEY = 'bondwriter_docs_v1';
  const ACTIVE_ID_KEY = 'bondwriter_active_id_v1';
  const THEME_KEY = 'bondwriter_theme_v1';
  const CUSTOM_FONTS_KEY = 'bondwriter_custom_fonts_v1';
  const FONT_DB_NAME = 'bondwriter_fonts_db';
  const FONT_STORE_NAME = 'fonts';

  const PAPER_PRESETS = {
    short: { label: 'Short / US Letter', wIn: 8.5, hIn: 11, unitLabel: '8.5 × 11 in' },
    long: { label: 'Long / Folio', wIn: 8.5, hIn: 13, unitLabel: '8.5 × 13 in' },
    legal: { label: 'US Legal', wIn: 8.5, hIn: 14, unitLabel: '8.5 × 14 in' },
    a4: { label: 'A4', wIn: 8.27, hIn: 11.69, unitLabel: '210 × 297 mm' },
    a5: { label: 'A5', wIn: 5.83, hIn: 8.27, unitLabel: '148 × 210 mm' },
    executive: { label: 'Executive', wIn: 7.25, hIn: 10.5, unitLabel: '7.25 × 10.5 in' }
  };

  const BUILTIN_GOOGLE_FONTS = [
    { family: 'Roboto', category: 'sans-serif' },
    { family: 'Open Sans', category: 'sans-serif' },
    { family: 'Lato', category: 'sans-serif' },
    { family: 'Montserrat', category: 'sans-serif' },
    { family: 'Poppins', category: 'sans-serif' },
    { family: 'Inter', category: 'sans-serif' },
    { family: 'Nunito', category: 'sans-serif' },
    { family: 'Raleway', category: 'sans-serif' },
    { family: 'Ubuntu', category: 'sans-serif' },
    { family: 'Work Sans', category: 'sans-serif' },
    { family: 'DM Sans', category: 'sans-serif' },
    { family: 'Plus Jakarta Sans', category: 'sans-serif' },
    { family: 'Outfit', category: 'sans-serif' },
    { family: 'Manrope', category: 'sans-serif' },
    { family: 'Space Grotesk', category: 'sans-serif' },
    { family: 'Quicksand', category: 'sans-serif' },
    { family: 'Rubik', category: 'sans-serif' },
    { family: 'Barlow', category: 'sans-serif' },
    { family: 'Mulish', category: 'sans-serif' },
    { family: 'Karla', category: 'sans-serif' },
    { family: 'Josefin Sans', category: 'sans-serif' },
    { family: 'Oswald', category: 'sans-serif' },
    { family: 'Playfair Display', category: 'serif' },
    { family: 'Merriweather', category: 'serif' },
    { family: 'Lora', category: 'serif' },
    { family: 'PT Serif', category: 'serif' },
    { family: 'EB Garamond', category: 'serif' },
    { family: 'Cormorant Garamond', category: 'serif' },
    { family: 'Libre Baskerville', category: 'serif' },
    { family: 'Crimson Text', category: 'serif' },
    { family: 'Bitter', category: 'serif' },
    { family: 'Spectral', category: 'serif' },
    { family: 'Instrument Serif', category: 'serif' },
    { family: 'Fraunces', category: 'serif' },
    { family: 'Bodoni Moda', category: 'serif' },
    { family: 'Cinzel', category: 'serif' },
    { family: 'Bebas Neue', category: 'display' },
    { family: 'Abril Fatface', category: 'display' },
    { family: 'Lobster', category: 'display' },
    { family: 'Syne', category: 'display' },
    { family: 'Anton', category: 'display' },
    { family: 'Pacifico', category: 'handwriting' },
    { family: 'Dancing Script', category: 'handwriting' },
    { family: 'Caveat', category: 'handwriting' },
    { family: 'Satisfy', category: 'handwriting' },
    { family: 'Great Vibes', category: 'handwriting' },
    { family: 'Fira Code', category: 'monospace' },
    { family: 'JetBrains Mono', category: 'monospace' },
    { family: 'Source Code Pro', category: 'monospace' },
    { family: 'IBM Plex Mono', category: 'monospace' }
  ];

  const STARTER_HTML = `
    <h1 style="text-align:center;">Welcome to BondWriter</h1>
    <p style="text-align:center;color:#64748b;font-size:11pt;">A clean, browser-based word processor with multi-page bond paper layout, Google Fonts download, and PDF/DOCX export.</p>
    <hr/>
    <p style="text-indent:0.5in;">This sample paragraph uses a <strong>0.5-inch first-line indent</strong>. When your text reaches the bottom margin of a bond paper sheet, BondWriter automatically flows it onto a new page—or click <strong>New Page</strong> in the toolbar anytime.</p>
    <p>Try switching your bond paper size between <strong>Short (8.5 × 11 in)</strong>, <strong>Long / Folio (8.5 × 13 in)</strong>, <strong>A4</strong>, or a <strong>Custom</strong> dimension using <em>Paper Size</em> above.</p>
    <h2>Quick Highlights</h2>
    <ul>
      <li>Download &amp; save any font from the Google Fonts library locally via <strong>Fonts</strong>.</li>
      <li>Style tables with custom fill colors, border thickness, and individual border sides.</li>
      <li>Export directly to PDF, Vector Print, or genuine Word (.docx).</li>
    </ul>
  `;

  // DOM Elements
  const pagesContainer = document.getElementById('pages-container');
  const paperZoomStage = document.getElementById('paper-zoom-stage');
  const paperZoomWrapper = document.getElementById('paper-zoom-wrapper');
  const docTitleInput = document.getElementById('doc-title');
  const saveStatus = document.getElementById('save-status');
  const paperBadge = document.getElementById('btn-paper-badge');

  const rulerEl = document.getElementById('ruler');
  const rulerMarginLeft = document.getElementById('ruler-margin-left');
  const rulerMarginRight = document.getElementById('ruler-margin-right');
  const rulerTicks = document.getElementById('ruler-ticks');
  const firstlineMarker = document.getElementById('ruler-firstline-marker');
  const leftMarker = document.getElementById('ruler-left-marker');

  let docs = [];
  let activeDocId = null;
  let activeEditor = null;
  let zoom = 1;
  let autoFitActive = false;
  let savedSelection = null;
  let saveTimer = null;
  let activeTableCell = null;
  let selectedCells = [];
  let inCellBatch = false;
  let googleFontCatalog = [...BUILTIN_GOOGLE_FONTS];
  let catalogFetched = false;
  let isPaginating = false;

  // Dynamic @page & auto-fit stylesheets
  const printPageStyle = document.createElement('style');
  printPageStyle.id = 'dynamic-page-style';
  document.head.appendChild(printPageStyle);

  const fitStyleEl = document.createElement('style');
  fitStyleEl.id = 'auto-fit-style';
  document.head.appendChild(fitStyleEl);

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  function safeGetStorage(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function safeSetStorage(key, val) {
    try { localStorage.setItem(key, val); return true; } catch { return false; }
  }

  function createDefaultDoc(title = 'Untitled Document', pages = [STARTER_HTML]) {
    return {
      id: 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title,
      pages: Array.isArray(pages) ? pages : [String(pages || '<p><br></p>')],
      header: '',
      footer: '',
      showHF: false,
      paper: {
        preset: 'short',
        orientation: 'portrait',
        customW: 8.5,
        customH: 11,
        customUnit: 'in',
        margins: { top: 1, right: 1, bottom: 1, left: 1 }
      },
      updatedAt: Date.now()
    };
  }

  function getActiveDoc() {
    return docs.find(d => d.id === activeDocId) || docs[0];
  }

  function getAllPageEditors() {
    return [...pagesContainer.querySelectorAll('.page-editor')];
  }

  function getEditor() {
    if (activeEditor && pagesContainer.contains(activeEditor)) return activeEditor;
    return getAllPageEditors()[0] || null;
  }

  function loadAllDocs() {
    const raw = safeGetStorage(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          docs = parsed.map(d => {
            if (!Array.isArray(d.pages)) {
              const split = String(d.content || '<p><br></p>').split(/<div[^>]*class="page-break"[^>]*><\/div>/i);
              d.pages = split.length ? split : ['<p><br></p>'];
            }
            return d;
          });
        }
      } catch { /* ignore */ }
    }
    if (docs.length === 0) {
      docs = [createDefaultDoc('Sample Document', [STARTER_HTML])];
    }
    const savedActive = safeGetStorage(ACTIVE_ID_KEY);
    activeDocId = docs.some(d => d.id === savedActive) ? savedActive : docs[0].id;
  }

  function persistDocs() {
    const ok = safeSetStorage(STORAGE_KEY, JSON.stringify(docs));
    safeSetStorage(ACTIVE_ID_KEY, activeDocId);
    saveStatus.textContent = ok ? 'Saved locally' : 'Could not save (browser storage full or blocked)';
    return ok;
  }

  function saveNow() {
    clearTimeout(saveTimer);
    const doc = getActiveDoc();
    if (!doc) return false;
    doc.title = docTitleInput.value.trim() || 'Untitled Document';
    doc.pages = getAllPageEditors().map(ed => ed.innerHTML.replace(/\s*class="cell-selected"/g, ''));
    const firstHeader = pagesContainer.querySelector('.paper-header');
    const firstFooter = pagesContainer.querySelector('.paper-footer');
    if (firstHeader) doc.header = firstHeader.innerHTML;
    if (firstFooter) doc.footer = firstFooter.innerHTML;
    doc.updatedAt = Date.now();
    return persistDocs();
  }

  function scheduleSave() {
    scheduleHistory();
    saveStatus.textContent = 'Saving...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 350);
  }

  function toInches(val, unit) {
    if (unit === 'mm') return val / 25.4;
    if (unit === 'cm') return val / 2.54;
    return val;
  }

  function getPaperDimensionsIn(paper) {
    let wIn, hIn;
    if (paper.preset === 'custom') {
      wIn = toInches(Number(paper.customW) || 8.5, paper.customUnit || 'in');
      hIn = toInches(Number(paper.customH) || 11, paper.customUnit || 'in');
    } else {
      const p = PAPER_PRESETS[paper.preset] || PAPER_PRESETS.short;
      wIn = p.wIn;
      hIn = p.hIn;
    }
    if (paper.orientation === 'landscape') {
      return { wIn: hIn, hIn: wIn };
    }
    return { wIn, hIn };
  }

  // Multi-Page Sheet Creation & Auto-Pagination
  function createPageSheet(htmlContent, pageIndex, totalPages, doc) {
    const { wIn, hIn } = getPaperDimensionsIn(doc.paper);
    const m = doc.paper.margins;
    const showGuides = document.getElementById('toggle-guides').checked;

    const sheet = document.createElement('article');
    sheet.className = `paper-sheet ${showGuides ? 'show-guides' : ''}`;
    sheet.dataset.pageIndex = String(pageIndex);
    sheet.style.width = `${wIn}in`;
    sheet.style.height = `${hIn}in`;
    sheet.style.padding = `${m.top}in ${m.right}in ${m.bottom}in ${m.left}in`;

    const header = document.createElement('div');
    header.className = `paper-hf paper-header ${doc.showHF ? '' : 'hidden'}`;
    header.contentEditable = 'true';
    header.dataset.placeholder = 'Document header...';
    header.innerHTML = doc.header || '';
    header.addEventListener('input', () => {
      doc.header = header.innerHTML;
      pagesContainer.querySelectorAll('.paper-header').forEach(h => {
        if (h !== header) h.innerHTML = doc.header;
      });
      scheduleSave();
    });

    const ed = document.createElement('div');
    ed.className = 'editor page-editor';
    ed.contentEditable = 'true';
    ed.spellcheck = true;
    ed.setAttribute('aria-label', `Page ${pageIndex + 1} editor`);
    ed.innerHTML = htmlContent || '<p><br></p>';

    const footer = document.createElement('div');
    footer.className = `paper-hf paper-footer ${doc.showHF ? '' : 'hidden'}`;
    footer.contentEditable = 'true';
    footer.dataset.placeholder = 'Document footer...';
    footer.innerHTML = doc.footer || '';
    footer.addEventListener('input', () => {
      doc.footer = footer.innerHTML;
      pagesContainer.querySelectorAll('.paper-footer').forEach(f => {
        if (f !== footer) f.innerHTML = doc.footer;
      });
      scheduleSave();
    });

    const badge = document.createElement('div');
    badge.className = 'page-meta-badge no-print';
    const numSpan = document.createElement('span');
    numSpan.className = 'page-num-text';
    numSpan.textContent = `Page ${pageIndex + 1} of ${totalPages}`;
    badge.appendChild(numSpan);

    if (pageIndex > 0) {
      const delBtn = document.createElement('button');
      delBtn.className = 'page-del-btn';
      delBtn.type = 'button';
      delBtn.title = 'Delete this page';
      delBtn.textContent = '× Remove';
      delBtn.addEventListener('click', () => removePageAt(Number(sheet.dataset.pageIndex)));
      badge.appendChild(delBtn);
    }

    ed.addEventListener('focus', () => { activeEditor = ed; });
    ed.addEventListener('input', () => {
      activeEditor = ed;
      const idx = Number(sheet.dataset.pageIndex);
      autoPaginateFrom(idx);
      updateStats();
      scheduleSave();
    });
    ed.addEventListener('keyup', syncToolbarState);
    ed.addEventListener('mouseup', syncToolbarState);
    ed.addEventListener('keydown', (e) => handleEditorKeydown(e, ed, sheet));

    sheet.appendChild(header);
    sheet.appendChild(ed);
    sheet.appendChild(footer);
    sheet.appendChild(badge);
    const layer = document.createElement('div');
    layer.className = 'obj-layer';
    sheet.appendChild(layer);
    renderLayerForSheet(sheet, doc);
    return sheet;
  }

  function refreshPageNumbers() {
    const sheets = [...pagesContainer.querySelectorAll('.paper-sheet')];
    const total = sheets.length;
    sheets.forEach((s, i) => {
      s.dataset.pageIndex = String(i);
      const lbl = s.querySelector('.page-num-text');
      if (lbl) lbl.textContent = `Page ${i + 1} of ${total}`;
      const existingDel = s.querySelector('.page-del-btn');
      if (i === 0 && existingDel) existingDel.remove();
    });
    updatePageStatusUI();
  }

  function removePageAt(idx) {
    const sheets = [...pagesContainer.querySelectorAll('.paper-sheet')];
    if (sheets.length <= 1 || idx <= 0 || idx >= sheets.length) return;
    const prevEd = sheets[idx - 1].querySelector('.page-editor');
    const adoc = getActiveDoc();
    adoc.objects = docObjects(adoc).filter(o => o.page !== idx);
    adoc.objects.forEach(o => { if (o.page > idx) o.page -= 1; });
    sheets[idx].remove();
    refreshPageNumbers();
    if (prevEd) {
      activeEditor = prevEd;
      prevEd.focus();
    }
    updateStats();
    scheduleSave();
  }

  function ensureNextPage(idx) {
    const doc = getActiveDoc();
    const sheets = [...pagesContainer.querySelectorAll('.paper-sheet')];
    if (idx + 1 < sheets.length) {
      return sheets[idx + 1].querySelector('.page-editor');
    }
    const newSheet = createPageSheet('<p><br></p>', sheets.length, sheets.length + 1, doc);
    pagesContainer.appendChild(newSheet);
    refreshPageNumbers();
    return newSheet.querySelector('.page-editor');
  }

  function splitLargeBlockForOverflow(block, ed, nextEd) {
    const text = block.textContent || '';
    const words = text.split(/(\s+)/);
    if (words.length < 4) return false;

    const clone = block.cloneNode(false);
    let movedWords = [];
    while (words.length > 2 && ed.scrollHeight > ed.clientHeight + 2) {
      movedWords.unshift(words.pop());
      block.textContent = words.join('');
    }
    if (movedWords.length === 0) return false;
    clone.textContent = movedWords.join('').replace(/^\s+/, '');
    if (nextEd.firstChild && nextEd.firstChild.tagName === 'P' && nextEd.firstChild.innerHTML === '<br>') {
      nextEd.firstChild.remove();
    }
    nextEd.insertBefore(clone, nextEd.firstChild);
    return clone;
  }

  function autoPaginateFrom(startIdx) {
    if (isPaginating) return;
    isPaginating = true;
    try {
      let idx = startIdx;
      let guard = 0;
      while (guard++ < 30) {
        const sheets = [...pagesContainer.querySelectorAll('.paper-sheet')];
        if (idx >= sheets.length) break;
        const ed = sheets[idx].querySelector('.page-editor');
        if (!ed || ed.clientHeight <= 0) break;

        if (ed.scrollHeight <= ed.clientHeight + 2) {
          idx++;
          continue;
        }

        const nextEd = ensureNextPage(idx);
        const sel = window.getSelection();
        const cursorInThisEd = sel && sel.rangeCount > 0 && ed.contains(sel.anchorNode);

        let movedNode = null;
        while (ed.scrollHeight > ed.clientHeight + 2 && ed.childNodes.length > 1) {
          const last = ed.lastChild;
          if (last.nodeType === 3 && !last.nodeValue.trim()) {
            last.remove();
            continue;
          }
          if (nextEd.firstChild && nextEd.firstChild.nodeName === 'P' && nextEd.firstChild.innerHTML === '<br>') {
            nextEd.firstChild.remove();
          }
          ed.removeChild(last);
          nextEd.insertBefore(last, nextEd.firstChild);
          movedNode = last;
        }

        if (ed.scrollHeight > ed.clientHeight + 2 && ed.children.length === 1) {
          const splitNode = splitLargeBlockForOverflow(ed.firstElementChild, ed, nextEd);
          if (splitNode) movedNode = splitNode;
        }

        if (cursorInThisEd && movedNode && nextEd.contains(movedNode)) {
          activeEditor = nextEd;
          nextEd.focus();
          const range = document.createRange();
          range.selectNodeContents(movedNode);
          range.collapse(false);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        idx++;
      }
      refreshPageNumbers();
    } finally {
      isPaginating = false;
    }
  }

  function insertNewPageAfterActive() {
    const doc = getActiveDoc();
    const curEd = getEditor();
    if (!curEd) return;
    const curSheet = curEd.closest('.paper-sheet');
    const curIdx = Number(curSheet.dataset.pageIndex);

    // Collect any sibling blocks after the current cursor block
    const activeBlock = getActiveBlockElement();
    const trailingNodes = [];
    if (activeBlock && curEd.contains(activeBlock)) {
      let sib = activeBlock.nextSibling;
      while (sib) {
        const next = sib.nextSibling;
        trailingNodes.push(sib);
        sib.remove();
        sib = next;
      }
    }

    const newSheet = createPageSheet('<p><br></p>', curIdx + 1, getAllPageEditors().length + 1, doc);
    curSheet.after(newSheet);
    const newEd = newSheet.querySelector('.page-editor');
    if (trailingNodes.length > 0) {
      newEd.innerHTML = '';
      trailingNodes.forEach(n => newEd.appendChild(n));
    }

    refreshPageNumbers();
    activeEditor = newEd;
    newEd.focus();
    const range = document.createRange();
    range.setStart(newEd, 0);
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    autoPaginateFrom(curIdx + 1);
    updateStats();
    scheduleSave();
    showToast(`Added Page ${curIdx + 2}`);
  }

  function handleEditorKeydown(e, ed, sheet) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const block = getActiveBlockElement();
      if (block && block.tagName !== 'LI') {
        const cur = parseInches(block.style.textIndent);
        const next = e.shiftKey ? Math.max(0, cur - 0.5) : cur + 0.5;
        block.style.textIndent = `${next.toFixed(2)}in`;
        updateRulerMarkers();
        scheduleSave();
      } else {
        execCmd(e.shiftKey ? 'outdent' : 'indent');
      }
    } else if (e.key === 'Backspace') {
      const idx = Number(sheet.dataset.pageIndex);
      if (idx > 0 && (ed.innerText || '').trim() === '') {
        e.preventDefault();
        removePageAt(idx);
      }
    }
  }

  function applyPaperLayout(doc) {
    const { paper } = doc;
    const { wIn, hIn } = getPaperDimensionsIn(paper);
    const m = paper.margins;

    pagesContainer.querySelectorAll('.paper-sheet').forEach(sheet => {
      sheet.style.width = `${wIn}in`;
      sheet.style.height = `${hIn}in`;
      sheet.style.padding = `${m.top}in ${m.right}in ${m.bottom}in ${m.left}in`;
      positionLayer(sheet, m);
    });

    printPageStyle.textContent = `
      @media print {
        @page {
          size: ${wIn}in ${hIn}in;
          margin: ${m.top}in ${m.right}in ${m.bottom}in ${m.left}in;
        }
        .paper-sheet { min-height: ${Math.max(1, hIn - m.top - m.bottom - 0.03)}in !important; position: relative !important; }
      }
    `;

    let name = paper.preset === 'custom'
      ? `Custom (${paper.customW} × ${paper.customH} ${paper.customUnit})`
      : `${PAPER_PRESETS[paper.preset].label} (${PAPER_PRESETS[paper.preset].unitLabel})`;
    const orient = paper.orientation === 'landscape' ? 'Landscape' : 'Portrait';
    paperBadge.textContent = `${name} · ${orient}`;

    rulerEl.style.width = `${wIn}in`;
    rulerMarginLeft.style.width = `${m.left}in`;
    rulerMarginRight.style.width = `${m.right}in`;

    rulerTicks.innerHTML = '';
    const totalInches = Math.floor(wIn);
    for (let i = 0; i <= totalInches; i++) {
      const tick = document.createElement('div');
      tick.className = 'ruler-tick';
      tick.style.left = `${i}in`;
      tick.style.height = '10px';
      rulerTicks.appendChild(tick);

      if (i > 0 && i < wIn) {
        const lbl = document.createElement('span');
        lbl.className = 'ruler-tick-label';
        lbl.style.left = `${i}in`;
        lbl.textContent = String(i);
        rulerTicks.appendChild(lbl);
      }

      if (i + 0.5 < wIn) {
        const half = document.createElement('div');
        half.className = 'ruler-tick';
        half.style.left = `${i + 0.5}in`;
        half.style.height = '5px';
        rulerTicks.appendChild(half);
      }
    }

    updateRulerMarkers();
    autoPaginateFrom(0);
    updatePageStatusUI();
    if (autoFitActive) fitPaperToScreen();
    else syncZoomStage();
  }

  function loadDocIntoEditor(doc) {
    docTitleInput.value = doc.title;
    applyFitCss(doc.fitApplied || null);

    clearCellSelection();
    pagesContainer.innerHTML = '';
    const pageHtmlList = doc.pages && doc.pages.length ? doc.pages : ['<p><br></p>'];
    pageHtmlList.forEach((html, i) => {
      pagesContainer.appendChild(createPageSheet(html, i, pageHtmlList.length, doc));
    });
    activeEditor = getAllPageEditors()[0];

    document.getElementById('toggle-hf').checked = Boolean(doc.showHF);
    applyPaperLayout(doc);
    updateStats();
    if (!restoringHistory) resetHistory();
  }

  // Live Page Status & Fit-to-N-Pages Auto-Squeeze
  const statPagesEl = document.getElementById('stat-pages');
  const btnFitPages = document.getElementById('btn-fit-pages');
  const btnResetFit = document.getElementById('btn-reset-fit');
  let fitTargetPages = null;

  function applyFitCss(opts) {
    if (!opts) {
      fitStyleEl.textContent = '';
      return;
    }
    fitStyleEl.textContent = `
      .editor {
        font-size: ${opts.fontPt}pt !important;
        line-height: ${opts.lineHeight} !important;
      }
      .editor p {
        margin-bottom: ${opts.pMarginPt}pt !important;
      }
    `;
  }

  function updatePageStatusUI() {
    const doc = getActiveDoc();
    const eds = getAllPageEditors();
    const pages = eds.length || 1;
    statPagesEl.textContent = `${pages} ${pages === 1 ? 'page' : 'pages'}`;

    if (pages > 1) {
      const lastEd = eds[eds.length - 1];
      const fillPct = lastEd.clientHeight > 0 ? Math.round((lastEd.scrollHeight / lastEd.clientHeight) * 100) : 100;
      fitTargetPages = pages - 1;
      btnFitPages.textContent = `Fit to ${fitTargetPages} ${fitTargetPages === 1 ? 'Page' : 'Pages'}`;
      btnFitPages.classList.remove('hidden');
      if (fillPct <= 35) {
        statPagesEl.classList.add('overflow-warn');
        statPagesEl.textContent = `${pages} pages (${fillPct}% on last)`;
      } else {
        statPagesEl.classList.remove('overflow-warn');
      }
    } else {
      statPagesEl.classList.remove('overflow-warn');
      btnFitPages.classList.add('hidden');
    }

    btnResetFit.classList.toggle('hidden', !(doc && doc.fitApplied));
  }

  function tryPullBackOverflow() {
    const eds = getAllPageEditors();
    for (let i = 0; i < eds.length - 1; i++) {
      const cur = eds[i];
      const next = eds[i + 1];
      while (next.firstChild) {
        const candidate = next.firstChild;
        if (candidate.nodeType === 1 && candidate.tagName === 'P' && candidate.innerHTML === '<br>' && next.children.length === 1) {
          break;
        }
        next.removeChild(candidate);
        cur.appendChild(candidate);
        if (cur.scrollHeight > cur.clientHeight + 2) {
          cur.removeChild(candidate);
          next.insertBefore(candidate, next.firstChild);
          break;
        }
      }
      if ((next.innerText || '').trim() === '' && !next.querySelector('img, table')) {
        next.closest('.paper-sheet').remove();
      }
    }
    refreshPageNumbers();
  }

  btnFitPages.addEventListener('click', () => {
    const doc = getActiveDoc();
    if (!doc) return;
    const target = fitTargetPages || 1;
    if (!doc.originalMargins) {
      doc.originalMargins = { ...doc.paper.margins };
    }

    const steps = [
      { fontPt: 12, lineHeight: 1.38, pMarginPt: 5 },
      { fontPt: 12, lineHeight: 1.28, pMarginPt: 4 },
      { fontPt: 11.5, lineHeight: 1.22, pMarginPt: 3 },
      { fontPt: 11, lineHeight: 1.18, pMarginPt: 2 },
      { fontPt: 10.5, lineHeight: 1.14, pMarginPt: 2 },
      { fontPt: 10, lineHeight: 1.1, pMarginPt: 1 }
    ];

    let fitted = false;
    for (const s of steps) {
      applyFitCss(s);
      tryPullBackOverflow();
      doc.fitApplied = s;
      if (getAllPageEditors().length <= target) {
        fitted = true;
        break;
      }
    }

    if (!fitted) {
      const m = doc.paper.margins;
      doc.paper.margins.top = Math.max(0.5, +(m.top - 0.25).toFixed(2));
      doc.paper.margins.bottom = Math.max(0.5, +(m.bottom - 0.25).toFixed(2));
      applyPaperLayout(doc);
      tryPullBackOverflow();
      fitted = getAllPageEditors().length <= target;
    }

    scheduleSave();
    updatePageStatusUI();
    showToast(fitted ? `Fitted cleanly onto ${target} ${target === 1 ? 'page' : 'pages'}` : 'Tightened spacing as much as safely possible');
  });

  btnResetFit.addEventListener('click', () => {
    const doc = getActiveDoc();
    if (!doc) return;
    delete doc.fitApplied;
    if (doc.originalMargins) {
      doc.paper.margins = { ...doc.originalMargins };
      delete doc.originalMargins;
      applyPaperLayout(doc);
    }
    applyFitCss(null);
    autoPaginateFrom(0);
    scheduleSave();
    updatePageStatusUI();
    showToast('Restored original spacing');
  });

  // Selection helpers
  function saveCurrentSelection() {
    const sel = window.getSelection();
    const ed = getEditor();
    if (sel && sel.rangeCount > 0 && ed && ed.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      savedSelection = sel.getRangeAt(0).cloneRange();
    }
  }

  function restoreSelection() {
    if (inCellBatch) return;
    const ed = getEditor();
    if (ed) ed.focus();
    if (savedSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedSelection);
    }
  }

  function getActiveBlockElement() {
    const sel = window.getSelection();
    const ed = getEditor();
    if (!sel || sel.rangeCount === 0 || !ed) return null;
    let node = sel.anchorNode;
    while (node && node !== ed) {
      if (node.nodeType === 1 && /^(P|DIV|H1|H2|H3|H4|BLOCKQUOTE|PRE|LI)$/.test(node.tagName)) {
        return node;
      }
      node = node.parentNode;
    }
    return null;
  }

  function getActiveTableCell() {
    const sel = window.getSelection();
    const ed = getEditor();
    if (!sel || sel.rangeCount === 0 || !ed) return null;
    let node = sel.anchorNode;
    while (node && node !== ed) {
      if (node.nodeType === 1 && /^(TD|TH)$/.test(node.tagName)) {
        return node;
      }
      node = node.parentNode;
    }
    return null;
  }

  function parseInches(cssVal) {
    if (!cssVal || cssVal === '0px') return 0;
    const num = parseFloat(cssVal);
    if (Number.isNaN(num)) return 0;
    if (cssVal.endsWith('in')) return num;
    if (cssVal.endsWith('pt')) return num / 72;
    if (cssVal.endsWith('px')) return num / 96;
    if (cssVal.endsWith('cm')) return num / 2.54;
    if (cssVal.endsWith('mm')) return num / 25.4;
    return 0;
  }

  function updateRulerMarkers() {
    const doc = getActiveDoc();
    if (!doc) return;
    const leftMargin = doc.paper.margins.left;
    const block = getActiveBlockElement();
    let padLeftIn = 0;
    let textIndentIn = 0;

    if (block) {
      const cs = window.getComputedStyle(block);
      padLeftIn = parseInches(block.style.paddingLeft || cs.paddingLeft);
      textIndentIn = parseInches(block.style.textIndent || cs.textIndent);
    }

    leftMarker.style.left = `${Math.max(0, leftMargin + padLeftIn)}in`;
    firstlineMarker.style.left = `${Math.max(0, leftMargin + padLeftIn + textIndentIn)}in`;
    document.getElementById('stat-indent').textContent = `Indent: ${padLeftIn.toFixed(2)} in (First: ${textIndentIn.toFixed(2)} in)`;
  }

  function syncToolbarState() {
    const cmds = ['bold', 'italic', 'underline', 'strikeThrough', 'subscript', 'superscript',
      'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull',
      'insertUnorderedList', 'insertOrderedList'];

    cmds.forEach(cmd => {
      const btn = document.querySelector(`[data-cmd="${cmd}"]`);
      if (btn) {
        try { btn.classList.toggle('active', document.queryCommandState(cmd)); } catch { /* ignore */ }
      }
    });

    const cell = getActiveTableCell();
    if (cell) activeTableCell = cell;
    document.getElementById('btn-table-style').classList.toggle('active', Boolean(cell));

    const block = getActiveBlockElement();
    if (block) {
      const tag = block.tagName;
      const blockSelect = document.getElementById('tb-block');
      blockSelect.value = [...blockSelect.options].some(o => o.value === tag) ? tag : 'P';
    }

    const sel = window.getSelection();
    const ed = getEditor();
    if (sel && sel.rangeCount > 0 && ed && ed.contains(sel.anchorNode)) {
      const el = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
      if (el) {
        const cs = window.getComputedStyle(el);
        const pt = Math.round(parseFloat(cs.fontSize) * 0.75);
        const sizeSelect = document.getElementById('tb-size');
        if ([...sizeSelect.options].some(o => Number(o.value) === pt)) {
          sizeSelect.value = String(pt);
        }
        const firstFam = s => s.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
        const primaryFont = firstFam(cs.fontFamily);
        const matchedOpt = [...fontSelect.options].find(o => firstFam(o.value) === primaryFont);
        if (matchedOpt) fontSelect.value = matchedOpt.value;
      }
    }

    updateRulerMarkers();
  }

  function execCmd(cmd, value = null) {
    const ed = getEditor();
    if (!ed) return;
    if (selectedCells.length && cmd !== 'undo' && cmd !== 'redo') {
      const toggles = ['bold', 'italic', 'underline', 'strikeThrough', 'subscript', 'superscript'];
      runOnSelectedCells(() => document.execCommand(cmd, false, value), toggles.includes(cmd) ? cmd : null);
      syncToolbarState();
      return;
    }
    ed.focus();
    document.execCommand(cmd, false, value);
    syncToolbarState();
    autoPaginateFrom(Number(ed.closest('.paper-sheet').dataset.pageIndex));
    updateStats();
    scheduleSave();
  }

  function applyExactFontSizePt(pt) {
    if (selectedObjId && patchSelectedObj({ fs: pt })) return;
    if (!inCellBatch && selectedCells.length) { runOnSelectedCells(() => applyExactFontSizePt(pt)); return; }
    restoreSelection();
    const ed = getEditor();
    const sel = window.getSelection();
    if (!ed || !sel || sel.rangeCount === 0) return;

    if (sel.isCollapsed) {
      const span = document.createElement('span');
      span.style.fontSize = `${pt}pt`;
      span.innerHTML = '&#8203;';
      const range = sel.getRangeAt(0);
      range.insertNode(span);
      range.setStartAfter(span.firstChild);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
    } else {
      document.execCommand('fontSize', false, '7');
      ed.querySelectorAll('font[size="7"]').forEach(f => {
        const span = document.createElement('span');
        span.style.fontSize = `${pt}pt`;
        span.innerHTML = f.innerHTML;
        f.replaceWith(span);
      });
    }
    autoPaginateFrom(Number(ed.closest('.paper-sheet').dataset.pageIndex));
    scheduleSave();
    syncToolbarState();
  }

  function applyFontFamily(cssFamily) {
    if (selectedObjId && patchSelectedObj({ font: cssFamily })) return;
    if (!inCellBatch && selectedCells.length) { runOnSelectedCells(() => applyFontFamily(cssFamily)); return; }
    restoreSelection();
    const ed = getEditor();
    const sel = window.getSelection();
    if (!ed || !sel || sel.rangeCount === 0) return;

    // Make sure the browser has actually loaded the face before we render with it.
    const primary = cssFamily.split(',')[0].trim();
    if (document.fonts && document.fonts.load) {
      ['400 16px', 'italic 400 16px', '700 16px'].forEach(f => document.fonts.load(`${f} ${primary}`).catch(() => {}));
    }

    if (sel.isCollapsed) {
      // No text selected: put the font into the DOM right now (instead of a transient
      // browser "pending style") so the toolbar updates immediately and the font
      // survives indent / spacing / focus changes before the next keystroke.
      const block = getActiveBlockElement();
      const blockIsEmpty = block && block !== ed && block.tagName !== 'LI' && (block.textContent || '').replace(/\u200B/g, '').trim() === '' && !block.querySelector('img,table');
      if (blockIsEmpty) {
        block.style.fontFamily = cssFamily;
        block.querySelectorAll('[style*="font-family"]').forEach(el => { el.style.fontFamily = ''; });
      } else {
        const range = sel.getRangeAt(0);
        const span = document.createElement('span');
        span.style.fontFamily = cssFamily;
        const zw = document.createTextNode('\u200B');
        span.appendChild(zw);
        range.insertNode(span);
        const next = document.createRange();
        next.setStart(zw, 1);
        next.collapse(true);
        sel.removeAllRanges();
        sel.addRange(next);
      }
    } else {
      document.execCommand('styleWithCSS', false, true);
      document.execCommand('fontName', false, cssFamily);
    }

    // Tidy up: drop redundant font-family on children whose parent already matches,
    // and unwrap empty leftover <font> tags.
    ed.querySelectorAll('font[face]').forEach(f => {
      const span = document.createElement('span');
      span.style.fontFamily = cssFamily;
      while (f.firstChild) span.appendChild(f.firstChild);
      f.replaceWith(span);
    });
    ed.querySelectorAll('span:not([style]), span[style=""]').forEach(sp => {
      if (!sp.attributes.length || (sp.attributes.length === 1 && sp.getAttribute('style') === '')) {
        while (sp.firstChild) sp.parentNode.insertBefore(sp.firstChild, sp);
        sp.remove();
      }
    });
    saveCurrentSelection();
    autoPaginateFrom(Number(ed.closest('.paper-sheet').dataset.pageIndex));
    scheduleSave();
    syncToolbarState();
  }

  function updateStats() {
    const text = getAllPageEditors().map(ed => (ed.innerText || '').replace(/\u200B/g, '')).join(' ').trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const chars = text.length;
    const mins = Math.max(1, Math.ceil(words / 200));

    document.getElementById('stat-words').textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
    document.getElementById('stat-chars').textContent = `${chars} chars`;
    document.getElementById('stat-read').textContent = words === 0 ? '0 min read' : `${mins} min read`;
    updatePageStatusUI();
  }

  // IndexedDB + Google Fonts Library (Download & Save Locally)
  const fontSelect = document.getElementById('tb-font');
  let savedLocalFonts = [];
  // Preview each font in its own face inside the dropdown
  [...fontSelect.options].forEach(o => { o.style.fontFamily = o.value; });

  function openFontDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('No IndexedDB'));
      const req = window.indexedDB.open(FONT_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(FONT_STORE_NAME)) {
          req.result.createObjectStore(FONT_STORE_NAME, { keyPath: 'name' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbGetAllFonts() {
    try {
      const db = await openFontDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(FONT_STORE_NAME, 'readonly');
        const req = tx.objectStore(FONT_STORE_NAME).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  async function dbSaveFont(record) {
    try {
      const db = await openFontDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(FONT_STORE_NAME, 'readwrite');
        tx.objectStore(FONT_STORE_NAME).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch { /* ignore */ }
  }

  async function dbDeleteFont(name) {
    try {
      const db = await openFontDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(FONT_STORE_NAME, 'readwrite');
        tx.objectStore(FONT_STORE_NAME).delete(name);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch { /* ignore */ }
  }

  function addFontOption(name, cssFamily) {
    if ([...fontSelect.options].some(o => o.textContent === name)) return;
    const opt = document.createElement('option');
    opt.value = cssFamily;
    opt.textContent = name;
    let grp = fontSelect.querySelector('optgroup[data-custom]');
    if (!grp) { grp = document.createElement('optgroup'); grp.label = 'Your fonts'; grp.dataset.custom = '1'; fontSelect.appendChild(grp); }
    opt.style.fontFamily = cssFamily;
    grp.appendChild(opt);
  }

  async function registerFontBuffers(name, entries) {
    for (const item of entries) {
      const buf = item.buf || item;
      const desc = {};
      if (item.weight) desc.weight = item.weight;
      if (item.style) desc.style = item.style;
      const face = new FontFace(name, buf, desc);
      const loaded = await face.load();
      document.fonts.add(loaded);
    }
    addFontOption(name, `'${name}', sans-serif`);
  }

  function registerGoogleFontLink(name) {
    const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@400;700&display=swap`;
    if (!document.querySelector(`link[href="${href}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
    addFontOption(name, `'${name}', sans-serif`);
  }

  function parseGoogleFontCss(cssText) {
    const blocks = cssText.split('@font-face');
    const latinEntries = [];
    const fallbackEntries = [];
    for (let i = 1; i < blocks.length; i++) {
      const prevChunk = blocks[i - 1];
      const block = blocks[i].split('}')[0];
      const urlM = block.match(/url\((https:\/\/[^)]+\.woff2)\)/);
      if (!urlM) continue;
      const weightM = block.match(/font-weight:\s*(\d+)/);
      const styleM = block.match(/font-style:\s*(\w+)/);
      const entry = {
        url: urlM[1],
        weight: weightM ? weightM[1] : '400',
        style: styleM ? styleM[1] : 'normal'
      };
      if (/\/\*\s*latin\s*\*\//i.test(prevChunk.slice(-40))) {
        latinEntries.push(entry);
      } else {
        fallbackEntries.push(entry);
      }
    }
    return latinEntries.length > 0 ? latinEntries : fallbackEntries.slice(-2);
  }

  async function downloadAndSaveGoogleFont(name) {
    const clean = name.trim();
    if (!clean) return;
    showToast(`Downloading "${clean}"...`);
    registerGoogleFontLink(clean);
    const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(clean).replace(/%20/g, '+')}:wght@400;700&display=swap`;
    try {
      const cssResp = await fetch(cssUrl);
      if (!cssResp.ok) throw new Error('Font not found');
      const cssText = await cssResp.text();
      const parsed = parseGoogleFontCss(cssText);
      if (parsed.length > 0) {
        const entries = await Promise.all(parsed.map(async p => ({
          buf: await fetch(p.url).then(r => r.arrayBuffer()),
          weight: p.weight,
          style: p.style
        })));
        await registerFontBuffers(clean, entries);
        await dbSaveFont({ name: clean, source: 'google', buffers: entries });
      }
      savedLocalFonts = await dbGetAllFonts();
      renderSavedFonts();
      fontSelect.value = `'${clean}', sans-serif`;
      applyFontFamily(fontSelect.value);
      showToast(`Saved "${clean}" locally for offline use`);
    } catch {
      fontSelect.value = `'${clean}', sans-serif`;
      applyFontFamily(fontSelect.value);
      showToast(`Loaded "${clean}" via Google Fonts`);
    }
  }

  function renderSavedFonts() {
    const container = document.getElementById('saved-fonts-list');
    container.innerHTML = '';
    if (savedLocalFonts.length === 0) {
      container.innerHTML = '<span class="muted-note">No downloaded fonts saved yet.</span>';
      return;
    }
    savedLocalFonts.forEach(f => {
      const chip = document.createElement('span');
      chip.className = 'saved-font-chip';
      chip.innerHTML = `<span style="cursor:pointer;"></span><button type="button" title="Remove font">✕</button>`;
      chip.querySelector('span').textContent = f.name;
      chip.querySelector('span').addEventListener('click', () => {
        fontSelect.value = `'${f.name}', sans-serif`;
        restoreSelection();
        applyFontFamily(fontSelect.value);
        closeModal('modal-font');
      });
      chip.querySelector('button').addEventListener('click', async () => {
        await dbDeleteFont(f.name);
        savedLocalFonts = await dbGetAllFonts();
        renderSavedFonts();
      });
      container.appendChild(chip);
    });
  }

  function renderGoogleFontCatalog(query = '') {
    const list = document.getElementById('google-fonts-list');
    list.innerHTML = '';
    const q = query.trim().toLowerCase();
    const matches = googleFontCatalog
      .filter(f => !q || f.family.toLowerCase().includes(q))
      .slice(0, 60);

    if (matches.length === 0 && q) {
      const row = document.createElement('div');
      row.className = 'font-catalog-row';
      row.innerHTML = `<span>Download "<strong></strong>" from Google Fonts</span><button class="btn-sm" type="button">Download &amp; Save</button>`;
      row.querySelector('strong').textContent = query.trim();
      row.querySelector('button').addEventListener('click', () => downloadAndSaveGoogleFont(query.trim()));
      list.appendChild(row);
      return;
    }

    matches.forEach(f => {
      const row = document.createElement('div');
      row.className = 'font-catalog-row';
      const isSaved = savedLocalFonts.some(s => s.name === f.family);
      row.innerHTML = `<div><span></span><span class="font-cat-tag"></span></div><button class="btn-sm" type="button">${isSaved ? 'Apply' : 'Download'}</button>`;
      row.querySelector('span').textContent = f.family;
      row.querySelector('.font-cat-tag').textContent = f.category || '';
      row.querySelector('button').addEventListener('click', () => {
        if (isSaved) {
          fontSelect.value = `'${f.family}', sans-serif`;
          restoreSelection();
          applyFontFamily(fontSelect.value);
          closeModal('modal-font');
        } else {
          downloadAndSaveGoogleFont(f.family);
        }
      });
      list.appendChild(row);
    });
  }

  async function initSavedFonts() {
    savedLocalFonts = await dbGetAllFonts();
    for (const f of savedLocalFonts) {
      if (f.buffers && f.buffers.length) {
        try { await registerFontBuffers(f.name, f.buffers); } catch { /* ignore */ }
      }
    }
    // Legacy localStorage fallback
    const raw = safeGetStorage(CUSTOM_FONTS_KEY);
    if (raw) {
      try {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          list.forEach(item => {
            if (item.type === 'google') registerGoogleFontLink(item.name);
          });
        }
      } catch { /* ignore */ }
    }
  }

  document.getElementById('btn-import-font').addEventListener('click', async () => {
    openModal('modal-font');
    renderSavedFonts();
    renderGoogleFontCatalog(document.getElementById('google-font-search').value);
    if (!catalogFetched) {
      catalogFetched = true;
      try {
        const resp = await fetch('https://gwfh.mranftl.com/api/fonts');
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data) && data.length > 0) {
            googleFontCatalog = data.map(x => ({ family: x.family, category: x.category }));
            renderGoogleFontCatalog(document.getElementById('google-font-search').value);
          }
        }
      } catch { /* fallback to built-in catalog */ }
    }
  });

  document.getElementById('google-font-search').addEventListener('input', (e) => {
    renderGoogleFontCatalog(e.target.value);
  });

  document.getElementById('btn-download-typed-font').addEventListener('click', () => {
    const q = document.getElementById('google-font-search').value.trim();
    if (!q) {
      showToast('Type a Google Font name first');
      return;
    }
    downloadAndSaveGoogleFont(q);
  });

  document.getElementById('custom-font-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const nameInput = document.getElementById('custom-font-name');
    const fontName = (nameInput.value.trim() || file.name.replace(/\.[^.]+$/, '')).replace(/['"]/g, '');
    document.getElementById('custom-font-file-label').textContent = file.name;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const buf = reader.result;
        await registerFontBuffers(fontName, [buf]);
        await dbSaveFont({ name: fontName, source: 'file', buffers: [buf] });
        savedLocalFonts = await dbGetAllFonts();
        renderSavedFonts();
        fontSelect.value = `'${fontName}', sans-serif`;
        restoreSelection();
        applyFontFamily(fontSelect.value);
        showToast(`Saved local font "${fontName}"`);
      } catch {
        showToast('Could not load font file');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  });

  // Toolbar bindings

  document.querySelectorAll('[data-cmd]').forEach(btn => {
    btn.addEventListener('click', () => execCmd(btn.dataset.cmd));
  });

  document.getElementById('tb-block').addEventListener('change', (e) => execCmd('formatBlock', e.target.value));
  document.addEventListener('selectionchange', () => { if (document.activeElement !== fontSelect) saveCurrentSelection(); });
  fontSelect.addEventListener('mousedown', saveCurrentSelection);
  fontSelect.addEventListener('change', (e) => applyFontFamily(e.target.value));

  const tbSize = document.getElementById('tb-size');
  tbSize.addEventListener('change', (e) => applyExactFontSizePt(Number(e.target.value)));

  document.getElementById('tb-size-dec').addEventListener('click', () => {
    const idx = tbSize.selectedIndex;
    if (idx > 0) {
      tbSize.selectedIndex = idx - 1;
      applyExactFontSizePt(Number(tbSize.value));
    }
  });

  document.getElementById('tb-size-inc').addEventListener('click', () => {
    const idx = tbSize.selectedIndex;
    if (idx < tbSize.options.length - 1) {
      tbSize.selectedIndex = idx + 1;
      applyExactFontSizePt(Number(tbSize.value));
    }
  });

  document.getElementById('tb-forecolor').addEventListener('input', (e) => execCmd('foreColor', e.target.value));
  document.getElementById('tb-hilitecolor').addEventListener('input', (e) => execCmd('hiliteColor', e.target.value));

  document.getElementById('tb-line-height').addEventListener('mousedown', saveCurrentSelection);
  document.getElementById('tb-line-height').addEventListener('change', (e) => {
    restoreSelection();
    const block = getActiveBlockElement();
    const ed = getEditor();
    if (block) block.style.lineHeight = e.target.value;
    else if (ed) ed.style.lineHeight = e.target.value;
    if (ed) autoPaginateFrom(Number(ed.closest('.paper-sheet').dataset.pageIndex));
    scheduleSave();
    syncToolbarState();
  });

  document.getElementById('tb-indent').addEventListener('click', () => {
    restoreSelection();
    const block = getActiveBlockElement();
    if (block && block.tagName !== 'LI') {
      const cur = parseInches(block.style.paddingLeft);
      block.style.paddingLeft = `${(cur + 0.5).toFixed(2)}in`;
      updateRulerMarkers();
      scheduleSave();
    } else {
      execCmd('indent');
    }
  });

  document.getElementById('tb-outdent').addEventListener('click', () => {
    restoreSelection();
    const block = getActiveBlockElement();
    if (block && block.tagName !== 'LI') {
      const cur = parseInches(block.style.paddingLeft);
      block.style.paddingLeft = `${Math.max(0, cur - 0.5).toFixed(2)}in`;
      updateRulerMarkers();
      scheduleSave();
    } else {
      execCmd('outdent');
    }
  });

  document.getElementById('tb-clear').addEventListener('click', () => execCmd('removeFormat'));
  document.getElementById('btn-insert-hr').addEventListener('click', () => execCmd('insertHorizontalRule'));
  document.getElementById('btn-insert-newpage').addEventListener('click', insertNewPageAfterActive);

  document.getElementById('btn-insert-date').addEventListener('click', () => {
    const today = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    execCmd('insertText', today);
  });

  document.getElementById('insert-image-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      restoreSelection();
      execCmd('insertHTML', `<img src="${reader.result}" alt="Inserted image" />`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  // Modals open/close
  function openModal(id) {
    saveCurrentSelection();
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  // Paper Size Modal
  const paperPresetSel = document.getElementById('paper-preset');
  const customSizeRow = document.getElementById('custom-size-row');

  paperPresetSel.addEventListener('change', () => {
    customSizeRow.classList.toggle('hidden', paperPresetSel.value !== 'custom');
  });

  function openPaperModal() {
    const doc = getActiveDoc();
    const p = doc.paper;
    paperPresetSel.value = p.preset;
    document.getElementById('paper-orientation').value = p.orientation;
    document.getElementById('custom-width').value = p.customW;
    document.getElementById('custom-height').value = p.customH;
    document.getElementById('custom-unit').value = p.customUnit;
    customSizeRow.classList.toggle('hidden', p.preset !== 'custom');

    document.getElementById('margin-top').value = p.margins.top;
    document.getElementById('margin-right').value = p.margins.right;
    document.getElementById('margin-bottom').value = p.margins.bottom;
    document.getElementById('margin-left').value = p.margins.left;
    openModal('modal-paper');
  }

  document.getElementById('btn-page-setup').addEventListener('click', openPaperModal);
  paperBadge.addEventListener('click', openPaperModal);

  document.querySelectorAll('[data-margin]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [t, r, b, l] = btn.dataset.margin.split(',').map(Number);
      document.getElementById('margin-top').value = t;
      document.getElementById('margin-right').value = r;
      document.getElementById('margin-bottom').value = b;
      document.getElementById('margin-left').value = l;
    });
  });

  document.getElementById('btn-apply-paper').addEventListener('click', () => {
    const doc = getActiveDoc();
    doc.paper = {
      preset: paperPresetSel.value,
      orientation: document.getElementById('paper-orientation').value,
      customW: Math.max(2, Number(document.getElementById('custom-width').value) || 8.5),
      customH: Math.max(2, Number(document.getElementById('custom-height').value) || 11),
      customUnit: document.getElementById('custom-unit').value,
      margins: {
        top: Math.max(0, Number(document.getElementById('margin-top').value) || 0),
        right: Math.max(0, Number(document.getElementById('margin-right').value) || 0),
        bottom: Math.max(0, Number(document.getElementById('margin-bottom').value) || 0),
        left: Math.max(0, Number(document.getElementById('margin-left').value) || 0)
      }
    };
    applyPaperLayout(doc);
    scheduleSave();
    closeModal('modal-paper');
    showToast('Paper size & margins updated');
  });

  // Indent Modal
  document.getElementById('btn-indent-modal').addEventListener('click', () => {
    const block = getActiveBlockElement();
    if (block) {
      const leftIn = parseInches(block.style.paddingLeft);
      const rightIn = parseInches(block.style.paddingRight);
      const indentIn = parseInches(block.style.textIndent);
      document.getElementById('indent-left-val').value = leftIn.toFixed(2);
      document.getElementById('indent-right-val').value = rightIn.toFixed(2);
      if (indentIn > 0) {
        document.getElementById('indent-special').value = 'first-line';
        document.getElementById('indent-special-val').value = indentIn.toFixed(2);
      } else if (indentIn < 0) {
        document.getElementById('indent-special').value = 'hanging';
        document.getElementById('indent-special-val').value = Math.abs(indentIn).toFixed(2);
      } else {
        document.getElementById('indent-special').value = 'none';
        document.getElementById('indent-special-val').value = 0.5;
      }
    }
    openModal('modal-indent');
  });

  document.querySelectorAll('[data-indent]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [type, val, left, right] = btn.dataset.indent.split(',');
      document.getElementById('indent-special').value = type;
      document.getElementById('indent-special-val').value = val;
      document.getElementById('indent-left-val').value = left;
      document.getElementById('indent-right-val').value = right;
    });
  });

  document.getElementById('btn-apply-indent').addEventListener('click', () => {
    restoreSelection();
    let block = getActiveBlockElement();
    if (!block) {
      execCmd('formatBlock', 'P');
      block = getActiveBlockElement();
    }
    if (block) {
      const special = document.getElementById('indent-special').value;
      const specialVal = Math.max(0, Number(document.getElementById('indent-special-val').value) || 0);
      const leftVal = Math.max(0, Number(document.getElementById('indent-left-val').value) || 0);
      const rightVal = Math.max(0, Number(document.getElementById('indent-right-val').value) || 0);
      const spaceBefore = Math.max(0, Number(document.getElementById('space-before-val').value) || 0);
      const spaceAfter = Math.max(0, Number(document.getElementById('space-after-val').value) || 0);

      if (special === 'first-line') {
        block.style.paddingLeft = `${leftVal}in`;
        block.style.textIndent = `${specialVal}in`;
      } else if (special === 'hanging') {
        block.style.paddingLeft = `${leftVal + specialVal}in`;
        block.style.textIndent = `-${specialVal}in`;
      } else {
        block.style.paddingLeft = `${leftVal}in`;
        block.style.textIndent = '0in';
      }
      block.style.paddingRight = `${rightVal}in`;
      block.style.marginTop = `${spaceBefore}pt`;
      block.style.marginBottom = `${spaceAfter}pt`;

      updateRulerMarkers();
      scheduleSave();
      showToast('Paragraph indentation applied');
    }
    closeModal('modal-indent');
  });

  // Insert Table & Table Style
  document.getElementById('btn-insert-table').addEventListener('click', () => openModal('modal-table'));
  document.getElementById('btn-confirm-table').addEventListener('click', () => {
    const rows = Math.min(20, Math.max(1, Number(document.getElementById('table-rows').value) || 3));
    const cols = Math.min(10, Math.max(1, Number(document.getElementById('table-cols').value) || 3));
    const hasHeader = document.getElementById('table-header-row').checked;

    let html = '<table data-new-tbl="1"><tbody>';
    for (let r = 0; r < rows; r++) {
      html += '<tr>';
      for (let c = 0; c < cols; c++) {
        html += (r === 0 && hasHeader) ? `<th>Header ${c + 1}</th>` : '<td><br></td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table><p><br></p>';
    restoreSelection();
    execCmd('insertHTML', html);
    const fresh = pagesContainer.querySelector('table[data-new-tbl]');
    if (fresh) {
      fresh.removeAttribute('data-new-tbl');
      const design = document.getElementById('table-design').value;
      if (design) applyTablePreset(fresh, design, { ...DEFAULT_TABLE_OPTS, header: hasHeader }, tableAccent);
    }
    closeModal('modal-table');
  });

  // ===== Table designs (Word-style presets), multi-cell selection =====
  const TABLE_ACCENT_KEY = 'bondwriter_table_accent_v1';
  const ACCENT_SWATCHES = ['#16a34a', '#2563eb', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#ca8a04', '#0d9488', '#475569', '#111827'];
  const TABLE_PRESETS = [
    { id: 'grid', name: 'Grid', borders: 'grid', bc: 'neutral', header: 'tint', band: 'gray' },
    { id: 'banded', name: 'Banded Rows', borders: 'rows', bc: 'neutral', header: 'accent', band: 'tint' },
    { id: 'accent-grid', name: 'Accent Grid', borders: 'grid', bc: 'accent', header: 'accent', band: 'tint' },
    { id: 'lines', name: 'Clean Lines', borders: 'rows', bc: 'neutral', header: 'plain', band: 'none', hdrRule: true },
    { id: 'minimal', name: 'Minimal', borders: 'frame', bc: 'accent', header: 'plain', band: 'none', hdrRule: true },
    { id: 'dark', name: 'Dark Header', borders: 'rows', bc: 'neutral', header: 'dark', band: 'gray' },
    { id: 'soft', name: 'Soft Tint', borders: 'none', bc: 'neutral', header: 'tint', band: 'tint' },
    { id: 'columns', name: 'Banded Columns', borders: 'grid', bc: 'neutral', header: 'accent', band: 'none', forceBandCols: true }
  ];
  const DEFAULT_TABLE_OPTS = { header: true, total: false, firstCol: false, lastCol: false, bandRows: true, bandCols: false };
  let tableAccent = safeGetStorage(TABLE_ACCENT_KEY) || '#16a34a';

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  function mixHex(hex, other, t) {
    const a = hexToRgb(hex), b = hexToRgb(other);
    return rgbToHex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  }

  function tableCellStyle(p, r, c, nR, nC, o, A) {
    const neutral = '#cbd5e1';
    const bcol = p.bc === 'accent' ? A : neutral;
    const tint = mixHex(A, '#ffffff', 0.88);
    const tint2 = mixHex(A, '#ffffff', 0.78);
    const gray = '#f1f5f9';
    const hdr = o.header && r === 0;
    const tot = o.total && nR > 1 && r === nR - 1;
    const first = o.firstCol && c === 0;
    const last = o.lastCol && c === nC - 1;
    const bodyIdx = r - (o.header ? 1 : 0);
    let bg = 'transparent', color = '', bold = false;
    if (hdr) {
      bold = true;
      if (p.header === 'accent') { bg = A; color = '#ffffff'; }
      else if (p.header === 'dark') { bg = '#111827'; color = '#ffffff'; }
      else if (p.header === 'tint') { bg = tint2; color = mixHex(A, '#000000', 0.55); }
      else { color = mixHex(A, '#000000', 0.35); }
    } else {
      const bandCol = p.band === 'gray' ? gray : tint;
      if (o.bandRows && p.band !== 'none' && bodyIdx % 2 === 1) bg = bandCol;
      if ((o.bandCols || p.forceBandCols) && c % 2 === 1) bg = tint;
      if (first || last) { bg = tint2; bold = true; }
      if (tot) { bold = true; if (bg === 'transparent') bg = tint; }
    }
    const line = `1px solid ${bcol}`;
    const none = 'none';
    let t = none, rt = none, b = none, l = none;
    if (p.borders === 'grid') { t = rt = b = l = line; }
    else if (p.borders === 'rows') { t = b = line; }
    else if (p.borders === 'frame') {
      if (r === 0) t = `2px solid ${A}`;
      if (r === nR - 1) b = `2px solid ${A}`;
      if (r > 0 && r < nR - 1) b = `1px solid ${mixHex(A, '#ffffff', 0.7)}`;
    }
    if (hdr && p.hdrRule) b = `2px solid ${A}`;
    if (hdr && p.borders === 'grid' && p.header === 'accent') { t = b = l = rt = `1px solid ${A}`; }
    if (tot) t = `2px solid ${p.header === 'dark' ? '#111827' : A}`;
    return { bg, color, bold, t, r: rt, b, l };
  }

  function setCellCss(cell, s) {
    cell.style.backgroundColor = s.bg;
    cell.style.color = s.color;
    cell.style.fontWeight = s.bold ? '700' : '400';
    cell.style.borderTop = s.t;
    cell.style.borderRight = s.r;
    cell.style.borderBottom = s.b;
    cell.style.borderLeft = s.l;
  }

  function getTableOpts(table) {
    try { return { ...DEFAULT_TABLE_OPTS, ...JSON.parse(table.dataset.tblOpts || '{}') }; } catch { return { ...DEFAULT_TABLE_OPTS }; }
  }

  function applyTablePreset(table, presetId, opts, accent) {
    const p = TABLE_PRESETS.find(x => x.id === presetId);
    if (!table || !p) return;
    const rows = [...table.rows];
    const nR = rows.length;
    rows.forEach((row, r) => {
      const nC = row.cells.length;
      [...row.cells].forEach((cell, c) => setCellCss(cell, tableCellStyle(p, r, c, nR, nC, opts, accent)));
    });
    table.dataset.tblPreset = presetId;
    table.dataset.tblOpts = JSON.stringify(opts);
    table.dataset.tblAccent = accent;
    scheduleSave();
  }

  function clearTableDesign(table) {
    if (!table) return;
    table.querySelectorAll('td, th').forEach(c => {
      ['backgroundColor', 'color', 'fontWeight', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'].forEach(k => { c.style[k] = ''; });
      if (!c.getAttribute('style')) c.removeAttribute('style');
    });
    delete table.dataset.tblPreset; delete table.dataset.tblOpts; delete table.dataset.tblAccent;
    scheduleSave();
  }

  // ---- multi-cell selection ----
  let cellAnchor = null;
  let cellDragging = false;
  let cellDragTable = null;

  function clearCellSelection() {
    selectedCells.forEach(c => c.classList.remove('cell-selected'));
    selectedCells = [];
    pagesContainer.classList.remove('cell-selecting');
  }

  function setCellSelection(cells) {
    selectedCells.forEach(c => c.classList.remove('cell-selected'));
    selectedCells = cells;
    cells.forEach(c => c.classList.add('cell-selected'));
  }

  function rangeCells(a, b) {
    const table = a.closest('table');
    const r1 = Math.min(a.parentElement.rowIndex, b.parentElement.rowIndex);
    const r2 = Math.max(a.parentElement.rowIndex, b.parentElement.rowIndex);
    const c1 = Math.min(a.cellIndex, b.cellIndex);
    const c2 = Math.max(a.cellIndex, b.cellIndex);
    const out = [];
    for (let r = r1; r <= r2; r++) {
      const row = table.rows[r];
      if (!row) continue;
      for (let c = c1; c <= c2; c++) if (row.cells[c]) out.push(row.cells[c]);
    }
    return out;
  }

  function toggleCell(cell) {
    if (selectedCells.length === 0) {
      // include the cell where the caret currently is, like Word
      const cur = getActiveTableCell();
      if (cur && cur !== cell && cur.closest('table') === cell.closest('table')) selectedCells = [cur], cur.classList.add('cell-selected');
    }
    if (selectedCells.length && selectedCells[0].closest('table') !== cell.closest('table')) clearCellSelection();
    const i = selectedCells.indexOf(cell);
    if (i >= 0) { selectedCells.splice(i, 1); cell.classList.remove('cell-selected'); }
    else { selectedCells.push(cell); cell.classList.add('cell-selected'); }
  }

  pagesContainer.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const cell = e.target.closest && e.target.closest('td, th');
    if (!cell || !pagesContainer.contains(cell) || !cell.closest('.page-editor')) {
      if (!e.target.closest('.obj')) clearCellSelection();
      return;
    }
    const table = cell.closest('table');
    if (e.shiftKey && cellAnchor && cellAnchor.closest('table') === table && cellAnchor !== cell) {
      e.preventDefault();
      setCellSelection(rangeCells(cellAnchor, cell));
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      toggleCell(cell);
      cellAnchor = cell;
      return;
    }
    clearCellSelection();
    cellAnchor = cell;
    cellDragging = true;
    cellDragTable = table;
  });

  pagesContainer.addEventListener('mouseover', (e) => {
    if (!cellDragging) return;
    const cell = e.target.closest && e.target.closest('td, th');
    if (!cell || cell.closest('table') !== cellDragTable || !cellAnchor) return;
    if (cell === cellAnchor && selectedCells.length === 0) return;
    pagesContainer.classList.add('cell-selecting');
    setCellSelection(cell === cellAnchor ? [] : rangeCells(cellAnchor, cell));
    if (selectedCells.length) {
      const s = window.getSelection();
      if (s && s.rangeCount) s.collapse(cellAnchor, 0);
    }
  });

  document.addEventListener('mouseup', () => {
    if (!cellDragging) return;
    cellDragging = false;
    pagesContainer.classList.remove('cell-selecting');
    if (selectedCells.length) { refreshTableGroupHint(); }
  });

  function refreshTableGroupHint() {
    if (selectedCells.length > 1) showToast(`${selectedCells.length} cells selected. Use Table Style or the formatting toolbar to edit them together.`);
  }

  pagesContainer.addEventListener('keydown', (e) => {
    if (!selectedCells.length) return;
    if (e.key === 'Escape') { clearCellSelection(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selectedCells.length > 1) {
        e.preventDefault();
        selectedCells.forEach(c => { c.innerHTML = '<br>'; });
        scheduleSave();
        return;
      }
      clearCellSelection();
      return;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || e.key === 'Enter')) clearCellSelection();
  }, true);

  window.addEventListener('beforeprint', clearCellSelection);
  document.getElementById('btn-export-menu').addEventListener('click', clearCellSelection);

  function selectCellText(cell, sel) {
    const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    let first = null, last = null;
    while (walker.nextNode()) {
      if (!walker.currentNode.nodeValue) continue;
      if (!first) first = walker.currentNode;
      last = walker.currentNode;
    }
    if (!first) return false; // empty cell: nothing to format
    const r = document.createRange();
    r.setStart(first, 0);
    r.setEnd(last, last.nodeValue.length);
    sel.removeAllRanges();
    sel.addRange(r);
    return true;
  }

  function runOnSelectedCells(fn, toggleCmd) {
    const cells = [...selectedCells];
    const sel = window.getSelection();
    inCellBatch = true;
    try {
      let desired = null;
      if (toggleCmd) {
        // Word-style: if every cell already has it, remove it; otherwise apply to all.
        const states = [];
        cells.forEach(cell => {
          const ed = cell.closest('.page-editor');
          if (ed) { activeEditor = ed; ed.focus(); }
          if (selectCellText(cell, sel)) { try { states.push(document.queryCommandState(toggleCmd)); } catch { states.push(false); } }
        });
        desired = !(states.length > 0 && states.every(Boolean));
      }
      cells.forEach(cell => {
        const ed = cell.closest('.page-editor');
        if (ed) { activeEditor = ed; ed.focus(); }
        if (!selectCellText(cell, sel)) return;
        if (toggleCmd) {
          let cur = false;
          try { cur = document.queryCommandState(toggleCmd); } catch { /* ignore */ }
          if (cur !== desired) fn();
        } else {
          fn();
        }
      });
    } finally {
      inCellBatch = false;
    }
    const ed = getEditor();
    if (ed) autoPaginateFrom(Number(ed.closest('.paper-sheet').dataset.pageIndex));
    scheduleSave();
    updateStats();
  }

  function getScopeCells(scope, cell, table) {
    switch (scope) {
      case 'selection': return selectedCells.length ? [...selectedCells] : [cell];
      case 'cell': return [cell];
      case 'row': return [...cell.parentElement.cells];
      case 'column': return [...table.rows].map(r => r.cells[cell.cellIndex]).filter(Boolean);
      case 'header': return [...(table.rows[0] ? table.rows[0].cells : [])];
      default: return [...table.querySelectorAll('td, th')];
    }
  }

  // ---- design gallery UI ----
  const tblGallery = document.getElementById('tbl-preset-gallery');
  const tblSwatches = document.getElementById('tbl-accent-swatches');
  const OPT_IDS = { header: 'tbl-opt-header', total: 'tbl-opt-total', firstCol: 'tbl-opt-first', lastCol: 'tbl-opt-last', bandRows: 'tbl-opt-bandrows', bandCols: 'tbl-opt-bandcols' };

  function readOptsFromUi() {
    const o = {};
    Object.entries(OPT_IDS).forEach(([k, id]) => { o[k] = document.getElementById(id).checked; });
    return o;
  }

  function writeOptsToUi(o) {
    Object.entries(OPT_IDS).forEach(([k, id]) => { document.getElementById(id).checked = Boolean(o[k]); });
  }

  function currentDesignTable() {
    const cell = getActiveTableCell() || activeTableCell || selectedCells[0];
    return cell && pagesContainer.contains(cell) ? cell.closest('table') : null;
  }

  function buildThumb(p, opts, accent) {
    const t = document.createElement('table');
    t.className = 'tbl-thumb';
    for (let r = 0; r < 4; r++) {
      const row = t.insertRow();
      for (let c = 0; c < 4; c++) {
        const cell = row.insertCell();
        cell.textContent = r === 0 && opts.header ? '' : '';
        setCellCss(cell, tableCellStyle(p, r, c, 4, 4, opts, accent));
        if (r === 0 && opts.header) cell.innerHTML = '<i></i>';
        else cell.innerHTML = '<i></i>';
      }
    }
    return t;
  }

  function renderDesignGallery() {
    const table = currentDesignTable();
    const opts = table ? getTableOpts(table) : readOptsFromUi();
    const accent = table && table.dataset.tblAccent ? table.dataset.tblAccent : tableAccent;
    const active = table && table.dataset.tblPreset;
    tblGallery.innerHTML = '';
    TABLE_PRESETS.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tbl-design' + (active === p.id ? ' active' : '');
      b.title = p.name;
      b.appendChild(buildThumb(p, opts, accent));
      const s = document.createElement('span');
      s.textContent = p.name;
      b.appendChild(s);
      b.addEventListener('click', () => {
        const tb = currentDesignTable();
        if (!tb) { showToast('Click inside a table first'); return; }
        applyTablePreset(tb, p.id, readOptsFromUi(), tableAccent);
        renderDesignGallery();
      });
      tblGallery.appendChild(b);
    });
    tblSwatches.innerHTML = '';
    ACCENT_SWATCHES.forEach(col => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (col.toLowerCase() === accent.toLowerCase() ? ' active' : '');
      b.style.background = col;
      b.title = col;
      b.addEventListener('click', () => setTableAccent(col));
      tblSwatches.appendChild(b);
    });
    document.getElementById('tbl-accent-custom').value = accent;
  }

  function setTableAccent(col) {
    tableAccent = col;
    safeSetStorage(TABLE_ACCENT_KEY, col);
    const tb = currentDesignTable();
    if (tb && tb.dataset.tblPreset) applyTablePreset(tb, tb.dataset.tblPreset, readOptsFromUi(), col);
    renderDesignGallery();
  }

  document.getElementById('tbl-accent-custom').addEventListener('input', (e) => setTableAccent(e.target.value));
  Object.values(OPT_IDS).forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      const tb = currentDesignTable();
      if (tb && tb.dataset.tblPreset) applyTablePreset(tb, tb.dataset.tblPreset, readOptsFromUi(), tb.dataset.tblAccent || tableAccent);
      renderDesignGallery();
    });
  });
  document.getElementById('tbl-clear-design').addEventListener('click', () => {
    const tb = currentDesignTable();
    if (!tb) return;
    clearTableDesign(tb);
    renderDesignGallery();
    showToast('Table design cleared');
  });

  function selectTablePart(part) {
    const cell = getTargetCellOrAlert();
    if (!cell) return;
    const table = cell.closest('table');
    const cells = getScopeCells(part, cell, table);
    clearCellSelection();
    setCellSelection(cells);
    cellAnchor = cells[0] || cell;
    document.getElementById('tbl-scope').value = 'selection';
    updateScopeLabels();
  }
  document.getElementById('tbl-sel-row').addEventListener('click', () => selectTablePart('row'));
  document.getElementById('tbl-sel-col').addEventListener('click', () => selectTablePart('column'));
  document.getElementById('tbl-sel-all').addEventListener('click', () => selectTablePart('table'));

  function updateScopeLabels() {
    const opt = document.querySelector('#tbl-scope option[value="selection"]');
    if (opt) opt.textContent = selectedCells.length ? `Selected cells (${selectedCells.length})` : 'Selected cells (none yet)';
  }

  // populate "Insert Table" design chooser
  (function () {
    const sel = document.getElementById('table-design');
    TABLE_PRESETS.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id; o.textContent = p.name;
      sel.appendChild(o);
    });
  })();

  let clearBgRequested = false;

  function getTargetCellOrAlert() {
    const cell = getActiveTableCell() || selectedCells[0] || activeTableCell;
    if (!cell || !pagesContainer.contains(cell)) {
      showToast('Click inside a table cell first');
      return null;
    }
    return cell;
  }

  document.getElementById('btn-table-style').addEventListener('click', () => {
    const cell = getTargetCellOrAlert();
    if (!cell) return;
    activeTableCell = cell;
    clearBgRequested = false;
    const tb = cell.closest('table');
    writeOptsToUi(getTableOpts(tb));
    document.getElementById('tbl-scope').value = selectedCells.length > 1 ? 'selection' : 'table';
    updateScopeLabels();
    renderDesignGallery();
    openModal('modal-table-style');
  });

  document.getElementById('tbl-bg-color').addEventListener('input', () => { clearBgRequested = false; });
  document.getElementById('tbl-bg-clear').addEventListener('click', () => {
    clearBgRequested = true;
    showToast('Background set to transparent (click Apply)');
  });

  document.querySelectorAll('[data-tbl-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.tblPreset;
      const top = document.getElementById('tbl-side-top');
      const right = document.getElementById('tbl-side-right');
      const bottom = document.getElementById('tbl-side-bottom');
      const left = document.getElementById('tbl-side-left');

      top.checked = p === 'all' || p === 'horizontal' || p === 'top' || p === 'outer';
      bottom.checked = p === 'all' || p === 'horizontal' || p === 'bottom' || p === 'outer';
      left.checked = p === 'all' || p === 'left' || p === 'outer';
      right.checked = p === 'all' || p === 'right' || p === 'outer';
      if (p === 'none') top.checked = right.checked = bottom.checked = left.checked = false;
      document.getElementById('btn-apply-table-style').dataset.presetMode = p;
    });
  });

  ['tbl-side-top', 'tbl-side-right', 'tbl-side-bottom', 'tbl-side-left'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      delete document.getElementById('btn-apply-table-style').dataset.presetMode;
    });
  });

  document.getElementById('btn-apply-table-style').addEventListener('click', (e) => {
    const cell = getTargetCellOrAlert();
    if (!cell) return;
    const table = cell.closest('table');
    if (!table) return;

    const scope = document.getElementById('tbl-scope').value;
    const bgColor = clearBgRequested ? 'transparent' : document.getElementById('tbl-bg-color').value;
    const bColor = document.getElementById('tbl-border-color').value;
    const bWidth = Math.max(0, Number(document.getElementById('tbl-border-width').value) || 0);
    const bStyle = document.getElementById('tbl-border-style').value;
    const borderVal = bWidth > 0 ? `${bWidth}px ${bStyle} ${bColor}` : 'none';

    const sTop = document.getElementById('tbl-side-top').checked;
    const sRight = document.getElementById('tbl-side-right').checked;
    const sBottom = document.getElementById('tbl-side-bottom').checked;
    const sLeft = document.getElementById('tbl-side-left').checked;
    const presetMode = e.currentTarget.dataset.presetMode || '';

    const cells = getScopeCells(scope, cell, table);
    const rIdxs = cells.map(c => c.parentElement.rowIndex);
    const cIdxs = cells.map(c => c.cellIndex);
    const minR = Math.min(...rIdxs), maxR = Math.max(...rIdxs);
    const minC = Math.min(...cIdxs), maxC = Math.max(...cIdxs);

    cells.forEach(c => {
      c.style.backgroundColor = bgColor;
      if (presetMode === 'outer') {
        const rIdx = c.parentElement.rowIndex;
        const cIdx = c.cellIndex;
        c.style.borderTop = rIdx === minR ? borderVal : 'none';
        c.style.borderBottom = rIdx === maxR ? borderVal : 'none';
        c.style.borderLeft = cIdx === minC ? borderVal : 'none';
        c.style.borderRight = cIdx === maxC ? borderVal : 'none';
      } else {
        c.style.borderTop = sTop ? borderVal : 'none';
        c.style.borderRight = sRight ? borderVal : 'none';
        c.style.borderBottom = sBottom ? borderVal : 'none';
        c.style.borderLeft = sLeft ? borderVal : 'none';
      }
    });

    scheduleSave();
    closeModal('modal-table-style');
    showToast('Table style updated');
  });

  document.getElementById('tbl-add-row').addEventListener('click', () => {
    const cell = getTargetCellOrAlert();
    if (!cell) return;
    const row = cell.parentElement;
    const newRow = row.parentElement.insertRow(row.rowIndex + 1);
    for (let i = 0; i < row.cells.length; i++) newRow.insertCell().innerHTML = '<br>';
    scheduleSave();
    showToast('Row added');
  });

  document.getElementById('tbl-del-row').addEventListener('click', () => {
    const cell = getTargetCellOrAlert();
    if (!cell) return;
    const table = cell.closest('table');
    if (table.rows.length <= 1) {
      table.remove();
      closeModal('modal-table-style');
    } else {
      cell.parentElement.remove();
    }
    scheduleSave();
    showToast('Row deleted');
  });

  document.getElementById('tbl-add-col').addEventListener('click', () => {
    const cell = getTargetCellOrAlert();
    if (!cell) return;
    const table = cell.closest('table');
    const colIdx = cell.cellIndex + 1;
    [...table.rows].forEach((r, idx) => {
      const el = document.createElement(idx === 0 && r.cells[0]?.tagName === 'TH' ? 'th' : 'td');
      el.innerHTML = '<br>';
      r.insertBefore(el, r.cells[colIdx] || null);
    });
    scheduleSave();
    showToast('Column added');
  });

  document.getElementById('tbl-del-col').addEventListener('click', () => {
    const cell = getTargetCellOrAlert();
    if (!cell) return;
    const table = cell.closest('table');
    const colIdx = cell.cellIndex;
    if (cell.parentElement.cells.length <= 1) {
      table.remove();
      closeModal('modal-table-style');
    } else {
      [...table.rows].forEach(r => { if (r.cells[colIdx]) r.deleteCell(colIdx); });
    }
    scheduleSave();
    showToast('Column deleted');
  });

  // Insert Link
  document.getElementById('btn-insert-link').addEventListener('click', () => {
    saveCurrentSelection();
    const sel = window.getSelection();
    document.getElementById('link-text').value = sel ? sel.toString() : '';
    document.getElementById('link-url').value = '';
    openModal('modal-link');
  });

  document.getElementById('btn-confirm-link').addEventListener('click', () => {
    const url = document.getElementById('link-url').value.trim();
    const text = document.getElementById('link-text').value.trim();
    if (!url) { showToast('Please enter a URL'); return; }
    restoreSelection();
    const safeUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
    if (text) execCmd('insertHTML', `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${text}</a>`);
    else execCmd('createLink', safeUrl);
    closeModal('modal-link');
  });

  // Find & Replace
  const findBar = document.getElementById('find-bar');
  const findInput = document.getElementById('find-input');
  const replaceInput = document.getElementById('replace-input');
  const findCount = document.getElementById('find-count');

  function toggleFindBar(show) {
    findBar.classList.toggle('hidden', !show);
    if (show) { findInput.focus(); updateFindCount(); }
  }

  function updateFindCount() {
    const q = findInput.value;
    if (!q) { findCount.textContent = '0 matches'; return; }
    const text = getAllPageEditors().map(e => e.innerText || '').join('\n');
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = text.match(new RegExp(escaped, 'gi'));
    const count = matches ? matches.length : 0;
    findCount.textContent = `${count} ${count === 1 ? 'match' : 'matches'}`;
  }

  document.getElementById('btn-find-toggle').addEventListener('click', () => toggleFindBar(findBar.classList.contains('hidden')));
  document.getElementById('find-close').addEventListener('click', () => toggleFindBar(false));
  findInput.addEventListener('input', updateFindCount);
  document.getElementById('find-next').addEventListener('click', () => { if (findInput.value) window.find(findInput.value, false, false, true); });
  document.getElementById('find-prev').addEventListener('click', () => { if (findInput.value) window.find(findInput.value, false, true, true); });

  document.getElementById('btn-replace-one').addEventListener('click', () => {
    const q = findInput.value;
    const rep = replaceInput.value;
    if (!q) return;
    const sel = window.getSelection();
    if (sel && sel.toString().toLowerCase() === q.toLowerCase()) {
      document.execCommand('insertText', false, rep);
      updateFindCount();
      scheduleSave();
    } else {
      window.find(q, false, false, true);
    }
  });

  document.getElementById('btn-replace-all').addEventListener('click', () => {
    const q = findInput.value;
    const rep = replaceInput.value;
    if (!q) return;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    let count = 0;
    getAllPageEditors().forEach(ed => {
      const walker = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        if (regex.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(regex, () => { count++; return rep; });
        }
      });
    });
    updateFindCount();
    scheduleSave();
    showToast(`Replaced ${count} occurrence${count === 1 ? '' : 's'}`);
  });

  // Documents Manager
  function docPreviewText(doc) {
    const tmp = document.createElement('div');
    tmp.innerHTML = (doc.pages || []).join(' ');
    return (tmp.textContent || '').replace(/\u200B/g, '').replace(/\s+/g, ' ').trim();
  }

  function openDocById(id) {
    saveNow();
    const doc = docs.find(d => d.id === id);
    if (!doc) return;
    activeDocId = doc.id;
    loadDocIntoEditor(doc);
    persistDocs();
    closeModal('modal-docs');
  }

  function renderDocsList() {
    const list = document.getElementById('docs-list');
    const q = (document.getElementById('docs-search').value || '').trim().toLowerCase();
    list.innerHTML = '';
    const sorted = [...docs].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const shown = sorted.filter(d => !q || d.title.toLowerCase().includes(q) || docPreviewText(d).toLowerCase().includes(q));
    if (shown.length === 0) {
      list.innerHTML = '<div class="muted-note">No documents match.</div>';
      return;
    }
    shown.forEach(doc => {
      const row = document.createElement('div');
      row.className = `doc-row ${doc.id === activeDocId ? 'active' : ''}`;
      const preview = docPreviewText(doc);
      const pages = (doc.pages || []).length;
      row.innerHTML = '<div class="doc-row-info"><strong></strong><span class="doc-row-prev"></span><small></small></div>' +
        '<button class="tb-btn doc-dup-btn" type="button" title="Duplicate document">⧉</button>' +
        '<button class="tb-btn doc-del-btn" type="button" title="Delete document">✕</button>';
      row.querySelector('strong').textContent = doc.title + (doc.id === activeDocId ? '  (open)' : '');
      row.querySelector('.doc-row-prev').textContent = preview.slice(0, 90) || 'Empty document';
      row.querySelector('small').textContent = `${new Date(doc.updatedAt).toLocaleString()} · ${pages} ${pages === 1 ? 'page' : 'pages'}`;
      row.querySelector('.doc-row-info').addEventListener('click', () => openDocById(doc.id));
      row.querySelector('.doc-dup-btn').addEventListener('click', () => {
        saveNow();
        const copy = JSON.parse(JSON.stringify(doc));
        copy.id = 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        copy.title = doc.title + ' (copy)';
        copy.updatedAt = Date.now();
        docs.unshift(copy);
        persistDocs();
        renderDocsList();
        showToast('Duplicated document');
      });
      row.querySelector('.doc-del-btn').addEventListener('click', () => {
        if (docs.length === 1) { showToast('Cannot delete the only document'); return; }
        if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
        docs = docs.filter(d => d.id !== doc.id);
        if (activeDocId === doc.id) {
          activeDocId = docs[0].id;
          loadDocIntoEditor(docs[0]);
        }
        persistDocs();
        renderDocsList();
      });
      list.appendChild(row);
    });
  }

  function createNewBlankDoc() {
    saveNow();
    const doc = createDefaultDoc('Untitled Document', ['<p><br></p>']);
    docs.unshift(doc);
    activeDocId = doc.id;
    loadDocIntoEditor(doc);
    persistDocs();
    closeModal('modal-docs');
    if (activeEditor) activeEditor.focus();
  }

  function saveCopy() {
    saveNow();
    const cur = getActiveDoc();
    const name = window.prompt('Save a copy as:', cur.title + ' (copy)');
    if (!name) return;
    const copy = JSON.parse(JSON.stringify(cur));
    copy.id = 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    copy.title = name.trim() || cur.title + ' (copy)';
    copy.updatedAt = Date.now();
    docs.unshift(copy);
    activeDocId = copy.id;
    loadDocIntoEditor(copy);
    persistDocs();
    renderDocsList();
    showToast(`Saved copy "${copy.title}"`);
  }

  function manualSave() {
    const ok = saveNow();
    const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (ok) {
      saveStatus.textContent = `Saved ${t}`;
      showToast('Document saved to this browser');
    } else {
      showToast('Could not save: browser storage is full or blocked');
    }
  }

  document.getElementById('btn-save-doc').addEventListener('click', manualSave);
  document.getElementById('btn-docs-list').addEventListener('click', () => { renderDocsList(); openModal('modal-docs'); });
  document.getElementById('btn-docs-copy').addEventListener('click', saveCopy);
  document.getElementById('docs-search').addEventListener('input', renderDocsList);

  document.getElementById('btn-docs').addEventListener('click', () => { renderDocsList(); openModal('modal-docs'); });
  document.getElementById('btn-new-doc').addEventListener('click', createNewBlankDoc);
  document.getElementById('btn-docs-new').addEventListener('click', createNewBlankDoc);

  // Open local file
  document.getElementById('file-open-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '');
      const title = file.name.replace(/\.[^.]+$/, '');
      let html = '';
      if (file.name.endsWith('.html') || file.name.endsWith('.htm')) {
        const parsed = new DOMParser().parseFromString(raw, 'text/html');
        html = parsed.body ? parsed.body.innerHTML : raw;
      } else {
        html = raw.split(/\r?\n/).map(line => `<p>${line ? line.replace(/</g, '&lt;') : '<br>'}</p>`).join('');
      }
      const doc = createDefaultDoc(title, [html]);
      docs.unshift(doc);
      activeDocId = doc.id;
      loadDocIntoEditor(doc);
      persistDocs();
      showToast(`Opened "${file.name}"`);
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  // Export Menu, Mobile More Menu & Exporters
  const exportBtn = document.getElementById('btn-export-menu');
  const exportDropdown = document.getElementById('export-dropdown');
  const moreBtn = document.getElementById('btn-more-menu');
  const moreDropdown = document.getElementById('more-dropdown');

  function syncMoreMenuLabels() {
    const hf = document.getElementById('toggle-hf');
    const guides = document.getElementById('toggle-guides');
    const hfState = document.getElementById('more-hf-state');
    const guidesState = document.getElementById('more-guides-state');
    const themeLbl = document.getElementById('more-theme-label');
    if (hfState && hf) hfState.textContent = hf.checked ? 'Visible' : 'Hidden';
    if (guidesState && guides) guidesState.textContent = guides.checked ? 'Visible' : 'Hidden';
    if (themeLbl) themeLbl.textContent = document.body.dataset.theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }

  function closeMenus() {
    exportDropdown.classList.add('hidden');
    if (moreDropdown) moreDropdown.classList.add('hidden');
    if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
    const sm = document.getElementById('shape-menu');
    if (sm) sm.classList.add('hidden');
  }

  exportBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = exportDropdown.classList.contains('hidden');
    closeMenus();
    if (opening) exportDropdown.classList.remove('hidden');
  });

  if (moreBtn && moreDropdown) {
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const opening = moreDropdown.classList.contains('hidden');
      closeMenus();
      if (opening) {
        syncMoreMenuLabels();
        moreDropdown.classList.remove('hidden');
        moreBtn.setAttribute('aria-expanded', 'true');
      }
    });

    moreDropdown.addEventListener('click', (e) => {
      e.stopPropagation();
      const trig = e.target.closest('[data-more-trigger]');
      if (trig) {
        const targetId = trig.dataset.moreTrigger;
        closeMenus();
        const targetEl = document.getElementById(targetId);
        if (targetEl) targetEl.click();
        return;
      }
      if (e.target.closest('#more-toggle-hf')) {
        const hf = document.getElementById('toggle-hf');
        if (hf) { hf.checked = !hf.checked; hf.dispatchEvent(new Event('change')); }
        syncMoreMenuLabels();
        closeMenus();
        return;
      }
      if (e.target.closest('#more-toggle-guides')) {
        const g = document.getElementById('toggle-guides');
        if (g) { g.checked = !g.checked; g.dispatchEvent(new Event('change')); }
        syncMoreMenuLabels();
        closeMenus();
      }
    });
  }

  document.addEventListener('click', closeMenus);

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function safeFilename(ext) {
    const base = (docTitleInput.value.trim() || 'document').replace(/[^a-z0-9_\-\s]/gi, '_');
    return `${base}.${ext}`;
  }

  document.getElementById('exp-pdf-print').addEventListener('click', () => {
    exportDropdown.classList.add('hidden');
    window.print();
  });

  function parseCssColor(col) {
    if (!col || col === 'transparent' || col === 'none') return null;
    const s = String(col).trim();
    if (s.startsWith('#')) {
      let h = s.slice(1);
      if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
      if (h.length !== 6 && h.length !== 8) return null;
      const n = parseInt(h.slice(0, 6), 16);
      if (Number.isNaN(n)) return null;
      const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
      if (a <= 0.01) return null;
      const r = (n >> 16) & 255;
      const g = (n >> 8) & 255;
      const b = n & 255;
      return {
        r: Math.round(r * a + 255 * (1 - a)),
        g: Math.round(g * a + 255 * (1 - a)),
        b: Math.round(b * a + 255 * (1 - a)),
        a
      };
    }
    const m = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)/i);
    if (m) {
      const a = m[4] !== undefined ? Number(m[4]) : 1;
      if (a <= 0.01) return null;
      const r = Math.max(0, Math.min(255, Number(m[1])));
      const g = Math.max(0, Math.min(255, Number(m[2])));
      const b = Math.max(0, Math.min(255, Number(m[3])));
      return {
        r: Math.round(r * a + 255 * (1 - a)),
        g: Math.round(g * a + 255 * (1 - a)),
        b: Math.round(b * a + 255 * (1 - a)),
        a
      };
    }
    return null;
  }

  function mapCssFontToPdf(fontFamily) {
    const f = String(fontFamily || '').toLowerCase();
    if (/(mono|courier|cousine|fira code|jetbrains|consolas|menlo|source code)/i.test(f)) return 'courier';
    if (/(times|tinos|georgia|gelasio|garamond|cormorant|lora|merriweather|playfair|baskerville|crimson|caveat|dancing script|cursive)/i.test(f) ||
        (/\bserif\b/i.test(f) && !/sans-serif/i.test(f))) {
      return 'times';
    }
    return 'helvetica';
  }

  // ---- Embedded fonts for the vector PDF export ---------------------------
  // jsPDF only ships the 14 standard PDF fonts, so anything else (Courier New ->
  // Cousine, Fira Code, JetBrains Mono, ...) has to be embedded. jsPDF can embed
  // TrueType but not woff2, so every bundled woff2 in fonts/ has a .ttf twin in
  // fonts/pdf/ (generated by scripts/build-pdf-fonts.py) that is fetched on export.
  const PDF_BUNDLED_FAMILIES = new Set([
    'arimo', 'bebas-neue', 'carlito', 'caveat', 'cormorant-garamond', 'cousine', 'crimson-text',
    'dancing-script', 'eb-garamond', 'fira-code', 'gelasio', 'inter', 'jetbrains-mono', 'lato',
    'libre-baskerville', 'lora', 'merriweather', 'montserrat', 'nunito', 'open-sans', 'oswald',
    'playfair-display', 'poppins', 'roboto', 'source-sans-3', 'tinos'
  ]);
  // Same lookalikes the editor falls back to (see the font dropdown in index.html).
  const PDF_FAMILY_ALIASES = {
    'arial': 'arimo', 'helvetica': 'arimo',
    'calibri': 'carlito',
    'courier new': 'cousine', 'courier': 'cousine',
    'times new roman': 'tinos', 'times': 'tinos',
    'georgia': 'gelasio',
    'garamond': 'eb-garamond'
  };
  const PDF_GENERIC_FAMILIES = new Set([
    'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
    'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong'
  ]);
  const pdfFontFileCache = new Map();   // url -> Promise<base64 | null>
  let pdfEmbeddedFaces = new Set();     // "regName|style" registered in the PDF being built
  let pdfFontIssues = new Set();        // font names that had to fall back to a standard font

  function pdfStyleFromComputed(cs) {
    const isBold = (parseFloat(cs.fontWeight) || 400) >= 600 || cs.fontWeight === 'bold';
    const isItalic = cs.fontStyle === 'italic' || cs.fontStyle === 'oblique';
    return isBold && isItalic ? 'bolditalic' : isBold ? 'bold' : isItalic ? 'italic' : 'normal';
  }

  function splitFontStack(stack) {
    const out = [];
    String(stack || '').replace(/"([^"]+)"|'([^']+)'|([^,]+)/g, (_, a, b, c) => {
      const name = (a || b || c || '').trim();
      if (name) out.push(name);
      return '';
    });
    return out;
  }

  function pdfRegName(src) {
    return 'bw-' + src.id.replace(/[^a-z0-9]+/gi, '-');
  }

  // First family in a CSS font stack that we can embed, or null to use a standard PDF font.
  function resolvePdfFontSource(stack) {
    for (const name of splitFontStack(stack)) {
      const lower = name.toLowerCase();
      if (PDF_GENERIC_FAMILIES.has(lower)) break;
      const user = savedLocalFonts.find(f => String(f.name).toLowerCase() === lower);
      if (user) return { id: 'u:' + lower, kind: 'user', rec: user, name };
      const slug = PDF_FAMILY_ALIASES[lower] || lower.replace(/\s+/g, '-');
      if (PDF_BUNDLED_FAMILIES.has(slug)) return { id: 'b:' + slug, kind: 'bundled', slug, name };
    }
    return null;
  }

  // Registered jsPDF family for this text, or the closest standard PDF font.
  function resolvePdfFamily(stack, style) {
    const src = resolvePdfFontSource(stack);
    if (src) {
      const reg = pdfRegName(src);
      if (pdfEmbeddedFaces.has(`${reg}|${style}`)) return reg;
    }
    return mapCssFontToPdf(stack);
  }

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }

  function fetchPdfFontBase64(url) {
    if (!pdfFontFileCache.has(url)) {
      pdfFontFileCache.set(url, fetch(url)
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .then(b => (b ? arrayBufferToBase64(b) : null))
        .catch(() => null)
        .then(v => { if (!v) pdfFontFileCache.delete(url); return v; }));
    }
    return pdfFontFileCache.get(url);
  }

  // Preferred file first, then the nearest variant the family actually ships.
  function bundledPdfFontUrls(slug, bold, italic) {
    const wanted = [[bold ? '700' : '400', italic ? 'italic' : 'normal']];
    if (italic) wanted.push([bold ? '700' : '400', 'normal']);
    if (bold) wanted.push(['400', italic ? 'italic' : 'normal']);
    wanted.push(['400', 'normal']);
    const seen = new Set();
    return wanted
      .map(([w, s]) => `fonts/pdf/${slug}-latin-${w}-${s}.ttf`)
      .filter(u => (seen.has(u) ? false : (seen.add(u), true)));
  }

  function isTrueTypeBuffer(buf) {
    if (!(buf instanceof ArrayBuffer) || buf.byteLength < 12) return false;
    const tag = new DataView(buf).getUint32(0);
    return tag === 0x00010000 || tag === 0x74727565; // 0x00010000 or 'true'; woff2 / CFF (.otf) can't be embedded
  }

  function pickUserFontBuffer(rec, bold, italic) {
    let best = null;
    let bestScore = -1;
    for (const e of (rec.buffers || [])) {
      const buf = e && e.buf ? e.buf : e;
      if (!isTrueTypeBuffer(buf)) continue;
      const eBold = (Number(e && e.weight) || 400) >= 600;
      const eItalic = (e && e.style) === 'italic';
      const score = (eBold === bold ? 2 : 0) + (eItalic === italic ? 1 : 0);
      if (score > bestScore) { best = buf; bestScore = score; }
    }
    return best;
  }

  // Every (font, style) combination the document actually draws, so only those get embedded.
  function collectPdfFontNeeds(root) {
    const needs = new Map();
    const srcByStack = new Map();
    const seenEls = new Set();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || seenEls.has(el) || !n.nodeValue || !n.nodeValue.trim()) continue;
      seenEls.add(el);
      const cs = getComputedStyle(el);
      if (!srcByStack.has(cs.fontFamily)) srcByStack.set(cs.fontFamily, resolvePdfFontSource(cs.fontFamily));
      const src = srcByStack.get(cs.fontFamily);
      if (!src) {
        const first = splitFontStack(cs.fontFamily)[0];
        if (first && !PDF_GENERIC_FAMILIES.has(first.toLowerCase())) pdfFontIssues.add(first);
        continue;
      }
      const style = pdfStyleFromComputed(cs);
      // 'normal' is also needed for list markers, which are always drawn regular.
      for (const st of new Set([style, 'normal'])) needs.set(`${src.id}|${st}`, { src, style: st });
    }
    return needs;
  }

  async function embedPdfFonts(pdf, root) {
    pdfEmbeddedFaces = new Set();
    pdfFontIssues = new Set();
    const needs = [...collectPdfFontNeeds(root).values()];
    const loaded = await Promise.all(needs.map(async ({ src, style }) => {
      const bold = style === 'bold' || style === 'bolditalic';
      const italic = style === 'italic' || style === 'bolditalic';
      let b64 = null;
      if (src.kind === 'bundled') {
        for (const url of bundledPdfFontUrls(src.slug, bold, italic)) {
          b64 = await fetchPdfFontBase64(url);
          if (b64) break;
        }
      } else {
        const buf = pickUserFontBuffer(src.rec, bold, italic);
        b64 = buf ? arrayBufferToBase64(buf) : null;
      }
      return { src, style, b64 };
    }));
    for (const { src, style, b64 } of loaded) {
      if (!b64) { pdfFontIssues.add(src.name); continue; }
      const reg = pdfRegName(src);
      const file = `${reg}-${style}.ttf`;
      try {
        pdf.addFileToVFS(file, b64);
        pdf.addFont(file, reg, style);
        pdfEmbeddedFaces.add(`${reg}|${style}`);
      } catch (err) {
        console.warn('Could not embed font in PDF:', src.name, err);
        pdfFontIssues.add(src.name);
      }
    }
  }

  function sanitizePdfText(str) {
    return String(str || '')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/\u00A0/g, ' ')
      .replace(/\u2192/g, '->')
      .replace(/\u2190/g, '<-')
      .replace(/\u2194/g, '<->')
      .replace(/\u21D2/g, '=>')
      .replace(/[\u2713\u2714]/g, '*');
  }

  function formatOrderedMarker(index, styleType) {
    const n = Math.max(1, index);
    if (styleType === 'lower-alpha' || styleType === 'lower-latin') {
      return `${String.fromCharCode(97 + ((n - 1) % 26))}.`;
    }
    if (styleType === 'upper-alpha' || styleType === 'upper-latin') {
      return `${String.fromCharCode(65 + ((n - 1) % 26))}.`;
    }
    if (styleType === 'lower-roman' || styleType === 'upper-roman') {
      const vals = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
      let rem = n, out = '';
      for (const [v, sym] of vals) { while (rem >= v) { out += sym; rem -= v; } }
      return `${styleType === 'lower-roman' ? out.toLowerCase() : out}.`;
    }
    return `${n}.`;
  }

  function getValidClientRects(range) {
    return [...range.getClientRects()].filter(r => r.width > 0.05 && r.height > 0.5);
  }

  function splitTextNodeByVisualLine(node) {
    const len = node.nodeValue ? node.nodeValue.length : 0;
    if (!len) return [];
    const range = document.createRange();
    range.selectNodeContents(node);
    const fullRects = getValidClientRects(range);
    if (!fullRects.length) return [];

    const mergeLineRect = (rects) => ({
      left: Math.min(...rects.map(r => r.left)),
      top: Math.min(...rects.map(r => r.top)),
      right: Math.max(...rects.map(r => r.right)),
      bottom: Math.max(...rects.map(r => r.bottom)),
      get width() { return this.right - this.left; },
      get height() { return this.bottom - this.top; }
    });

    const allSameLine = fullRects.every(r => Math.abs(r.top - fullRects[0].top) <= 3);
    if (allSameLine) {
      return [{ text: node.nodeValue, rect: mergeLineRect(fullRects) }];
    }

    const slices = [];
    let pos = 0;
    while (pos < len) {
      range.setStart(node, pos);
      range.setEnd(node, len);
      const remRects = getValidClientRects(range);
      if (!remRects.length) break;
      const lineTop = remRects[0].top;
      if (remRects.every(r => Math.abs(r.top - lineTop) <= 3)) {
        slices.push({ text: node.nodeValue.slice(pos), rect: mergeLineRect(remRects) });
        break;
      }

      let lo = pos + 1;
      let hi = len;
      let best = pos + 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        range.setStart(node, pos);
        range.setEnd(node, mid);
        const subRects = getValidClientRects(range);
        if (!subRects.length) {
          best = mid;
          lo = mid + 1;
        } else if (subRects.every(r => Math.abs(r.top - subRects[0].top) <= 3)) {
          best = mid;
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }

      range.setStart(node, pos);
      range.setEnd(node, best);
      const chosenRects = getValidClientRects(range);
      if (chosenRects.length) {
        slices.push({ text: node.nodeValue.slice(pos, best), rect: mergeLineRect(chosenRects) });
      }
      pos = best;
    }
    return slices;
  }

  function renderDomContainerVectorPdf(pdf, container, sheetRect, pxToPt, pyToPt) {
    if (!container) return;

    const toPtRect = (r) => ({
      x: (r.left - sheetRect.left) * pxToPt,
      y: (r.top - sheetRect.top) * pyToPt,
      w: r.width * pxToPt,
      h: r.height * pyToPt
    });

    // 1. Block decorations: blockquotes, pre code blocks, horizontal rules
    container.querySelectorAll('blockquote, pre, hr').forEach(el => {
      if (el.closest('.no-print')) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const box = toPtRect(el.getBoundingClientRect());
      if (box.w <= 0 || box.h <= 0) return;

      if (el.tagName === 'HR') {
        const col = parseCssColor(cs.borderTopColor) || { r: 203, g: 213, b: 225 };
        pdf.setDrawColor(col.r, col.g, col.b);
        pdf.setLineWidth(Math.max(0.75, (parseFloat(cs.borderTopWidth) || 1) * pyToPt));
        const midY = box.y + box.h / 2;
        pdf.line(box.x, midY, box.x + box.w, midY);
        return;
      }

      const bg = parseCssColor(cs.backgroundColor);
      if (bg) {
        pdf.setFillColor(bg.r, bg.g, bg.b);
        if (el.tagName === 'PRE') pdf.roundedRect(box.x, box.y, box.w, box.h, 4.5, 4.5, 'F');
        else pdf.rect(box.x, box.y, box.w, box.h, 'F');
      }
      const blw = parseFloat(cs.borderLeftWidth) || 0;
      const blc = parseCssColor(cs.borderLeftColor);
      if (blw > 0 && cs.borderLeftStyle !== 'none' && blc) {
        pdf.setFillColor(blc.r, blc.g, blc.b);
        pdf.rect(box.x, box.y, blw * pxToPt, box.h, 'F');
      }
    });

    // 2. Tables: cell backgrounds & per-side vector borders
    container.querySelectorAll('table').forEach(table => {
      if (table.closest('.no-print')) return;
      const cells = [...table.querySelectorAll('td, th')];
      cells.forEach(cell => {
        const cs = getComputedStyle(cell);
        if (cs.display === 'none') return;
        const box = toPtRect(cell.getBoundingClientRect());
        if (box.w <= 0 || box.h <= 0) return;
        const bg = parseCssColor(cs.backgroundColor);
        if (bg) {
          pdf.setFillColor(bg.r, bg.g, bg.b);
          pdf.rect(box.x, box.y, box.w, box.h, 'F');
        }
      });
      pdf.setLineCap('square');
      cells.forEach(cell => {
        const cs = getComputedStyle(cell);
        if (cs.display === 'none') return;
        const box = toPtRect(cell.getBoundingClientRect());
        if (box.w <= 0 || box.h <= 0) return;

        const sides = [
          ['Top', box.x, box.y, box.x + box.w, box.y],
          ['Right', box.x + box.w, box.y, box.x + box.w, box.y + box.h],
          ['Bottom', box.x, box.y + box.h, box.x + box.w, box.y + box.h],
          ['Left', box.x, box.y, box.x, box.y + box.h]
        ];
        sides.forEach(([side, x1, y1, x2, y2]) => {
          const bStyle = cs[`border${side}Style`];
          const bWidth = parseFloat(cs[`border${side}Width`]) || 0;
          const bColor = parseCssColor(cs[`border${side}Color`]);
          if (bStyle && bStyle !== 'none' && bWidth > 0 && bColor) {
            pdf.setDrawColor(bColor.r, bColor.g, bColor.b);
            pdf.setLineWidth(Math.max(0.5, bWidth * pxToPt));
            pdf.line(x1, y1, x2, y2);
          }
        });
      });
      pdf.setLineCap('butt');
    });

    // 3. Embedded images at native resolution
    container.querySelectorAll('img').forEach(img => {
      if (img.closest('.no-print') || !img.complete || !img.naturalWidth) return;
      const box = toPtRect(img.getBoundingClientRect());
      if (box.w <= 0 || box.h <= 0) return;
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const dataUrl = c.toDataURL('image/png');
        pdf.addImage(dataUrl, 'PNG', box.x, box.y, box.w, box.h, undefined, 'FAST');
      } catch {
        try {
          pdf.addImage(img, 'PNG', box.x, box.y, box.w, box.h);
        } catch { /* skip tainted cross-origin image */ }
      }
    });

    // 4. Collect styled text segments split by visual line
    const blockSelector = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, td, th, div';
    const segments = [];
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.nodeValue || !node.nodeValue.replace(/[\u200B-\u200D\uFEFF]/g, '')) continue;
      const parent = node.parentElement;
      if (!parent || parent.closest('.no-print, script, style')) continue;
      const cs = getComputedStyle(parent);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;

      let blockEl = parent.closest(blockSelector);
      if (!blockEl || !container.contains(blockEl)) blockEl = container;

      const isPre = Boolean(parent.closest('pre')) || cs.whiteSpace.startsWith('pre');
      let underline = false;
      let strike = false;
      let isSup = false;
      let isSub = false;
      let linkHref = null;
      let bgHighlight = null;

      let anc = parent;
      while (anc && anc !== container) {
        const acs = anc === parent ? cs : getComputedStyle(anc);
        const deco = acs.textDecorationLine || acs.textDecoration || '';
        if (deco.includes('underline')) underline = true;
        if (deco.includes('line-through')) strike = true;
        if (anc.tagName === 'U') underline = true;
        if (anc.tagName === 'S' || anc.tagName === 'STRIKE' || anc.tagName === 'DEL') strike = true;
        if (anc.tagName === 'SUP' || acs.verticalAlign === 'super') isSup = true;
        if (anc.tagName === 'SUB' || acs.verticalAlign === 'sub') isSub = true;
        if (anc.tagName === 'A' && anc.getAttribute('href') && !linkHref) linkHref = anc.href;
        if (!bgHighlight && anc !== blockEl && !/^(TD|TH|BLOCKQUOTE|PRE|TABLE|TR|UL|OL|LI)$/.test(anc.tagName)) {
          const hcol = parseCssColor(acs.backgroundColor);
          if (hcol) bgHighlight = hcol;
        }
        if (anc === blockEl) break;
        anc = anc.parentElement;
      }

      const fontSizePt = Math.max(4, (parseFloat(cs.fontSize) || 16) * pyToPt);
      const pdfStyle = pdfStyleFromComputed(cs);
      const pdfFamily = resolvePdfFamily(cs.fontFamily, pdfStyle);
      const textColor = parseCssColor(cs.color) || { r: 17, g: 24, b: 39 };

      const slices = splitTextNodeByVisualLine(node);
      slices.forEach(s => {
        let txt = s.text;
        txt = isPre ? txt.replace(/\r?\n/g, '') : txt.replace(/\r?\n/g, ' ');
        txt = sanitizePdfText(txt);
        if (!txt) return;
        segments.push({
          text: txt,
          rect: s.rect,
          blockEl,
          isPre,
          pdfFamily,
          pdfStyle,
          fontSizePt,
          textColor,
          underline,
          strike,
          isSup,
          isSub,
          linkHref,
          bgHighlight
        });
      });
    }

    // 5. Group segments into visual lines per blockEl
    const lines = [];
    segments.forEach(seg => {
      const segMidY = (seg.rect.top + seg.rect.bottom) / 2;
      let target = null;
      for (let i = lines.length - 1; i >= 0; i--) {
        const l = lines[i];
        if (l.blockEl !== seg.blockEl) continue;
        const tol = Math.max(4, l.refHeight * 0.55);
        if (Math.abs(segMidY - l.refMidY) <= tol) {
          target = l;
          break;
        }
      }
      if (!target) {
        target = {
          blockEl: seg.blockEl,
          refMidY: segMidY,
          refHeight: seg.rect.height,
          segs: []
        };
        lines.push(target);
      }
      target.segs.push(seg);
      if (!seg.isSup && !seg.isSub && seg.rect.height > target.refHeight) {
        target.refHeight = seg.rect.height;
        target.refMidY = segMidY;
      }
    });

    // Track last line per blockEl (for justify alignment)
    const lastLineOfBlock = new Map();
    lines.forEach((l, idx) => lastLineOfBlock.set(l.blockEl, idx));

    // 6. List markers (UL bullets / OL numbers)
    container.querySelectorAll('li').forEach(li => {
      if (li.closest('.no-print')) return;
      const listEl = li.parentElement;
      if (!listEl || (listEl.tagName !== 'UL' && listEl.tagName !== 'OL')) return;
      const cs = getComputedStyle(li);
      if (cs.display === 'none' || cs.listStyleType === 'none') return;

      const liRect = li.getBoundingClientRect();
      if (liRect.width <= 0 || liRect.height <= 0) return;

      // Find first line belonging directly to this li (or inside its first inline text)
      let firstLine = lines.find(l => l.blockEl === li);
      if (!firstLine) {
        firstLine = lines.find(l => li.contains(l.blockEl) && l.blockEl.closest('li') === li);
      }

      const fontSizePt = firstLine ? firstLine.segs[0].fontSizePt : (parseFloat(cs.fontSize) || 16) * pyToPt;
      const liLeftPt = (liRect.left - sheetRect.left) * pxToPt;
      const firstLineTopPt = firstLine
        ? (Math.min(...firstLine.segs.map(s => s.rect.top)) - sheetRect.top) * pyToPt
        : (liRect.top - sheetRect.top) * pyToPt;
      const firstLineH = firstLine
        ? (Math.max(...firstLine.segs.map(s => s.rect.height)) * pyToPt)
        : fontSizePt * 1.15;
      const baselineY = firstLineTopPt + firstLineH * 0.80;
      const color = parseCssColor(cs.color) || { r: 17, g: 24, b: 39 };

      if (listEl.tagName === 'UL') {
        let depth = 0;
        let p = listEl.parentElement;
        while (p && container.contains(p)) {
          if (p.tagName === 'UL' || p.tagName === 'OL') depth++;
          p = p.parentElement;
        }
        const bx = liLeftPt - 9;
        const by = baselineY - fontSizePt * 0.30;
        const br = Math.max(1.6, Math.min(2.6, fontSizePt * 0.16));
        pdf.setFillColor(color.r, color.g, color.b);
        pdf.setDrawColor(color.r, color.g, color.b);
        pdf.setLineWidth(0.75);
        if (depth % 3 === 0) pdf.circle(bx, by, br, 'F');
        else if (depth % 3 === 1) pdf.circle(bx, by, br, 'S');
        else pdf.rect(bx - br, by - br, br * 2, br * 2, 'F');
      } else {
        const items = [...listEl.children].filter(c => c.tagName === 'LI');
        const baseStart = Number.isFinite(Number(listEl.getAttribute('start'))) && listEl.getAttribute('start') !== null
          ? Number(listEl.getAttribute('start'))
          : 1;
        let num = baseStart;
        for (const item of items) {
          const valAttr = item.getAttribute('value');
          if (valAttr !== null && Number.isFinite(Number(valAttr))) num = Number(valAttr);
          if (item === li) break;
          num++;
        }
        const marker = formatOrderedMarker(num, cs.listStyleType);
        pdf.setFont(resolvePdfFamily(cs.fontFamily, 'normal'), 'normal');
        pdf.setFontSize(fontSizePt);
        pdf.setTextColor(color.r, color.g, color.b);
        const mw = pdf.getTextWidth(marker);
        pdf.text(marker, liLeftPt - 5 - mw, baselineY);
      }
    });

    // 7. Render grouped text lines
    const seenBlocks = new Set();
    lines.forEach((line, lineIdx) => {
      line.segs.sort((a, b) => a.rect.left - b.rect.left);
      const isFirstInBlock = !seenBlocks.has(line.blockEl);
      seenBlocks.add(line.blockEl);

      // Trim soft wrap leading/trailing space
      if (!isFirstInBlock && line.segs.length && !line.segs[0].isPre) {
        line.segs[0].text = line.segs[0].text.replace(/^\s+/, '');
      }
      if (line.segs.length && !line.segs[line.segs.length - 1].isPre) {
        const last = line.segs[line.segs.length - 1];
        if (lineIdx !== lastLineOfBlock.get(line.blockEl)) {
          last.text = last.text.replace(/\s+$/, '');
        }
      }
      const activeSegs = line.segs.filter(s => s.text.length > 0);
      if (!activeSegs.length) return;

      // Measure PDF width of each segment
      let totalPdfW = 0;
      let totalChars = 0;
      let spaceCount = 0;
      activeSegs.forEach(seg => {
        pdf.setFont(seg.pdfFamily, seg.pdfStyle);
        pdf.setFontSize(seg.fontSizePt);
        seg.pdfW = pdf.getTextWidth(seg.text);
        totalPdfW += seg.pdfW;
        totalChars += seg.text.length;
        const sp = seg.text.match(/ /g);
        if (sp) spaceCount += sp.length;
      });

      const firstRect = activeSegs[0].rect;
      const lastRect = activeSegs[activeSegs.length - 1].rect;
      const lineLeftPt = (firstRect.left - sheetRect.left) * pxToPt;
      const lineRightPt = (lastRect.right - sheetRect.left) * pxToPt;
      const lineBoxWidthPt = Math.max(1, lineRightPt - lineLeftPt);

      const blockCs = getComputedStyle(line.blockEl);
      const align = (blockCs.textAlign || 'left').toLowerCase();
      const blockRect = line.blockEl.getBoundingClientRect();
      const blockInnerLeftPt = (blockRect.left + (parseFloat(blockCs.paddingLeft) || 0) - sheetRect.left) * pxToPt;
      const blockInnerRightPt = (blockRect.right - (parseFloat(blockCs.paddingRight) || 0) - sheetRect.left) * pxToPt;

      let startX = lineLeftPt;
      if (align === 'center') {
        startX = ((lineLeftPt + lineRightPt) / 2) - totalPdfW / 2;
      } else if (align === 'right' || align === 'end') {
        startX = lineRightPt - totalPdfW;
      }

      // Compute baseline from non-sup/sub segments if available
      const baseSegs = activeSegs.filter(s => !s.isSup && !s.isSub);
      const refSegs = baseSegs.length ? baseSegs : activeSegs;
      const refTopPt = (Math.min(...refSegs.map(s => s.rect.top)) - sheetRect.top) * pyToPt;
      const refHPt = Math.max(...refSegs.map(s => s.rect.height)) * pyToPt;
      const mainFontPt = Math.max(...refSegs.map(s => s.fontSizePt));
      const mainBaselineY = refTopPt + refHPt * 0.80;

      // Prevent horizontal overflow in cells/textboxes when PDF core font is slightly wider
      let charSpace = 0;
      const availW = Math.max(10, blockInnerRightPt - Math.max(blockInnerLeftPt, startX));
      if (align !== 'center' && align !== 'right' && totalPdfW > availW + 1 && totalChars > 1) {
        charSpace = Math.max(-0.45, (availW - totalPdfW) / totalChars);
      }

      const isJustified = align === 'justify' && lineIdx !== lastLineOfBlock.get(line.blockEl) && spaceCount > 0 && totalPdfW < lineBoxWidthPt * 0.99 && totalPdfW > lineBoxWidthPt * 0.45;
      const extraPerSpace = isJustified ? (lineBoxWidthPt - totalPdfW) / spaceCount : 0;

      let curX = startX;
      activeSegs.forEach(seg => {
        pdf.setFont(seg.pdfFamily, seg.pdfStyle);
        pdf.setFontSize(seg.fontSizePt);

        let drawY = mainBaselineY;
        if (seg.isSup) drawY = mainBaselineY - mainFontPt * 0.30;
        else if (seg.isSub) drawY = mainBaselineY + mainFontPt * 0.16;

        const segTopPt = (seg.rect.top - sheetRect.top) * pyToPt;
        const segHPt = seg.rect.height * pyToPt;
        const segW = Math.max(0, seg.pdfW + charSpace * seg.text.length + (isJustified ? ((seg.text.match(/ /g) || []).length * extraPerSpace) : 0));

        if (seg.bgHighlight) {
          pdf.setFillColor(seg.bgHighlight.r, seg.bgHighlight.g, seg.bgHighlight.b);
          pdf.rect(curX, segTopPt, segW, segHPt, 'F');
        }

        pdf.setTextColor(seg.textColor.r, seg.textColor.g, seg.textColor.b);
        if (isJustified && seg.text.includes(' ')) {
          const parts = seg.text.split(/( )/);
          let wx = curX;
          parts.forEach(part => {
            if (part === ' ') {
              wx += pdf.getTextWidth(' ') + extraPerSpace;
            } else if (part.length) {
              pdf.text(part, wx, drawY, charSpace ? { charSpace } : undefined);
              wx += pdf.getTextWidth(part) + charSpace * part.length;
            }
          });
        } else {
          pdf.text(seg.text, curX, drawY, charSpace ? { charSpace } : undefined);
        }

        if (seg.underline) {
          pdf.setDrawColor(seg.textColor.r, seg.textColor.g, seg.textColor.b);
          pdf.setLineWidth(Math.max(0.5, seg.fontSizePt * 0.06));
          const uy = drawY + seg.fontSizePt * 0.12;
          pdf.line(curX, uy, curX + segW, uy);
        }
        if (seg.strike) {
          pdf.setDrawColor(seg.textColor.r, seg.textColor.g, seg.textColor.b);
          pdf.setLineWidth(Math.max(0.5, seg.fontSizePt * 0.06));
          const sy = drawY - seg.fontSizePt * 0.28;
          pdf.line(curX, sy, curX + segW, sy);
        }
        if (seg.linkHref) {
          pdf.link(curX, segTopPt, segW, segHPt, { url: seg.linkHref });
        }

        curX += segW;
      });
    });
  }

  function polyVerticesPt(n, x, y, w, h, rot = -Math.PI / 2, inner = 0) {
    const pts = [];
    const cx = x + w / 2;
    const cy = y + h / 2;
    const steps = inner ? n * 2 : n;
    for (let i = 0; i < steps; i++) {
      const r = inner && i % 2 ? inner : 1;
      const ang = rot + (i * 2 * Math.PI) / steps;
      pts.push([cx + Math.cos(ang) * (w / 2) * r, cy + Math.sin(ang) * (h / 2) * r]);
    }
    return pts;
  }

  function drawVectorPolygon(pdf, pts, fillCol, strokeCol, strokeW) {
    if (!pts.length || (!fillCol && !strokeCol)) return;
    if (fillCol) pdf.setFillColor(fillCol.r, fillCol.g, fillCol.b);
    if (strokeCol) {
      pdf.setDrawColor(strokeCol.r, strokeCol.g, strokeCol.b);
      pdf.setLineWidth(strokeW);
      pdf.setLineJoin('round');
    }
    pdf.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) pdf.lineTo(pts[i][0], pts[i][1]);
    pdf.close();
    if (fillCol && strokeCol) pdf.fillStroke();
    else if (fillCol) pdf.fill();
    else pdf.stroke();
    pdf.setLineJoin('miter');
  }

  function renderFloatingObjectVectorPdf(pdf, obj, sheet, sheetRect, m, pxToPt, pyToPt) {
    const x = (m.left + obj.x) * 72;
    const y = (m.top + obj.y) * 72;
    const w = obj.w * 72;
    const h = obj.h * 72;
    const swPt = (Number(obj.sw) || 0) * 0.75;
    const half = swPt / 2;
    const iw = Math.max(0.75, w - swPt);
    const ih = Math.max(0.75, h - swPt);
    const ix = x + half;
    const iy = y + half;

    const fillCol = parseCssColor(obj.fill);
    const strokeCol = swPt > 0 ? parseCssColor(obj.stroke) : null;
    const mode = fillCol && strokeCol ? 'FD' : fillCol ? 'F' : strokeCol ? 'S' : null;

    if (fillCol) pdf.setFillColor(fillCol.r, fillCol.g, fillCol.b);
    if (strokeCol) {
      pdf.setDrawColor(strokeCol.r, strokeCol.g, strokeCol.b);
      pdf.setLineWidth(swPt);
    }

    if (obj.type === 'text') {
      if (fillCol) pdf.rect(x, y, w, h, 'F');
      if (strokeCol) pdf.rect(ix, iy, iw, ih, 'S');
    } else if (obj.type === 'rect') {
      if (mode) pdf.rect(ix, iy, iw, ih, mode);
    } else if (obj.type === 'round') {
      if (mode) {
        const rx = Math.min(iw, ih) * 0.18;
        pdf.roundedRect(ix, iy, iw, ih, rx, rx, mode);
      }
    } else if (obj.type === 'ellipse') {
      if (mode) pdf.ellipse(ix + iw / 2, iy + ih / 2, iw / 2, ih / 2, mode);
    } else if (obj.type === 'triangle') {
      drawVectorPolygon(pdf, [[ix + iw / 2, iy], [ix + iw, iy + ih], [ix, iy + ih]], fillCol, strokeCol, swPt);
    } else if (obj.type === 'diamond') {
      drawVectorPolygon(pdf, [[ix + iw / 2, iy], [ix + iw, iy + ih / 2], [ix + iw / 2, iy + ih], [ix, iy + ih / 2]], fillCol, strokeCol, swPt);
    } else if (obj.type === 'star') {
      drawVectorPolygon(pdf, polyVerticesPt(5, ix, iy, iw, ih, -Math.PI / 2, 0.42), fillCol, strokeCol, swPt);
    } else if (obj.type === 'pentagon') {
      drawVectorPolygon(pdf, polyVerticesPt(5, ix, iy, iw, ih, -Math.PI / 2, 0), fillCol, strokeCol, swPt);
    } else if (obj.type === 'hexagon') {
      drawVectorPolygon(pdf, polyVerticesPt(6, ix, iy, iw, ih, 0, 0), fillCol, strokeCol, swPt);
    } else if (obj.type === 'line' || obj.type === 'arrow' || obj.type === 'double-arrow') {
      const col = parseCssColor(obj.stroke) || { r: 21, g: 128, b: 61 };
      const lw = Math.max(swPt, 0.75);
      const cy = y + h / 2;
      const head = Math.min(Math.max(lw * 4, 7.5), h > 0 ? Math.max(h, 9) : 9, iw / 2);
      const hh = Math.max(head * 0.6, lw * 2.2);
      const x1 = ix + (obj.type === 'double-arrow' ? head * 0.8 : 0);
      const x2 = ix + (obj.type === 'line' ? iw : iw - head * 0.8);
      pdf.setDrawColor(col.r, col.g, col.b);
      pdf.setFillColor(col.r, col.g, col.b);
      pdf.setLineWidth(lw);
      pdf.setLineCap('round');
      pdf.line(x1, cy, x2, cy);
      pdf.setLineCap('butt');
      if (obj.type !== 'line') {
        pdf.triangle(ix + iw, cy, ix + iw - head, cy - hh, ix + iw - head, cy + hh, 'F');
      }
      if (obj.type === 'double-arrow') {
        pdf.triangle(ix, cy, ix + head, cy - hh, ix + head, cy + hh, 'F');
      }
      return;
    }

    const domObj = sheet.querySelector(`.obj[data-oid="${obj.id}"] .obj-text`);
    if (domObj && domObj.textContent.trim()) {
      pdf.saveGraphicsState();
      pdf.rect(x, y, w, h, null);
      pdf.clip();
      pdf.discardPath();
      renderDomContainerVectorPdf(pdf, domObj, sheetRect, pxToPt, pyToPt);
      pdf.restoreGraphicsState();
    }
  }

  document.getElementById('exp-pdf-download').addEventListener('click', async () => {
    exportDropdown.classList.add('hidden');
    const jsPdfCtor = window.jspdf && window.jspdf.jsPDF;
    if (!jsPdfCtor) {
      showToast('Using browser print dialog for PDF export...');
      window.print();
      return;
    }

    clearCellSelection();
    deselectObj();

    const doc = getActiveDoc();
    const { wIn, hIn } = getPaperDimensionsIn(doc.paper);
    const m = doc.paper.margins;
    const prevZoom = zoom;
    const prevAutoFit = autoFitActive;
    const prevTransition = paperZoomWrapper.style.transition;

    showToast('Generating vector PDF...');
    try {
      paperZoomWrapper.style.transition = 'none';
      setZoom(1, false);
      void paperZoomWrapper.offsetWidth;

      const wPt = wIn * 72;
      const hPt = hIn * 72;
      const pdf = new jsPdfCtor({
        unit: 'pt',
        format: [wPt, hPt],
        orientation: doc.paper.orientation,
        compress: true
      });
      pdf.setProperties({ title: docTitleInput.value.trim() || 'Untitled Document' });
      await embedPdfFonts(pdf, pagesContainer);

      const sheets = [...pagesContainer.querySelectorAll('.paper-sheet')];
      sheets.forEach((sheet, idx) => {
        if (idx > 0) pdf.addPage([wPt, hPt], doc.paper.orientation);

        const sheetRect = sheet.getBoundingClientRect();
        const pxToPt = sheetRect.width > 0 ? wPt / sheetRect.width : 0.75;
        const pyToPt = sheetRect.height > 0 ? hPt / sheetRect.height : 0.75;

        const headerEl = sheet.querySelector('.paper-header');
        if (headerEl && !headerEl.classList.contains('hidden')) {
          renderDomContainerVectorPdf(pdf, headerEl, sheetRect, pxToPt, pyToPt);
        }

        const editorEl = sheet.querySelector('.page-editor');
        renderDomContainerVectorPdf(pdf, editorEl, sheetRect, pxToPt, pyToPt);

        const footerEl = sheet.querySelector('.paper-footer');
        if (footerEl && !footerEl.classList.contains('hidden')) {
          renderDomContainerVectorPdf(pdf, footerEl, sheetRect, pxToPt, pyToPt);
        }

        docObjects(doc)
          .filter(o => o.page === idx)
          .forEach(o => renderFloatingObjectVectorPdf(pdf, o, sheet, sheetRect, m, pxToPt, pyToPt));
      });

      pdf.save(safeFilename('pdf'));
      showToast(pdfFontIssues.size
        ? `Vector PDF downloaded (standard font used instead of: ${[...pdfFontIssues].join(', ')})`
        : 'Vector PDF downloaded');
    } catch (err) {
      console.error('Vector PDF export failed:', err);
      showToast('Using browser print dialog for PDF export...');
      window.print();
    } finally {
      setZoom(prevZoom, prevAutoFit);
      paperZoomWrapper.style.transition = prevTransition;
    }
  });

  document.getElementById('exp-html').addEventListener('click', () => {
    exportDropdown.classList.add('hidden');
    const combined = getAllPageEditors().map(e => e.innerHTML).join('<hr style="page-break-after:always;border:none;"/>');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${docTitleInput.value}</title><style>body{font-family:'Inter',Arial,sans-serif;max-width:8.5in;margin:1in auto;line-height:1.5;color:#111827;}table{width:100%;border-collapse:collapse;}td,th{border:1px solid #cbd5e1;padding:6px 9px;}</style></head><body>${combined}</body></html>`;
    downloadBlob(html, safeFilename('html'), 'text/html');
    showToast('Exported HTML');
  });

  // Word (.docx) OOXML Generator
  function escXml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function cssColorToHex(col) {
    if (!col || col === 'transparent' || col === 'rgba(0, 0, 0, 0)') return null;
    if (col.startsWith('#')) {
      const h = col.slice(1);
      if (h.length === 3) return (h[0]+h[0]+h[1]+h[1]+h[2]+h[2]).toUpperCase();
      return h.slice(0, 6).toUpperCase();
    }
    const m = col.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (m) return [m[1], m[2], m[3]].map(n => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase();
    return null;
  }

  function buildDocxRuns(node, inherited = {}) {
    let xml = '';
    node.childNodes.forEach(child => {
      if (child.nodeType === 3) {
        const text = child.nodeValue;
        if (!text) return;
        const rPr = [];
        if (inherited.bold) rPr.push('<w:b/>');
        if (inherited.italic) rPr.push('<w:i/>');
        if (inherited.underline) rPr.push('<w:u w:val="single"/>');
        if (inherited.strike) rPr.push('<w:strike/>');
        if (inherited.sub) rPr.push('<w:vertAlign w:val="subscript"/>');
        if (inherited.sup) rPr.push('<w:vertAlign w:val="superscript"/>');
        if (inherited.font) {
          const f = escXml(inherited.font.split(',')[0].replace(/['"]/g, '').trim());
          rPr.push(`<w:rFonts w:ascii="${f}" w:hAnsi="${f}"/>`);
        }
        if (inherited.sizePt) rPr.push(`<w:sz w:val="${Math.round(inherited.sizePt * 2)}"/>`);
        if (inherited.color) rPr.push(`<w:color w:val="${inherited.color}"/>`);
        const rPrXml = rPr.length ? `<w:rPr>${rPr.join('')}</w:rPr>` : '';
        xml += `<w:r>${rPrXml}<w:t xml:space="preserve">${escXml(text)}</w:t></w:r>`;
      } else if (child.nodeType === 1) {
        if (child.tagName === 'BR') { xml += '<w:r><w:br/></w:r>'; return; }
        const next = { ...inherited };
        const tag = child.tagName;
        if (tag === 'B' || tag === 'STRONG') next.bold = true;
        if (tag === 'I' || tag === 'EM') next.italic = true;
        if (tag === 'U') next.underline = true;
        if (tag === 'S' || tag === 'STRIKE' || tag === 'DEL') next.strike = true;
        if (tag === 'SUB') next.sub = true;
        if (tag === 'SUP') next.sup = true;
        if (child.style.fontWeight === 'bold' || Number(child.style.fontWeight) >= 600) next.bold = true;
        if (child.style.fontStyle === 'italic') next.italic = true;
        if ((child.style.textDecoration || '').includes('underline')) next.underline = true;
        if (child.style.fontFamily) next.font = child.style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
        if (child.getAttribute('face')) next.font = child.getAttribute('face');
        if (child.style.fontSize) {
          const v = parseFloat(child.style.fontSize);
          if (!Number.isNaN(v)) next.sizePt = child.style.fontSize.endsWith('pt') ? v : v * 0.75;
        }
        const col = cssColorToHex(child.style.color || child.getAttribute('color'));
        if (col) next.color = col;
        xml += buildDocxRuns(child, next);
      }
    });
    return xml;
  }

  function buildDocxParagraph(el, extraProps = {}) {
    const pPr = [];
    const align = el.style?.textAlign || '';
    const alignMap = { left: 'left', center: 'center', right: 'right', justify: 'both' };
    if (alignMap[align]) pPr.push(`<w:jc w:val="${alignMap[align]}"/>`);

    const leftIn = parseInches(el.style?.paddingLeft);
    const rightIn = parseInches(el.style?.paddingRight);
    const indentIn = parseInches(el.style?.textIndent);
    const indAttrs = [];
    if (leftIn > 0) indAttrs.push(`w:left="${Math.round(leftIn * 1440)}"`);
    if (rightIn > 0) indAttrs.push(`w:right="${Math.round(rightIn * 1440)}"`);
    if (indentIn > 0) indAttrs.push(`w:firstLine="${Math.round(indentIn * 1440)}"`);
    if (indentIn < 0) indAttrs.push(`w:hanging="${Math.round(Math.abs(indentIn) * 1440)}"`);
    if (indAttrs.length) pPr.push(`<w:ind ${indAttrs.join(' ')}/>`);

    const inherited = {};
    if (el.tagName === 'H1') { inherited.bold = true; inherited.sizePt = 22; }
    else if (el.tagName === 'H2') { inherited.bold = true; inherited.sizePt = 16; }
    else if (el.tagName === 'H3') { inherited.bold = true; inherited.sizePt = 13; }
    else if (el.tagName === 'PRE') { inherited.font = 'Courier New'; inherited.sizePt = 10.5; }

    const prefix = extraProps.prefix || '';
    const runs = (prefix ? `<w:r><w:t xml:space="preserve">${escXml(prefix)}</w:t></w:r>` : '') + buildDocxRuns(el, inherited);
    const pPrXml = pPr.length ? `<w:pPr>${pPr.join('')}</w:pPr>` : '';
    return `<w:p>${pPrXml}${runs}</w:p>`;
  }

  function borderXmlForSide(sideName, cssStyle, cssWidth, cssColor) {
    if (!cssStyle || cssStyle === 'none' || cssWidth === '0px') {
      return `<w:${sideName} w:val="none" w:sz="0" w:space="0" w:color="auto"/>`;
    }
    const styleMap = { solid: 'single', dashed: 'dashed', dotted: 'dotted', double: 'double' };
    const val = styleMap[cssStyle] || 'single';
    const px = parseFloat(cssWidth) || 1;
    const sz = Math.max(4, Math.round(px * 6));
    const col = cssColorToHex(cssColor) || 'CBD5E1';
    return `<w:${sideName} w:val="${val}" w:sz="${sz}" w:space="0" w:color="${col}"/>`;
  }

  function buildDocxTable(tableEl, contentWTwips) {
    const rows = [...tableEl.rows];
    if (!rows.length) return '';
    const colCount = Math.max(...rows.map(r => r.cells.length), 1);
    const colW = Math.round(contentWTwips / colCount);
    const grid = `<w:tblGrid>${'<w:gridCol w:w="' + colW + '"/>'.repeat(colCount)}</w:tblGrid>`;

    let trs = '';
    rows.forEach(row => {
      let tcs = '';
      [...row.cells].forEach(cell => {
        const cs = window.getComputedStyle(cell);
        const fill = cssColorToHex(cell.style.backgroundColor || cs.backgroundColor);
        const shdXml = fill && fill !== 'FFFFFF' ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : '';
        const bTop = borderXmlForSide('top', cell.style.borderTopStyle || cs.borderTopStyle, cell.style.borderTopWidth || cs.borderTopWidth, cell.style.borderTopColor || cs.borderTopColor);
        const bRight = borderXmlForSide('right', cell.style.borderRightStyle || cs.borderRightStyle, cell.style.borderRightWidth || cs.borderRightWidth, cell.style.borderRightColor || cs.borderRightColor);
        const bBottom = borderXmlForSide('bottom', cell.style.borderBottomStyle || cs.borderBottomStyle, cell.style.borderBottomWidth || cs.borderBottomWidth, cell.style.borderBottomColor || cs.borderBottomColor);
        const bLeft = borderXmlForSide('left', cell.style.borderLeftStyle || cs.borderLeftStyle, cell.style.borderLeftWidth || cs.borderLeftWidth, cell.style.borderLeftColor || cs.borderLeftColor);
        const tcPr = `<w:tcPr><w:tcW w:w="${colW}" w:type="dxa"/><w:tcBorders>${bTop}${bLeft}${bBottom}${bRight}</w:tcBorders>${shdXml}</w:tcPr>`;
        tcs += `<w:tc>${tcPr}${buildDocxParagraph(cell)}</w:tc>`;
      });
      trs += `<w:tr>${tcs}</w:tr>`;
    });

    return `<w:tbl><w:tblPr><w:tblW w:w="${contentWTwips}" w:type="dxa"/></w:tblPr>${grid}${trs}</w:tbl>`;
  }

  document.getElementById('exp-doc').addEventListener('click', async () => {
    exportDropdown.classList.add('hidden');
    if (typeof window.JSZip === 'undefined') {
      showToast('JSZip unavailable offline; try Print / Save Vector PDF');
      return;
    }

    const doc = getActiveDoc();
    const { wIn, hIn } = getPaperDimensionsIn(doc.paper);
    const m = doc.paper.margins;
    const contentWTwips = Math.max(1440, Math.round((wIn - m.left - m.right) * 1440));

    let bodyXml = '';
    const eds = getAllPageEditors();
    eds.forEach((ed, pageIdx) => {
      ed.childNodes.forEach(node => {
        if (node.nodeType === 3) {
          if (node.nodeValue.trim()) {
            bodyXml += `<w:p><w:r><w:t xml:space="preserve">${escXml(node.nodeValue)}</w:t></w:r></w:p>`;
          }
        } else if (node.nodeType === 1) {
          if (node.tagName === 'HR') {
            bodyXml += '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="CBD5E1"/></w:pBdr></w:pPr></w:p>';
          } else if (node.tagName === 'TABLE') {
            bodyXml += buildDocxTable(node, contentWTwips);
          } else if (node.tagName === 'UL' || node.tagName === 'OL') {
            [...node.querySelectorAll('li')].forEach((li, idx) => {
              const prefix = node.tagName === 'OL' ? `${idx + 1}. ` : '• ';
              bodyXml += buildDocxParagraph(li, { prefix });
            });
          } else {
            bodyXml += buildDocxParagraph(node);
          }
        }
      });
      if (pageIdx < eds.length - 1) {
        bodyXml += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      }
    });

    if (!bodyXml) bodyXml = '<w:p/>';
    const orientAttr = doc.paper.orientation === 'landscape' ? ' w:orient="landscape"' : '';
    const sectPr = `<w:sectPr><w:pgSz w:w="${Math.round(wIn * 1440)}" w:h="${Math.round(hIn * 1440)}"${orientAttr}/><w:pgMar w:top="${Math.round(m.top * 1440)}" w:right="${Math.round(m.right * 1440)}" w:bottom="${Math.round(m.bottom * 1440)}" w:left="${Math.round(m.left * 1440)}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>`;

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${bodyXml}${sectPr}</w:body></w:document>`;
    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;
    const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;

    const zip = new window.JSZip();
    zip.file('[Content_Types].xml', contentTypesXml);
    zip.folder('_rels').file('.rels', relsXml);
    zip.folder('word').file('document.xml', documentXml);

    const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeFilename('docx');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('Exported Word (.docx)');
  });

  document.getElementById('exp-md').addEventListener('click', () => {
    exportDropdown.classList.add('hidden');
    let md = '';
    getAllPageEditors().forEach((ed, pIdx) => {
      if (pIdx > 0) md += '\n---\n\n';
      ed.childNodes.forEach(node => {
        const t = node.textContent.trim();
        if (!t && node.nodeName !== 'HR') return;
        if (node.nodeName === 'H1') md += `# ${t}\n\n`;
        else if (node.nodeName === 'H2') md += `## ${t}\n\n`;
        else if (node.nodeName === 'H3') md += `### ${t}\n\n`;
        else if (node.nodeName === 'BLOCKQUOTE') md += `> ${t}\n\n`;
        else if (node.nodeName === 'HR') md += `---\n\n`;
        else if (node.nodeName === 'UL') {
          node.querySelectorAll('li').forEach(li => { md += `- ${li.textContent.trim()}\n`; });
          md += '\n';
        } else if (node.nodeName === 'OL') {
          node.querySelectorAll('li').forEach((li, i) => { md += `${i + 1}. ${li.textContent.trim()}\n`; });
          md += '\n';
        } else {
          md += `${t}\n\n`;
        }
      });
    });
    downloadBlob(md.trim() + '\n', safeFilename('md'), 'text/markdown');
    showToast('Exported Markdown');
  });

  document.getElementById('exp-txt').addEventListener('click', () => {
    exportDropdown.classList.add('hidden');
    const txt = getAllPageEditors().map(e => e.innerText || '').join('\n\n');
    downloadBlob(txt, safeFilename('txt'), 'text/plain');
    showToast('Exported Plain Text');
  });

  // Zoom, Theme, Guides, Header/Footer, Focus Mode
  function syncZoomStage() {
    if (!paperZoomStage || !paperZoomWrapper) return;
    const w = paperZoomWrapper.offsetWidth;
    const h = paperZoomWrapper.offsetHeight;
    if (w > 0 && h > 0) {
      paperZoomStage.style.width = `${Math.ceil(w * zoom)}px`;
      paperZoomStage.style.height = `${Math.ceil(h * zoom)}px`;
    }
  }

  if (typeof ResizeObserver !== 'undefined' && paperZoomWrapper) {
    new ResizeObserver(() => syncZoomStage()).observe(paperZoomWrapper);
  }

  function setZoom(val, fromAutoFit = false) {
    autoFitActive = Boolean(fromAutoFit);
    zoom = Math.min(1.6, Math.max(0.25, val));
    paperZoomWrapper.style.transform = `scale(${zoom})`;
    document.getElementById('zoom-label').textContent = `${Math.round(zoom * 100)}%`;
    syncZoomStage();
  }

  function fitPaperToScreen() {
    const ws = document.getElementById('workspace');
    const pad = window.innerWidth <= 768 ? 20 : 40;
    const wsWidth = Math.max(180, (ws ? ws.clientWidth : window.innerWidth) - pad);
    const firstSheet = pagesContainer.querySelector('.paper-sheet');
    const paperPx = firstSheet ? firstSheet.offsetWidth : 816;
    setZoom(Math.min(1, wsWidth / paperPx), true);
  }

  document.getElementById('zoom-in').addEventListener('click', () => setZoom(zoom + 0.1, false));
  document.getElementById('zoom-out').addEventListener('click', () => setZoom(zoom - 0.1, false));
  document.getElementById('zoom-fit').addEventListener('click', fitPaperToScreen);

  window.addEventListener('resize', () => {
    if (autoFitActive) fitPaperToScreen();
    else syncZoomStage();
  });

  document.getElementById('toggle-guides').addEventListener('change', (e) => {
    pagesContainer.querySelectorAll('.paper-sheet').forEach(s => s.classList.toggle('show-guides', e.target.checked));
  });

  document.getElementById('toggle-hf').addEventListener('change', (e) => {
    const show = e.target.checked;
    pagesContainer.querySelectorAll('.paper-hf').forEach(hf => hf.classList.toggle('hidden', !show));
    const doc = getActiveDoc();
    if (doc) {
      doc.showHF = show;
      persistDocs();
    }
  });

  document.getElementById('btn-focus-mode').addEventListener('click', () => {
    document.body.classList.toggle('focus-mode');
    if (document.body.classList.contains('focus-mode')) showToast('Focus mode on — press Esc to exit');
  });

  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    document.body.dataset.theme = next;
    safeSetStorage(THEME_KEY, next);
  });

  document.getElementById('btn-shortcuts').addEventListener('click', () => openModal('modal-shortcuts'));
  docTitleInput.addEventListener('input', scheduleSave);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenus();
      if (document.body.classList.contains('focus-mode')) {
        document.body.classList.remove('focus-mode');
      }
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      manualSave();
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      toggleFindBar(true);
    }
  });

  // ===== Text boxes & shapes (floating objects, stored per page in doc.objects) =====
  const OBJ_PX = 96;
  const SHAPES = {
    rect: 'Rectangle', round: 'Rounded rectangle', ellipse: 'Ellipse', triangle: 'Triangle',
    diamond: 'Diamond', star: 'Star', pentagon: 'Pentagon', hexagon: 'Hexagon',
    line: 'Line', arrow: 'Arrow', 'double-arrow': 'Double arrow'
  };
  let selectedObjId = null;
  let editingObjId = null;
  const objGroup = document.getElementById('obj-group');

  function positionLayer(sheet, m) {
    const layer = sheet.querySelector('.obj-layer');
    if (!layer) return;
    layer.style.top = `${m.top}in`;
    layer.style.right = `${m.right}in`;
    layer.style.bottom = `${m.bottom}in`;
    layer.style.left = `${m.left}in`;
  }

  function docObjects(doc) {
    doc = doc || getActiveDoc();
    if (!doc.objects) doc.objects = [];
    return doc.objects;
  }

  function findObj(id) {
    return docObjects().find(o => o.id === id);
  }

  function objEl(id) {
    return pagesContainer.querySelector(`.obj[data-oid="${id}"]`);
  }

  function polyPoints(n, w, h, rot = -Math.PI / 2, inner = 0) {
    const pts = [];
    const cx = w / 2, cy = h / 2;
    const steps = inner ? n * 2 : n;
    for (let i = 0; i < steps; i++) {
      const r = inner && i % 2 ? inner : 1;
      const ang = rot + (i * 2 * Math.PI) / steps;
      pts.push(`${(cx + Math.cos(ang) * (w / 2) * r).toFixed(2)},${(cy + Math.sin(ang) * (h / 2) * r).toFixed(2)}`);
    }
    return pts.join(' ');
  }

  function shapeSvg(o, wPx, hPx) {
    const sw = Number(o.sw) || 0;
    const half = sw / 2;
    const w = Math.max(1, wPx - sw), h = Math.max(1, hPx - sw);
    const fill = o.fill && o.fill !== 'none' ? o.fill : 'none';
    const stroke = sw > 0 ? o.stroke : 'none';
    const common = `fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
    let inner = '';
    switch (o.type) {
      case 'rect': inner = `<rect x="0" y="0" width="${w}" height="${h}" ${common}/>`; break;
      case 'round': inner = `<rect x="0" y="0" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.18}" ${common}/>`; break;
      case 'ellipse': inner = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" ${common}/>`; break;
      case 'triangle': inner = `<polygon points="${w / 2},0 ${w},${h} 0,${h}" ${common}/>`; break;
      case 'diamond': inner = `<polygon points="${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}" ${common}/>`; break;
      case 'star': inner = `<polygon points="${polyPoints(5, w, h, -Math.PI / 2, 0.42)}" ${common}/>`; break;
      case 'pentagon': inner = `<polygon points="${polyPoints(5, w, h)}" ${common}/>`; break;
      case 'hexagon': inner = `<polygon points="${polyPoints(6, w, h, 0)}" ${common}/>`; break;
      case 'line':
      case 'arrow':
      case 'double-arrow': {
        const lw = Math.max(sw, 1);
        const col = o.stroke;
        const y = h / 2;
        const head = Math.min(Math.max(lw * 4, 10), h > 0 ? Math.max(hPx, 12) : 12, w / 2);
        const x1 = o.type === 'double-arrow' ? head * 0.8 : 0;
        const x2 = o.type === 'line' ? w : w - head * 0.8;
        inner = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="${lw}" stroke-linecap="round"/>`;
        const hh = Math.max(head * 0.6, lw * 2.2);
        if (o.type !== 'line') inner += `<polygon points="${w},${y} ${w - head},${y - hh} ${w - head},${y + hh}" fill="${col}"/>`;
        if (o.type === 'double-arrow') inner += `<polygon points="0,${y} ${head},${y - hh} ${head},${y + hh}" fill="${col}"/>`;
        return `<svg class="obj-svg" width="${wPx}" height="${hPx}" viewBox="0 0 ${wPx} ${hPx}" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${half},0)">${inner}</g></svg>`;
      }
      default: inner = '';
    }
    return `<svg class="obj-svg" width="${wPx}" height="${hPx}" viewBox="0 0 ${wPx} ${hPx}" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${half},${half})">${inner}</g></svg>`;
  }

  function updateObjEl(el, o) {
    el.style.left = `${o.x}in`;
    el.style.top = `${o.y}in`;
    el.style.width = `${o.w}in`;
    el.style.height = `${o.h}in`;
    el.dataset.type = o.type;
    const svgHost = el.querySelector('.obj-shape');
    svgHost.innerHTML = o.type === 'text' ? '' : shapeSvg(o, o.w * OBJ_PX, o.h * OBJ_PX);
    if (o.type === 'text') {
      el.style.background = o.fill && o.fill !== 'none' ? o.fill : 'transparent';
      el.style.border = Number(o.sw) > 0 ? `${o.sw}px solid ${o.stroke}` : 'none';
    } else {
      el.style.background = 'transparent';
      el.style.border = 'none';
    }
    const t = el.querySelector('.obj-text');
    const isLine = o.type === 'line' || o.type === 'arrow' || o.type === 'double-arrow';
    t.style.display = isLine ? 'none' : '';
    t.style.fontFamily = o.font || '';
    t.style.fontSize = `${o.fs || 12}pt`;
    t.style.color = o.color || '#111827';
    t.style.textAlign = o.align || (o.type === 'text' ? 'left' : 'center');
    t.style.justifyContent = o.type === 'text' ? 'flex-start' : 'center';
    t.style.fontWeight = o.bold ? '700' : '400';
    if (editingObjId !== o.id && t.innerHTML !== (o.text || '')) t.innerHTML = o.text || '';
  }

  function buildObjEl(o) {
    const el = document.createElement('div');
    el.className = 'obj';
    el.dataset.oid = o.id;
    el.innerHTML = '<div class="obj-shape"></div><div class="obj-text"></div>';
    ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(d => {
      const h = document.createElement('span');
      h.className = 'obj-h no-print';
      h.dataset.dir = d;
      el.appendChild(h);
    });
    const t = el.querySelector('.obj-text');
    t.addEventListener('input', () => { o.text = t.innerHTML; scheduleSave(); });
    t.addEventListener('paste', (e) => {
      e.preventDefault();
      const txt = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, txt);
    });
    t.addEventListener('blur', () => stopEditingObj());
    t.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey)) e.stopPropagation();
      if (e.key === 'Escape') { t.blur(); }
    });
    el.addEventListener('dblclick', (e) => { if (!e.target.classList.contains('obj-h')) startEditingObj(o.id); });
    el.addEventListener('pointerdown', (e) => onObjPointerDown(e, o.id));
    updateObjEl(el, o);
    return el;
  }

  function renderLayerForSheet(sheet, doc) {
    const layer = sheet.querySelector('.obj-layer');
    layer.innerHTML = '';
    const idx = Number(sheet.dataset.pageIndex);
    docObjects(doc).filter(o => o.page === idx).forEach(o => layer.appendChild(buildObjEl(o)));
    positionLayer(sheet, doc.paper.margins);
  }

  function refreshSelectionUI() {
    pagesContainer.querySelectorAll('.obj').forEach(el => {
      el.classList.toggle('selected', el.dataset.oid === selectedObjId);
      el.classList.toggle('editing', el.dataset.oid === editingObjId);
    });
    const o = selectedObjId && findObj(selectedObjId);
    objGroup.classList.toggle('hidden', !o);
    if (o) {
      const set = (id, v) => { document.getElementById(id).value = v; };
      const isText = o.type === 'text';
      const isLine = o.type === 'line' || o.type === 'arrow' || o.type === 'double-arrow';
      set('obj-fill', o.fill && o.fill !== 'none' ? o.fill : '#ffffff');
      set('obj-stroke', o.stroke || '#15803d');
      set('obj-sw', String(o.sw ?? 2));
      set('obj-color', o.color || '#111827');
      document.getElementById('obj-fill-clear').classList.toggle('active', !o.fill || o.fill === 'none');
      document.getElementById('obj-fill').closest('.obj-ctl').classList.toggle('hidden', isLine);
      document.getElementById('obj-color').closest('.obj-ctl').classList.toggle('hidden', isLine);
      document.getElementById('obj-bold').classList.toggle('hidden', isLine);
      document.getElementById('obj-bold').classList.toggle('active', Boolean(o.bold));
      document.getElementById('obj-label').textContent = isText ? 'Text box' : (SHAPES[o.type] || 'Shape');
      const fo = [...fontSelect.options].find(opt => opt.value === o.font);
      fontSelect.value = fo ? fo.value : (fontSelect.options[0] || {}).value;
      const fs = document.getElementById('tb-size');
      if ([...fs.options].some(opt => Number(opt.value) === Number(o.fs || 12))) fs.value = String(o.fs || 12);
    }
  }

  function selectObj(id) {
    selectedObjId = id;
    if (editingObjId && editingObjId !== id) stopEditingObj();
    refreshSelectionUI();
  }

  function startEditingObj(id) {
    const el = objEl(id);
    if (!el) return;
    selectObj(id);
    editingObjId = id;
    const t = el.querySelector('.obj-text');
    t.contentEditable = 'true';
    refreshSelectionUI();
    t.focus();
    const range = document.createRange();
    range.selectNodeContents(t);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function stopEditingObj() {
    if (!editingObjId) return;
    const el = objEl(editingObjId);
    editingObjId = null;
    if (el) {
      const t = el.querySelector('.obj-text');
      t.contentEditable = 'false';
    }
    refreshSelectionUI();
    scheduleSave();
  }

  function deselectObj() {
    stopEditingObj();
    selectedObjId = null;
    refreshSelectionUI();
  }

  function getObjScale(el) {
    const sheet = el.closest('.paper-sheet');
    return sheet.getBoundingClientRect().width / sheet.offsetWidth || 1;
  }

  let lastObjTap = { id: null, time: 0 };

  function onObjPointerDown(e, id) {
    const o = findObj(id);
    const el = objEl(id);
    if (!o || !el) return;
    if (editingObjId === id && !e.target.classList.contains('obj-h')) return; // normal text caret behaviour
    e.preventDefault();
    e.stopPropagation();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    selectObj(id);
    const dir = e.target.classList.contains('obj-h') ? e.target.dataset.dir : null;
    const scale = getObjScale(el);
    const layer = el.parentElement;
    const maxW = layer.clientWidth / OBJ_PX, maxH = layer.clientHeight / OBJ_PX;
    const start = { x: e.clientX, y: e.clientY, ox: o.x, oy: o.y, ow: o.w, oh: o.h };
    const MIN = 0.15;
    let moved = false;
    const onMove = (ev) => {
      const dx = (ev.clientX - start.x) / scale / OBJ_PX;
      const dy = (ev.clientY - start.y) / scale / OBJ_PX;
      if (Math.abs(dx) + Math.abs(dy) > 0.01) moved = true;
      if (!dir) {
        o.x = Math.min(Math.max(0, start.ox + dx), Math.max(0, maxW - o.w));
        o.y = Math.min(Math.max(0, start.oy + dy), Math.max(0, maxH - o.h));
      } else {
        let { ox: x, oy: y, ow: w, oh: h } = start;
        if (dir.includes('e')) w = Math.max(MIN, start.ow + dx);
        if (dir.includes('s')) h = Math.max(MIN, start.oh + dy);
        if (dir.includes('w')) { w = Math.max(MIN, start.ow - dx); x = start.ox + (start.ow - w); }
        if (dir.includes('n')) { h = Math.max(MIN, start.oh - dy); y = start.oy + (start.oh - h); }
        if (ev.shiftKey && dir.length === 2) { const r = start.ow / start.oh; h = w / r; if (dir.includes('n')) y = start.oy + start.oh - h; }
        o.x = Math.max(0, x); o.y = Math.max(0, y);
        o.w = Math.min(w, maxW - o.x); o.h = Math.min(h, maxH - o.y);
      }
      updateObjEl(el, o);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (moved) {
        scheduleSave();
      } else if (!dir && e.pointerType === 'touch') {
        const now = Date.now();
        if (lastObjTap.id === id && now - lastObjTap.time < 380) {
          lastObjTap = { id: null, time: 0 };
          startEditingObj(id);
        } else {
          lastObjTap = { id, time: now };
        }
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function insertObject(type) {
    const ed = getEditor();
    const sheet = ed ? ed.closest('.paper-sheet') : pagesContainer.querySelector('.paper-sheet');
    if (!sheet) return;
    const layer = sheet.querySelector('.obj-layer');
    const cw = layer.clientWidth / OBJ_PX, ch = layer.clientHeight / OBJ_PX;
    const isLine = type === 'line' || type === 'arrow' || type === 'double-arrow';
    const isText = type === 'text';
    const w = isText ? Math.min(2.8, cw) : isLine ? Math.min(2.5, cw) : Math.min(1.6, cw);
    const h = isText ? 0.9 : isLine ? 0.3 : Math.min(1.4, ch);
    const n = docObjects().filter(o => o.page === Number(sheet.dataset.pageIndex)).length;
    const off = (n % 6) * 0.2;
    const o = {
      id: 'obj_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      page: Number(sheet.dataset.pageIndex),
      type,
      x: Math.max(0, Math.min(cw - w, (cw - w) / 2 + off)),
      y: Math.max(0, Math.min(ch - h, Math.min(1.2, (ch - h) / 2) + off)),
      w, h,
      fill: isText || isLine ? 'none' : '#bbf7d0',
      stroke: '#15803d',
      sw: isText ? 0 : 2,
      text: '', fs: 12, color: '#111827', font: '', bold: false
    };
    docObjects().push(o);
    layer.appendChild(buildObjEl(o));
    selectObj(o.id);
    scheduleSave();
    if (isText) startEditingObj(o.id);
  }

  function removeSelectedObj() {
    if (!selectedObjId) return;
    const doc = getActiveDoc();
    doc.objects = docObjects(doc).filter(o => o.id !== selectedObjId);
    const el = objEl(selectedObjId);
    if (el) el.remove();
    editingObjId = null;
    selectedObjId = null;
    refreshSelectionUI();
    scheduleSave();
  }

  function patchSelectedObj(patch) {
    const o = selectedObjId && findObj(selectedObjId);
    if (!o) return false;
    Object.assign(o, patch);
    const el = objEl(o.id);
    if (el) updateObjEl(el, o);
    scheduleSave();
    return true;
  }

  function reorderSelectedObj(toFront) {
    const doc = getActiveDoc();
    const list = docObjects(doc);
    const i = list.findIndex(o => o.id === selectedObjId);
    if (i < 0) return;
    const [o] = list.splice(i, 1);
    if (toFront) list.push(o); else list.unshift(o);
    const el = objEl(o.id);
    if (el) { const layer = el.parentElement; if (toFront) layer.appendChild(el); else layer.insertBefore(el, layer.firstChild); }
    scheduleSave();
  }

  function duplicateSelectedObj() {
    const o = selectedObjId && findObj(selectedObjId);
    if (!o) return;
    const c = JSON.parse(JSON.stringify(o));
    c.id = 'obj_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    c.x = Math.min(o.x + 0.25, Math.max(0, 8 - o.w)); c.y = o.y + 0.25;
    docObjects().push(c);
    const sheet = pagesContainer.querySelectorAll('.paper-sheet')[c.page];
    sheet.querySelector('.obj-layer').appendChild(buildObjEl(c));
    selectObj(c.id);
    scheduleSave();
  }

  // Shape picker popover
  const shapeMenu = document.createElement('div');
  shapeMenu.id = 'shape-menu';
  shapeMenu.className = 'shape-menu hidden no-print';
  Object.entries(SHAPES).forEach(([key, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'shape-item';
    b.title = label;
    const demo = { type: key, fill: key.includes('arrow') || key === 'line' ? 'none' : '#bbf7d0', stroke: '#15803d', sw: 2 };
    b.innerHTML = shapeSvg(demo, 34, 34) + `<span>${label}</span>`;
    b.addEventListener('click', () => { shapeMenu.classList.add('hidden'); insertObject(key); });
    shapeMenu.appendChild(b);
  });
  document.body.appendChild(shapeMenu);

  document.getElementById('btn-insert-textbox').addEventListener('click', () => insertObject('text'));
  document.getElementById('btn-insert-shape').addEventListener('click', (e) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    const wasHidden = shapeMenu.classList.contains('hidden');
    closeMenus();
    if (wasHidden) {
      shapeMenu.classList.remove('hidden');
      const mw = shapeMenu.offsetWidth || 292;
      const mh = shapeMenu.offsetHeight || 260;
      const top = Math.max(8, Math.min(r.bottom + 6, window.innerHeight - mh - 8));
      const left = Math.max(8, Math.min(r.left, window.innerWidth - mw - 8));
      shapeMenu.style.top = `${top}px`;
      shapeMenu.style.left = `${left}px`;
    }
  });
  document.addEventListener('click', (e) => { if (!shapeMenu.contains(e.target)) shapeMenu.classList.add('hidden'); });

  // Object property controls
  document.getElementById('obj-fill').addEventListener('input', (e) => patchSelectedObj({ fill: e.target.value }));
  document.getElementById('obj-fill-clear').addEventListener('click', () => patchSelectedObj({ fill: 'none' }));
  document.getElementById('obj-stroke').addEventListener('input', (e) => {
    const o = selectedObjId && findObj(selectedObjId);
    patchSelectedObj({ stroke: e.target.value, sw: o && Number(o.sw) === 0 ? 2 : o.sw });
  });
  document.getElementById('obj-sw').addEventListener('change', (e) => patchSelectedObj({ sw: Number(e.target.value) }));
  document.getElementById('obj-color').addEventListener('input', (e) => patchSelectedObj({ color: e.target.value }));
  document.getElementById('obj-bold').addEventListener('click', () => { const o = findObj(selectedObjId); if (o) { patchSelectedObj({ bold: !o.bold }); refreshSelectionUI(); } });
  document.getElementById('obj-front').addEventListener('click', () => reorderSelectedObj(true));
  document.getElementById('obj-back').addEventListener('click', () => reorderSelectedObj(false));
  document.getElementById('obj-dup').addEventListener('click', duplicateSelectedObj);
  document.getElementById('obj-del').addEventListener('click', removeSelectedObj);
  document.getElementById('obj-done').addEventListener('click', deselectObj);

  // Deselect when clicking the page / desk
  document.addEventListener('pointerdown', (e) => {
    if (!selectedObjId) return;
    if (e.target.closest('.obj') || e.target.closest('#toolbar') || e.target.closest('.modal-backdrop') || e.target.closest('#shape-menu')) return;
    if (e.target.closest('#workspace')) deselectObj();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (!selectedObjId || editingObjId) return;
    if (e.target.closest && e.target.closest('input,select,textarea,[contenteditable="true"]')) return;
    const step = e.shiftKey ? 0.25 : 0.05;
    const o = findObj(selectedObjId);
    if (!o) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeSelectedObj(); }
    else if (e.key === 'Escape') deselectObj();
    else if (e.key === 'Enter') { e.preventDefault(); startEditingObj(o.id); }
    else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      patchSelectedObj({ x: Math.max(0, o.x + d[0]), y: Math.max(0, o.y + d[1]) });
    }
  });

  // ===== Undo / Redo (own history, 2 MB budget) =====
  // The browser's native undo breaks as soon as we re-render pages, move shapes or restyle
  // tables, so BondWriter keeps its own snapshot history. Unchanged pages share memory
  // between snapshots, and embedded images are stored once, so 2 MB goes a long way.
  const HISTORY_LIMIT_BYTES = 2 * 1024 * 1024;
  const HISTORY_IDLE_MS = 450;
  const HISTORY_MAX_BURST_MS = 2500;
  let hist = [];
  let histPos = -1;
  let histTimer = null;
  let histFirstChangeAt = 0;
  let restoringHistory = false;
  let histImages = new Map();   // data-URI -> id
  let histImageList = [];       // id -> data-URI
  let histImageBytes = 0;

  const undoBtn = document.getElementById('tb-undo');
  const redoBtn = document.getElementById('tb-redo');

  function histCaret() {
    const sel = window.getSelection();
    const eds = getAllPageEditors();
    if (!sel || sel.rangeCount === 0) return null;
    const idx = eds.findIndex(ed => ed.contains(sel.anchorNode));
    if (idx < 0) return null;
    const r = document.createRange();
    r.selectNodeContents(eds[idx]);
    r.setEnd(sel.anchorNode, sel.anchorOffset);
    return { page: idx, off: r.toString().length };
  }

  function histRestoreCaret(c) {
    if (!c) return;
    const ed = getAllPageEditors()[c.page];
    if (!ed) return;
    const walker = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
    let left = c.off, node = null, pos = 0;
    while (walker.nextNode()) {
      node = walker.currentNode;
      if (left <= node.nodeValue.length) { pos = left; break; }
      left -= node.nodeValue.length;
      pos = node.nodeValue.length;
    }
    ed.focus();
    const r = document.createRange();
    if (node) { r.setStart(node, pos); } else { r.setStart(ed, 0); }
    r.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    activeEditor = ed;
  }

  function histPackHtml(html) {
    return html.replace(/data:[a-z0-9.+-]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{200,}/gi, (m) => {
      let id = histImages.get(m);
      if (id === undefined) {
        id = histImageList.length;
        histImages.set(m, id);
        histImageList.push(m);
        histImageBytes += m.length;
      }
      return `data:__hist__/${id}`;
    });
  }

  function histUnpackHtml(html) {
    return html.replace(/data:__hist__\/(\d+)/g, (m, id) => histImageList[Number(id)] || m);
  }

  function captureState() {
    const doc = getActiveDoc();
    const header = pagesContainer.querySelector('.paper-header');
    const footer = pagesContainer.querySelector('.paper-footer');
    return {
      pages: getAllPageEditors().map(ed => histPackHtml(ed.innerHTML.replace(/\s*class="cell-selected"/g, ''))),
      objs: JSON.stringify(docObjects(doc)),
      header: header ? header.innerHTML : '',
      footer: footer ? footer.innerHTML : '',
      paper: JSON.stringify(doc.paper),
      showHF: Boolean(doc.showHF),
      caret: histCaret()
    };
  }

  function sameState(a, b) {
    if (!a || !b) return false;
    if (a.pages.length !== b.pages.length) return false;
    for (let i = 0; i < a.pages.length; i++) if (a.pages[i] !== b.pages[i]) return false;
    return a.objs === b.objs && a.header === b.header && a.footer === b.footer && a.paper === b.paper && a.showHF === b.showHF;
  }

  function stateBytes(st, prev) {
    let n = st.objs.length + st.header.length + st.footer.length + st.paper.length;
    st.pages.forEach((p, i) => { if (!prev || prev.pages[i] !== p) n += p.length; });
    return n;
  }

  function histTotal() {
    return hist.reduce((s, h) => s + h.cost, 0) + histImageBytes;
  }

  function trimHistory() {
    while (hist.length > 1 && histTotal() > HISTORY_LIMIT_BYTES) {
      hist.shift();
      histPos -= 1;
      hist[0].cost = stateBytes(hist[0].state, null); // no longer shares memory with a predecessor
    }
    if (histPos < 0) histPos = 0;
  }

  function updateHistoryButtons() {
    const canUndo = histPos > 0 || Boolean(histTimer);
    const canRedo = histPos >= 0 && histPos < hist.length - 1;
    if (undoBtn) { undoBtn.disabled = !canUndo; undoBtn.title = `Undo (Ctrl+Z)${histPos > 0 ? ` - ${histPos} step${histPos === 1 ? '' : 's'} available` : ''}`; }
    if (redoBtn) { redoBtn.disabled = !canRedo; redoBtn.title = `Redo (Ctrl+Y)${canRedo ? ` - ${hist.length - 1 - histPos} step${hist.length - 1 - histPos === 1 ? '' : 's'} available` : ''}`; }
  }

  function resetHistory() {
    clearTimeout(histTimer);
    histTimer = null;
    histImages = new Map();
    histImageList = [];
    histImageBytes = 0;
    const st = captureState();
    hist = [{ state: st, cost: stateBytes(st, null) }];
    histPos = 0;
    updateHistoryButtons();
  }

  function commitHistory() {
    clearTimeout(histTimer);
    histTimer = null;
    histFirstChangeAt = 0;
    if (restoringHistory || hist.length === 0) { updateHistoryButtons(); return; }
    const cur = hist[histPos].state;
    const st = captureState();
    // reuse identical page strings so memory is shared and cost is only the changed pages
    st.pages = st.pages.map((p, i) => (cur.pages[i] === p ? cur.pages[i] : p));
    if (sameState(cur, st)) { cur.caret = st.caret || cur.caret; updateHistoryButtons(); return; }
    hist.length = histPos + 1; // a new change discards the redo branch
    hist.push({ state: st, cost: stateBytes(st, cur) });
    histPos = hist.length - 1;
    trimHistory();
    updateHistoryButtons();
  }

  function scheduleHistory() {
    if (restoringHistory) return;
    const now = Date.now();
    if (!histFirstChangeAt) histFirstChangeAt = now;
    clearTimeout(histTimer);
    if (now - histFirstChangeAt > HISTORY_MAX_BURST_MS) { commitHistory(); return; }
    histTimer = setTimeout(commitHistory, HISTORY_IDLE_MS);
    updateHistoryButtons();
  }

  function flushHistory() {
    if (histTimer) commitHistory();
  }

  function applyHistoryState(st) {
    const doc = getActiveDoc();
    const ws = document.getElementById('workspace');
    const scrollTop = ws.scrollTop;
    restoringHistory = true;
    try {
      doc.pages = st.pages.map(histUnpackHtml);
      doc.objects = JSON.parse(st.objs);
      doc.header = st.header;
      doc.footer = st.footer;
      doc.paper = JSON.parse(st.paper);
      doc.showHF = st.showHF;
      selectedObjId = null;
      editingObjId = null;
      loadDocIntoEditor(doc);
      refreshSelectionUI();
      ws.scrollTop = scrollTop;
      histRestoreCaret(st.caret);
    } finally {
      restoringHistory = false;
    }
    saveNow();
    updateHistoryButtons();
  }

  function undo() {
    flushHistory();
    if (histPos <= 0) { showToast('Nothing to undo'); return; }
    histPos -= 1;
    applyHistoryState(hist[histPos].state);
  }

  function redo() {
    flushHistory();
    if (histPos >= hist.length - 1) { showToast('Nothing to redo'); return; }
    histPos += 1;
    applyHistoryState(hist[histPos].state);
  }

  undoBtn.addEventListener('click', undo);
  redoBtn.addEventListener('click', redo);

  // Commit pending typing before a toolbar / dialog action so each action is its own step
  document.getElementById('toolbar').addEventListener('pointerdown', flushHistory, true);
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest && (e.target.closest('.modal-card button') || e.target.closest('.obj') || e.target.closest('.shape-item'))) flushHistory();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    const isUndo = k === 'z' && !e.shiftKey;
    const isRedo = k === 'y' || (k === 'z' && e.shiftKey);
    if (!isUndo && !isRedo) return;
    if (e.target.closest && e.target.closest('input, textarea, select')) return; // let text fields keep native undo
    e.preventDefault();
    if (isUndo) undo(); else redo();
  }, true);

  document.addEventListener('beforeinput', (e) => {
    if (e.inputType !== 'historyUndo' && e.inputType !== 'historyRedo') return;
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    e.preventDefault();
    if (e.inputType === 'historyUndo') undo(); else redo();
  }, true);

  // Init
  const savedTheme = safeGetStorage(THEME_KEY);
  if (savedTheme === 'dark') document.body.dataset.theme = 'dark';

  initSavedFonts();
  loadAllDocs();
  loadDocIntoEditor(getActiveDoc());
  if (window.innerWidth <= 900) {
    paperZoomWrapper.style.transition = 'none';
    fitPaperToScreen();
    void paperZoomWrapper.offsetWidth;
    paperZoomWrapper.style.transition = '';
  } else {
    syncZoomStage();
  }

  const initIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  };
  initIcons();
  window.addEventListener('DOMContentLoaded', initIcons);
  window.addEventListener('load', initIcons);
})();
