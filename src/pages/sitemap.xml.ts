import type { APIRoute } from 'astro';
import { allPosts, link, pathTo, tagGroups, tagPath, absolute } from '../lib/blog';
export const GET: APIRoute = async () => {
  const entries = (await allPosts()).filter((p) => !p.data.draft);
  const paths = ['/', '/about/', '/posts/', '/tags/', '/archives/', '/projects/'].map(link);
  paths.push(...entries.map(pathTo), ...tagGroups(entries).map((t) => tagPath(t.name)));
  const items = paths.map((p) => '<url><loc>' + absolute(p).replaceAll('&', '&amp;') + '</loc></url>');
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      items.join('') +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
