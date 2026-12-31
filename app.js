// Маленькая оболочка: маршруты, переходы и память о пройденном для движка уроков.
(() => {
  const root = document.getElementById('club-root');
  const UNITS = { forest: ['owl', 'frog', 'bear'], farm: ['cat', 'cow', 'duck'] };
  const T = (ru, kk) => document.documentElement.lang === 'kk' ? kk : ru;
  const DONE = 'lessonpath.done';
  const done = () => { try { return JSON.parse(localStorage.getItem(DONE)) || []; } catch { return []; } };
  const known = () => { try { return JSON.parse(localStorage.getItem('lessonpath.words.demo')) || []; } catch { return []; } };
  const card = w => `<figure class="cb-word-row" data-figure="${w}"><img class="cb-word-picture" src="assets/word-${w}.svg" alt=""><figcaption lang="en">${w}</figcaption></figure>`;

  window.tilProgress = {
    studentId: 'demo',
    isDone: id => done().includes(id),
    complete: id => { if (!done().includes(id)) localStorage.setItem(DONE, JSON.stringify([...done(), id])); },
    refresh: () => render()
  };

  function render() {
    const [view, id] = String(new URLSearchParams(location.search).get('club') || 'home').split('/');
    const main = document.createElement('main');
    main.id = 'main';
    if (view === 'topic' && Object.hasOwn(UNITS, id)) {
      main.innerHTML = `<a class="back" href="?" data-club-go="">← ${T('Назад', 'Артқа')}</a><div class="cb-word-section">${UNITS[id].map(card).join('')}</div>`;
    } else if (view === 'collection') {
      const words = known().map(k => k.split('/')[1]);
      main.innerHTML = `<h1 class="page-title">${T('Мои слова', 'Менің сөздерім')}</h1><div class="cb-word-section">${words.map(card).join('')}</div>`
        + (words.length ? '' : `<p>${T('Пройди урок, и слова появятся здесь.', 'Сабақтан өт, сөздер осында пайда болады.')}</p>`);
    } else if (view === 'course') {
      main.innerHTML = `<h1 class="page-title">${T('Выбери язык', 'Тілді таңда')}</h1>`;
    }
    root.querySelector('.cb-app').replaceChildren(main);
    if (view === 'topic' && window.tilAuto) setTimeout(() => { window.tilAuto = false; root.querySelector('.tl-start')?.click(); }, 0);
  }

  function language(value) {
    document.documentElement.lang = value;
    localStorage.setItem('lessonpath.lang', value);
    document.querySelector('.duo-nav')?.remove();
    render();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-club-go]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    history.pushState(null, '', a.href);
    render();
    scrollTo(0, 0);
  });
  root.addEventListener('change', e => { if (e.target.matches('input[name="club-language"]')) language(e.target.value); });
  window.addEventListener('popstate', render);
  document.documentElement.lang = localStorage.getItem('lessonpath.lang') === 'kk' ? 'kk' : 'ru';
  render();
})();
