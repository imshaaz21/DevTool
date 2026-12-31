/**
 * Lightweight, zero-dependency Markdown parser and HTML renderer
 * supporting GitHub Flavored Markdown (GFM), Mermaid diagrams,
 * GitHub callouts/alerts, math blocks, frontmatter, and nested lists.
 */

export interface MarkdownDocumentStats {
  sizeInBytes: number;
  characterCount: number;
  wordCount: number;
  lineCount: number;
  headingCount: number;
  linkCount: number;
  diagramCount: number;
  readingTimeMinutes: number;
}

/**
 * Escapes HTML characters in raw text.
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Calculates metrics and statistics from raw Markdown content.
 */
export function getMarkdownStats(markdown: string): MarkdownDocumentStats {
  const trimmed = markdown.trim();
  const characterCount = trimmed.length;
  const sizeInBytes = new Blob([trimmed]).size;
  const lineCount = trimmed ? trimmed.split('\n').length : 0;

  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  const headingMatches = trimmed.match(/^#{1,6}\s+.+$/gm);
  const headingCount = headingMatches ? headingMatches.length : 0;

  const linkMatches = trimmed.match(/\[[^\]]+\]\([^\)]+\)/g);
  const linkCount = linkMatches ? linkMatches.length : 0;

  const diagramMatches = trimmed.match(/^[ \t]*`{3,}\s*mermaid\b/gim);
  const diagramCount = diagramMatches ? diagramMatches.length : 0;

  // Average reading speed: 200 words per minute
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return {
    sizeInBytes,
    characterCount,
    wordCount,
    lineCount,
    headingCount,
    linkCount,
    diagramCount,
    readingTimeMinutes,
  };
}

/**
 * Sanitizes URLs in Markdown links and images to block unsafe schemes.
 */
function sanitizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const normalized = Array.from(trimmed)
    .filter((ch) => ch.charCodeAt(0) > 32)
    .join('')
    .toLowerCase();
  if (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html')
  ) {
    return '#';
  }
  return escapeHtml(trimmed);
}

/**
 * Replaces inline $...$ math expressions with placeholders while skipping
 * escaped \$ and currency amounts like $100.
 */
function extractInlineMath(input: string, mathPlaceholders: string[]): string {
  let out = '';
  let i = 0;

  while (i < input.length) {
    const openIdx = input.indexOf('$', i);
    if (openIdx === -1) {
      out += input.slice(i);
      break;
    }

    // Skip escaped \$
    if (openIdx > 0 && input[openIdx - 1] === '\\') {
      out += input.slice(i, openIdx + 1);
      i = openIdx + 1;
      continue;
    }

    const nextCh = input[openIdx + 1];
    if (!nextCh || nextCh === ' ' || nextCh === '\t' || nextCh === '\n' || nextCh === '$') {
      out += input.slice(i, openIdx + 1);
      i = openIdx + 1;
      continue;
    }

    const closeIdx = input.indexOf('$', openIdx + 1);
    if (closeIdx === -1) {
      out += input.slice(i);
      break;
    }

    const expr = input.slice(openIdx + 1, closeIdx);
    const prevCh = expr[expr.length - 1];
    if (expr.includes('\n') || prevCh === ' ' || prevCh === '\t' || /^\d[\d,.]*$/.test(expr)) {
      out += input.slice(i, openIdx + 1);
      i = openIdx + 1;
      continue;
    }

    const idx = mathPlaceholders.length;
    mathPlaceholders.push(`<span class="math-inline">$${escapeHtml(expr)}$</span>`);
    out += input.slice(i, openIdx) + `%%DEVTOOLMATH${idx}%%`;
    i = closeIdx + 1;
  }

  return out;
}

/**
 * Parses inline Markdown formatting (bold, italic, code, links, images, math, footnotes).
 */
export function parseInlineMarkdown(text: string): string {
  // Protect inline code spans from further inline replacements (e.g. _ or $ inside code)
  const codePlaceholders: string[] = [];
  let res = text.replace(/`([^`]+)`/g, (_, code: string) => {
    const idx = codePlaceholders.length;
    codePlaceholders.push(`<code>${code}</code>`);
    return `%%DEVTOOLCODE${idx}%%`;
  });

  // Protect inline math: $...$ (avoid matching currency like $100 or $50)
  const mathPlaceholders: string[] = [];
  res = extractInlineMath(res, mathPlaceholders);

  // Strip inline <script> tags if present in raw markdown
  res = res.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

  // Images: ![alt](url)
  res = res.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt: string, url: string) => {
    return `<img src="${sanitizeUrl(url)}" alt="${escapeHtml(alt)}" />`;
  });

  // Footnote references: [^id]
  res = res.replace(/\[\^([^\]]+)\]/g, (_, id: string) => {
    const safeId = escapeHtml(id);
    return `<sup class="footnote-ref"><a href="#fn-${safeId}" id="fnref-${safeId}">[${safeId}]</a></sup>`;
  });

  // Links: [text](url)
  res = res.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, url: string) => {
    return `<a href="${sanitizeUrl(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  // Bold & Italic: ***text*** or ___text___
  res = res.replace(/(\*\*\*|___)(.+?)\1/g, '<strong><em>$2</em></strong>');

  // Bold: **text** or __text__
  res = res.replace(/(\*\*|__)(.+?)\1/g, '<strong>$2</strong>');

  // Italic: *text* or _text_
  res = res.replace(/(\*|_)(.+?)\1/g, '<em>$2</em>');

  // Strikethrough: ~~text~~
  res = res.replace(/~~(.+?)~~/g, '<del>$1</del>');

  // Restore math and inline code placeholders
  res = res.replace(/%%DEVTOOLMATH(\d+)%%/g, (_, i: string) => mathPlaceholders[Number(i)]);
  res = res.replace(/%%DEVTOOLCODE(\d+)%%/g, (_, i: string) => codePlaceholders[Number(i)]);

  return res;
}

type ListKind = 'ul' | 'ol' | 'task-ul';

interface ListFrame {
  indent: number;
  kind: ListKind;
}

const ALERT_META: Record<string, { label: string; className: string }> = {
  NOTE: { label: 'Note', className: 'note' },
  TIP: { label: 'Tip', className: 'tip' },
  IMPORTANT: { label: 'Important', className: 'important' },
  WARNING: { label: 'Warning', className: 'warning' },
  CAUTION: { label: 'Caution', className: 'caution' },
};

/**
 * Parses YAML frontmatter at the very beginning of a Markdown document if present.
 */
function extractFrontmatter(lines: string[]): { html: string; startIndex: number } | null {
  if (lines.length < 3 || lines[0].trim() !== '---') return null;

  let endIndex = -1;
  for (let i = 1; i < Math.min(lines.length, 60); i++) {
    if (lines[i].trim() === '---') {
      endIndex = i;
      break;
    }
  }
  if (endIndex === -1) return null;

  const fmLines = lines.slice(1, endIndex).filter((l) => l.trim().length > 0);
  if (fmLines.length === 0) return null;

  // Ensure lines look like YAML key: value (or list items under a key)
  const hasKeyVal = fmLines.some((l) => /^[a-zA-Z0-9_-]+\s*:/.test(l.trim()));
  if (!hasKeyVal) return null;

  const rows = fmLines.map((line) => {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      if (/^[a-zA-Z0-9_-]+$/.test(key)) {
        const val = line.slice(colonIdx + 1).trim();
        return `<div class="fm-row"><span class="fm-key">${escapeHtml(key)}</span><span class="fm-val">${escapeHtml(val)}</span></div>`;
      }
    }
    return `<div class="fm-row"><span class="fm-val">${escapeHtml(line.trim())}</span></div>`;
  });

  return {
    html: `<div class="frontmatter-card">\n<div class="fm-title">Document Metadata</div>\n${rows.join('\n')}\n</div>`,
    startIndex: endIndex + 1,
  };
}

/**
 * Converts Markdown text into sanitized HTML body.
 */
export function markdownToHtml(markdown: string): string {
  if (!markdown.trim()) return '';

  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];

  let startIndex = 0;
  const frontmatter = extractFrontmatter(lines);
  if (frontmatter) {
    out.push(frontmatter.html);
    startIndex = frontmatter.startIndex;
  }

  let inCodeBlock = false;
  let fenceChar = '`';
  let fenceLen = 3;
  let codeLang = '';
  let codeLines: string[] = [];

  let inMathBlock = false;
  let mathLines: string[] = [];

  const listStack: ListFrame[] = [];
  let inBlockquote = false;
  let quoteLines: string[] = [];

  let tableHeader: string[] | null = null;
  let tableAlignments: string[] = [];
  let tableRows: string[][] = [];

  const footnotes: Array<{ id: string; text: string }> = [];

  function flushLists(targetIndent = -1) {
    while (listStack.length > 0) {
      const top = listStack.at(-1);
      if (!top) break;
      if (targetIndent >= 0 && top.indent <= targetIndent) break;
      listStack.pop();
      out.push(top.kind === 'ol' ? '</ol>' : '</ul>');
    }
  }

  function flushAllLists() {
    while (listStack.length > 0) {
      const top = listStack.pop()!;
      out.push(top.kind === 'ol' ? '</ol>' : '</ul>');
    }
  }

  function flushBlockquote() {
    if (!inBlockquote) return;

    const firstLine = quoteLines[0]?.trim() || '';
    const alertMatch = firstLine.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i);

    if (alertMatch) {
      const key = alertMatch[1].toUpperCase();
      const meta = ALERT_META[key];
      const bodyLines = quoteLines.slice(1).filter((l, idx) => idx > 0 || l.trim() !== '');
      const innerHtml = bodyLines.length
        ? bodyLines.map((l) => `<p>${parseInlineMarkdown(l)}</p>`).join('\n')
        : '';
      out.push(
        `<div class="markdown-alert markdown-alert-${meta.className}">\n<p class="markdown-alert-title">${meta.label}</p>\n${innerHtml}\n</div>`
      );
    } else {
      const content = quoteLines.map((l) => `<p>${parseInlineMarkdown(l)}</p>`).join('\n');
      out.push(`<blockquote>\n${content}\n</blockquote>`);
    }

    inBlockquote = false;
    quoteLines = [];
  }

  function flushTable() {
    if (tableHeader) {
      let html = '<table class="markdown-table">\n<thead>\n<tr>\n';
      tableHeader.forEach((h, i) => {
        const align = tableAlignments[i] ? ` style="text-align: ${tableAlignments[i]}"` : '';
        html += `  <th${align}>${parseInlineMarkdown(h.trim())}</th>\n`;
      });
      html += '</tr>\n</thead>\n<tbody>\n';

      tableRows.forEach((row) => {
        html += '<tr>\n';
        tableHeader?.forEach((_, i) => {
          const cell = (row[i] || '').trim();
          const align = tableAlignments[i] ? ` style="text-align: ${tableAlignments[i]}"` : '';
          html += `  <td${align}>${parseInlineMarkdown(cell)}</td>\n`;
        });
        html += '</tr>\n';
      });

      html += '</tbody>\n</table>';
      out.push(html);

      tableHeader = null;
      tableAlignments = [];
      tableRows = [];
    }
  }

  function emitCodeBlock(lang: string, rawLines: string[]) {
    const rawCode = rawLines.join('\n');
    const normalizedLang = lang.trim().toLowerCase();

    if (normalizedLang === 'mermaid') {
      const escaped = escapeHtml(rawCode);
      out.push(
        `<div class="mermaid-block" data-mermaid="true">\n` +
          `  <div class="mermaid-toolbar">\n` +
          `    <span class="mermaid-badge">Mermaid Diagram</span>\n` +
          `    <button type="button" class="mermaid-toggle-btn" onclick="toggleMermaidSource(this)">View Source</button>\n` +
          `  </div>\n` +
          `  <pre class="mermaid">${escaped}</pre>\n` +
          `  <pre class="mermaid-source" style="display:none"><code>${escaped}</code></pre>\n` +
          `</div>`
      );
      return;
    }

    const codeContent = escapeHtml(rawCode);
    const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : '';
    out.push(`<pre${langClass}><code>${codeContent}</code></pre>`);
  }

  for (let i = startIndex; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Fenced code block start/end (supports ``` and ```` and ~~~)
    const fencePrefixMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (fencePrefixMatch) {
      const marker = fencePrefixMatch[1];
      const rest = trimmed.slice(marker.length).trim();

      if (inCodeBlock) {
        if (marker.startsWith(fenceChar) && marker.length >= fenceLen && rest === '') {
          emitCodeBlock(codeLang, codeLines);
          inCodeBlock = false;
          codeLines = [];
          codeLang = '';
          continue;
        }
      } else {
        flushAllLists();
        flushBlockquote();
        flushTable();
        inCodeBlock = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
        codeLang = rest;
        continue;
      }
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    // Display math block: $$ ... $$
    if (trimmed === '$$') {
      if (inMathBlock) {
        out.push(`<div class="math-block">$$\n${escapeHtml(mathLines.join('\n'))}\n$$</div>`);
        inMathBlock = false;
        mathLines = [];
      } else {
        flushAllLists();
        flushBlockquote();
        flushTable();
        inMathBlock = true;
      }
      continue;
    }

    if (inMathBlock) {
      mathLines.push(rawLine);
      continue;
    }

    // Single-line display math: $$expr$$
    const singleLineMath = trimmed.match(/^\$\$(.+)\$\$$/);
    if (singleLineMath) {
      flushAllLists();
      flushBlockquote();
      flushTable();
      out.push(`<div class="math-block">$$${escapeHtml(singleLineMath[1])}$$</div>`);
      continue;
    }

    // Blank line
    if (!trimmed) {
      flushAllLists();
      flushBlockquote();
      flushTable();
      continue;
    }

    // Pass-through HTML block tags (e.g. <details>, </details>, <summary>...</summary>)
    if (/^<\/?(details|summary)(\s|>|$)/i.test(trimmed)) {
      flushAllLists();
      flushBlockquote();
      flushTable();
      out.push(trimmed);
      continue;
    }

    // Footnote definition: [^id]: text
    const footnotePrefix = /^\[\^([^\]]+)\]:/.exec(trimmed);
    if (footnotePrefix) {
      const fnText = trimmed.slice(footnotePrefix[0].length).trim();
      if (fnText) {
        flushAllLists();
        flushBlockquote();
        flushTable();
        footnotes.push({ id: footnotePrefix[1], text: fnText });
        continue;
      }
    }

    // Horizontal Rule: ---, ***, ___
    if (/^(?:[-*_]\s*){3,}$/.test(trimmed)) {
      flushAllLists();
      flushBlockquote();
      flushTable();
      out.push('<hr />');
      continue;
    }

    // Table rows
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushAllLists();
      flushBlockquote();

      const cells = trimmed
        .slice(1, -1)
        .split(/(?<!\\)\|/)
        .map((c) => c.replace(/\\\|/g, '|').trim());

      // Check if this is the separator row: | --- | :---: | ---: |
      const isSeparator = cells.every((c) => /^:?-+:?$/.test(c));

      if (isSeparator && tableHeader) {
        tableAlignments = cells.map((c) => {
          if (c.startsWith(':') && c.endsWith(':')) return 'center';
          if (c.endsWith(':')) return 'right';
          return 'left';
        });
        continue;
      }

      if (!tableHeader) {
        tableHeader = cells;
      } else {
        tableRows.push(cells);
      }
      continue;
    } else {
      flushTable();
    }

    // Headings: # to ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      flushAllLists();
      flushBlockquote();
      const level = headingMatch[1].length;
      const text = parseInlineMarkdown(headingMatch[2]);
      out.push(`<h${level}>${text}</h${level}>`);
      continue;
    }

    // Blockquotes: > quote
    if (trimmed.startsWith('>')) {
      flushAllLists();
      inBlockquote = true;
      quoteLines.push(trimmed.replace(/^>\s?/, ''));
      continue;
    } else if (inBlockquote) {
      flushBlockquote();
    }

    // List items (supporting indentation)
    const indentMatch = rawLine.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1].replace(/\t/g, '  ').length : 0;

    // Task list: - [ ] or - [x]
    const taskMatch = /^[-*+]\s+\[([ xX])\]\s+(.*)$/.exec(trimmed);
    if (taskMatch) {
      flushLists(indent);
      const top = listStack.at(-1);
      if (top?.indent !== indent || top?.kind !== 'task-ul') {
        if (top?.indent === indent && top?.kind !== 'task-ul') {
          listStack.pop();
          out.push(top.kind === 'ol' ? '</ol>' : '</ul>');
        }
        listStack.push({ indent, kind: 'task-ul' });
        out.push('<ul class="task-list">');
      }
      const isChecked = taskMatch[1].toLowerCase() === 'x';
      const text = parseInlineMarkdown(taskMatch[2]);
      out.push(
        `<li class="task-list-item"><input type="checkbox"${isChecked ? ' checked' : ''} disabled /> ${text}</li>`
      );
      continue;
    }

    // Unordered list: -, *, +
    const ulMatch = /^[-*+]\s+(.*)$/.exec(trimmed);
    if (ulMatch) {
      flushLists(indent);
      const top = listStack.at(-1);
      if (top?.indent !== indent || top?.kind !== 'ul') {
        if (top?.indent === indent && top?.kind !== 'ul') {
          listStack.pop();
          out.push(top.kind === 'ol' ? '</ol>' : '</ul>');
        }
        listStack.push({ indent, kind: 'ul' });
        out.push('<ul>');
      }
      out.push(`<li>${parseInlineMarkdown(ulMatch[1])}</li>`);
      continue;
    }

    // Ordered list: 1., 2., etc.
    const olMatch = /^\d+\.\s+(.*)$/.exec(trimmed);
    if (olMatch) {
      flushLists(indent);
      const top = listStack.at(-1);
      if (top?.indent !== indent || top?.kind !== 'ol') {
        if (top?.indent === indent && top?.kind !== 'ol') {
          listStack.pop();
          out.push('</ul>');
        }
        listStack.push({ indent, kind: 'ol' });
        out.push('<ol>');
      }
      out.push(`<li>${parseInlineMarkdown(olMatch[1])}</li>`);
      continue;
    }

    // Regular paragraph
    flushAllLists();
    out.push(`<p>${parseInlineMarkdown(trimmed)}</p>`);
  }

  // Flush remaining open blocks
  if (inCodeBlock) {
    emitCodeBlock(codeLang, codeLines);
  }
  if (inMathBlock) {
    out.push(`<div class="math-block">$$\n${escapeHtml(mathLines.join('\n'))}\n$$</div>`);
  }
  flushAllLists();
  flushBlockquote();
  flushTable();

  if (footnotes.length > 0) {
    const items = footnotes
      .map(
        (fn) =>
          `<li id="fn-${escapeHtml(fn.id)}">${parseInlineMarkdown(fn.text)} <a href="#fnref-${escapeHtml(fn.id)}" class="footnote-backref">↩</a></li>`
      )
      .join('\n');
    out.push(`<section class="footnotes">\n<hr />\n<ol>\n${items}\n</ol>\n</section>`);
  }

  return out.join('\n');
}

/**
 * Wraps Markdown-generated HTML with GitHub-style typography, dark mode styles,
 * Mermaid.js diagram rendering, KaTeX math rendering, and code copy buttons.
 */
export function wrapMarkdownHtml(
  bodyHtml: string,
  options: { title?: string; darkMode?: boolean } = {}
): string {
  const title = options.title || 'Markdown Document Preview';
  const hasMermaid = bodyHtml.includes('class="mermaid"');
  const hasMath = bodyHtml.includes('class="math-block"') || bodyHtml.includes('class="math-inline"');
  const hasCode = bodyHtml.includes('<pre');

  const explicitDark = options.darkMode === true;
  const explicitLight = options.darkMode === false;
  const htmlClass = explicitDark ? ' class="dark"' : '';

  const darkVars = `
      --bg: #0d1117;
      --text: #e6edf3;
      --border: #30363d;
      --muted: #848d97;
      --code-bg: #161b22;
      --accent: #2f81f7;
      --quote-border: #3b434b;
      --table-row-even: #161b22;
      --card-bg: #161b22;
      --note-color: #2f81f7;
      --tip-color: #3fb950;
      --important-color: #a371f7;
      --warning-color: #d29922;
      --caution-color: #f85149;`;

  let themeCss = `@media (prefers-color-scheme: dark) { :root { ${darkVars} } }`;
  if (explicitDark) {
    themeCss = `:root { ${darkVars} }`;
  } else if (explicitLight) {
    themeCss = '';
  }

  let isDarkExpr = "window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches";
  if (explicitDark) {
    isDarkExpr = 'true';
  } else if (explicitLight) {
    isDarkExpr = 'false';
  }

  const katexHead = hasMath
    ? `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous" />`
    : '';

  const katexScripts = hasMath
    ? `<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" crossorigin="anonymous"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" crossorigin="anonymous" onload="if (window.renderMathInElement) { renderMathInElement(document.body, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}], throwOnError: false }); }"></script>`
    : '';

  const mermaidScripts = hasMermaid
    ? `<script>
    function toggleMermaidSource(btn) {
      var block = btn.closest('.mermaid-block');
      if (!block) return;
      var diagram = block.querySelector('.mermaid');
      var source = block.querySelector('.mermaid-source');
      if (!diagram || !source) return;
      var showingSource = source.style.display !== 'none';
      source.style.display = showingSource ? 'none' : 'block';
      diagram.style.display = showingSource ? 'flex' : 'none';
      btn.textContent = showingSource ? 'View Source' : 'View Diagram';
    }
  </script>
  <script type="module">
    const isDark = ${isDarkExpr};
    async function renderMermaidDiagrams() {
      const nodes = document.querySelectorAll('.mermaid');
      if (!nodes.length) return;
      try {
        const mod = await import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs');
        const mermaid = mod.default;
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'loose',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
        });
        for (const el of nodes) {
          try {
            const id = 'mermaid-' + Math.random().toString(36).slice(2, 10);
            const code = el.textContent || '';
            const { svg } = await mermaid.render(id, code);
            el.innerHTML = svg;
          } catch (err) {
            const block = el.closest('.mermaid-block');
            const errBox = document.createElement('div');
            errBox.className = 'mermaid-error';
            errBox.textContent = 'Mermaid syntax error: ' + (err && err.message ? err.message : String(err));
            el.innerHTML = '';
            el.appendChild(errBox);
            if (block) {
              const src = block.querySelector('.mermaid-source');
              if (src) src.style.display = 'block';
            }
          }
        }
      } catch (loadErr) {
        for (const el of nodes) {
          const block = el.closest('.mermaid-block');
          el.innerHTML = '<div class="mermaid-error">Could not load Mermaid renderer (offline or blocked CDN). Showing raw diagram source below.</div>';
          if (block) {
            const src = block.querySelector('.mermaid-source');
            if (src) src.style.display = 'block';
          }
        }
      }
    }
    renderMermaidDiagrams();
  </script>`
    : '';

  const copyCodeScript = hasCode
    ? `<script>
    document.querySelectorAll('.markdown-body > pre, .markdown-body details pre').forEach(function (pre) {
      if (pre.classList.contains('mermaid') || pre.classList.contains('mermaid-source')) return;
      var wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy-btn';
      btn.textContent = 'Copy';
      btn.addEventListener('click', function () {
        var code = pre.querySelector('code');
        var text = code ? code.textContent : pre.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text || '');
        }
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1500);
      });
      wrapper.appendChild(btn);
    });
  </script>`
    : '';

  return `<!DOCTYPE html>
<html lang="en"${htmlClass}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  ${katexHead}
  <style>
    :root {
      --bg: #ffffff;
      --text: #1f2328;
      --border: #d0d7de;
      --muted: #656d76;
      --code-bg: #f6f8fa;
      --accent: #0969da;
      --quote-border: #d0d7de;
      --table-row-even: #f6f8fa;
      --card-bg: #f6f8fa;
      --note-color: #0969da;
      --tip-color: #1a7f37;
      --important-color: #8250df;
      --warning-color: #9a6700;
      --caution-color: #cf222e;
    }
    ${themeCss}
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      font-size: 15px;
      line-height: 1.65;
      color: var(--text);
      background-color: var(--bg);
      margin: 0;
      padding: 32px 24px;
      word-wrap: break-word;
    }
    .markdown-body {
      max-width: 900px;
      margin: 0 auto;
    }
    h1, h2, h3, h4, h5, h6 {
      margin-top: 24px;
      margin-bottom: 16px;
      font-weight: 600;
      line-height: 1.25;
    }
    h1 { font-size: 2em; padding-bottom: 0.3em; border-bottom: 1px solid var(--border); }
    h2 { font-size: 1.5em; padding-bottom: 0.3em; border-bottom: 1px solid var(--border); }
    h3 { font-size: 1.25em; }
    h4 { font-size: 1em; }
    p { margin-top: 0; margin-bottom: 16px; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    hr { height: 0.25em; padding: 0; margin: 24px 0; background-color: var(--border); border: 0; }
    blockquote {
      margin: 0 0 16px;
      padding: 0 1em;
      color: var(--muted);
      border-left: 0.25em solid var(--quote-border);
    }
    .markdown-alert {
      padding: 10px 16px;
      margin-bottom: 16px;
      border-left: 0.25em solid var(--note-color);
      background-color: var(--card-bg);
      border-radius: 0 6px 6px 0;
    }
    .markdown-alert-title {
      font-weight: 600;
      font-size: 13px;
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .markdown-alert > p:last-child { margin-bottom: 0; }
    .markdown-alert-note { border-left-color: var(--note-color); }
    .markdown-alert-note .markdown-alert-title { color: var(--note-color); }
    .markdown-alert-tip { border-left-color: var(--tip-color); }
    .markdown-alert-tip .markdown-alert-title { color: var(--tip-color); }
    .markdown-alert-important { border-left-color: var(--important-color); }
    .markdown-alert-important .markdown-alert-title { color: var(--important-color); }
    .markdown-alert-warning { border-left-color: var(--warning-color); }
    .markdown-alert-warning .markdown-alert-title { color: var(--warning-color); }
    .markdown-alert-caution { border-left-color: var(--caution-color); }
    .markdown-alert-caution .markdown-alert-title { color: var(--caution-color); }

    .frontmatter-card {
      margin-bottom: 20px;
      padding: 12px 16px;
      border: 1px solid var(--border);
      background-color: var(--card-bg);
      border-radius: 8px;
      font-size: 13px;
    }
    .fm-title {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--muted);
      margin-bottom: 8px;
    }
    .fm-row {
      display: flex;
      gap: 12px;
      padding: 2px 0;
    }
    .fm-key {
      font-weight: 600;
      min-width: 110px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    .fm-val { color: var(--text); }

    ul, ol { padding-left: 2em; margin-top: 0; margin-bottom: 16px; }
    ul ul, ul ol, ol ul, ol ol { margin-top: 0.25em; margin-bottom: 0.25em; }
    li + li { margin-top: 0.25em; }
    ul.task-list { list-style-type: none; padding-left: 0; }
    ul ul.task-list { padding-left: 1.5em; }
    li.task-list-item { display: flex; align-items: center; gap: 8px; }
    li.task-list-item input { margin: 0; }
    code {
      padding: 0.2em 0.4em;
      margin: 0;
      font-size: 85%;
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
      background-color: var(--code-bg);
      border-radius: 6px;
    }
    .code-block-wrapper {
      position: relative;
      margin-bottom: 16px;
    }
    .code-block-wrapper pre {
      margin-bottom: 0;
    }
    .code-copy-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      padding: 3px 8px;
      font-size: 11px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--muted);
      background-color: var(--bg);
      border: 1px solid var(--border);
      border-radius: 5px;
      cursor: pointer;
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    .code-block-wrapper:hover .code-copy-btn,
    .code-copy-btn:focus {
      opacity: 1;
    }
    pre {
      padding: 16px;
      overflow: auto;
      font-size: 85%;
      line-height: 1.45;
      background-color: var(--code-bg);
      border-radius: 6px;
      border: 1px solid var(--border);
      margin-top: 0;
      margin-bottom: 16px;
    }
    pre code {
      padding: 0;
      background-color: transparent;
      border: 0;
      font-size: 100%;
    }
    .mermaid-block {
      margin-bottom: 18px;
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      background-color: var(--bg);
    }
    .mermaid-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 12px;
      background-color: var(--code-bg);
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .mermaid-badge {
      color: var(--muted);
      font-weight: 600;
    }
    .mermaid-toggle-btn {
      padding: 2px 8px;
      font-size: 11px;
      border-radius: 4px;
      border: 1px solid var(--border);
      background-color: var(--bg);
      color: var(--text);
      cursor: pointer;
    }
    pre.mermaid {
      margin: 0;
      border: 0;
      border-radius: 0;
      background-color: transparent;
      display: flex;
      justify-content: center;
      padding: 16px;
      overflow-x: auto;
    }
    pre.mermaid svg {
      max-width: 100%;
      height: auto;
    }
    pre.mermaid-source {
      margin: 0;
      border: 0;
      border-top: 1px solid var(--border);
      border-radius: 0;
    }
    .mermaid-error {
      color: var(--caution-color);
      font-size: 13px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      white-space: pre-wrap;
    }
    .math-block {
      margin: 16px 0;
      padding: 12px 16px;
      overflow-x: auto;
      text-align: center;
      background-color: var(--code-bg);
      border-radius: 6px;
    }
    table.markdown-table {
      border-spacing: 0;
      border-collapse: collapse;
      width: 100%;
      margin-top: 0;
      margin-bottom: 16px;
      overflow: auto;
      display: block;
    }
    table.markdown-table th, table.markdown-table td {
      padding: 8px 14px;
      border: 1px solid var(--border);
    }
    table.markdown-table th {
      font-weight: 600;
      background-color: var(--code-bg);
    }
    table.markdown-table tr:nth-child(2n) {
      background-color: var(--table-row-even);
    }
    details {
      margin-bottom: 16px;
      padding: 8px 14px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background-color: var(--card-bg);
    }
    summary {
      cursor: pointer;
      font-weight: 600;
    }
    .footnotes {
      font-size: 13px;
      color: var(--muted);
    }
    img {
      max-width: 100%;
      box-sizing: border-box;
      border-radius: 6px;
    }
  </style>
</head>
<body>
  <div class="markdown-body">
    ${bodyHtml}
  </div>
  ${katexScripts}
  ${mermaidScripts}
  ${copyCodeScript}
</body>
</html>`;
}

/**
 * Sample Markdown templates for quick testing.
 */
export const SAMPLE_MARKDOWN_TEMPLATES = [
  {
    id: 'api-documentation',
    name: 'API Reference & Spec',
    description: 'REST API documentation with request parameters, JSON responses, and status codes',
    content: `# Payment Gateway API v2

The Payment Gateway API allows client applications to initiate transactions, check status, and process refunds.

> **Note**: All requests must include the \`Authorization: Bearer <TOKEN>\` header.

---

## Endpoint Overview

| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| \`POST\` | \`/v2/charges\` | Create a new payment charge | Active |
| \`GET\` | \`/v2/charges/:id\` | Retrieve charge details | Active |
| \`POST\` | \`/v2/refunds\` | Issue a full or partial refund | Beta |

---

## Create Charge Example

\`\`\`json
{
  "amount": 4999,
  "currency": "SAR",
  "customer": "cust_8829104",
  "description": "DevTools Suite Pro Subscription"
}
\`\`\`

### Checklist for Go-Live:
- [x] Configure production webhook URLs
- [x] Verify TLS 1.3 certificate pinning
- [ ] Run automated load testing suite
- [ ] Enable two-factor authentication for API keys

For questions or support, visit [DevTools Documentation](https://devtools.internal).
`,
  },
  {
    id: 'feature-spec',
    name: 'Engineering Design Spec',
    description: 'Technical RFC spec with architecture notes, requirements, and tables',
    content: `# RFC-042: Real-time Markdown & HTML Live Previewer

- **Author**: Engineering Team
- **Date**: 2026-10-08
- **Status**: \`Approved\`

## 1. Problem Statement
Developers frequently work with both raw **HTML** templates and **Markdown** documents (.md). Having separate single-purpose tools causes unnecessary context switching.

## 2. Proposed Architecture
We propose a unified **Markup & Document Previewer** with:
1. Instant mode toggle: \`[ HTML ]\` <-> \`[ Markdown ]\`
2. Sandboxed iframe rendering
3. Multi-device responsive viewports (Desktop, Tablet, Mobile)

### Comparison Matrix:

| Feature | HTML Mode | Markdown Mode |
| :--- | :--- | :--- |
| Source Syntax | HTML5 | CommonMark / GFM |
| Formatting | Indent / Minify | GFM Tables, Code blocks |
| Output | Live DOM Sandbox | Styled GitHub Preview |
| Export | .html | .md / .html |

\`\`\`typescript
interface ViewerConfig {
  mode: 'html' | 'markdown';
  viewport: 'desktop' | 'tablet' | 'mobile';
  layout: 'split' | 'preview' | 'code';
}
\`\`\`

> *"Simplicity is a prerequisite for reliability."*
`,
  },
  {
    id: 'agent-architecture-diagrams',
    name: 'Agent Docs & Mermaid Diagrams',
    description: 'Full-featured agent-generated spec with Flowchart, Sequence, ER, State diagrams, alerts, and math',
    content: `---
title: Order Processing Architecture
author: AI Engineering Agent
status: Draft
version: 2.1.0
---

# Order Processing & Fulfillment Architecture

> [!NOTE]
> This document demonstrates agent-generated Markdown features including Mermaid diagrams, GitHub callouts, nested task lists, and LaTeX math.

## 1. System Request Flow (Flowchart)

\`\`\`mermaid
flowchart LR
    Client["Web / Mobile Client"] -->|POST /orders| Gateway["API Gateway"]
    Gateway --> Auth{"JWT Valid?"}
    Auth -->|No| Reject["401 Unauthorized"]
    Auth -->|Yes| OrderSvc["Order Service"]
    OrderSvc -->|Publish| Queue[("Kafka Topic")]
    Queue --> Payment["Payment Worker"]
    Queue --> Inventory["Inventory Worker"]
\`\`\`

## 2. Checkout Sequence (Sequence Diagram)

\`\`\`mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant API as Order API
    participant Pay as Payment Gateway
    participant DB as PostgreSQL

    U->>API: Submit Checkout
    API->>DB: Insert Order (PENDING)
    API->>Pay: Authorize Card
    alt Payment Approved
        Pay-->>API: 200 OK (tx_991)
        API->>DB: Update Order (CONFIRMED)
        API-->>U: 201 Created
    else Payment Declined
        Pay-->>API: 402 Declined
        API->>DB: Update Order (FAILED)
        API-->>U: 402 Payment Required
    end
\`\`\`

## 3. Data Model (Entity Relationship Diagram)

\`\`\`mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    PRODUCT ||--o{ LINE_ITEM : referenced_by
    CUSTOMER {
        uuid id PK
        string email
    }
    ORDER {
        uuid id PK
        string status
        decimal total
    }
\`\`\`

## 4. Order Lifecycle (State Diagram)

\`\`\`mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Confirmed: Payment Captured
    Pending --> Cancelled: Timeout / User Cancel
    Confirmed --> Shipped: Carrier Pickup
    Shipped --> Delivered: POD Signed
    Delivered --> [*]
\`\`\`

## 5. Domain Model (Class Diagram)

\`\`\`mermaid
classDiagram
    class Order {
        +UUID id
        +OrderStatus status
        +Money total
        +confirm() void
        +cancel(reason) void
    }
    class LineItem {
        +UUID sku
        +int quantity
        +Money unitPrice
    }
    class Payment {
        +String txId
        +capture() bool
        +refund() bool
    }
    Order "1" *-- "1..*" LineItem : contains
    Order "1" --> "0..1" Payment : settled_by
\`\`\`

## 6. Release Roadmap (Gantt Chart)

\`\`\`mermaid
gantt
    title Q4 Platform Rollout
    dateFormat  YYYY-MM-DD
    section Core API
    Schema & Migrations     :done,    des1, 2026-10-01, 5d
    Order Service           :active,  des2, 2026-10-06, 7d
    section Integrations
    Payment Gateway         :         des3, after des2, 5d
    Load Testing            :         des4, after des3, 4d
\`\`\`

## 7. Branching Strategy (Git Graph)

\`\`\`mermaid
gitGraph
    commit id: "init"
    branch feat/orders
    checkout feat/orders
    commit id: "schema"
    commit id: "api"
    checkout main
    merge feat/orders id: "v2.0" tag: "v2.0.0"
    branch hotfix/retry
    commit id: "idempotency"
    checkout main
    merge hotfix/retry tag: "v2.0.1"
\`\`\`

## 8. Traffic & Latency Metrics (Pie & XY Chart)

\`\`\`mermaid
pie showData
    title Order Volume by Channel
    "Web App" : 52
    "Mobile iOS" : 28
    "Mobile Android" : 15
    "Partner API" : 5
\`\`\`

\`\`\`mermaid
xychart-beta
    title "Monthly Order Throughput (k)"
    x-axis [Jan, Feb, Mar, Apr, May, Jun]
    y-axis "Orders (thousands)" 0 --> 120
    bar [42, 55, 68, 74, 92, 110]
    line [40, 52, 65, 70, 88, 105]
\`\`\`

## 9. System Architecture (Mindmap)

\`\`\`mermaid
mindmap
  root((Order Platform))
    Gateway
      Rate Limiting
      JWT Auth
    Core Services
      Orders
      Payments
      Inventory
    Observability
      OpenTelemetry
      Prometheus
      Alertmanager
\`\`\`

## 10. Incident & Milestone Timeline

\`\`\`mermaid
timeline
    title Platform Evolution
    2026 Q1 : Monolith Split : Kafka Event Bus
    2026 Q2 : Multi-Region Read Replicas
    2026 Q3 : Zero-Downtime Migrations : Automated Canary
\`\`\`

## 11. Priority Matrix (Quadrant Chart)

\`\`\`mermaid
quadrantChart
    title Engineering Initiatives
    x-axis Low Effort --> High Effort
    y-axis Low Impact --> High Impact
    quadrant-1 Strategic Bets
    quadrant-2 Quick Wins
    quadrant-3 Fill-ins
    quadrant-4 Re-evaluate
    Idempotency Keys: [0.25, 0.88]
    Multi-Region Active: [0.85, 0.90]
    Legacy UI Tweaks: [0.30, 0.25]
    Custom Protocol: [0.80, 0.30]
\`\`\`

> [!WARNING]
> Ensure idempotency keys are included on all \`POST /orders\` retries to prevent duplicate charges.

> [!TIP]
> Use **Full Screen** mode or **Preview** layout in the toolbar above to read wide diagrams comfortably.

## 12. Rollout Checklist & Math

- [x] Core schema & migrations
  - [x] \`orders\` table with composite index
  - [ ] Partitioning by \`created_at\`
- [ ] Observability dashboards

Throughput target: $R_{max} = \\frac{N_{workers} \\times 1000}{T_{avg}}$ requests/sec.
`,
  },
];
