/* Состояние, помощники и нить. Всё личное хранится только в браузере человека. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bare = s => String(s ?? '').trim().replace(/^(?:[«"“„]|&quot;)([^«»"“”„]*?)(?:[»"”]|&quot;)\.?$/, '$1');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'klubok-v1';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const blank = () => ({ v: 1, sex: 'f', easy: false, done: {}, ck: {}, f: {}, t: {}, ego: null, torch: [], decks: {} });
let S = blank();
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (window.claude?.hot?.data?.v) S = Object.assign(blank(), window.claude.hot.data);
const skin = () => document.documentElement.classList.toggle('dk', !!S.dark);
skin();
let saveT, canSave = true;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; } }, 200);
}
addEventListener('pagehide', () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} });
window.claude?.hot?.snapshot?.(() => S);

/* [[женский|мужской]] -> нужная форма */
const parF = () => (S.par || (S.sex === 'm' ? 'f' : 'm')) === 'f';
/* [[она|он]] про тебя, <<он|она>> про партнёра */
/* Цвет этапа: светлая и тёмная тема. Нитки, клубки, ворота и метки берут его отсюда же, что и --s1…--s5 */
const STC = [['#22332f', '#b3c6c1'], ['#14735f', '#45b8a0'], ['#98282d', '#f26a60'], ['#2f6097', '#74a8e6'], ['#a85c36', '#dba07a']];
const g = s => String(s).replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (_, f, m) => S.sex === 'm' ? m : f).replace(/<<([^|<>]*)\|([^<>]*)>>/g, (_, m, f) => parF() ? f : m);
const plain = h => { const d = new DOMParser().parseFromString(h, 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
const val = k => (S.f[k] || '').trim();

function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Скопировано'); }
  catch (e) {
    const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; (($('#dlg').open && $('#dlg')) || document.body).append(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); toast(ok ? 'Скопировано' : 'Не получилось скопировать. Выдели текст и скопируй вручную');
  }
}
const inHost = () => typeof window.claude?.use === 'function';
async function saveFile(name, text) {
  if (inHost()) {
    const d = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 4000))]);
    if (!d) return copy(text);
    try { await d.save({ filename: name, data: text }); toast('Файл сохранён'); } catch (e) { toast('Файл не сохранился. Можно скопировать текстом'); }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* Голос: в Claude голос платформы, на своём компьютере голос браузера */
const Voice = {
  on: null, t: null,
  async say(text, btn) {
    if (this.on) { const same = this.on === btn; this.stop(); if (same) return; }
    this.on = btn; const was = btn?.textContent; if (btn) { btn.dataset.was = was; btn.textContent = 'Остановить'; }
    const done = () => { if (this.on === btn) { this.on = null; if (btn) btn.textContent = btn.dataset.was; } };
    if (inHost()) {
      this.t ??= await Promise.race([window.claude.use('tts'), new Promise(r => setTimeout(() => r(null), 3000))]);
      if (this.t && this.on === btn) {
        const parts = text.match(/[\s\S]{1,900}(?:[.!?…»]\s|$)/g) || [text];
        try { await this.t.speak(parts.map(p => ({ text: p.trim(), language: 'ru' })).filter(p => p.text)); } catch (e) {} done(); return;
      }
    }
    if (!('speechSynthesis' in window) || this.on !== btn) { if (this.on === btn) toast('В этом браузере нет голоса'); return done(); }
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ru-RU'; u.rate = .95;
    const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('ru')); if (v) u.voice = v;
    u.onend = u.onerror = done; speechSynthesis.cancel(); speechSynthesis.speak(u);
  },
  stop() { const b = this.on; this.on = null; if (b?.dataset.was) b.textContent = b.dataset.was; try { this.t?.stop(); } catch (e) {} if ('speechSynthesis' in window) speechSynthesis.cancel(); }
};

