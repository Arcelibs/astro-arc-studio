import { allPosts, profile, pathTo } from '../lib/blog';
import type { APIRoute } from 'astro';
const esc = (str: string) => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const GET: APIRoute = async ({ site }) => {
  const posts = (await allPosts()).filter((p) => !p.data.draft);
  const items = posts.map((p) => {
    const link = esc(new URL(pathTo(p), site).href);
    return (
      '<item><title>' +
      esc(p.data.title) +
      '</title><link>' +
      link +
      '</link>' +
      '<guid isPermaLink="true">' +
      link +
      '</guid><description>' +
      esc(p.data.description) +
      '</description><pubDate>' +
      p.data.pubDatetime.toUTCString() +
      '</pubDate></item>'
    );
  });
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>' +
      esc(profile.title) +
      '</title><description>' +
      esc(profile.description) +
      '</description><link>' +
      esc(profile.url) +
      '</link>' +
      items.join('') +
      '</channel></rss>',
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
};
