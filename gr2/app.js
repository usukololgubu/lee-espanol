import { CONTROLS, MODES, RECIPES, RECIPE_HOW, MISTAKES, GLOSSARY } from './data.js';
import { LESSONS } from './lessons.js';
import { MENU_TABS } from './menu.js';
import { createViewer } from './model.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? (e[k] = v) : k === 'html' ? (e.innerHTML = v) : e.setAttribute(k, v);
  kids.flat(Infinity).forEach((k) => e.append(k?.nodeType ? k : document.createTextNode(k ?? '')));
  return e;
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// мини-разметка: **жирный**, [[id|подпись]] → кнопка на 3D, [[#route|подпись]] → раздел
const md = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/\[\[#([\w-]+)\|(.+?)\]\]/g, '<a class="link" href="#$1">$2</a>')
  .replace(/\[\[([\w-]+)\|(.+?)\]\]/g, '<a class="btnref" href="#btn-$1">$2</a>');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const store = {
  get() { try { return JSON.parse(localStorage.getItem('gr-done') || '[]'); } catch { return []; } },
  set(v) { try { localStorage.setItem('gr-done', JSON.stringify(v)); } catch {} },
};

const SIDES = { back: 'Сзади', top: 'Сверху', front: 'Спереди', left: 'Левый бок', right: 'Правый бок', bottom: 'Снизу' };
const LESSON_FOR = { adj: 7, zoom: 2, modedial: 3, modelock: 3, frontdial: 3, afbtn: 4, aflever: 4, left: 4, up: 4, aflamp: 4, down: 5, effect: 5, flash: 6, flashopen: 6, right: 6, tripod: 6, hotshoe: 6, fn2: 7, ok: 7, disp: 2, lcd: 2, shutter: 1, playback: 1, power: 1, battery: 1, lens: 1, ringcap: 1, eyelet: 1, ports: 8 };

// ================= Камера =================
const card = $('#info');
let viewer, side = 'back';
function pick(id, fly = true) {
  const c = CONTROLS.find((x) => x.id === id);
  viewer?.select(id, { fly });
  if (c && c.side !== side) { side = c.side; renderSides(); }
  document.querySelectorAll('.ctl').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
  if (!c) { card.innerHTML = '<p class="hint">Нажми на кнопку на модели или выбери ниже. Модель крутится пальцем, двумя пальцами — приближение.</p>'; return; }
  const L = LESSONS.find((l) => l.id === LESSON_FOR[id]);
  card.replaceChildren(
    h('div', { class: 'where' }, SIDES[c.side]),
    h('h3', {}, c.name),
    h('p', {}, c.what),
    c.tips.length ? h('ul', {}, c.tips.map((t) => h('li', {}, t))) : '',
    L ? h('a', { class: 'more', href: '#lesson-' + L.id }, `Урок ${L.id}: ${L.title} →`) : '',
  );
}
function renderSides() {
  $('#side-tabs').replaceChildren(...Object.entries(SIDES).map(([k, t]) => h('button', { class: k === side ? 'on' : '', onclick: () => { side = k; viewer?.flyTo(k); renderSides(); } }, t)));
  $('#ctl-list').replaceChildren(...CONTROLS.filter((c) => c.side === side).map((c) => h('button', { class: 'ctl', 'data-id': c.id, onclick: () => pick(c.id) }, c.short)));
}
function initCamera() {
  if (viewer !== undefined) return;
  try { viewer = createViewer($('#stage'), CONTROLS, (id) => pick(id, false)); }
  catch (e) { console.error('3D fail', e?.stack || e); viewer = null; $('#stage').innerHTML = '<p class="hint" style="padding:2rem">3D не запустилось на этом устройстве. Кнопки справа работают.</p>'; }
  $('#showall').onchange = (e) => viewer?.setShowAll(e.target.checked);
  renderSides(); pick(null);
}

// ================= Виджеты =================
const APS = [2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16];
const SHS = [4000, 2000, 1000, 500, 250, 125, 60, 30, 15, 8, 4, 2, 1, 0.5, 0.25].map((d) => 1 / d);
const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600];
const fmtSh = (t) => (t >= 1 ? t + ' с' : '1/' + Math.round(1 / t));
const slider = (label, max, val, on) => {
  const b = h('b'); const r = h('input', { type: 'range', min: 0, max, value: val });
  r.oninput = () => on(+r.value, b); on(val, b);
  return h('label', {}, label, ' ', b, r);
};

function exposureWidget() {
  const SCENES = { day: ['Солнечный день', 15], cloud: ['Пасмурно', 12], indoor: ['В помещении', 8], night: ['Ночная улица', 5] };
  const st = { ap: 9, sh: 3, iso: 0, scene: 'day' };
  const cv = h('canvas', { class: 'sim' }); const g = cv.getContext('2d');
  const base = document.createElement('canvas'), bg = base.getContext('2d');
  const needle = h('i'), ev = h('b'), notes = h('ul', { class: 'notes' });
  const vals = {};
  const sc = h('div', { class: 'seg' }, Object.entries(SCENES).map(([k, [n]]) => h('button', { class: k === st.scene ? 'on' : '', onclick: (e) => { st.scene = k; sc.querySelectorAll('button').forEach((x) => x.classList.remove('on')); e.target.classList.add('on'); draw(); } }, n)));
  function scene(ctx, w, hh, part) {
    if (part === 'bg') {
      const sky = ctx.createLinearGradient(0, 0, 0, hh * 0.6); sky.addColorStop(0, '#5a8fc8'); sky.addColorStop(1, '#e9d9b8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hh);
      [[0.02, 0.3, 0.12, '#7d6a5a'], [0.15, 0.18, 0.1, '#8f8478'], [0.27, 0.35, 0.14, '#6c5f56'], [0.43, 0.22, 0.09, '#9a8a7a'], [0.54, 0.28, 0.13, '#75665c'], [0.69, 0.15, 0.1, '#8c7d70'], [0.81, 0.32, 0.17, '#6a5c52']].forEach(([x, top, bw, c]) => {
        ctx.fillStyle = c; ctx.fillRect(x * w, top * hh, bw * w, hh);
        ctx.fillStyle = '#f3d98a';
        for (let yy = top * hh + 10; yy < hh * 0.68; yy += 18) for (let xx = x * w + 6; xx < (x + bw) * w - 8; xx += 14) ctx.fillRect(xx, yy, 6, 9);
      });
      ctx.fillStyle = '#5b5b5f'; ctx.fillRect(0, hh * 0.7, w, hh * 0.3);
      ctx.fillStyle = '#e8e8e8'; for (let x = 0; x < w; x += 60) ctx.fillRect(x, hh * 0.84, 34, 4);
    } else {
      const x = w * 0.42, y = hh * 0.8; ctx.strokeStyle = '#151515'; ctx.lineWidth = 4;
      [[x - 28, y], [x + 28, y]].forEach(([cx, cy]) => { ctx.beginPath(); ctx.arc(cx, cy, 18, 0, 7); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(x - 28, y); ctx.lineTo(x - 4, y - 26); ctx.lineTo(x + 28, y); ctx.moveTo(x - 4, y - 26); ctx.lineTo(x + 18, y - 28); ctx.stroke();
      ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 14, y - 70, 20, 40);
      ctx.fillStyle = '#e0b48c'; ctx.beginPath(); ctx.arc(x - 3, y - 82, 10, 0, 7); ctx.fill();
    }
  }
  function draw() {
    if (!cv.clientWidth) return;
    const w = cv.width = cv.clientWidth * devicePixelRatio, hh = cv.height = Math.round(cv.clientWidth * 0.6 * devicePixelRatio);
    const N = APS[st.ap], t = SHS[st.sh], iso = ISOS[st.iso];
    const over = SCENES[st.scene][1] - (Math.log2(N * N / t) - Math.log2(iso / 100));
    base.width = w; base.height = hh;
    bg.filter = `blur(${(6 * 2.8 / N).toFixed(1)}px)`; scene(bg, w, hh, 'bg'); bg.filter = 'none';
    const blurPx = Math.min(140, t * 2200 * devicePixelRatio / 2), steps = Math.max(1, Math.min(24, Math.round(blurPx / 4)));
    bg.globalAlpha = 1 / steps;
    for (let i = 0; i < steps; i++) { bg.save(); bg.translate(-blurPx / 2 + (blurPx * i) / Math.max(1, steps - 1), 0); scene(bg, w, hh, 'fg'); bg.restore(); }
    bg.globalAlpha = 1;
    const shake = t > 1 / 30 ? Math.min(20, (t * 30 - 1) * 3) : 0;
    g.filter = `brightness(${Math.pow(2, over * 0.8).toFixed(3)}) contrast(${over > 1 ? 1 - Math.min(0.5, (over - 1) * 0.2) : 1})`;
    if (shake) { g.globalAlpha = 0.5; g.drawImage(base, -shake, shake / 2); g.drawImage(base, shake, -shake / 2); g.globalAlpha = 1; } else g.drawImage(base, 0, 0);
    g.filter = 'none';
    const noise = Math.max(0, Math.log2(iso / 100)) * 9;
    if (noise > 0) { const img = g.getImageData(0, 0, w, hh), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * noise; d[i] += n; d[i + 1] += n * 0.9; d[i + 2] += n * 1.1; } g.putImageData(img, 0, 0); }
    needle.style.left = ((Math.max(-3, Math.min(3, over)) + 3) / 6 * 100) + '%';
    ev.textContent = (over > 0 ? '+' : '') + over.toFixed(1);
    const n = [];
    if (over > 0.7) n.push('Пересвет: светлые места стали белыми. Сделай выдержку короче, зажми диафрагму или опусти ISO.');
    else if (over < -0.7) n.push('Недодержка: кадр тёмный. Выдержку длиннее, диафрагму шире (меньше число) или ISO выше.');
    else n.push('Экспозиция в норме.');
    if (t > 1 / 30) n.push('Выдержка длиннее 1/30: с рук всё дрожит. Нужен штатив или опора.');
    else if (t > 1 / 250) n.push('Велосипедист смазан: для движения нужна выдержка 1/250 и короче.');
    if (iso >= 6400) n.push('Высокий ISO: заметное зерно. Для ночи с рук это нормальная плата.');
    if (N <= 3.5) n.push('Открытая диафрагма: фон размыт, но на 28 мм эффект мягкий.');
    if (N >= 8) n.push('Зажатая диафрагма: всё резкое от переднего плана до домов.');
    notes.replaceChildren(...n.map((x) => h('li', {}, x)));
  }
  const sliders = h('div', { class: 'sliders' },
    slider('Диафрагма', APS.length - 1, st.ap, (v, b) => { st.ap = v; b.textContent = 'f/' + APS[v]; draw(); }),
    slider('Выдержка', SHS.length - 1, st.sh, (v, b) => { st.sh = v; b.textContent = fmtSh(SHS[v]); draw(); }),
    slider('ISO', ISOS.length - 1, st.iso, (v, b) => { st.iso = v; b.textContent = ISOS[v]; draw(); }));
  const el = h('div', { class: 'card widget' }, h('h3', {}, 'Тренажёр: покрути сам'), sc, cv,
    h('div', { class: 'meter' }, h('span', {}, '−3'), h('div', { class: 'scale' }, needle), h('span', {}, '+3'), ev), sliders, notes);
  new ResizeObserver(draw).observe(cv);
  return el;
}

function snapWidget() {
  const F = 18.3, COC = 0.02, SNAP = [1, 1.5, 2, 2.5, 5, Infinity];
  const st = { d: 3, ap: 9 };
  const res = h('p', { class: 'big' }), bar = h('div', { class: 'bar' }), hf = h('p', { class: 'muted' });
  const m = (x) => (x === Infinity ? '∞' : (x / 1000).toFixed(x < 2000 ? 2 : 1) + ' м');
  function calc() {
    const N = APS[st.ap], s = SNAP[st.d] * 1000, H = F * F / (N * COC) + F;
    const near = s === Infinity ? H : s * H / (H + s), far = s === Infinity || s >= H ? Infinity : s * H / (H - s);
    res.innerHTML = `Резко всё от <b>${m(near)}</b> до <b>${m(far)}</b>`;
    const pos = (x) => Math.min(100, (Math.min(x, 10000) / 10000) * 100);
    bar.style.left = pos(near) + '%'; bar.style.width = (pos(far) - pos(near)) + '%';
    hf.textContent = `Гиперфокальная дистанция для f/${N}: ${(H / 1000).toFixed(1)} м. Если поставить фокус на неё, резко всё от половины этой дистанции до бесконечности.`;
  }
  return h('div', { class: 'card widget' }, h('h3', {}, 'Калькулятор: что будет резким'),
    h('div', { class: 'sliders' },
      slider('Дистанция Snap', 5, st.d, (v, b) => { st.d = v; b.textContent = SNAP[v] === Infinity ? '∞' : SNAP[v] + ' м'; calc(); }),
      slider('Диафрагма', APS.length - 1, st.ap, (v, b) => { st.ap = v; b.textContent = 'f/' + APS[v]; calc(); })),
    res, h('div', { class: 'ruler' }, bar, ...[[0, '0'], [10, '1'], [20, '2'], [30, '3'], [50, '5'], [100, '10 м+']].map(([p, t]) => h('span', { style: `left:${p}%` }, t))), hf);
}

function modesWidget() {
  return h('div', { class: 'modes' }, MODES.map((m) => h('details', { class: 'mode' },
    h('summary', {}, h('span', { class: 'mkey' }, m.key), h('span', { class: 'mt' }, h('b', {}, m.title), h('small', {}, m.level))),
    h('p', {}, m.text),
    h('dl', { class: 'ctlmap' }, h('dt', {}, 'Ты решаешь'), h('dd', {}, m.you), h('dt', {}, 'Камера'), h('dd', {}, m.cam),
      h('dt', {}, 'Передний диск'), h('dd', {}, m.dial), h('dt', {}, 'Рычаг ADJ'), h('dd', {}, m.adj)))));
}
const WIDGETS = { exposure: exposureWidget, snap: snapWidget, modes: modesWidget };

// ================= Страницы =================
const page = $('#v-page');
const crumbs = (...items) => h('div', { class: 'crumbs' }, items.map(([t, href], i) => [i ? ' / ' : '', href ? h('a', { href }, t) : h('span', {}, t)]));

function courseView() {
  const done = store.get();
  const next = LESSONS.find((l) => !done.includes(l.id)) || LESSONS[0];
  return [
    h('h1', {}, 'Курс: от нуля до уверенной съёмки'),
    h('p', { class: 'lead' }, '8 коротких уроков. В каждом теория простыми словами, ссылки на кнопки 3D-модели и практическое задание. Отмечай пройденные — прогресс сохранится на этом устройстве.'),
    h('div', { class: 'progress' }, h('div', { style: `width:${done.length / LESSONS.length * 100}%` })), h('p', { class: 'muted' }, `Пройдено ${done.length} из ${LESSONS.length}`),
    h('a', { class: 'cta', href: '#lesson-' + next.id }, done.length ? `Продолжить: урок ${next.id}. ${next.title}` : 'Начать с урока 1'),
    h('ol', { class: 'lessons' }, LESSONS.map((l) => h('li', { class: done.includes(l.id) ? 'done' : '' },
      h('a', { href: '#lesson-' + l.id }, h('span', { class: 'num' }, done.includes(l.id) ? '✓' : l.id),
        h('span', {}, h('b', {}, l.title), h('small', {}, `${l.time} · ${l.goal}`)))))),
  ];
}

function lessonView(id) {
  const i = LESSONS.findIndex((l) => l.id === id), L = LESSONS[i];
  if (!L) return courseView();
  const done = store.get();
  const toc = L.blocks.filter((b) => b[0] === 'h').map((b, k) => h('a', { href: '#', onclick: (e) => { e.preventDefault(); document.getElementById('s' + k)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, b[1]));
  let hk = 0;
  const body = L.blocks.map(([t, v]) => {
    if (t === 'h') return h('h2', { id: 's' + hk++ }, v);
    if (t === 'p') return h('p', { html: md(v) });
    if (t === 'ul') return h('ul', {}, v.map((x) => h('li', { html: md(x) })));
    if (t === 'steps') return h('ol', { class: 'steps' }, v.map((x) => h('li', { html: md(x) })));
    if (t === 'tip') return h('div', { class: 'note tip', html: '<b>Совет.</b> ' + md(v) });
    if (t === 'warn') return h('div', { class: 'note warn', html: '<b>Осторожно.</b> ' + md(v) });
    if (t === 'try') return h('div', { class: 'note try', html: '<b>Практика.</b> ' + md(v) });
    if (t === 'w') return WIDGETS[v]();
  });
  const isDone = done.includes(L.id);
  const mark = h('button', { class: 'btn' + (isDone ? ' on' : ''), onclick: () => {
    const d = store.get(); const nd = d.includes(L.id) ? d.filter((x) => x !== L.id) : [...d, L.id]; store.set(nd);
    mark.classList.toggle('on'); mark.textContent = nd.includes(L.id) ? '✓ Урок пройден' : 'Отметить как пройденный';
  } }, isDone ? '✓ Урок пройден' : 'Отметить как пройденный');
  const prev = LESSONS[i - 1], next = LESSONS[i + 1];
  return [
    crumbs(['Курс', '#course'], [`Урок ${L.id}`]),
    h('h1', {}, L.title), h('p', { class: 'goal' }, h('b', {}, 'Цель: '), L.goal, h('span', { class: 'muted' }, ' · ' + L.time)),
    toc.length > 2 ? h('div', { class: 'toc' }, toc) : '',
    h('article', { class: 'lesson' }, body),
    h('div', { class: 'pager' }, mark,
      h('div', { class: 'pn' }, prev ? h('a', { class: 'btn', href: '#lesson-' + prev.id }, '← ' + prev.title) : '', next ? h('a', { class: 'btn primary', href: '#lesson-' + next.id }, next.title + ' →') : h('a', { class: 'btn primary', href: '#recipes' }, 'К рецептам →'))),
  ];
}

function menuView(tabId, itemSlug) {
  const tab = MENU_TABS.find((t) => t.id === tabId) || MENU_TABS[0];
  const filter = h('input', { type: 'search', class: 'filter', placeholder: 'Фильтр по пунктам…' });
  const list = h('div', {});
  function render() {
    const q = filter.value.trim().toLowerCase();
    list.replaceChildren(...tab.groups.map((g) => {
      const items = g.items.filter((it) => !q || (it.n + it.what + it.opts + it.rec).toLowerCase().includes(q));
      if (!items.length) return '';
      return h('div', { class: 'mgroup' }, h('h3', {}, g.g), items.map((it) => {
        const d = h('details', { class: 'mitem', id: 'm-' + slug(it.n) }, h('summary', {}, h('b', {}, it.n), h('span', {}, it.what)),
          h('dl', { class: 'ctlmap' }, h('dt', {}, 'Варианты'), h('dd', {}, it.opts), h('dt', {}, 'Совет'), h('dd', {}, it.rec)));
        if (itemSlug === slug(it.n)) d.open = true;
        return d;
      }));
    }));
  }
  filter.oninput = render; render();
  if (itemSlug) setTimeout(() => { const el = document.getElementById('m-' + itemSlug); el?.scrollIntoView({ block: 'center' }); el?.classList.add('flash'); }, 50);
  return [
    h('h1', {}, 'Меню камеры'),
    h('p', { class: 'lead' }, 'Меню открывается кнопкой MENU/OK. Вкладки переключаются стрелками ◀ ▶, пункты ▲ ▼, выбор — OK. Названия как на экране камеры (English), объяснения по-русски.'),
    h('div', { class: 'seg mtabs' }, MENU_TABS.map((t) => h('a', { href: '#menu-' + t.id, class: t.id === tab.id ? 'on' : '' }, t.title))),
    h('p', { class: 'muted' }, tab.note), filter, list,
  ];
}

function recipesView() {
  return [
    h('h1', {}, 'Рецепты'),
    h('p', { class: 'lead' }, 'Готовые настройки под ситуацию с пошаговой инструкцией. Понравился рецепт — сохрани его в MY1–MY3 (урок 7).'),
    h('div', { class: 'grid' }, RECIPES.map((r, i) => h('a', { class: 'rcard', href: '#recipe-' + i }, h('h3', {}, r.title), h('p', {}, r.when),
      h('div', { class: 'tags' }, r.set.slice(0, 3).map(([, v]) => h('span', {}, v)))))),
  ];
}
function recipeView(i) {
  const r = RECIPES[i]; if (!r) return recipesView();
  return [
    crumbs(['Рецепты', '#recipes'], [r.title]),
    h('h1', {}, r.title), h('p', { class: 'lead' }, r.when),
    h('div', { class: 'rgrid' },
      h('div', { class: 'card' }, h('h3', {}, 'Настройки'), h('dl', { class: 'kv' }, r.set.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]))),
      h('div', { class: 'card' }, h('h3', {}, 'Как выставить'), h('ol', { class: 'steps' }, (RECIPE_HOW[i] || []).map((x) => h('li', {}, x))))),
    h('div', { class: 'note tip', html: '<b>Почему так.</b> ' + esc(r.why) }),
    h('div', { class: 'pn' }, RECIPES[i - 1] ? h('a', { class: 'btn', href: '#recipe-' + (i - 1) }, '← ' + RECIPES[i - 1].title) : '', RECIPES[i + 1] ? h('a', { class: 'btn primary', href: '#recipe-' + (i + 1) }, RECIPES[i + 1].title + ' →') : ''),
  ];
}

function helpView() {
  const cheat = [['Спуск', 'полунажатие — фокус, до конца — снимок'], ['Передний диск', 'диафрагма (Av, M, TAv), выдержка (Tv), сдвиг (P)'], ['ADJ ←→', 'ISO (P, Av, Tv), выдержка (M, TAv)'], ['ADJ нажать', 'быстрые настройки'], ['+/−', 'светлее / темнее; в просмотре зум'], ['◀ Fn1', 'точка фокуса'], ['▲', 'макро от 10 см'], ['▼', 'баланс белого'], ['▶', 'режим вспышки'], ['Fn2', 'автоспуск; в просмотре удалить'], ['DISP.', 'экраны, уровень, гистограмма'], ['AF', 'блокировка фокуса/экспозиции']];
  return [
    h('h1', {}, 'Справка'),
    h('h2', {}, 'Шпаргалка'),
    h('div', { class: 'cheat' }, cheat.map(([k, v]) => h('div', {}, h('b', {}, k), h('span', {}, v)))),
    h('h2', { id: 'problems' }, 'Что-то не так?'),
    h('div', { class: 'grid' }, MISTAKES.map(([k, v]) => h('details', { class: 'qa' }, h('summary', {}, k), h('p', {}, v)))),
    h('h2', { id: 'glossary' }, 'Словарь'),
    h('dl', { class: 'kv card' }, GLOSSARY.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])),
    h('p', { class: 'muted' }, 'Основано на инструкции Ricoh GR II и обзорах. Модель на сайте нарисована по фото твоей камеры.'),
  ];
}

