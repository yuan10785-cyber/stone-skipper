(() => {
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const chinese = document.documentElement.lang === 'zh-Hans';
  const translate = (en, zh) => chinese ? zh : en;
  const language = one('#language');
  const target = new URL(location.href);
  if (chinese) {
    document.title = one('title').dataset.zh;
    target.searchParams.delete('lang');
    language.textContent = 'English';
    language.setAttribute('aria-label','English');
    language.hreflang = 'en-US';
    all('a[href$=".html"]').forEach(link => link.href += '?lang=zh-Hans');
    all('[data-zh]').forEach(el => {
      if (el.tagName === 'IMG') el.alt = el.dataset.zh;
      if (el.tagName === 'BUTTON') el.setAttribute('aria-label',el.dataset.zh);
    });
    all('a[href^="media/en-US"]').forEach(link => {
      link.href = link.getAttribute('href').replace('en-US','zh-Hans');
    });
    all('.shot img').forEach(img => img.src = img.closest('a').href);
  } else {
    target.searchParams.set('lang','zh-Hans');
  }
  language.href = target.href;

  const viewer = one('#viewer');
  if (!viewer || !viewer.showModal) return;
  const video = one('video');
  const full = one('#full');
  const pager = one('#pager');
  const label = one('#view-title');
  const error = one('#error');
  const shots = all('.shot');
  let current = 0;
  function choose(i) {
    current = (i + shots.length) % shots.length;
    const shot = shots[current];
    full.src = shot.href;
    full.alt = shot.querySelector('img').alt;
    label.textContent = shot.nextElementSibling.querySelector(translate('[lang=en]','[lang=zh-Hans]')).textContent;
    pager.querySelector('span').textContent = (current + 1) + ' / ' + shots.length;
  }
  function show(movie) {
    full.hidden = pager.hidden = movie;
    video.hidden = !movie;
    error.hidden = true;
    viewer.showModal();
  }
  function modified(e) { return e.metaKey || e.ctrlKey || e.altKey || e.shiftKey; }
  shots.forEach((shot, i) => shot.addEventListener('click', e => {
    if (modified(e)) return;
    e.preventDefault();
    choose(i);
    show(false);
  }));
  one('#next').onclick = () => choose(current + 1);
  one('#prev').onclick = () => choose(current - 1);
  viewer.addEventListener('keydown', e => {
    if (pager.hidden) return;
    if (e.key === 'ArrowLeft') choose(current - 1);
    if (e.key === 'ArrowRight') choose(current + 1);
  });
  one('#watch').onclick = e => {
    if (modified(e)) return;
    e.preventDefault();
    label.textContent = translate('Gameplay preview','实战预览');
    video.src = e.currentTarget.href;
    show(true);
    video.play().catch(() => { /* Native playback controls stay available. */ });
  };
  video.addEventListener('error', () => {
    if (!viewer.open || !video.hasAttribute('src')) return;
    video.hidden = true;
    error.hidden = false;
  });
  one('#close').onclick = () => viewer.close();
  viewer.onclick = e => {
    if (e.target !== viewer) return;
    const b = viewer.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) viewer.close();
  };
  viewer.onclose = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  };
})();
