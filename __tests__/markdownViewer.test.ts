import {
  markdownToHtml,
  wrapMarkdownHtml,
  getMarkdownStats,
  parseInlineMarkdown,
  SAMPLE_MARKDOWN_TEMPLATES,
} from '../lib/markdownViewer';

describe('markdownViewer library', () => {
  describe('getMarkdownStats', () => {
    it('calculates metrics for markdown text', () => {
      const md = `# Title

This is a paragraph with [link](https://example.com) and **bold** text.

## Subtitle
Another sentence.`;

      const stats = getMarkdownStats(md);
      expect(stats.characterCount).toBeGreaterThan(0);
      expect(stats.wordCount).toBeGreaterThan(5);
      expect(stats.headingCount).toBe(2);
      expect(stats.linkCount).toBe(1);
      expect(stats.diagramCount).toBe(0);
      expect(stats.readingTimeMinutes).toBe(1);
    });

    it('counts mermaid diagram blocks', () => {
      const md = `# Diagrams\n\n\`\`\`mermaid\nflowchart LR\n  A --> B\n\`\`\`\n\n\`\`\`mermaid\nsequenceDiagram\n  A->>B: Hi\n\`\`\``;
      const stats = getMarkdownStats(md);
      expect(stats.diagramCount).toBe(2);
    });

    it('handles empty input gracefully', () => {
      const stats = getMarkdownStats('');
      expect(stats.characterCount).toBe(0);
      expect(stats.wordCount).toBe(0);
      expect(stats.headingCount).toBe(0);
      expect(stats.linkCount).toBe(0);
    });
  });

  describe('parseInlineMarkdown', () => {
    it('parses bold, italic, strikethrough, and inline code', () => {
      expect(parseInlineMarkdown('**bold**')).toBe('<strong>bold</strong>');
      expect(parseInlineMarkdown('*italic*')).toBe('<em>italic</em>');
      expect(parseInlineMarkdown('~~strike~~')).toBe('<del>strike</del>');
      expect(parseInlineMarkdown('`code`')).toBe('<code>code</code>');
    });

    it('parses links and images', () => {
      expect(parseInlineMarkdown('[Google](https://google.com)')).toContain(
        '<a href="https://google.com"'
      );
      expect(parseInlineMarkdown('![Logo](https://example.com/logo.png)')).toContain(
        '<img src="https://example.com/logo.png" alt="Logo" />'
      );
    });
  });

  describe('markdownToHtml', () => {
    it('converts headings from h1 to h6', () => {
      const html = markdownToHtml('# Header 1\n## Header 2\n### Header 3');
      expect(html).toContain('<h1>Header 1</h1>');
      expect(html).toContain('<h2>Header 2</h2>');
      expect(html).toContain('<h3>Header 3</h3>');
    });

    it('converts fenced code blocks with language classes', () => {
      const md = '```typescript\nconst a = 1 < 2;\n```';
      const html = markdownToHtml(md);
      expect(html).toContain('<pre class="language-typescript"><code>const a = 1 &lt; 2;</code></pre>');
    });

    it('converts GFM tables with alignment', () => {
      const md = `| Header 1 | Header 2 |
| :--- | ---: |
| Left | Right |`;

      const html = markdownToHtml(md);
      expect(html).toContain('<table class="markdown-table">');
      expect(html).toContain('<th style="text-align: left">Header 1</th>');
      expect(html).toContain('<td style="text-align: left">Left</td>');
      expect(html).toContain('<td style="text-align: right">Right</td>');
    });

    it('converts unordered lists, ordered lists, and task lists', () => {
      const md = `- Item 1
- Item 2
- [x] Completed task
- [ ] Pending task
1. Numbered 1`;

      const html = markdownToHtml(md);
      expect(html).toContain('<li>Item 1</li>');
      expect(html).toContain('class="task-list"');
      expect(html).toContain('type="checkbox" checked');
      expect(html).toContain('type="checkbox"');
      expect(html).toContain('<ol>');
      expect(html).toContain('<li>Numbered 1</li>');
    });

    it('converts blockquotes and horizontal rules', () => {
      const md = `> Quote text here
---`;

      const html = markdownToHtml(md);
      expect(html).toContain('<blockquote>');
      expect(html).toContain('<p>Quote text here</p>');
      expect(html).toContain('<hr />');
    });

    it('returns empty string for empty input', () => {
      expect(markdownToHtml('')).toBe('');
      expect(markdownToHtml('   ')).toBe('');
    });

    it('renders mermaid code blocks with diagram container and source fallback', () => {
      const md = '```mermaid\nflowchart TD\n  A --> B\n```';
      const html = markdownToHtml(md);
      expect(html).toContain('class="mermaid-block"');
      expect(html).toContain('<pre class="mermaid">flowchart TD\n  A --&gt; B</pre>');
      expect(html).toContain('class="mermaid-source"');
    });

    it('supports variable-length 4-backtick fences containing 3-backtick blocks', () => {
      const md = '````markdown\n```ts\nconst x = 1;\n```\n````';
      const html = markdownToHtml(md);
      expect(html).toContain('<pre class="language-markdown"><code>```ts\nconst x = 1;\n```</code></pre>');
    });

    it('renders GitHub callout alerts', () => {
      const md = '> [!WARNING]\n> Watch out for rate limits.';
      const html = markdownToHtml(md);
      expect(html).toContain('class="markdown-alert markdown-alert-warning"');
      expect(html).toContain('Warning');
      expect(html).toContain('Watch out for rate limits.');
    });

    it('renders YAML frontmatter as metadata card', () => {
      const md = '---\ntitle: Spec\nauthor: Agent\n---\n\n# Heading';
      const html = markdownToHtml(md);
      expect(html).toContain('class="frontmatter-card"');
      expect(html).toContain('title');
      expect(html).toContain('Spec');
      expect(html).toContain('<h1>Heading</h1>');
    });

    it('renders nested lists, math blocks, and footnotes', () => {
      const md = `- Parent\n  - Child\n\n$$\nx^2 + y^2 = z^2\n$$\n\n$$E = mc^2$$\n\nPrice is $100 and inline math is $a + b$.\n\nSee note[^1].\n\n[^1]: Footnote text`;
      const html = markdownToHtml(md);
      expect(html).toContain('<li>Parent</li>\n<ul>\n<li>Child</li>\n</ul>');
      expect(html).toContain('class="math-block"');
      expect(html).toContain('E = mc^2');
      expect(html).toContain('class="math-inline"');
      expect(html).toContain('$100');
      expect(html).toContain('class="footnotes"');
      expect(html).toContain('Footnote text');
    });

    it('handles dirty inputs safely (XSS URLs, script tags, unclosed blocks, escaped pipes, CRLF/CR)', () => {
      const md = [
        '---',
        'not frontmatter without key value',
        '---',
        '',
        '[xss](javascript:alert(1)) ![bad](data:text/html,<script>1</script>) <script>alert(1)</script>',
        '',
        '`$x_1$` and \\$50',
        '',
        '| Col A | Col B |',
        '| :---: | --- |',
        '| a\\|b |',
        '',
        '<details>',
        '<summary>More</summary>',
        'Hidden text',
        '</details>',
        '',
        '~~~python',
        'print(1)',
        '~~~',
        '',
        '```mermaid',
        '</pre><script>evil()</script>',
      ].join('\r');

      const html = markdownToHtml(md);
      expect(html).not.toContain('javascript:');
      expect(html).not.toContain('<script>');
      expect(html).toContain('href="#"');
      expect(html).toContain('src="#"');
      expect(html).toContain('<code>$x_1$</code>');
      expect(html).toContain('style="text-align: center"');
      expect(html).toContain('a|b');
      expect(html).toContain('<details>');
      expect(html).toContain('<pre class="language-python"><code>print(1)</code></pre>');
      expect(html).toContain('&lt;/pre&gt;&lt;script&gt;evil()&lt;/script&gt;');
    });

    it('renders all GitHub alert types and flushes unclosed math blocks', () => {
      const md = [
        '> [!NOTE]',
        '> Note body',
        '',
        '> [!TIP]',
        '> Tip body',
        '',
        '> [!IMPORTANT]',
        '> Important body',
        '',
        '> [!CAUTION]',
        '> Caution body',
        '',
        '$$',
        'a = b',
      ].join('\n');

      const html = markdownToHtml(md);
      expect(html).toContain('markdown-alert-note');
      expect(html).toContain('markdown-alert-tip');
      expect(html).toContain('markdown-alert-important');
      expect(html).toContain('markdown-alert-caution');
      expect(html).toContain('class="math-block"');
    });
  });

  describe('wrapMarkdownHtml', () => {
    it('wraps HTML body in full HTML document with typography CSS', () => {
      const wrapped = wrapMarkdownHtml('<p>Hello World</p>', { title: 'Test Doc' });
      expect(wrapped).toContain('<!DOCTYPE html>');
      expect(wrapped).toContain('<title>Test Doc</title>');
      expect(wrapped).toContain('<div class="markdown-body">');
      expect(wrapped).toContain('<p>Hello World</p>');
      expect(wrapped).toContain('table.markdown-table');
      expect(wrapped).not.toContain('mermaid.esm.min.mjs');
    });

    it('includes Mermaid script when diagram blocks are present and respects darkMode', () => {
      const wrapped = wrapMarkdownHtml('<pre class="mermaid">graph TD; A-->B;</pre>', {
        darkMode: true,
      });
      expect(wrapped).toContain('mermaid.esm.min.mjs');
      expect(wrapped).toContain('<html lang="en" class="dark">');

      const light = wrapMarkdownHtml('<div class="math-block">$$x$$</div>', {
        darkMode: false,
      });
      expect(light).toContain('katex.min.js');
      expect(light).toContain('<html lang="en">');
    });
  });

  describe('SAMPLE_MARKDOWN_TEMPLATES', () => {
    it('contains valid templates with content', () => {
      expect(SAMPLE_MARKDOWN_TEMPLATES.length).toBeGreaterThan(0);
      SAMPLE_MARKDOWN_TEMPLATES.forEach((tpl) => {
        expect(tpl.id).toBeDefined();
        expect(tpl.name).toBeDefined();
        expect(tpl.content.length).toBeGreaterThan(20);
      });

      const diagramTpl = SAMPLE_MARKDOWN_TEMPLATES[2];
      const stats = getMarkdownStats(diagramTpl.content);
      expect(stats.diagramCount).toBe(12);
      const html = markdownToHtml(diagramTpl.content);
      expect(html).toContain('classDiagram');
      expect(html).toContain('gantt');
      expect(html).toContain('gitGraph');
      expect(html).toContain('quadrantChart');
      expect(html).toContain('xychart-beta');
      expect(html).toContain('mindmap');
    });
  });
});