// ================= Поиск =================
const INDEX = [
  ...CONTROLS.map((c) => ({ t: c.name, s: 'Кнопка', x: c.what + ' ' + c.tips.join(' '), href: '#btn-' + c.id })),
  ...LESSONS.flatMap((l) => [{ t: `Урок ${l.id}. ${l.title}`, s: 'Курс', x: l.goal, href: '#lesson-' + l.id },
    ...l.blocks.filter((b) => b[0] === 'h').map((b) => ({ t: b[1], s: `Урок ${l.id}`, x: l.blocks.map((q) => [].concat(q[1]).join(' ')).join(' '), href: '#lesson-' + l.id }))]),
  ...MENU_TABS.flatMap((t) => t.groups.flatMap((g) => g.items.map((it) => ({ t: it.n, s: 'Меню · ' + t.title, x: it.what + ' ' + it.opts + ' ' + it.rec, href: '#m-' + slug(it.n) })))),
  ...RECIPES.map((r, i) => ({ t: r.title, s: 'Рецепт', x: r.when + ' ' + r.why, href: '#recipe-' + i })),
  ...MISTAKES.map(([k, v]) => ({ t: k, s: 'Проблема', x: v, href: '#help' })),
  ...GLOSSARY.map(([k, v]) => ({ t: k, s: 'Словарь', x: v, href: '#help' })),
  ...MODES.map((m) => ({ t: m.title, s: 'Режим', x: m.text, href: '#lesson-3' })),
];
const q = $('#q'), results = $('#results');
q.oninput = () => {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) { results.hidden = true; return; }
  const hits = INDEX.map((it) => {
    const tt = it.t.toLowerCase(), all = (tt + ' ' + it.x).toLowerCase();
    if (!words.every((w) => all.includes(w))) return null;
    return { it, score: words.filter((w) => tt.includes(w)).length };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
  results.replaceChildren(...(hits.length ? hits.map(({ it }) => h('a', { href: it.href, onclick: () => { results.hidden = true; q.value = ''; } }, h('b', {}, it.t), h('small', {}, it.s))) : [h('p', { class: 'muted' }, 'Ничего не нашлось')]));
  results.hidden = false;
};
document.addEventListener('click', (e) => { if (!e.target.closest('.search')) results.hidden = true; });

// ================= Роутер =================
function route() {
  const hs = location.hash.slice(1) || 'course';
  let sec = 'course', content = null;
  if (hs === 'camera' || hs.startsWith('btn-')) sec = 'camera';
  else if (hs.startsWith('lesson-')) content = lessonView(+hs.slice(7));
  else if (hs === 'menu') { sec = 'menu'; content = menuView(); }
  else if (hs.startsWith('menu-')) { sec = 'menu'; content = menuView(hs.slice(5)); }
  else if (hs.startsWith('m-')) { sec = 'menu'; const s = hs.slice(2); const tab = MENU_TABS.find((t) => t.groups.some((g) => g.items.some((it) => slug(it.n) === s))); content = menuView(tab?.id, s); }
  else if (hs === 'recipes') { sec = 'recipes'; content = recipesView(); }
  else if (hs.startsWith('recipe-')) { sec = 'recipes'; content = recipeView(+hs.slice(7)); }
  else if (hs === 'help') { sec = 'help'; content = helpView(); }
  else content = courseView();
  document.querySelectorAll('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.sec === sec));
  $('#v-camera').hidden = sec !== 'camera'; page.hidden = sec === 'camera';
  if (sec === 'camera') {
    initCamera();
    if (hs.startsWith('btn-')) setTimeout(() => pick(hs.slice(4)), 30);
  } else { page.replaceChildren(...[].concat(content).filter(Boolean)); if (!hs.startsWith('m-')) window.scrollTo(0, 0); }
}
addEventListener('hashchange', route); route();
