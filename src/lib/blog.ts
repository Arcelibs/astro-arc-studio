import { getCollection, type CollectionEntry } from 'astro:content';
import profile from '../../site.config.mjs';
export { profile };
export type Post = CollectionEntry<'blog'>;
const origin = new URL(profile.url);
const base = origin.pathname.replace(/\/$/, '');
export const link = (path: string) => (path.startsWith('/') && !path.startsWith('//') ? base + path : path);
export const absolute = (path: string) => new URL(path, origin.origin).href;
export const pathTo = (p: Post) => link('/posts/' + p.id + '/');
export const allPosts = async () =>
  (await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft)).sort(
    (a, b) => +b.data.pubDatetime - +a.data.pubDatetime || a.id.localeCompare(b.id),
  );
const formatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: profile.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
export const date = (p: Post) => formatter.format(p.data.pubDatetime).replaceAll('-', '.');
export const readMins = (p: Post) =>
  Math.max(
    1,
    Math.ceil(
      ((p.body ?? '').replace(/\]\(.*?\)/g, ']').match(/[\p{Script=Han}]|[a-zA-Z0-9]+/gu)?.length ?? 0) /
        350,
    ),
  );
export const tagSlug = (t: string) =>
  t
    .normalize('NFKC')
    .toLowerCase()
    .trim()
    .replaceAll('#', '-sharp')
    .replaceAll('+', '-plus')
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .replace(/^-+|-+$/g, '') || 'tag-' + Array.from(t, (c) => c.codePointAt(0)?.toString(16)).join('-');
export const tagPath = (t: string) => link('/tags/' + tagSlug(t) + '/');
export function tagGroups(posts: Post[]) {
  const tags = new Map<string, { name: string; posts: Post[] }>();
  for (const post of posts)
    for (const t of post.data.tags) {
      const key = tagSlug(t);
      const group = tags.get(key) ?? { name: t, posts: [] as Post[] };
      if (!group.posts.includes(post)) group.posts.push(post);
      tags.set(key, group);
    }
  return [...tags.values()];
}
export function projectsFor(posts: Post[]) {
  return profile.projects.flatMap((p) => {
    const post = posts.find((entry) => entry.id === p.post);
    const target = p.href ? link(p.href) : post ? pathTo(post) : '';
    return target ? [{ ...p, target }] : [];
  });
}
