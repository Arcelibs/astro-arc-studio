export {};
const root = document.documentElement;
const mode = document.querySelector<HTMLButtonElement>('.mode')!;
const menu = document.querySelector<HTMLButtonElement>('.hamburger')!;
const nav = document.querySelector<HTMLElement>('#nav')!;
const search = document.querySelector<HTMLDialogElement>('#search')!;
const photo = document.querySelector<HTMLDialogElement>('#photo')!;
const clock = document.querySelector<HTMLElement>('[data-clock]');

function setMode(value: string) {
  root.dataset.mode = value;
  mode.title = value === 'dark' ? '切換至淺色模式' : '切換至深色模式';
  mode.setAttribute('aria-label', mode.title);
}
setMode(root.dataset.mode!);
mode.addEventListener('click', () => {
  const value = root.dataset.mode === 'dark' ? 'light' : 'dark';
  setMode(value);
  try {
    localStorage.setItem('studio-mode', value);
  } catch {}
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted)
    try {
      const saved = localStorage.getItem('studio-mode');
      if (saved) setMode(saved);
    } catch {}
});
window.addEventListener('storage', (e) => {
  if (e.key === 'studio-mode' && e.newValue) setMode(e.newValue);
});
if (clock) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: clock.dataset.clock,
    hour: '2-digit',
    minute: '2-digit',
  });
  const update = () => (clock.textContent = fmt.format(new Date()));
  update();
  setInterval(update, 15000);
}
function toggleMenu(open = false) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', (e) => {
  if (e.target instanceof Element && !e.target.closest('.hamburger')) toggleMenu();
});
document.addEventListener('focusin', (e) => {
  if (e.target instanceof Element && !e.target.closest('.bar')) toggleMenu();
});
for (const dialog of [search, photo]) {
  dialog.querySelector('button[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    const box = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < box.left || e.clientY < box.top || e.clientX > box.right || e.clientY > box.bottom)
    )
      dialog.close();
  });
}

// Load a single local JSON index on demand. Never interpolate content as HTML.
type Entry = { url: string; title: string; category: string; date: string; text: string };
const input = search.querySelector('input')!;
const message = search.querySelector<HTMLElement>('[role="status"]')!;
const results = search.querySelector<HTMLElement>('[data-results]')!;
const normalize = (s: string) => s.normalize('NFKC').toLowerCase().trim();
let entries: Entry[] | undefined;
let pending = false;
function notify(msg: string) {
  message.textContent = msg;
  message.hidden = !msg;
}
function filter() {
  if (!entries) return;
  const words = normalize(input.value).split(/\s+/);
  const list = entries.filter((p) => words.every((w) => p.text.includes(w)));
  const fragment = document.createDocumentFragment();
  for (const item of list) {
    const a = document.createElement('a');
    a.href = item.url;
    const label = document.createElement('small');
    label.textContent = item.date + '　' + item.category;
    const title = document.createElement('strong');
    title.textContent = item.title;
    a.append(label, title);
    fragment.append(a);
  }
  results.replaceChildren(fragment);
  notify(list.length ? '' : '找不到符合的文章，換個關鍵字試試。');
}
async function openSearch() {
  if (photo.open || search.open) return;
  toggleMenu();
  input.value = '';
  search.showModal();
  input.focus();
  if (entries) return filter();
  if (pending) return;
  pending = true;
  notify('正在載入文章…');
  try {
    const response = await fetch(search.dataset.index!);
    if (!response.ok) throw new Error();
    const index: Entry[] = await response.json();
    entries = index.map((p) => ({ ...p, text: normalize([p.title, p.category, p.text].join(' ')) }));
    filter();
  } catch {
    notify('無法載入搜尋資料，請稍後重新開啟搜尋。');
  } finally {
    pending = false;
  }
}
document.querySelectorAll('[data-search]').forEach((el) =>
  el.addEventListener('click', (e) => {
    if (e instanceof MouseEvent && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
    e.preventDefault();
    openSearch();
  }),
);
input.addEventListener('input', filter);
input.addEventListener('keydown', (e) => {
  if (e.isComposing) return;
  if (e.key === 'Enter') results.querySelector('a')?.click();
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    results.querySelector('a')?.focus();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu();
    menu.focus();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearch();
  }
});

const article = document.querySelector<HTMLElement>('.prose');
if (article) {
  const progress = document.querySelector<HTMLProgressElement>('progress')!;
  const toc = Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a:not([href="#top"])'));
  const parts = toc.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  function reading() {
    const top = article!.getBoundingClientRect().top;
    progress.value = Math.min(
      1,
      Math.max(0, (innerHeight * 0.35 - top) / Math.max(1, article!.offsetHeight - innerHeight * 0.52)),
    );
    let index = 0;
    parts.forEach((p, i) => {
      if (p && p.getBoundingClientRect().top < 130) index = i;
    });
    toc.forEach((a, i) => a.classList.toggle('active', i === index));
  }
  window.addEventListener('scroll', reading, { passive: true });
  window.addEventListener('resize', reading);
  new ResizeObserver(reading).observe(article);
  reading();
  article.querySelectorAll('img').forEach((img) => {
    if (img.closest('a,button')) return;
    const btn = document.createElement('button');
    btn.className = 'zoom';
    btn.setAttribute('aria-label', '放大圖片 ' + img.alt);
    img.replaceWith(btn);
    btn.append(img);
    btn.addEventListener('click', () => {
      const view = photo.querySelector('img')!;
      view.src = img.currentSrc || img.src;
      view.alt = img.alt;
      photo.querySelector('.caption')!.textContent = img.alt;
      photo.showModal();
    });
  });
  article.querySelectorAll('pre').forEach((pre) => {
    const box = document.createElement('div');
    const copy = document.createElement('button');
    box.className = 'snippet';
    copy.textContent = '複製';
    copy.setAttribute('aria-label', '複製程式碼');
    pre.replaceWith(box);
    box.append(pre, copy);
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent ?? '');
        copy.textContent = '已複製';
      } catch {
        const sel = window.getSelection();
        sel?.selectAllChildren(pre);
        copy.textContent = '請手動複製';
      }
      setTimeout(() => (copy.textContent = '複製'), 2200);
    });
  });
}
