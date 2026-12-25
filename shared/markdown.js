// Turns a post's text into HTML: headings, bold, italics, links, pictures, lists, quotes, code and lines.
// Everything typed is escaped first, so a post can never run code or change the page around it.

export const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const safeAddress = (address) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(address) ? address : '#');
const ADDRESS = '\\(((?:[^()\\s]|\\([^()\\s]*\\))+)\\)';
const PICTURE = new RegExp(`!\\[([^\\]]*)\\]${ADDRESS}`, 'g');
const LINK = new RegExp(`\\[([^\\]]+)\\]${ADDRESS}`, 'g');

function inline(text) {
  const kept = []; // Finished HTML waits here, so later steps cannot touch it.
  const keep = (html) => `\0${kept.push(html) - 1}\0`;
  return escapeHtml(text.replaceAll('\0', ''))
    .replace(/`([^`]+)`/g, (_, code) => keep(`<code>${code}</code>`))
    .replace(PICTURE, (_, alt, src) => keep(`<img src="${safeAddress(src)}" alt="${alt}" loading="lazy">`))
    .replace(LINK, (_, words, href) => `${keep(`<a href="${safeAddress(href)}">`)}${words}${keep('</a>')}`)
    .replace(/https?:\/\/[^\s\0]*[^\s\0.,;:!?)]/g, (url) => keep(`<a href="${url}">${url}</a>`))
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/gs, '<strong>$1</strong>')
    .replace(/(?<![\w*])([*_])(\S(?:.*?\S)?)\1(?![\w*])/gs, '<em>$2</em>')
    .replace(/\0(\d+)\0/g, (_, i) => kept[i]);
}

const BLOCKS = {
  heading: /^(#{1,6})\s+(.+?)\s*#*$/,
  line: /^(-{3,}|\*{3,})$/,
  quote: /^>\s?/,
  bullet: /^\s*[-*+]\s+/,
  number: /^\s*\d+[.)]\s+/,
  code: /^```/,
};
const starts = (line) => Object.values(BLOCKS).some((block) => block.test(line));

export function toHtml(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;
  /** Takes the lines from here for as long as they fit. */
  const take = (fits) => {
    const from = i;
    while (i < lines.length && fits(lines[i])) i += 1;
    return lines.slice(from, i);
  };
  const list = (tag, mark) => {
    const items = [];
    while (i < lines.length && mark.test(lines[i])) {
      items.push([lines[i].replace(mark, ''), ...(i += 1, take((line) => line.trim() && !starts(line)))].join('\n'));
      // An empty line between two points does not end the list.
      if (!lines[i]?.trim() && mark.test(lines[i + 1] ?? '')) i += 1;
    }
    html.push(`<${tag}>${items.map((item) => `<li>${inline(item)}</li>`).join('')}</${tag}>`);
  };

  while (i < lines.length) {
    const line = lines[i];
    const heading = line.match(BLOCKS.heading);
    if (!line.trim()) i += 1;
    else if (heading) {
      const level = Math.min(Math.max(heading[1].length, 2), 4); // The title is the page's only h1.
      html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      i += 1;
    } else if (BLOCKS.line.test(line)) {
      html.push('<hr>');
      i += 1;
    } else if (BLOCKS.code.test(line)) {
      i += 1;
      html.push(`<pre><code>${escapeHtml(take((l) => !BLOCKS.code.test(l)).join('\n'))}</code></pre>`);
      i += 1;
    } else if (BLOCKS.quote.test(line)) {
      html.push(`<blockquote>${toHtml(take((l) => BLOCKS.quote.test(l)).map((l) => l.replace(BLOCKS.quote, '')).join('\n'))}</blockquote>`);
    } else if (BLOCKS.bullet.test(line)) list('ul', BLOCKS.bullet);
    else if (BLOCKS.number.test(line)) list('ol', BLOCKS.number);
    else {
      const first = lines[i];
      i += 1;
      html.push(`<p>${inline([first, ...take((l) => l.trim() && !starts(l))].join('\n'))}</p>`);
    }
  }
  return html.join('\n');
}