/* ---------- Нить: один клубок, который распутывается в рисунок шага ---------- */
const sun = () => { let p = 'M0 100 L22 100 '; for (let i = 0; i <= 24; i++) { const a = Math.PI + i * Math.PI / 12, r = i % 2 ? 50 : 78; p += `L${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)} `; } return p + 'L68 100 A32 32 0 1 1 132 100 A32 32 0 1 1 68 100'; };
const SHAPES = {
  safety: 'M0 165 H50 V92 L36 104 L100 42 L164 104 L150 92 V165 H116 V118 H84 V165 H200',
  request: 'M0 100 H30 A70 70 0 1 1 170 100 A70 70 0 1 1 30 100 L84 88 L142 58 L116 112 L58 142 L84 88 L116 112',
  childhood: 'M0 132 H34 L62 170 H138 L166 132 H100 V48 L146 118 H100 V132 H200',
  voices: 'M0 42 H74 A26 26 0 1 1 126 42 A26 26 0 1 1 74 42 A26 26 0 0 0 100 68 A26 26 0 1 1 100 120 A26 26 0 1 1 100 68 A26 26 0 0 1 100 120 A26 26 0 1 1 100 172 A26 26 0 1 1 100 120 A26 26 0 0 1 100 172 H200',
  scenario: 'M0 170 L62 104 A25 25 0 1 1 97 69 A25 25 0 1 1 62 104 L136 26 L200 170',
  drivers: 'M0 100 H34 V52 L92 100 L34 148 V100 H92 V52 L150 100 L92 148 V100 H200',
  wounds: 'M0 58 H46 Q100 58 100 30 Q100 58 154 58 V100 Q154 150 100 174 Q46 150 46 100 V58 L100 58 L82 84 L116 104 L84 126 L102 150',
  thoughts: 'M0 42 H172 L118 106 V168 L82 146 V106 L28 42 M28 42 L62 64 H138',
  anger: 'M0 172 H72 C26 134 52 92 80 72 C82 92 92 98 100 90 C116 68 106 42 92 20 C146 44 182 104 156 144 C150 158 140 168 126 172 C142 146 124 124 106 116 C106 138 76 144 88 172 H200',
  rewrite: 'M0 170 H100 C14 112 14 40 64 40 C90 40 100 60 100 72 C100 60 110 40 136 40 C186 40 186 112 100 170 L100 138 C60 112 64 84 84 84 C95 84 100 94 100 100 C100 94 105 84 116 84 C136 84 140 112 100 138',
  shadow: 'M0 32 H100 A68 68 0 1 1 100 168 A68 68 0 1 1 100 32 C48 70 152 130 100 168 C60 138 74 110 92 96',
  borders: 'M0 168 H22 V82 L38 58 L54 82 V168 H66 V82 L82 58 L98 82 V168 H110 V82 L126 58 L142 82 V168 H154 V82 L170 58 L186 82 V168 H200 M200 118 H0',
  love: 'M0 100 H28 A47 47 0 0 1 101 63 A47 47 0 0 1 172 100 A47 47 0 0 1 78 100 A47 47 0 0 1 125 53 A47 47 0 0 1 172 100 A47 47 0 0 1 100 140 A47 47 0 0 1 28 100 M28 100 A47 47 0 0 1 122 100 A47 47 0 0 1 100 140',
  talk: 'M0 122 H36 V58 Q36 40 54 40 H146 Q164 40 164 58 V104 Q164 122 146 122 H96 L64 156 V122 H36 M36 122 L62 72 H138 M138 94 H62',
  money: 'M0 62 H42 L62 172 H138 L158 62 H42 C52 4 148 4 158 62 L150 104 C126 88 112 120 90 104 C76 94 64 98 50 104',
  future: sun()
};
const N = 1000;
function samplePath(d) {
  /* M внутри рисунка соединяем, чтобы нить не рвалась */
  let first = true; d = d.replace(/M/g, () => first ? (first = false, 'M') : 'L');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
  const L = p.getTotalLength(), a = [];
  for (let i = 0; i < N; i++) { const q = p.getPointAtLength(L * i / (N - 1)); a.push([q.x, q.y]); }
  return a;
}
/* Клубок: нить намотана на шар, ось витков медленно уходит, петли кое-где выбились */
const tangle = (u, time = 0) => {
  const a = u * Math.PI * 2 * 17, p = u * 9.4 + time * .00016, q = Math.sin(u * 7.1) * 1.25 + .5;
  const loose = 1 + .17 * Math.sin(u * 41) * Math.sin(u * 13.7) + (u > .9 ? (u - .9) * 2.6 : 0) + (u < .05 ? (.05 - u) * 5 : 0);
  let x = Math.cos(a) * loose, y = Math.sin(a) * loose, z = 0, t;
  t = y * Math.cos(q) - z * Math.sin(q); z = y * Math.sin(q) + z * Math.cos(q); y = t;
  t = x * Math.cos(p) + z * Math.sin(p); z = z * Math.cos(p) - x * Math.sin(p); x = t;
  return [x, y, z];
};
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
class Thread {
  constructor(cv, o) {
    this.cv = cv; this.o = o; this.t = o.t ?? 0; this.time = 0;
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv); this.size();
  }
  size() { const r = this.cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(devicePixelRatio || 1, 2); this.w = r.width; this.h = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.c = this.cv.getContext('2d'); this.c.setTransform(d, 0, 0, d, 0, 0); this.draw(); }
  pts() {
    const { w, h, o } = this, R = Math.min(w * (o.rw ?? .44), h * (o.r ?? .4)), a = [], T = this.t;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), q = tangle(u, this.time), tx = w * (o.cx ?? .5) + q[0] * R, ty = h * (o.cy ?? .5) + q[1] * R;
      let lx, ly;
      if (o.shape) { const s = Math.min(w, h) / 200 * .96, p = o.shape[i]; lx = w / 2 + (p[0] - 100) * s; ly = h / 2 + (p[1] - 100) * s; if (p[0] < 3 && i < N * .1) lx = lx - (3 - p[0]) / 3 * (w / 2 - 100 * s); if (p[0] > 197 && i > N * .9) lx = lx + (p[0] - 197) / 3 * (w / 2 - 100 * s); }
      else { lx = -10 + (w + 20) * u; ly = h * (o.ly ?? .5) + Math.sin(u * Math.PI * 4 + .4) * h * (o.la ?? .13); }
      const k = ease(T * 1.55 - (1 - u) * .55);
      a.push([tx + (lx - tx) * k, ty + (ly - ty) * k]);
    }
    return a;
  }
  draw() {
    if (!this.c) return; const { c, w, h, o } = this, p = this.p = this.pts(); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
    const lw = o.lw ?? Math.max(3.4, Math.min(w, h) / 62), xs = p.map(q => q[0]), gr = c.createLinearGradient(Math.max(0, Math.min(...xs)), 0, Math.min(w, Math.max(...xs)), 0); (o.col).forEach((x, i, all) => gr.addColorStop(i / (all.length - 1), x));
    const step = 10;
    for (let i = 0; i < N - 1; i += step) {
      const seg = (a, b) => { c.beginPath(); c.moveTo(...p[Math.max(0, a)]); for (let j = a + 1; j <= Math.min(N - 1, b); j++) c.lineTo(...p[Math.max(0, j)]); };
      c.lineCap = 'butt'; seg(i, i + step); c.strokeStyle = o.bg; c.lineWidth = lw * 1.9; c.stroke();
      c.lineCap = 'round'; seg(i - step - 2, i + step); c.strokeStyle = gr; c.lineWidth = lw; c.stroke();
    }
  }
  to(target, ms = 1700, cb) {
    cancelAnimationFrame(this.raf); if (calm || document.hidden) { this.t = target; this.draw(); cb?.(); return; }
    const from = this.t, t0 = performance.now();
    const f = n => { const k = Math.min(1, (n - t0) / ms); this.t = from + (target - from) * ease(k); if (this.cv.isConnected) { this.draw(); if (k < 1) this.raf = requestAnimationFrame(f); else cb?.(); } };
    this.raf = requestAnimationFrame(f);
    clearTimeout(this.fb); this.fb = setTimeout(() => { if (this.t !== target && this.cv.isConnected && document.hidden) { this.t = target; this.draw(); cb?.(); } }, ms + 500);
  }
}
const W = {};
function mount(root) { $$('[data-w]', root).forEach(el => { const f = W[el.dataset.w]; if (f) f(el, el.dataset.a); else console.error('нет виджета', el.dataset.w); }); bindFields(root); }
function bindFields(root) {
  $$('[data-k]', root).forEach(e => {
    const k = e.dataset.k; if (e.dataset.bound) return; e.dataset.bound = 1;
    if (e.type === 'checkbox') { e.checked = !!S.ck[k]; e.addEventListener('change', () => { S.ck[k] = e.checked; save(); }); }
    else { if (S.f[k] != null) e.value = S.f[k]; e.addEventListener('input', () => { S.f[k] = e.value; save(); }); }
  });
}
const field = (k, label, ph = '', o = {}) => `<label class="f" for="f-${k}"><span>${label}</span>${o.hint ? `<small>${o.hint}</small>` : ''}${o.line ? `<textarea class="one" rows="1" id="f-${k}" data-k="${k}" placeholder="${esc(ph)}"></textarea>` : `<textarea id="f-${k}" data-k="${k}" rows="${o.rows || 3}" placeholder="${esc(ph)}"></textarea>`}</label>`;
const check = (k, text) => `<label class="check"><input type="checkbox" id="c-${k}" data-k="${k}"><span>${text}</span></label>`;
const w = (name, a = '') => `<div data-w="${name}"${a ? ` data-a="${a}"` : ''}></div>`;
