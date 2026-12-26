import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import profile from '../site.config.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (name) => readFileSync(join(root, name), 'utf8');
const base = new URL(profile.url).pathname.replace(/\/$/, '');
const pages = readdirSync(root, { recursive: true }).filter((file) => file.endsWith('.html'));
const errors = new Set();
function verifyURL(url, file) {
  if (!url.startsWith('/') || url.startsWith('//')) return;
  const local = decodeURIComponent(url.split(/[?#]/)[0]);
  if (!local.startsWith(base + '/')) {
    errors.add(file + ' → ' + url);
    return;
  }
  const target = join(root, local.slice(base.length), local.endsWith('/') ? 'index.html' : '');
  if (!existsSync(target)) errors.add(file + ' → ' + url);
}
for (const page of pages) {
  const html = read(page);
  assert.ok(html.includes('rel="canonical"'), page);
  for (const match of html.matchAll(/\s(?:href|src|data-index)="([^"]+)"/g)) verifyURL(match[1], page);
}
const items = JSON.parse(read('search.json'));
if (existsSync(join(root, '_redirects'))) {
  for (const line of read('_redirects').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const [source, target] = line.trim().split(/\s+/);
    assert.ok(source && target && source !== target, '無效的轉址規則 ' + line);
    if (!base) verifyURL(target, '_redirects');
  }
}
const rss = read('rss.xml');
const sitemap = read('sitemap.xml');
assert.equal((rss.match(/<item>/g) || []).length, items.length, 'RSS 和搜尋篇數不同');
for (const item of items) {
  verifyURL(item.url, 'search.json');
  assert.ok(sitemap.includes(new URL(item.url, profile.url).href), 'Sitemap 缺少 ' + item.url);
}
assert.deepEqual([...errors], [], '站內連結或素材失效');
console.log('通過檢查，共 ' + pages.length + ' 頁、' + items.length + ' 篇文章。');
