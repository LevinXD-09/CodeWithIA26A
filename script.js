(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 1) Lesefortschritt oben in der Leiste */
  const bar = $('#progress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2) Aktiver Menüpunkt beim Scrollen */
  const links = $$('.site-nav a');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        const on = a.hash === '#' + e.target.id;
        a.classList.toggle('is-active', on);
        on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* 3) Code-Läufer: jeder Schritt zeigt Zeile, Speicher und Ausgabe */
  const steps = [
    { l: 0, v: { summe: 0 },        note: 'Die Variable summe wird angelegt und bekommt den Wert 0.' },
    { l: 1, v: { summe: 0, i: 1 },  note: 'Die Schleife startet mit i = 1. Die Bedingung 1 <= 3 stimmt, also läuft sie.' },
    { l: 2, v: { summe: 1, i: 1 },  note: 'summe = 0 + 1, also 1.' },
    { l: 1, v: { summe: 1, i: 2 },  note: 'i wird um 1 erhöht: i = 2. Die Bedingung 2 <= 3 stimmt noch.' },
    { l: 2, v: { summe: 3, i: 2 },  note: 'summe = 1 + 2, also 3.' },
    { l: 1, v: { summe: 3, i: 3 },  note: 'i = 3. Die Bedingung 3 <= 3 stimmt noch.' },
    { l: 2, v: { summe: 6, i: 3 },  note: 'summe = 3 + 3, also 6.' },
    { l: 1, v: { summe: 6 },        note: 'i = 4. Die Bedingung 4 <= 3 stimmt nicht mehr, die Schleife endet.' },
    { l: 4, v: { summe: 6 },        note: 'println gibt den Wert von summe aus.', out: '6' }
  ];
  const lines = $$('#stepper .line');
  const mem = $('#mem'), out = $('#out'), note = $('#note'), count = $('#step-count');
  const prev = $('#prev'), next = $('#next'), reset = $('#reset');
  let n = 0;

  function render() {
    const s = steps[n];
    lines.forEach((el, i) => el.classList.toggle('is-active', i === s.l));
    mem.innerHTML = Object.entries(s.v)
      .map(([name, val]) => `<div class="var"><span>${name}</span><b>${val}</b></div>`).join('');
    out.textContent = s.out || '';
    note.textContent = s.note;
    count.textContent = `Schritt ${n + 1} von ${steps.length}`;
    prev.disabled = n === 0;
    next.disabled = n === steps.length - 1;
  }
  prev.addEventListener('click', () => { if (n > 0) { n--; render(); } });
  next.addEventListener('click', () => { if (n < steps.length - 1) { n++; render(); } });
  reset.addEventListener('click', () => { n = 0; render(); });
  render();

  /* 4) Kopieren-Knöpfe an den Code-Fenstern */
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const text = btn.closest('figure').querySelector('pre').innerText;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Kopiert'; }
    catch { btn.textContent = 'Nicht möglich'; }
    setTimeout(() => (btn.textContent = 'Kopieren'), 1800);
  }));

  /* 5) IntelliJ-Checkliste, gespeichert im Browser */
  const KEY = 'ia26a-intellij-schritte';
  const boxes = $$('.steps input');
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* ohne Speicher weiter */ }
  boxes.forEach((b, i) => { b.checked = !!saved[i]; });
  const done = $('#steps-done');
  const update = () => {
    done.textContent = `${boxes.filter(b => b.checked).length} von ${boxes.length} erledigt`;
    try { localStorage.setItem(KEY, JSON.stringify(boxes.map(b => b.checked))); } catch { /* egal */ }
  };
  boxes.forEach(b => b.addEventListener('change', update));
  update();

  /* 6) Quiz mit sofortigem Feedback */
  $$('.quiz').forEach(q => {
    const buttons = $$('.quiz-options button', q);
    const fb = $('.quiz-feedback', q);
    buttons.forEach(btn => btn.addEventListener('click', () => {
      const ok = btn.dataset.correct === 'true';
      buttons.forEach(b => b.classList.remove('is-right', 'is-wrong'));
      btn.classList.add(ok ? 'is-right' : 'is-wrong');
      fb.textContent = ok ? q.dataset.right : q.dataset.wrong;
    }));
  });
})();
