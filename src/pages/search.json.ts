import { allPosts, date, pathTo } from '../lib/blog';
import type { APIRoute } from 'astro';
export const GET: APIRoute = async () => {
  const items = (await allPosts()).map((p) => ({
    url: pathTo(p),
    title: p.data.title,
    date: date(p),
    category: p.data.category,
    text: [p.data.description, p.data.author, ...p.data.tags, p.body].join(' '),
  }));
  return Response.json(items);
};
