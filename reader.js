// Каталог, обложки и чтение книги (работает и без 3D)
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const HEAD = () => `"${DS.font}",Georgia,serif`;

const BOOKS = HALLS.flatMap((h, hi) => [
  ...h.books.map(b => ({ hall: hi, big: true, title: b[0], pages: b.slice(1) })),
  ...h.words.map(w => ({ hall: hi, big: false, title: w[0], pages: [w[1]] })),
]);
BOOKS.forEach((b, i) => b.id = i);
function paint() { // цвета книг и интерфейса из выбранного дизайна
  const C = DS.books; BOOKS.forEach((b, i) => b.color = C[(i * 5 + b.hall * 3 + (i / 8 | 0)) % C.length]);
  const s = document.documentElement.style; for (const k in DS.css) s.setProperty('--' + k, DS.css[k]); s.setProperty('--head', HEAD());
  $('looks').innerHTML = Object.entries(DESIGNS).map(([k, d]) => `<button data-d="${k}" aria-pressed="${k === DKEY}"><i style="background:linear-gradient(135deg,${(d.chip || [d.wall])[0]} 50%,${(d.chip || [0, d.back])[1]} 50%)"></i>${d.name}</button>`).join('');
}
paint();
$('drift').innerHTML = calm ? '' : Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-duration:${9 + (i * 7) % 8}s;animation-delay:-${(i * 13) % 17}s;scale:${.6 + (i * 5 % 7) / 8}"></i>`).join('');
let rebuild = null; // hall.js перестраивает зал
$('looks').onclick = e => { const t = e.target.closest('[data-d]'); if (!t || R.b || R.busy || t.dataset.d === DKEY) return;
  DKEY = t.dataset.d; DS = DESIGNS[DKEY]; try { localStorage.setItem('design', DKEY); } catch {} history.replaceState(null, '', '#' + DKEY);
  const x = $('looks').scrollLeft; paint(); $('looks').scrollLeft = x; $('looks').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); rebuild?.(); };

// Цветок: у каждой книги свой
function flower(id) {
  const r = rng(id * 97 + 11), out = [], layers = 3 + (r() * 3 | 0), n = 5 + (r() * 6 | 0), wide = .5 + r() * .6, tip = r() * .35;
  for (let l = 0; l < layers; l++) {
    const R = 100 * (1 - l / (layers + .4)), w = R * wide * 5 / n;
    for (let k = 0; k < n; k++) out.push({ a: (k + l / 2) * 360 / n, d: `M0 0C${-w} ${-R * .35} ${-w} ${-R} 0 ${-R * (1 - tip * .4)}C${w} ${-R} ${w} ${-R * .35} 0 0Z` });
  }
  return out;
}
const flowerSvg = b => { const c = parseInt(b.color[0].slice(1, 3), 16) * .3 + parseInt(b.color[0].slice(3, 5), 16) * .6 + parseInt(b.color[0].slice(5), 16) * .1 > 150 ? DS.css.wine2 : b.color[0];
  return `<svg viewBox="-110 -110 220 220" aria-hidden="true"><defs><radialGradient id="g${b.id}" gradientUnits="userSpaceOnUse" r="100" cx="0" cy="0"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".55" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity=".12"/></radialGradient></defs>${flower(b.id).map((p, i) => `<path d="${p.d}" transform="rotate(${p.a})" pathLength="1" style="animation-delay:${(i * .018).toFixed(3)}s" fill="url(#g${b.id})" stroke="${c}" stroke-width=".8"/>`).join('')}<circle r="7" fill="#e9b949" stroke="${c}" stroke-width=".6"/></svg>`; };

