// The newest entry stays visible until the reader starts playback.
const updateRecent = (() => {
  const bar = document.querySelector('.recent');
  const link = bar.querySelector('.recent-link');
  const stamp = bar.querySelector('time');
  const controls = bar.querySelector('.transport');
  const toggle = bar.querySelector('#autoplay');
  const seek = bar.querySelector('.seek');
  let entries = [], index = 0, playing = false, timer;
  const interval = 6500;
  const pad = number => String(number).padStart(2, '0');

  function display() {
    clearTimeout(timer);
    const current = entries[index];
    if (!current) return;
    link.href = paperPath(current);
    link.querySelector('strong').textContent = current.short;
    link.querySelector('span').textContent = current.summary;
    link.title = current.title;
    link.setAttribute('aria-label', '打开 '+current.short);
    stamp.dateTime = current.updated;
    stamp.textContent = current.updated.replaceAll('-', '.');
    stamp.title = '站内更新时间（北京时间）';
    bar.querySelector('.counter').textContent = pad(index+1)+' / '+pad(entries.length);
    toggle.title = playing ? '暂停播放' : '播放最近更新';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.innerHTML = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="'+
      (playing ? 'M5 4h3v12H5zM12 4h3v12h-3z' : 'M6 3v14l11-7z')+'"/></svg>';
    bar.classList.toggle('playing',playing);
    [...seek.children].forEach((mark,i) => mark.setAttribute('aria-pressed', String(i === index)));
    if (playing) timer = setTimeout(() => move(index+1),interval);
  }

  function move(at) {
    index = (at+entries.length)%entries.length;
    display();
  }
  function pause() {
    if (playing) { playing = false; display(); }
  }
  toggle.onclick = () => { playing = !playing; display(); };
  bar.querySelectorAll('[data-move]').forEach(button => {
    button.onclick = () => { playing = false; move(index+Number(button.dataset.move)); };
  });
  link.addEventListener('focus',pause);
  link.addEventListener('pointerenter',pause);
  document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
  window.addEventListener('pagehide',pause);

  return filtered => {
    const next = [...filtered].sort((a,b) => b.modified-a.modified || b.date.localeCompare(a.date)).slice(0,6);
    if (entries.length && entries.length === next.length && entries.every((e,i) => e === next[i])) return;
    clearTimeout(timer);
    entries = next;
    playing = false;
    index = 0;
    bar.hidden = !entries.length;
    controls.hidden = seek.hidden = entries.length < 2;
    seek.replaceChildren(...entries.map((paper,i) => {
      const mark = document.createElement('button');
      mark.title = paper.short;
      mark.setAttribute('aria-label', '切换到第 '+(i+1)+' 篇 '+paper.short);
      mark.onclick = () => { playing = false; move(i); };
      return mark;
    }));
    display();
  };
})();
