'use strict';

// ── DOM references ──────────────────────────────────────────────────────────
const editor         = document.getElementById('editor');
const previewContent = document.getElementById('preview-content');
const templateSelect = document.getElementById('template-select');
const templateSheet  = document.getElementById('template-stylesheet');
const templateLabel  = document.getElementById('template-label');
const wordCountEl    = document.getElementById('word-count');
const saveIndicator  = document.getElementById('save-indicator');

// ── Constants ───────────────────────────────────────────────────────────────
const DRAFT_KEY    = 'sahifa_draft';
const TEMPLATE_KEY = 'sahifa_template';

const TEMPLATE_NAMES = { article: 'Article', report: 'Report', letter: 'Letter' };

// Plain-text sample — no Markdown symbols, works for any template
const SAMPLE_TEXT = `Client Website Review

We reviewed the current website and found several issues that should be fixed before launch.

The homepage loads slowly on mobile devices.
Some sections have spacing problems on small screens.
The contact form does not show a confirmation message.
The call-to-action button is not visible enough.

The first priority should be improving page speed. After that, the mobile layout should be fixed and the contact form should be tested again.

A polished website does not only look better. It also makes visitors trust the business faster.`;


// ── Utility ──────────────────────────────────────────────────────────────────

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


// ── Plain-text detection ─────────────────────────────────────────────────────
//
// If the user has typed recognisable Markdown syntax, pass the text straight
// to marked.js so power users are not broken. Otherwise use our plain-text
// formatter.

