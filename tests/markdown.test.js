import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toHtml } from '../shared/markdown.js';

const cases = {
  'One\ntwo\n\nThree': '<p>One\ntwo</p>\n<p>Three</p>',
  '# Top\n## Next\n##### Deep': '<h2>Top</h2>\n<h2>Next</h2>\n<h4>Deep</h4>',
  '**bold** and *soft* and _soft_ but snake_case_name and 2 * 3 * 4': '<p><strong>bold</strong> and <em>soft</em> and <em>soft</em> but snake_case_name and 2 * 3 * 4</p>',
  '- one\n- **two**\n\n- three\n\nAfter': '<ul><li>one</li><li><strong>two</strong></li><li>three</li></ul>\n<p>After</p>',
  '1. one\n2. two\n   more': '<ol><li>one</li><li>two\n   more</li></ol>',
  '> said\n> twice': '<blockquote><p>said\ntwice</p></blockquote>',
  '```js\na < b && **c**\n\n# no\n```\nend': '<pre><code>a &lt; b &amp;&amp; **c**\n\n# no</code></pre>\n<p>end</p>',
  '```\nnever closed': '<pre><code>never closed</code></pre>',
  'Text\n## Heading\n---': '<p>Text</p>\n<h2>Heading</h2>\n<hr>',
  '[a_b **c**](https://a.test/x_y_z?q=1&r=(2))': '<p><a href="https://a.test/x_y_z?q=1&amp;r=(2)">a_b <strong>c</strong></a></p>',
  'See https://a.test/b_c_d.': '<p>See <a href="https://a.test/b_c_d">https://a.test/b_c_d</a>.</p>',
  '![A "shop"](/blog/a.webp)': '<p><img src="/blog/a.webp" alt="A &quot;shop&quot;" loading="lazy"></p>',
  'Use `**x**` here': '<p>Use <code>**x**</code> here</p>',
  '': '',
};
for (const [text, html] of Object.entries(cases)) {
  test(`writes ${JSON.stringify(text).slice(0, 40)}`, () => assert.equal(toHtml(text), html));
}

test('nothing typed in a post can run code', () => {
  const html = toHtml('<img src=x onerror=alert(1)>\n\n[a](javascript:alert(1)) [b](//evil.test) [c](data:text/html,x)\n\n![x" onerror="alert(1)](/a.webp)\n\n[d](https://a.test/"onclick="x) \u00000\u0000');
  assert.doesNotMatch(html.replace(/<(p|\/p|a href="[^"<>]*"|\/a|img src="[^"<>]*" alt="[^"<>]*" loading="lazy")>/g, ''), /[<>"]/);
  assert.doesNotMatch(html, /href="(?!#"|https:)/);
});