function wrap(c, text, max) {
  const out = []; let s = '';
  for (const w of text.split(' ')) { const t = s ? s + ' ' + w : w; if (s && c.measureText(t).width > max) { out.push(s); s = w; } else s = t; }
  return [...out, s];
}
function fit(c, text, w, size, maxLines) {
  for (;; size -= 2) { c.font = `600 ${size}px ${HEAD()}`; const l = wrap(c, text, w); if (size < 14 || (l.length <= maxLines && l.every(s => c.measureText(s).width <= w))) return [l, size]; }
}
function coverCanvas(b) {
  const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = 560; k.height = 800;
  c.fillStyle = b.color[0]; c.fillRect(0, 0, 560, 800);
  const g = c.createLinearGradient(0, 0, 60, 0); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(.6, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 60, 800);
  c.strokeStyle = c.fillStyle = b.color[1]; c.lineWidth = 3; c.strokeRect(48, 32, 480, 736); c.lineWidth = 1; c.strokeRect(58, 42, 460, 716);
  c.save(); c.translate(288, 300); c.scale(1.75, 1.75); c.lineWidth = .9;
  for (const p of flower(b.id)) { c.save(); c.rotate(p.a * Math.PI / 180); const q = new Path2D(p.d); c.globalAlpha = .14; c.fill(q); c.globalAlpha = 1; c.stroke(q); c.restore(); }
  c.restore();
  const [l, s] = fit(c, b.title, 410, 72, 3); c.textAlign = 'center'; c.textBaseline = 'middle';
  l.forEach((t, i) => c.fillText(t, 288, 628 + (i - (l.length - 1) / 2) * s * 1.02));
  return k;
}

// Страницы
const num = n => `<span class="num">${n}</span>`;
const lines = (t, d = .35) => t.split('\n').map((l, i) => l ? `<span style="animation-delay:${(d + i * .07).toFixed(2)}s">${l}</span>` : '<span class="gap"></span>').join('');
function page(b, p, n) {
  if (p.k === 'title') return `<div class="in t"><h2>${b.title}</h2>${b.big ? '' : `<p class="own${b.pages[0].includes('\n') ? ' lines' : ''}">${b.pages[0].includes('\n') ? lines(b.pages[0]) : b.pages[0]}</p>`}<p class="hall">Зал «${HALLS[b.hall].name}»</p>${num(n)}</div>`;
  if (p.k === 'plate') return `<div class="in plate">${flowerSvg(b)}<p>Цветок этой книги</p>${num(n)}</div>`;
  if (p.k === 'you') return `<div class="in you"><p>${p.t}</p>${num(n)}</div>`;
  if (p.k === 'poem') return `<div class="in verse">${p.head ? `<h3>${p.head}</h3>` : ''}<p class="lines">${lines(p.t)}</p>${p.last ? `<p class="by">${p.by}</p>` : ''}${num(n)}</div>`;
  return `<div class="in"><p class="first">${p.t}</p>${num(n)}</div>`;
}
function pagesOf(b, wide) {
  const p = tenPages(b).map((x, i) => page(b, x, i + 1));
  return wide ? [`<div class="in fr">${flowerSvg(b)}</div>`, ...p, `<div class="in fr end">${flowerSvg(b)}<p>Конец этой книги.<br>На полке ждёт следующая.</p></div>`] : p;
}

const R = { b: null, at: 0, busy: false, wide: true, pages: [] };
let read = new Set(); try { read = new Set(JSON.parse(localStorage.getItem('read') || '[]')); } catch {}

