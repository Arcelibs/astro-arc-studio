import { defineConfig } from 'astro/config';
import profile from './site.config.mjs';
const url = new URL(profile.url);
const base = url.pathname.replace(/\/$/, '');
if (!/^https?:$/.test(url.protocol) || url.search || url.hash)
  throw Error('站點網址須是完整網址，不含查詢或片段。');
new Intl.DateTimeFormat('zh-TW', { timeZone: profile.timezone });

export default defineConfig({
  site: url.origin,
  base: base || '/',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