function hasMarkdownSyntax(text) {
  return (
    /^#{1,6} /m.test(text)       ||   // headings: # ## ###
    /^[ \t]*[-*+] /m.test(text)  ||   // unordered list: - item
    /^[ \t]*\d+\. /m.test(text)  ||   // ordered list:   1. item
    /\|.+\|/.test(text)          ||   // table:  | col |
    /^> /m.test(text)            ||   // blockquote: > text
    /\*\*|__/.test(text)         ||   // bold: **text**
    /`/.test(text)                    // code: `code`
  );
}


// ── Plain-text formatter ─────────────────────────────────────────────────────
//
// Converts raw plain text into structured HTML using simple heuristics.
//
// Rules applied in order:
//   1. Split the input on blank lines to produce "blocks".
//   2. The first line of the first block becomes the document <h1> title.
//   3. A block whose lines are ALL short (≤ 90 chars) AND has 2+ lines is
//      treated as a bullet list.  Everything else becomes a paragraph.
//   4. For the Report template, section headings are injected automatically
//      at natural transitions: "Overview" before the first paragraph,
//      "Key Points" before the first list, "Details" before the next paragraph
//      that follows a list.
//   5. For the Letter template, line breaks within a block are preserved
//      (lines joined with <br> rather than a space).
//   6. Article and Letter receive no auto-generated section headings.

function isListBlock(block) {
  const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
  return lines.length >= 2 && lines.every(l => l.length <= 90);
}

function renderBlock(block, template) {
  const lines = block.split('\n').map(l => l.trim()).filter(Boolean);

  if (isListBlock(block)) {
    return '<ul>' + lines.map(l => `<li>${escapeHtml(l)}</li>`).join('') + '</ul>';
  }

  if (template === 'letter') {
    // Letters keep explicit line breaks so the format feels like correspondence
    return '<p>' + lines.map(escapeHtml).join('<br>') + '</p>';
  }

  // Article / Report: join lines into a single flowing paragraph
  return '<p>' + escapeHtml(lines.join(' ')) + '</p>';
}

function plainTextToDocument(text, template) {
  const rawBlocks = text.trim().split(/\n{2,}/);
  const blocks    = rawBlocks.map(b => b.trim()).filter(Boolean);

  if (blocks.length === 0) return '';

  // First line of the first block → document title
  const firstLines          = blocks[0].split('\n').map(l => l.trim()).filter(Boolean);
  const title               = firstLines[0];
  const restOfFirstBlock    = firstLines.slice(1).join('\n').trim();

  // Body = any leftover lines from the first block + subsequent blocks
  const bodyBlocks = [];
  if (restOfFirstBlock) bodyBlocks.push(restOfFirstBlock);
  bodyBlocks.push(...blocks.slice(1));

  let html = `<h1>${escapeHtml(title)}</h1>`;

  if (template === 'report') {
    // State-machine: insert headings at the first occurrence of each block type
    let seenOverview   = false;
    let seenKeyPoints  = false;
    let seenDetails    = false;

    bodyBlocks.forEach(block => {
      const isList = isListBlock(block);

      if (!isList && !seenOverview) {
        html += '<h2>Overview</h2>';
        seenOverview = true;

      } else if (isList && !seenKeyPoints) {
        html += '<h2>Key Points</h2>';
        seenKeyPoints = true;

      } else if (!isList && seenKeyPoints && !seenDetails) {
        // First paragraph that follows the bullet list → Details
        html += '<h2>Details</h2>';
        seenDetails = true;
      }

      html += renderBlock(block, template);
    });

  } else {
    // Article and Letter: body blocks flow in order with no injected headings
    bodyBlocks.forEach(block => {
      html += renderBlock(block, template);
    });
  }

  return html;
}


// ── Rendering ────────────────────────────────────────────────────────────────

function renderPreview(text) {
  if (!text.trim()) {
    previewContent.innerHTML = '';
    return;
  }

  if (hasMarkdownSyntax(text)) {
    // Power-user path: full Markdown via marked.js
    previewContent.innerHTML = marked.parse(text);
  } else {
    // Normal-user path: plain-text heuristic formatter
    previewContent.innerHTML = plainTextToDocument(text, templateSelect.value);
  }
}

function updateWordCount(text) {
  const count = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  wordCountEl.textContent = `${count} word${count !== 1 ? 's' : ''}`;
}

function saveDraft(text) {
  try {
    localStorage.setItem(DRAFT_KEY, text);
    saveIndicator.textContent = 'Draft saved';
  } catch {
    saveIndicator.textContent = 'Could not save';
  }
}

function loadDraft() {
  try { return localStorage.getItem(DRAFT_KEY) || ''; }
  catch { return ''; }
}

function setTemplate(name) {
  templateSheet.href = `templates/${name}.css`;
  templateLabel.textContent = TEMPLATE_NAMES[name] || name;
  try { localStorage.setItem(TEMPLATE_KEY, name); } catch { /* ignore */ }
}


// ── PDF export ───────────────────────────────────────────────────────────────
//
// We render from #preview-wrapper — the element already visible on screen.
// This avoids the blank-PDF problem caused by html2canvas failing to paint
// elements placed off-screen at left: -9999px.
//
// The wrapper's decorative box-shadow is stripped before capture and restored
// immediately after so it does not appear in the PDF output.

async function generatePDF() {
  const btn     = document.getElementById('btn-pdf');
  const wrapper = document.getElementById('preview-wrapper');
  const date    = new Date().toISOString().slice(0, 10);

  btn.textContent = 'Generating…';
  btn.disabled    = true;

  // Remove visual decorations that must not appear in the PDF
  const prevShadow = wrapper.style.boxShadow;
  const prevBorder = wrapper.style.borderTop;
  wrapper.style.boxShadow = 'none';
  wrapper.style.borderTop = 'none';

  const options = {
    margin      : 0,
    filename    : `sahifa-${date}.pdf`,
    image       : { type: 'jpeg', quality: 0.98 },
    html2canvas : {
      scale           : 2,
      useCORS         : true,
      logging         : false,
      backgroundColor : '#ffffff',
    },
    jsPDF : { unit: 'mm', format: 'a4', orientation: 'portrait' },
  };

  try {
    await html2pdf().set(options).from(wrapper).save();
  } finally {
    wrapper.style.boxShadow = prevShadow;
    wrapper.style.borderTop = prevBorder;
    btn.textContent = 'Generate PDF';
    btn.disabled    = false;
  }
}


// ── Event listeners ──────────────────────────────────────────────────────────

const debouncedUpdate = debounce((value) => {
  renderPreview(value);
  saveDraft(value);
  updateWordCount(value);
}, 280);

editor.addEventListener('input', () => debouncedUpdate(editor.value));

templateSelect.addEventListener('change', () => {
  setTemplate(templateSelect.value);
  // Re-render because the Report template produces different HTML from the same text
  renderPreview(editor.value);
});

document.getElementById('btn-sample').addEventListener('click', () => {
  editor.value = SAMPLE_TEXT;
  renderPreview(SAMPLE_TEXT);
  saveDraft(SAMPLE_TEXT);
  updateWordCount(SAMPLE_TEXT);
});

document.getElementById('btn-clear').addEventListener('click', () => {
  editor.value = '';
  renderPreview('');
  updateWordCount('');
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  saveIndicator.textContent = 'Cleared';
});

document.getElementById('btn-pdf').addEventListener('click', generatePDF);


// ── Initialise ───────────────────────────────────────────────────────────────

(function init() {
  marked.use({ gfm: true, breaks: false });

  const savedTemplate = (() => {
    try { return localStorage.getItem(TEMPLATE_KEY) || 'article'; }
    catch { return 'article'; }
  })();

  templateSelect.value = savedTemplate;
  setTemplate(savedTemplate);

  const draft = loadDraft();
  editor.value = draft;
  renderPreview(draft);
  updateWordCount(draft);
})();