function layout() {
  const W = innerWidth, H = innerHeight; R.wide = W > 820 && W > H * .95;
  let h = Math.min(H - 130, 760), w = h * .7; const max = R.wide ? (W - 80) / 2 : W - 32;
  if (w > max) { w = max; h = w / .7; }
  const full = R.wide ? 2 * w : w, x = (W - full) / 2, y = (H - 40 - h) / 2 + 6, k = $('book');
  k.style.cssText = `left:${x}px;top:${y}px;width:${full}px;height:${h}px;--fs:${Math.max(17, w * .058)}px`;
  R.w = w; R.h = h; R.x = x + (R.wide ? w : 0); R.y = y;
}
const el = (cls, html, css) => { const d = document.createElement('div'); d.className = cls; if (html instanceof Node) d.append(html); else d.innerHTML = html || ''; d.style.cssText = css || ''; return d; };
const L = h => el('pg l', h, `left:0;width:${R.w}px`), Rt = h => el('pg r', h, `right:0;width:${R.w}px`);
const spread = () => R.wide ? 2 : 1;
function fitWord() { // длинные слова не должны ломаться
  document.querySelectorAll('#book h2').forEach(h => { h.style.fontSize = ''; let s = parseFloat(getComputedStyle(h).fontSize); while (h.scrollWidth > h.clientWidth + 1 && s > 14) h.style.fontSize = (s -= 1) + 'px'; });
  document.querySelectorAll('#book .lines').forEach(p => { p.style.fontSize = ''; const box = p.closest('.in'), pad = box.clientWidth * .86; let s = parseFloat(getComputedStyle(p).fontSize); while ((p.scrollWidth > pad || box.scrollHeight > box.clientHeight + 1 || p.offsetHeight > box.clientHeight * .74) && s > 9) p.style.fontSize = (s -= .5) + 'px'; });
}
function show() {
  const k = $('book'), i = R.at; k.replaceChildren(...(R.wide ? [L(R.pages[i]), Rt(R.pages[i + 1])] : [Rt(R.pages[i])])); fitWord(); state();
}
function state() {
  const n = Math.ceil(R.pages.length / spread()), i = R.at / spread();
  $('prev').disabled = i === 0; $('next').disabled = i >= n - 1; $('pos').textContent = n > 1 ? `${i + 1} из ${n}` : '';
}
async function turn(front, back, from, to, fade) {
  const f = el('leaf', '', `right:0;width:${R.w}px`), a = el('face r', front), z = el('face back l', back); f.append(a, z); if (!calm) for (const q of [a, z]) { const h = el('shade', ''); q.append(h); h.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 1150, fill: 'forwards' }); } $('book').append(f); fitWord();
  const kf = [{ transform: `rotateY(${from}deg)`, opacity: fade && from ? 0 : 1 }, { transform: `rotateY(${(from + to) / 2}deg)`, opacity: 1 }, { transform: `rotateY(${to}deg)`, opacity: fade && to ? 0 : 1 }];
  try { await f.animate(kf, { duration: calm ? 1 : 1150, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }).finished; } catch {}
}
async function go(dir) {
  const s = spread(), to = R.at + dir * s; if (R.busy || !R.b || to < 0 || to >= R.pages.length) return;
  R.busy = true; const o = R.at, P = R.pages, k = $('book'); k.classList.remove('still');
  if (R.wide) {
    if (dir > 0) { k.replaceChildren(L(P[o]), Rt(P[to + 1])); k.firstChild.classList.add('still'); await turn(P[o + 1], P[to], 0, -180); }
    else { k.replaceChildren(L(P[to]), Rt(P[o + 1])); k.lastChild.classList.add('still'); await turn(P[to + 1], P[o], -180, 0); }
  } else { k.replaceChildren(Rt(P[dir > 0 ? to : o])); await turn(P[dir > 0 ? o : to], '', dir > 0 ? 0 : -180, dir > 0 ? -180 : 0, true); }
  R.at = to; R.busy = false; if (R.b) { k.classList.add('still'); show(); }
}
let FLOOR = 0, goFloor = null; // этаж: по шесть залов
let from3d = null; // hall.js подставляет сюда полёт книги
let lastFocus = null;
async function openBook(b) {
  if (R.busy || R.b) return; R.busy = true; R.b = b; R.at = 0; lastFocus = document.activeElement;
  layout(); R.pages = pagesOf(b, R.wide); state();
  const cover = coverCanvas(b); cover.style.cssText = 'width:100%;height:100%';
  if (goFloor) await goFloor(b.hall / 6 | 0);
  if (from3d) await from3d.take(b, cover);
  const k = $('book'), under = Rt(R.pages[R.wide ? 1 : 0]), lid = el('pg', cover, `right:0;width:${R.w}px;z-index:3`);
  k.replaceChildren(under, lid); $('book').classList.remove('still'); fitWord(); $('reader').classList.add('on'); $('reader').setAttribute('aria-label', b.title); $('close').focus({ preventScroll: true });
  await new Promise(r => setTimeout(r, calm ? 1 : 420));
  lid.remove(); await turn(cover, R.wide ? R.pages[0] : '', 0, -180, !R.wide);
  read.add(b.title); try { localStorage.setItem('read', JSON.stringify([...read])); } catch {}
  layout(); $('book').classList.add('still'); show(); R.busy = false;
}
async function closeBook() {
  if (R.busy || !R.b) return; R.busy = true; const b = R.b;
  $('reader').classList.remove('on'); if (from3d) await from3d.put(b);
  $('book').replaceChildren(); R.b = null; R.busy = false; lastFocus?.focus?.({ preventScroll: true });
}
$('next').onclick = () => go(1); $('prev').onclick = () => go(-1); $('close').onclick = closeBook;
$('reader').addEventListener('click', e => { if (e.target === $('reader')) closeBook(); });
let sx = null;
$('book').addEventListener('pointerdown', e => sx = e.clientX);
$('book').addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx, r = $('book').getBoundingClientRect(); sx = null;
  go(Math.abs(d) > 30 ? (d < 0 ? 1 : -1) : e.clientX > r.left + r.width * (R.wide ? .5 : .3) ? 1 : -1); });
