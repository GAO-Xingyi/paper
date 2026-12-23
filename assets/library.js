layout('');
const $ = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const savedOnly = params.get('saved') === '1';
const categories = [...new Set(['tech-report','training','rl','architecture','infra', ...papers.map(category)])];
const requested = params.get('category') === 'RL' ? 'rl' : params.get('category');
let active = categories.includes(requested) ? requested : '';
let view = save.read('view','grid');
const input = $('#query');
const ordering = $('#sort');
const results = $('.results');
const filters = $('.categories');
input.value = params.get('q') || '';
if (['old','az','updated'].includes(params.get('sort'))) ordering.value = params.get('sort');
$(savedOnly?'#saved':'#all').setAttribute('aria-current','page');
if (savedOnly) {
  $('.intro h1').innerHTML = 'Bookmarks<span>.</span>';
  $('.intro p').textContent = '我的收藏 · 仅保存在当前浏览器中';
  document.title = '我的收藏 · Paperlog';
}

function card(paper) {
  const group = category(paper);
  const title = paper.title || paper.short;
  return `<article class="card" data-category="${escapeText(group)}">
    ${coverImage(paper)}
    <span class="category">${escapeText(categoryLabel(group))}</span>
    ${bookmarkButton(paper)}
    <div class="caption">
      <h2><a title="${escapeText(title)}" href="${escapeText(paperPath(paper))}">${escapeText(paper.short)}</a></h2>
      <p>${escapeText(paper.summary || paper.topics.join(' · ') || paper.title)}</p>
      <div class="meta">
        <span>${escapeText(paper.author || (paper.dated ? '发表' : '更新'))}</span>
        <time datetime="${paper.date}">${paper.date.replaceAll('-','.')}</time>
        ${icon('arrow')}
      </div>
    </div>
  </article>`;
}
function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\s./_‐‑–—-]/g,'');
}
function render() {
  const query = input.value.trim();
  const tokens = query.split(/\s+/).map(normalize);
  const library = papers.filter(paper => !savedOnly || bookmarks.has(paper.id));
  const matches = library.filter(paper => {
    const text = normalize([category(paper),paper.id.split('/').slice(1).join('/'),paper.short,paper.title,paper.author,paper.date,paper.arxiv,
      paper.summary,...(paper.topics || [])].join(' '));
    return tokens.every(word => text.includes(word));
  });
  const filtered = matches.filter(paper => !active || category(paper) === active);
  updateRecent(filtered);
  filtered.sort((a,b) => ordering.value === 'updated' ? b.modified - a.modified : ordering.value === 'az' ? a.short.localeCompare(b.short,'en')
    : (ordering.value === 'old' ? 1 : -1) * a.date.localeCompare(b.date));

  filters.innerHTML = ['',...categories].map(key => {
    const n = key ? matches.filter(paper => category(paper) === key).length : matches.length;
    return `<button data-category="${escapeText(key)}" aria-pressed="${active === key}">${key ? icon(key) : ''}${escapeText(categoryLabel(key) || '全部')} <small>${n}</small></button>`;
  }).join('');
  $('#ordering').textContent = ordering.selectedOptions[0].text;
  $('#clear').hidden = !input.value;
  $('.search kbd').hidden = !!input.value;
  $('#count').textContent = '共 '+filtered.length+' 篇论文';
  results.innerHTML = filtered.map(card).join('');
  const empty = $('.empty');
  empty.hidden = filtered.length > 0;
  if (!empty.hidden) {
    const noSaved = savedOnly && !library.length;
    $('.empty i').innerHTML = icon(noSaved ? 'bookmark' : 'search');
    $('.empty h2').textContent = noSaved ? '还没有收藏' : '没有找到匹配的论文';
    $('.empty p').textContent = noSaved ? '点击论文右上角的书签，就能在这里找到它。' : '换一个关键词，或试试其他分类。';
    $('#reset').textContent = noSaved ? '浏览论文库' : '清除筛选';
    $('#reset').onclick = () => {
      if (noSaved) { location.href='index.html'; return; }
      active = '';
      input.value = '';
      render();
      input.focus();
    };
  }
  const url = new URL(location.href);
  for (const [key,value] of Object.entries({category:active,q:query,sort:ordering.value==='new'?'':ordering.value})) {
    if (value) url.searchParams.set(key,value);
    else url.searchParams.delete(key);
  }
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
}

function changeView(mode) {
  view = mode;
  results.classList.toggle('list', view === 'list');
  document.querySelectorAll('[data-view]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.view === view);
  });
}
$('.toggle').onclick = e => {
  const button = e.target.closest('[data-view]');
  if (!button) return;
  changeView(button.dataset.view);
  save.write('view', view);
};
filters.onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  active = button.dataset.category;
  render();
  filters.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
};
results.onclick = e => {
  const button = e.target.closest('.bookmark');
  if (!button) return;
  toggleBookmark(button);
  if (savedOnly) render();
};
$('#clear').onclick = () => {
  input.value = '';
  render();
  input.focus();
};
input.oninput = render;
ordering.onchange = render;
document.addEventListener('keydown', e => {
  if (e.key === '/' && e.target !== input && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    input.focus();
  }
  if (e.key === 'Escape' && e.target === input) {
    e.preventDefault();
    if (input.value) $('#clear').click();
    else input.blur();
  }
});
onBookmarkChange(render);
changeView(view);
render();
