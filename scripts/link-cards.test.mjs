import assert from 'node:assert/strict';
import test from 'node:test';
import { articleParts } from '../src/lib/link-cards.mjs';
import { fetchTitle, readTitle } from '../src/lib/link-titles.mjs';

const site = 'https://blog.example.org/';
const external = '<a href="https://www.news.example/article?a=1&amp;b=2">報導 &amp; 後續</a>';
const offline = () => assert.fail('unexpected title request');

test('group consecutive references, preserving the URL, label and surrounding HTML', async () => {
  const before = '<h2 id="news">新聞</h2>\n';
  const middle = '<p>補充一點</p>';
  const after = '<pre><code>code &amp; text</code></pre>';
  const p = '<p>' + external + '</p>';
  const parts = await articleParts(before + p + '\n\n' + p + middle + p + after, site, {
    resolveTitle: offline,
  });
  assert.deepEqual(
    parts.map((p) => p.html),
    [before, middle, after],
  );
  assert.deepEqual(
    parts.map((p) => p.cards.length),
    [2, 1, 0],
  );
  const [first] = parts[0].cards;
  assert.equal(first.title, '報導 & 後續');
  assert.equal(first.host, 'news.example');
  assert.equal(first.href, 'https://www.news.example/article?a=1&b=2');
});

test('preserve inline links, internal links, lists, quotes, images and code verbatim', async () => {
  const html = [
    '<p>延伸閱讀 ' + external + '</p>',
    '<p>' + external + ' ' + external + '</p>',
    '<p><a href="/posts/">文章</a></p>',
    '<p>https://blog.example.org/posts/</p>',
    '<p><a href="mailto:contact@example.org">寫信</a></p>',
    '<ul><li><p>' + external + '</p></li></ul>',
    '<blockquote><p>' + external + '</p></blockquote>',
    '<p><a href="https://news.example/"><img src="/art.png"></a></p>',
    '<p><a href="https://news.example/file" download>下載</a></p>',
    '<p><code>https://news.example/</code></p>',
    '<pre><code>&lt;p&gt;https://news.example/&lt;/p&gt;</code></pre>',
  ].join('\n');
  assert.deepEqual(await articleParts(html, site, { resolveTitle: offline }), [{ html, cards: [] }]);
});

test('resolve bare URLs, with readable fallbacks for offline sites and for drafts', async () => {
  const html =
    '<p>https://news.example/hello-world</p><p><a href="https://news.example/">https://news.example</a></p>';
  const [part] = await articleParts(html, site, {
    resolveTitle: async (url) => (url.endsWith('world') ? '標題' : undefined),
  });
  assert.deepEqual(
    part.cards.map((c) => c.title),
    ['標題', '前往網站'],
  );
  const [draft] = await articleParts(html, site, { draft: true, resolveTitle: offline });
  assert.deepEqual(
    draft.cards.map((c) => c.title),
    ['hello world', '前往網站'],
  );
});

test('use compact GitHub repository names while preserving custom titles', async () => {
  const url = 'https://github.com/org/project';
  const html = '<p>' + url + '</p><p><a href="' + url + '">專案原始碼</a></p>';
  const [part] = await articleParts(html, site, { resolveTitle: offline });
  assert.deepEqual(
    part.cards.map((c) => c.title),
    ['org/project', '專案原始碼'],
  );
});

test('use page metadata in priority order and ignore text outside the head', () => {
  assert.equal(readTitle('<title>Title</title><meta content="A &amp; B" property="og:title">'), 'A & B');
  assert.equal(readTitle('<meta name="twitter:title" content="Short">'), 'Short');
  assert.equal(
    readTitle('<title>  A\n  B </title><body><meta property="og:title" content="Ignore">'),
    'A B',
  );
  assert.equal(readTitle('<title>' + 'x'.repeat(241) + '</title>'), undefined);
});

test('skip requests for insecure, private and nonstandard URLs', () => {
  for (const url of [
    'http://news.example.org/',
    'https://localhost/',
    'https://server.local/',
    'https://127.0.0.1/',
    'https://[::1]/',
    'https://user@news.example.org/',
    'https://news.example.org:8080/',
  ]) {
    assert.equal(fetchTitle(url), undefined);
  }
});