addEventListener('keydown', e => { if (!R.b || $('cat').open) return;
  if (e.key === 'Escape') closeBook(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'Tab') { const f = [...$('reader').querySelectorAll('button:not(:disabled)')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } });
addEventListener('resize', () => { if (!R.b || R.busy) return; const page = R.wide ? Math.max(0, R.at - 1) : R.at; layout(); R.pages = pagesOf(R.b, R.wide);
  R.at = R.wide ? Math.floor((page + 1) / 2) * 2 : Math.min(page, R.pages.length - 1); show(); });

// Каталог
function list() {
  const q = $('q').value.trim().toLowerCase().replace(/ё/g, 'е'), hit = b => !q || (b.title + ' ' + b.pages.join(' ')).toLowerCase().replace(/ё/g, 'е').includes(q);
  $('list').innerHTML = HALLS.map((h, i) => { const f = BOOKS.filter(b => b.hall === i && hit(b));
    return f.length ? `<h3 id="z${i}">${h.name}</h3>` + f.map(b => `<button data-i="${b.id}" class="${b.big ? 'big' : ''}${read.has(b.title) ? ' read' : ''}">${b.title}</button>`).join('') : ''; }).join('') || '<p>Такого слова на полках нет. Попробуйте «свет», «улыбка» или «море».</p>';
}
$('jump').innerHTML = HALLS.map((h, i) => `<button data-z="${i}">${h.name}</button>`).join('');
$('jump').onclick = e => { const t = e.target.closest('[data-z]'); if (t) { if ($('q').value) { $('q').value = ''; list(); } $('z' + t.dataset.z).scrollIntoView(); } };
$('q').oninput = list; $('catb').onclick = () => { if (R.b || R.busy) return; list(); $('cat').showModal(); }; $('catx').onclick = () => $('cat').close();
$('cat').addEventListener('click', e => { if (e.target === $('cat')) return $('cat').close(); const t = e.target.closest('[data-i]'); if (t) { $('cat').close(); openBook(BOOKS[t.dataset.i]); } });
$('rnd').onclick = () => { const f = BOOKS.filter(b => !read.has(b.title)), a = f.length ? f : BOOKS; openBook(a[Math.random() * a.length | 0]); };
