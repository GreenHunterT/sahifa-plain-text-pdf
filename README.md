# Sahifa — Markdown to PDF Converter

Sahifa is a browser-based tool that converts Markdown into styled, downloadable A4 PDFs.
Write your content in the left panel. See a live preview on the right. Click **Generate PDF** to export.

No account. No upload. No server. Runs entirely in your browser.

---

## What it does

- Renders Markdown to a live preview as you type
- Three document templates: **Article**, **Report**, **Letter**
- Exports a properly formatted A4 PDF with one click
- Saves your draft in `localStorage` — refreshing does not lose work
- Sample content to demonstrate template formatting

---

## How to run locally

### Option 1 — VS Code Live Server (recommended)

1. Open the project folder in VS Code
2. Install the **Live Server** extension (ritwickdey.LiveServer)
3. Right-click `index.html` → **Open with Live Server**
4. The app opens at `http://127.0.0.1:5500`

### Option 2 — Python HTTP server

```bash
# Python 3
python -m http.server 5500
```

Then open `http://localhost:5500` in your browser.

> **Important:** The app must be served from a local server (not opened as a `file://` URL).
> The PDF generator uses `fetch()` to load template styles, which requires HTTP.

---

## How to use it

1. Write or paste Markdown into the left panel
2. Select a template: **Article**, **Report**, or **Letter**
3. Watch the preview update on the right
4. Click **Generate PDF** to download `sahifa-YYYY-MM-DD.pdf`
5. Click **Load Sample** to see what each template looks like with real content
6. Click **Clear** to reset the editor

Your draft is saved automatically. It persists across page refreshes.

---

## How to deploy to Vercel

1. Push the project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click **Add New Project** → import your repository
4. Leave all settings at their defaults (no build step required)
5. Click **Deploy**

Vercel serves static files with no configuration. The app will be live at your Vercel URL in under a minute.

---

## Project structure

```
sahifa/
  index.html          — layout and markup
  app.js              — editor logic, preview rendering, PDF export
  templates/
    article.css       — serif article template
    report.css        — structured business report template
    letter.css        — formal letter template
  README.md
```

---

## Stack

| Tool | Purpose |
|---|---|
| HTML + Tailwind CDN | Layout and UI |
| Vanilla JavaScript | Application logic |
| [marked.js](https://marked.js.org) | Markdown → HTML parsing |
| [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) | HTML → A4 PDF export |
| localStorage | Client-side draft persistence |

No build step. No framework. No backend.

---

## CV bullet

> Built **Sahifa**, a browser-based Markdown-to-PDF converter supporting three document templates (article, report, letter), with live preview, localStorage draft persistence, and one-click A4 PDF export — using vanilla JavaScript, Tailwind CSS, marked.js, and html2pdf.js; deployed on Vercel.
