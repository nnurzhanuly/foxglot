// Дорожка уроков и нижнее меню.
(() => {
  const root = document.getElementById('club-root');
  if (!root) return;
  const T = (ru, kk) => document.documentElement.lang === 'kk' ? kk : ru;
  const icon = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    listen: icon('<path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/>'),
    drop: icon('<path d="M11 2a2 2 0 0 1 2 2v6h1V7a2 2 0 1 1 4 0v8a7 7 0 0 1-13 3.6L2.6 15a2 2 0 0 1 3.2-2.3L9 15V4a2 2 0 0 1 2-2z"/>'),
    colors: icon('<circle cx="12" cy="7" r="4.5"/><circle cx="7" cy="16" r="4.5"/><circle cx="17" cy="16" r="4.5"/>'),
    phonics: '<b>Aa</b>',
    all: icon('<path d="M12 2l3 6.3 6.9.9-5 4.8 1.2 6.8L12 17.5 5.9 20.8 7.1 14l-5-4.8 6.9-.9z"/>'),
    check: icon('<path d="M9 16.2L4.8 12l-1.9 1.9L9 20 21.1 7.9 19.2 6z"/>'),
    path: icon('<path d="M12 3L2 11h3v9h5v-6h4v6h5v-9h3z"/>'),
    stories: icon('<path d="M3 5c3-1 6-1 8 1v14c-2-2-5-2-8-1zm18 0c-3-1-6-1-8 1v14c2-2 5-2 8-1z"/>'),
    collection: icon('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>')
  };
  const UNITS = [
    { id: 'forest', title: ['В лесу', 'Орманда'], en: 'In the forest', color: 'violet', pic: 'word-owl' },
    { id: 'farm', title: ['На ферме', 'Фермада'], en: 'On the farm', color: 'blue', pic: 'word-cow' }
  ];
  const STEPS = [['listen', 'Слушай', 'Тыңда'], ['drop', 'Перетащи', 'Сүйреп апар'], ['colors', 'Цвета', 'Түстер'], ['phonics', 'Буквы', 'Әріптер'], ['all', 'Весь урок', 'Толық сабақ']];
  const route = () => String(new URLSearchParams(location.search).get('club') || 'home').split('/')[0];
  const key = () => 'lessonpath.nodes.' + (window.tilProgress?.studentId || 'child');
  const done = () => { try { return JSON.parse(localStorage.getItem(key())) || []; } catch { return []; } };
  const young = () => localStorage.getItem('lessonpath.age') === '3-5';
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fresh = false;
  const link = club => { const u = new URL(location.href); if (club) u.searchParams.set('club', club); else u.searchParams.delete('club'); return u.href; };

  window.addEventListener('til:done', e => {
    const id = e.detail.topic + ':' + (e.detail.only || 'all'), list = done();
    if (!list.includes(id)) { localStorage.setItem(key(), JSON.stringify([...list, id])); fresh = true; }
    document.querySelector('.duo-home')?.remove();
    build();
  });

  function home(main) {
    const got = done(), steps = STEPS.filter(s => !(young() && s[0] === 'phonics'));
    const all = UNITS.flatMap(u => steps.map(s => u.id + ':' + s[0]));
    const current = all.find(id => !got.includes(id));
    const box = document.createElement('div');
    box.className = 'duo-home';
    box.innerHTML = `<header class="duo-top"><h1>Lesson<br>Path</h1><span class="duo-stat star" aria-label="${T('Пройдено', 'Өтілді')}">${ICONS.all}<b>${got.length}</b></span><a class="duo-stat words" href="${link('collection')}" data-club-go="collection" aria-label="${T('Мои слова', 'Менің сөздерім')}"><img src="assets/word-owl.svg" alt=""><b>${words()}</b></a></header>`
      + UNITS.map((u, n) => `<section class="duo-unit ${u.color}">
        <div class="duo-banner"><div><small>${T('Раздел ' + (n + 1), (n + 1) + '-бөлім')}</small><h2>${T(...u.title)}</h2><p lang="en">${u.en}</p></div><img src="assets/${u.pic}.svg" alt=""></div>
        <ol class="duo-path">${steps.map(([mode, ru, kk], i) => {
          const title = T(ru, kk);
          const id = u.id + ':' + mode, state = got.includes(id) ? 'is-done' : id === current ? 'is-now' : 'is-next';
          const x = [0, 58, 82, 38, -10][i] * (n % 2 ? -1 : 1);
          return `<li style="--x:${x}px;--i:${i}">${state === 'is-now' ? `<span class="duo-start">${T('Начать', 'Бастау')}</span>` : ''}<a class="duo-node ${state} ${mode === 'all' ? 'is-big' : ''}" ${state === 'is-next' ? 'role="button" tabindex="0" aria-disabled="true"' : `href="${link('topic/' + u.id)}" data-club-go="topic/${u.id}"`} data-mode="${mode}" aria-label="${title}">${state === 'is-done' ? ICONS.check : ICONS[mode]}</a><span class="duo-label">${title}</span></li>`;
        }).join('')}
        <li class="duo-buddy ${n % 2 ? 'right' : 'left'}"><button type="button" class="duo-play" aria-label="${T('Поиграть с Mika', 'Mika-мен ойнау')}"><img src="assets/mascot.svg" alt=""></button></li></ol></section>`).join('');
    box.addEventListener('click', e => {
      const pet = e.target.closest('.duo-play');
      if (pet) { react(pet); return; }
      const a = e.target.closest('.duo-node');
      if (!a) return;
      if (a.classList.contains('is-next')) { wait(box, a); return; }
      window.tilFromPath = true;
      const mode = a.dataset.mode;
      window.tilOnly = mode === 'all' ? null : mode;
      window.tilAuto = true;
    }, true);
    box.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.duo-node.is-next')) { e.preventDefault(); wait(box, e.target); }
    });
    main.append(box);
    const now = box.querySelector('.duo-node.is-now');
    if (now && got.length) setTimeout(() => {
      now.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
      if (fresh) { fresh = false; now.classList.add('is-unlocked'); }
    }, 150);
  }

  let turn = 0;
  function react(pet) {
    pet.classList.remove('r0', 'r1', 'r2'); void pet.offsetWidth; pet.classList.add('r' + (turn++ % 3));
    pet.querySelectorAll('i').forEach(i => i.remove());
    if (still()) return;
    for (let n = 0; n < 8; n++) {
      const star = document.createElement('i');
      star.textContent = '★';
      star.style.setProperty('--a', n * 45 + 'deg');
      star.addEventListener('animationend', () => star.remove());
      pet.append(star);
    }
  }

  // нажали на запертый шаг: он качается, а путь ведёт к открытому
  function wait(box, a) {
    const now = box.querySelector('.duo-node.is-now');
    a.classList.remove('is-shake'); void a.offsetWidth; a.classList.add('is-shake');
    if (!now) return;
    now.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
    now.classList.remove('is-unlocked'); void now.offsetWidth; now.classList.add('is-unlocked');
  }

  function words() {
    try { return (JSON.parse(localStorage.getItem('lessonpath.words.' + window.tilProgress?.studentId)) || []).length; } catch { return 0; }
  }

  function nav(view) {
    let bar = document.querySelector('.duo-nav');
    if (!['home', 'course', 'stories', 'collection'].includes(view)) { bar?.remove(); return; }
    if (bar && bar.dataset.view === view && bar.dataset.lang === document.documentElement.lang) return;
    bar?.remove();
    bar = document.createElement('nav');
    bar.className = 'duo-nav';
    bar.dataset.view = view;
    bar.dataset.lang = document.documentElement.lang;
    bar.setAttribute('aria-label', T('Разделы', 'Бөлімдер'));
    bar.innerHTML = [['home', 'mascot', T('Путь', 'Жол')], ['course', 'course', T('Язык', 'Тіл')], ['stories', 'word-duck', T('Истории', 'Әңгімелер')], ['collection', 'word-bear', T('Коллекция', 'Жинақ')]]
      .map(([v, pic, t]) => `<a href="${link(v === 'home' ? '' : v)}" data-club-go="${v === 'home' ? '' : v}" class="${v === view ? 'on' : ''}"><img src="assets/${pic}.svg" alt=""><span>${t}</span></a>`).join('');
    // свои ссылки: кнопки вне корня приложения переключают раздел обычным переходом
    root.append(bar);
  }

  function language(main) {
    if (main.querySelector('.duo-lang')) return;
    const box = document.createElement('fieldset');
    box.className = 'duo-lang';
    box.innerHTML = `<legend>${T('Язык', 'Тіл')}</legend>` + [['ru', 'Русский'], ['kk', 'Қазақша']]
      .map(([v, t]) => `<label><input type="radio" name="club-language" value="${v}"${(document.documentElement.lang || 'ru') === v ? ' checked' : ''}><span>${t}</span></label>`).join('');
    main.append(box);
  }

  function build() {
    const view = route(), main = root.querySelector('#main');
    if (!main) return;
    nav(view);
    if (view === 'course') language(main);
    if (view === 'home' && !main.querySelector('.duo-home')) home(main);
    if (view !== 'home') main.querySelector('.duo-home')?.remove();
  }
  new MutationObserver(build).observe(root, { childList: true, subtree: true });
  window.addEventListener('popstate', () => setTimeout(build, 0));
  build();
})();
