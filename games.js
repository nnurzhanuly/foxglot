(function () {
  'use strict';

  var colors = [
    { en: 'red', ru: 'красный', kk: 'қызыл', hex: '#ff6f78' },
    { en: 'blue', ru: 'синий', kk: 'көк', hex: '#82a8ff' },
    { en: 'yellow', ru: 'жёлтый', kk: 'сары', hex: '#ffd85c' },
    { en: 'green', ru: 'зелёный', kk: 'жасыл', hex: '#8fd979' },
    { en: 'purple', ru: 'фиолетовый', kk: 'күлгін', hex: '#b493ed' },
    { en: 'pink', ru: 'розовый', kk: 'қызғылт', hex: '#f49ac5' }
  ];
  function T(ru, kk) { return document.documentElement.lang === 'kk' ? kk : ru; }
  var first = function (a) { return a[0]; };
  function shuffle(a) { return a.slice().sort(function () { return Math.random() - .5; }); }
  function wait(ms, ctx, timers) {
    return new Promise(function (resolve) {
      var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); resolve(); }, ms);
      timers.push(t);
    });
  }
  function make(tag, cls, text) {
    var e = document.createElement(tag); e.className = cls || '';
    if (text) e.textContent = text; return e;
  }
  function speakColor(name) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    window.speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(name);
    u.lang = 'en-US'; u.rate = .82; window.speechSynthesis.speak(u);
  }
  // перетаскивание пальцем или мышью; короткий тап остаётся обычным нажатием
  function drag(card, zone, drop) {
    var x = 0, y = 0, on = false, moved = false;
    function over(e) { var r = zone.getBoundingClientRect(); return e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30; }
    function end(e) { if (!on) return; on = false; card.style.transform = ''; card.classList.remove('tg-drag'); zone.classList.remove('tg-over'); if (moved && e.type === 'pointerup' && over(e)) drop(); }
    card.addEventListener('pointerdown', function (e) { on = true; moved = false; x = e.clientX; y = e.clientY; if (card.setPointerCapture) try { card.setPointerCapture(e.pointerId); } catch (err) {} });
    card.addEventListener('pointermove', function (e) { if (!on) return; var dx = e.clientX - x, dy = e.clientY - y; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true; if (!moved) return; card.classList.add('tg-drag'); card.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-10, Math.min(10, dx / 12)) + 'deg) scale(1.08)'; zone.classList.toggle('tg-over', over(e)); });
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    card.addEventListener('click', function (e) { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
  }
  function play(ctx) {
    var timers = [], stopped = false;
    function alive() { return !stopped && (!ctx.alive || ctx.alive()); }
    function clear() { timers.forEach(clearTimeout); timers.length = 0; if (window.speechSynthesis) window.speechSynthesis.cancel(); }
    function pause() { return alive() ? wait(500, ctx, timers) : Promise.reject('closed'); }
    function stepDrop() {
      if (!alive()) return Promise.reject('closed');
      var count = ctx.age === '3-5' ? 2 : Math.min(3, ctx.words.length), items = shuffle(ctx.words).slice(0, count);
      var answer = items[Math.floor(Math.random() * items.length)]; ctx.stage.textContent = ''; ctx.hint.textContent = '';
      var title = make('p', 'tg-title', T('Дай Mika ' + answer + '!', 'Mika-ға ' + answer + ' бер!')); ctx.stage.appendChild(title);
      var zone = make('button', 'tg-pet', ''); zone.type = 'button'; zone.setAttribute('aria-label', 'Mika');
      var mascot = document.createElement('img'); mascot.src = 'assets/mascot.svg'; mascot.alt = 'Mika'; zone.appendChild(mascot); ctx.stage.appendChild(zone);
      var tray = make('div', 'tg-tray'); ctx.stage.appendChild(tray);
      var done = false, resolveStep;
      function choose(word, card) { if (done || !alive()) return; if (word !== answer) { card.classList.add('tg-wrong'); ctx.hint.textContent = T('Попробуй ещё!', 'Тағы байқап көр!'); if (ctx.say) ctx.say(answer); return; } done = true; card.classList.add('tg-right'); ctx.hint.textContent = ''; ctx.tone(true); window.tilCheck(ctx.stage.parentNode).show({ ok: true, text: T('Молодец!', 'Жарайсың!'), then: resolveStep }); }
      items.forEach(function (word) { var b = make('button', 'tg-card'); b.type = 'button'; b.setAttribute('aria-label', word); var im = document.createElement('img'); im.src = 'assets/word-' + word + '.svg'; im.alt = ''; b.appendChild(im); b.onclick = function () { choose(word, b); }; b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(word, b); } }; drag(b, zone, function () { choose(word, b); }); tray.appendChild(b); });
      ctx.say(answer); tray.firstElementChild.focus();
      return new Promise(function (resolve) { resolveStep = resolve; });
    }
    function stepColors() {
      var rounds = ctx.age === '3-5' ? 1 : 2, size = ctx.age === '3-5' ? 2 : 3, n = 0;
      function round() { if (!alive()) return Promise.reject('closed'); var set = shuffle(colors).slice(0, size), answer = set[Math.floor(Math.random() * set.length)]; ctx.stage.textContent = ''; ctx.hint.textContent = '';
        var title = make('p', 'tg-title', T('Найди цвет: ', 'Түсті тап: ') + answer.en); ctx.stage.appendChild(title); var repeat = make('button', 'tg-repeat', T('🔊 Повторить', '🔊 Қайталау')); repeat.type = 'button'; repeat.onclick = function () { speakColor(answer.en); }; ctx.stage.appendChild(repeat); var row = make('div', 'tg-colors'); ctx.stage.appendChild(row); var done = false;
        return new Promise(function (resolve) { var bar = window.tilCheck(ctx.stage.parentNode); set.forEach(function (c) { var b = make('button', 'tg-color'); b.type = 'button'; b.style.backgroundColor = c.hex; b.setAttribute('aria-label', c.en); b.onclick = function () { if (done || !alive()) return; bar.pick(b, function () { done = true; if (c.en !== answer.en) { b.classList.add('tg-wrong'); speakColor(answer.en); return { ok: false, text: T('Почти! ' + c.ru, 'Сәл қалды! ' + c.kk), label: T('Ещё раз', 'Тағы бір рет'), then: function () { done = false; b.classList.remove('tg-wrong', 'is-picked'); bar = window.tilCheck(ctx.stage.parentNode); } }; } b.classList.add('tg-right'); ctx.tone(true); return { ok: true, text: T('Молодец!', 'Жарайсың!'), then: resolve }; }); }; row.appendChild(b); }); speakColor(answer.en); row.firstElementChild.focus(); });
      }
      var p = Promise.resolve(); while (n++ < rounds) p = p.then(round).then(pause); return p;
    }
    function stepPhonics() {
      if (ctx.age !== '6-8') return Promise.resolve(); var list = shuffle(ctx.words).slice(0, 2), i = 0;
      function round() { if (!alive()) return Promise.reject('closed'); var word = list[i++], answer = word.charAt(0).toUpperCase(), letters = shuffle([answer, String.fromCharCode(answer.charCodeAt(0) + 1), String.fromCharCode(answer.charCodeAt(0) + 2)]); ctx.stage.textContent = ''; ctx.hint.textContent = ''; var title = make('p', 'tg-title', T('С какой буквы начинается?', 'Қай әріптен басталады?')); ctx.stage.appendChild(title); var im = document.createElement('img'); im.className = 'tg-word'; im.src = 'assets/word-' + word + '.svg'; im.alt = ''; ctx.stage.appendChild(im); var row = make('div', 'tg-letters'); ctx.stage.appendChild(row); return new Promise(function (resolve) { var bar = window.tilCheck(ctx.stage.parentNode), done = false; letters.forEach(function (l) { var b = make('button', 'tg-letter', l); b.type = 'button'; b.onclick = function () { if (done || !alive()) return; bar.pick(b, function () { done = true; if (l !== answer) { b.classList.add('tg-wrong'); return { ok: false, text: T('Почти!', 'Сәл қалды!'), label: T('Ещё раз', 'Тағы бір рет'), then: function () { done = false; b.classList.remove('tg-wrong', 'is-picked'); bar = window.tilCheck(ctx.stage.parentNode); } }; } b.classList.add('tg-right'); var reveal = make('div', 'tg-reveal', answer + ' ' + answer.toLowerCase() + '  /' + answer.toLowerCase() + '/  — ' + word); ctx.stage.appendChild(reveal); ctx.say(word); ctx.tone(true); return { ok: true, text: T('Молодец!', 'Жарайсың!'), then: resolve }; }); }; row.appendChild(b); }); row.firstElementChild.focus(); }); }
      return round().then(pause).then(round);
    }
    var one = { drop: stepDrop, colors: stepColors, phonics: stepPhonics }[ctx.only];
    return (one ? one() : stepDrop().then(pause).then(stepColors).then(stepPhonics)).then(function () { clear(); }).catch(function (e) { clear(); if (e !== 'closed') throw e; });
  }
  window.tilGames = { play: play };
}());
