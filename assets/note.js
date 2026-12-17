layout('../../');
document.querySelector('#all').setAttribute('aria-current','page');
const id = decodeURIComponent(location.pathname).split('/').slice(-2).join('/').replace(/\.html?$/i, '');
const current = papers.find(p => p.id === id);

function showDetails(paper) {
  const group = category(paper);
  const title = paper.title || paper.short;
  const page = document.querySelector('.reading');
  page.dataset.category = group;
  document.title = paper.short+' · Paperlog';
  page.querySelector('h1').textContent = title;
  page.querySelector('h1').insertAdjacentHTML('beforebegin',
    `<a class="category" href="../../index.html?category=${encodeURIComponent(group)}">${escapeText(group)}</a>`);
  page.querySelector('h1').insertAdjacentHTML('afterend', `
    <div class="meta"><span>${escapeText(paper.author)}</span><time datetime="${paper.date}">${paper.date.replaceAll('-','.')}</time></div>
    <p class="lead">${escapeText(paper.summary)}</p>`);
  const original = paperUrl(paper);
  const pdf = paper.pdf || (paper.arxiv ? 'https://arxiv.org/pdf/'+paper.arxiv : null);
  const more = papers.filter(p => p !== paper && category(p) === group);
  const topics = (paper.topics || []).map(tag =>
    `<a href="../../index.html?q=${encodeURIComponent(tag)}">${escapeText(tag)}</a>`).join('');
  const sourceLabel = paper.arxiv ? 'arXiv:'+paper.arxiv : '论文来源';
  const links = !pdf && !original ? '' : `<a href="${escapeText(pdf || original)}" class="action" target="_blank" rel="noopener noreferrer">${pdf ? '阅读 PDF' : '阅读原文'} ${icon('external')}</a>
    ${pdf && original ? `<a href="${escapeText(original)}" target="_blank" rel="noopener noreferrer">${escapeText(sourceLabel)} ${icon('external')}</a>` : ''}`;
  page.insertAdjacentHTML('beforeend', `
    <aside class="aside" aria-label="论文资料">
      <div class="details">
        ${coverImage(paper,'../../')}
        ${bookmarkButton(paper)}
        <div class="reference">${links}</div>
        ${topics ? '<div class="topics">'+topics+'</div>' : ''}
      </div>
      ${more.length ? '<div class="related"><h2>同类论文</h2>'+more.map(p =>
        `<a href="../../${escapeText(paperPath(p))}">${escapeText(p.short)}${icon('arrow')}</a>`).join('')+'</div>' : ''}
    </aside>`);
  page.addEventListener('click', event => {
    const button = event.target.closest('.bookmark');
    if (button) toggleBookmark(button);
  });
  onBookmarkChange(() => { page.querySelector('.bookmark').outerHTML = bookmarkButton(paper); });
  const from = new URL(document.referrer || location.href);
  const home = new URL('../../', location.href);
  if (from.origin === home.origin && [home.pathname,home.pathname+'index.html'].includes(from.pathname)) {
    page.querySelector('.return').href = from.href;
  }
}
if (current) showDetails(current);
