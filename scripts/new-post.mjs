import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import profile from '../site.config.mjs';

const [slug, ...title] = process.argv.slice(2).filter((arg, i) => i !== 0 || arg !== '--');
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(slug)) {
  console.error('用法　pnpm run new my-first-post "我的第一篇文章"\n檔名請用小寫英文、數字與連字號。');
  process.exit(1);
}
const directory = fileURLToPath(new URL('../src/data/blog/', import.meta.url));
await mkdir(directory, { recursive: true });
const md = [
  '---',
  'title: ' + JSON.stringify(title.join(' ').trim() || slug),
  'author: ' + JSON.stringify(profile.author),
  'pubDatetime: "' + new Date().toISOString() + '"',
  'description: ""',
  'draft: true',
  'featured: false',
  'category: "隨筆"',
  'tags: []',
  '---',
  '',
  '',
].join('\n');
try {
  await writeFile(join(directory, slug + '.md'), md, { flag: 'wx' });
  console.log('已建立 src/data/blog/' + slug + '.md，發布前請更新日期、摘要與 draft。');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.error('同名文章已存在，原檔已保留。');
  process.exitCode = 1;
}
