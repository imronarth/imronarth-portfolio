// A deliberately small Markdown subset for article bodies, rendered with native components
// (no WebView, no HTML), so articles look the same on web, iOS and Android.
//   ## heading, ### subheading, - list item, 1. numbered item, > callout,
//   ```lang fenced code```, blank line = new paragraph; inline **bold** and `code`.

export type Block =
  | { type: 'h2' | 'h3' | 'p' | 'callout'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'code'; lang: string; code: string };

export type Inline = { text: string; bold?: boolean; code?: boolean };

export function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').trim().split('\n');
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flush();
      const lang = trimmed.slice(3).trim();
      const code: string[] = [];
      for (i += 1; i < lines.length && !lines[i].trim().startsWith('```'); i += 1) code.push(lines[i]);
      blocks.push({ type: 'code', lang, code: code.join('\n') });
    } else if (!trimmed) {
      flush();
    } else if (trimmed.startsWith('### ')) {
      flush();
      blocks.push({ type: 'h3', text: trimmed.slice(4) });
    } else if (trimmed.startsWith('## ')) {
      flush();
      blocks.push({ type: 'h2', text: trimmed.slice(3) });
    } else if (trimmed.startsWith('> ')) {
      flush();
      const text = [trimmed.slice(2)];
      while (lines[i + 1]?.trim().startsWith('> ')) text.push(lines[(i += 1)].trim().slice(2));
      blocks.push({ type: 'callout', text: text.join(' ') });
    } else if (/^(- |\d+\. )/.test(trimmed)) {
      flush();
      const ordered = /^\d+\. /.test(trimmed);
      const items: string[] = [];
      for (; i < lines.length && /^(- |\d+\. )/.test(lines[i].trim()); i += 1) {
        let item = lines[i].trim().replace(/^(- |\d+\. )/, '');
        // indented continuation lines belong to the item above
        while (lines[i + 1] && /^\s{2,}\S/.test(lines[i + 1]) && !/^(- |\d+\. )/.test(lines[i + 1].trim())) {
          item += ` ${lines[(i += 1)].trim()}`;
        }
        items.push(item);
      }
      i -= 1;
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
    } else {
      paragraph.push(trimmed);
    }
  }
  flush();
  return blocks;
}

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    const token = match[0];
    parts.push(token.startsWith('**') ? { text: token.slice(2, -2), bold: true } : { text: token.slice(1, -1), code: true });
    last = match.index + token.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

export const readingTime = (source: string) => `${Math.max(3, Math.round(source.split(/\s+/).length / 220))} min read`;
