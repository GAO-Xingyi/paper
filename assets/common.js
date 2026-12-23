const save = {
  read(key, fallback) {
    try { return JSON.parse(localStorage.getItem('paperlog.' + key)) ?? fallback; }
    catch { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem('paperlog.' + key, JSON.stringify(value)); }
    catch { /* Keep controls usable when storage is disabled. */ }
  }
};
document.documentElement.dataset.theme = save.read('theme', 'light');

const shapes = {
  search: '<circle cx="10.6" cy="10.6" r="7.2"/><path d="m16 16 5 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  moon: '<path d="M21 13.2A9.1 9.1 0 0 1 10.8 3 9.1 9.1 0 1 0 21 13.2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .5a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.7.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1a11 11 0 0 1 6 0c2.2-1.3 3.2-1 3.2-1 .7 1.7.3 2.9.2 3.2a4.6 4.6 0 0 1 1.2 3.2c0 4.5-2.7 5.5-5.4 5.8.5.4.9 1.1.9 2.2v3.4c0 .4.2.7.8.6A11.7 11.7 0 0 0 12 .5Z"/>',
  bookmark: '<path d="M6 3.25h12a1 1 0 0 1 1 1v17l-7-4.65-7 4.65v-17a1 1 0 0 1 1-1Z"/>',
  sort: '<path d="M3 5h13M3 10h9M3 15h5m10-5v11m-4-4 4 4 4-4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.7M3 12h.7M3 19h.7"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="M4 12h16M11 5l-7 7 7 7"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  'tech-report': '<path d="M14 2H5v20h14V7Zm0 0v6h5M8.5 12h7m-7 4h5"/>',
  rl: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8m0-5v5h-5M21 12a9 9 0 0 1-15 6.7L3 16m0 5v-5h5M9 12l2 2 4-4"/>',
  training: '<path d="M2 13h4l4-10 4 18 4-11 2 3h2"/>',
  architecture: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  infra: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h1m-1 11h1"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+ (Object.hasOwn(shapes,name) ? shapes[name] : shapes['tech-report']) +'</svg>';
}
function escapeText(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
function category(paper) { return paper.category || paper.id.split('/')[0]; }
function categoryLabel(key) { return key === 'rl' ? 'RL' : key; }
function paperPath(paper) { return 'papers/' + paper.file.split('/').map(encodeURIComponent).join('/'); }
function paperUrl(paper) { return paper.source || (paper.arxiv ? 'https://arxiv.org/abs/'+paper.arxiv : null); }
const bookmarks = new Set(save.read('bookmarks', []));
function bookmarkButton(paper) {
  const on = bookmarks.has(paper.id);
  const title = on ? '取消收藏' : '收藏论文';
  return '<button class="icon-btn bookmark" data-id="'+escapeText(paper.id)+'" aria-pressed="'+on+'" title="'+title+'" aria-label="'+title+' '+escapeText(paper.short)+'">'+icon('bookmark')+'</button>';
}
function toggleBookmark(button) {
  const id = button.dataset.id;
  if (bookmarks.has(id)) bookmarks.delete(id);
  else bookmarks.add(id);
  save.write('bookmarks', [...bookmarks]);
  const current = papers.find(paper => paper.id === id);
  button.outerHTML = bookmarkButton(current);
  document.querySelector('.bookmark[data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
}
function layout(root) {
  document.querySelector('.masthead').innerHTML = `
    <div class="wrap bar">
      <a class="brand" href="${root}index.html"><img alt="" src="${root}assets/mark.svg" width="33" height="33">Paperlog</a>
      <nav aria-label="站点">
        <a id="all" href="${root}index.html">论文库</a>
        <a id="saved" href="${root}index.html?saved=1">我的收藏</a>
      </nav>
      <div class="utilities">
        <a class="icon-btn" aria-label="GitHub 仓库" title="GitHub 仓库" href="https://github.com/GAO-Xingyi/paper" target="_blank" rel="noopener noreferrer">${icon('github')}</a>
        <button class="icon-btn" id="theme"></button>
      </div>
    </div>`;
  const toggle = document.querySelector('#theme');
  function showTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    toggle.innerHTML = icon(dark ? 'sun' : 'moon');
    toggle.title = dark ? '切换浅色模式' : '切换深色模式';
    toggle.setAttribute('aria-label', toggle.title);
  }
  toggle.onclick = () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    save.write('theme',theme);
    showTheme();
  };
  showTheme();
  document.querySelector('footer').innerHTML = `
    <span>Paperlog · GAO-Xingyi</span>
    <a href="#top">返回顶部 ${icon('up')}</a>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
}

function coverImage(paper, root='') {
  const fallback = {'infra':'flashinfer', 'architecture':'transformer', 'training':'deepseek-r1'};
  const cover = paper.cover || 'assets/covers/'+(fallback[category(paper)] || 'qwen3')+'.svg';
  return '<div class="cover" aria-hidden="true"><img alt="" src="'+root+escapeText(cover)+'"></div>';
}
function onBookmarkChange(refresh) {
  function sync() {
    bookmarks.clear();
    save.read('bookmarks',[]).forEach(id => bookmarks.add(id));
    refresh();
  }
  window.addEventListener('storage', e => { if (e.key === 'paperlog.bookmarks') sync(); });
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    document.documentElement.dataset.theme = save.read('theme','light');
    sync();
  });
}
