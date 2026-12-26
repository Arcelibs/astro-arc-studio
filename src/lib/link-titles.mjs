import { lookup } from 'node:dns';
import { get } from 'node:https';
import { isIP } from 'node:net';
import ipaddr from 'ipaddr.js';
import { parseFragment } from 'parse5';

// Only bare, public HTTPS links are eligible. Validate the actual address used by
// the socket, with no second DNS resolution, cookies, proxies or redirect following.
function publicAddress(host, _options, callback) {
  lookup(host, { family: 4 }, (error, address, family) => {
    if (error) return callback(error);
    if (ipaddr.parse(address).range() !== 'unicast') return callback(new Error('Non-public address'));
    callback(null, address, family);
  });
}

export function readTitle(html) {
  const nodes = parseFragment(html.split(/<\/head\s*>|<body\b/i, 1)[0]).childNodes;
  const meta = new Map();
  for (const node of nodes) {
    if (node.tagName === 'meta') {
      const attrs = Object.fromEntries(node.attrs.map((a) => [a.name, a.value]));
      meta.set((attrs.property || attrs.name || '').toLowerCase(), attrs.content);
    }
    if (node.tagName === 'title') meta.set('title', node.childNodes[0]?.value);
  }
  for (const key of ['og:title', 'twitter:title', 'title']) {
    const text = meta.get(key)?.replace(/\s+/g, ' ').trim();
    if (text && text.length <= 240 && !text.includes('\uFFFD')) return text;
  }
}

const pending = new Map();
export function fetchTitle(href) {
  const url = new URL(href);
  if (
    url.protocol !== 'https:' ||
    url.port ||
    url.username ||
    url.password ||
    !url.hostname.includes('.') ||
    isIP(url.hostname) ||
    url.hostname.startsWith('[') ||
    /\.(local|localhost|internal|test|invalid|example)\.?$/i.test(url.hostname)
  )
    return;
  url.hash = '';
  if (!pending.has(url.href)) {
    const task = new Promise((resolve, reject) => {
      const req = get(
        url,
        {
          agent: false,
          family: 4,
          lookup: publicAddress,
          signal: AbortSignal.timeout(2500),
          headers: { Accept: 'text/html', 'User-Agent': 'ArcStudio-LinkPreview/1.0' },
        },
        async (res) => {
          try {
            if (res.statusCode !== 200 || !/^text\/html\b/i.test(res.headers['content-type'] || ''))
              return resolve();
            res.setEncoding('utf8');
            let head = '';
            for await (const chunk of res) {
              head += chunk;
              if (head.length >= 65536 || /<\/head\s*>/i.test(head)) break;
            }
            resolve(readTitle(head.slice(0, 65536)));
          } catch (error) {
            reject(error);
          } finally {
            res.destroy();
          }
        },
      );
      req.on('error', reject);
    }).catch(() => undefined);
    pending.set(url.href, task);
  }
  return pending.get(url.href);
}
