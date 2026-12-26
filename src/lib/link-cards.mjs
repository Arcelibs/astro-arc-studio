import { parseFragment } from 'parse5';
import { fetchTitle } from './link-titles.mjs';

const attr = (node, key) => node.attrs?.find(({ name }) => name === key)?.value;
const visible = (node) => node.nodeName !== '#text' || node.value.trim();

// Only inspect top-level paragraphs. Lists, quotes, headings and code keep their own layout.
function standalone(node, site) {
  if (node.tagName !== 'p' || node.attrs.length || !node.sourceCodeLocation?.endTag) return;
  const parts = node.childNodes.filter(visible);
  if (parts.length !== 1) return;
  const [item] = parts;
  const plain = item.nodeName === '#text';
  if (
    !plain &&
    (item.tagName !== 'a' ||
      item.attrs.some((a) => !['href', 'title'].includes(a.name)) ||
      item.childNodes.some((n) => n.nodeName !== '#text'))
  )
    return;
  const text = (plain ? item.value : item.childNodes.map((n) => n.value).join('')).trim();
  const href = plain ? text : attr(item, 'href');
  if (!href || !/^https?:\/\/[^\s]+$/i.test(href) || !URL.canParse(href)) return;
  const url = new URL(href);
  if (url.username || url.password || url.hostname === site.hostname) return;
  const host = url.host.replace(/^www\./i, '');
  const repo = host === 'github.com' && url.pathname.match(/^\/([^/]+\/[^/]+)\/?$/)?.[1];
  const bare = plain || (URL.canParse(text) && new URL(text).href === url.href);
  const title = (bare ? attr(item, 'title') : text) || '';
  return { href, host, title, repo };
}

function pathLabel(url) {
  const part = new URL(url).pathname.split('/').filter(Boolean).at(-1);
  if (!part) return '前往網站';
  try {
    return decodeURIComponent(part).replace(/[-_]+/g, ' ').trim() || '開啟連結';
  } catch {
    return '開啟連結';
  }
}

// Keep the original serialized HTML outside cards, including syntax highlighting.
export async function articleParts(html, siteUrl, { draft = false, resolveTitle = fetchTitle } = {}) {
  const site = new URL(siteUrl);
  const nodes = parseFragment(html, { sourceCodeLocationInfo: true }).childNodes;
  const sections = [];
  let cursor = 0;
  for (const node of nodes) {
    const card = standalone(node, site);
    if (!card) continue;
    const { startOffset, endOffset } = node.sourceCodeLocation;
    const before = html.slice(cursor, startOffset);
    if (!sections.length || before.trim()) sections.push({ html: before, cards: [] });
    sections.at(-1).cards.push(card);
    cursor = endOffset;
  }
  sections.push({ html: html.slice(cursor), cards: [] });
  await Promise.all(
    sections
      .flatMap((part) => part.cards)
      .map(async (card) => {
        if (card.repo && (!card.title || card.title === 'GitHub - ' + card.repo)) card.title = card.repo;
        if (!card.title && !draft) card.title = await resolveTitle(card.href);
        if (!card.title) card.title = pathLabel(card.href);
      }),
  );
  return sections;
}
