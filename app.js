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

  const say = text => {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = .82;
    speechSynthesis.speak(u);
  };
  const back = (to, text) => `<a class="back" href="${to ? '?club=' + to : '?'}" data-club-go="${to}">← ${text}</a>`;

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
    } else if (view === 'stories') {
      const s = STORIES.find(s => s.id === id);
      if (s) {
        const animals = [...UNITS.forest, ...UNITS.farm].filter(w => w !== s.answer).slice(0, 2).concat(s.answer).sort();
        main.innerHTML = back('stories', T('К историям', 'Әңгімелерге'))
          + `<h1 class="page-title">${T(...s.title)}</h1><img class="story-pic" src="assets/word-${s.pic}.svg" alt="">`
          + s.lines.map(([en, ru, kk]) => `<button type="button" class="story-line" data-say="${en.replace(/"/g, '&quot;')}"><b lang="en">${en}</b><span>${T(ru, kk)}</span></button>`).join('')
          + `<h2>${T('Кого встретил Мика?', 'Мика кімді кездестірді?')}</h2><div class="cb-word-section">${animals.map(w => `<button type="button" class="cb-word-row story-answer" data-answer="${w === s.answer}" data-say="${w}"><img class="cb-word-picture" src="assets/word-${w}.svg" alt="${w}"></button>`).join('')}</div><p class="story-result" aria-live="polite"></p>`;
      } else {
        main.innerHTML = `<h1 class="page-title">${T('Истории', 'Әңгімелер')}</h1>`
          + STORIES.map(s => `<a class="story-card" href="?club=stories/${s.id}" data-club-go="stories/${s.id}"><img src="assets/word-${s.pic}.svg" alt=""><b>${T(...s.title)}</b></a>`).join('');
      }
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
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-say]');
    if (!b) return;
    say(b.dataset.say);
    if (!b.dataset.answer) return;
    const right = b.dataset.answer === 'true';
    b.classList.add(right ? 'is-right' : 'is-wrong');
    root.querySelector('.story-result').textContent = right ? T('Молодец!', 'Жарайсың!') : T('Попробуй ещё!', 'Тағы байқап көр!');
  });
  root.addEventListener('change', e => { if (e.target.matches('input[name="club-language"]')) language(e.target.value); });
  window.addEventListener('popstate', render);
  document.documentElement.lang = localStorage.getItem('lessonpath.lang') === 'kk' ? 'kk' : 'ru';
  render();
})();
