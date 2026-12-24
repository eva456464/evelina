/* ---------- Линия: что происходит внутри, момент за моментом ---------- */
/* Точка это ты. Форма линии это состояние: дрожит в тревоге, проседает в грусти, скользит, когда спокойно. */
const ST = { calm: 'спокойно', up: 'отпускает', clear: 'ясно', build: 'копится', fear: 'тревога', anger: 'злость', loop: 'запуталось', sad: 'грусть', off: 'пусто' };
const KIND = { build: 't', fear: 't', anger: 't', loop: 't', sad: 'l', off: 'l' };
const kind = s => KIND[s] || 'g';
const wave = {
  calm: u => .5 + .1 * Math.sin(u * 6.283) * Math.sin(u * 3.1416), up: u => .5 - .32 * Math.sin(u * 3.1416) ** 2, clear: () => .5,
  build: u => .5 + .36 * u * (1 - Math.max(0, u - .92) * 12.5) * Math.sin(u * 31.416), fear: u => .5 + .28 * Math.sqrt(Math.max(0, Math.sin(u * 3.1416))) * Math.sin(u * 56.55), sad: u => .5 + .34 * Math.sin(u * 3.1416) ** 2,
  off: u => { const k = Math.min(1, Math.min(u, 1 - u) / .2); return .5 + .32 * k * k * (3 - 2 * k); }
};
const JAG = [[0, .5], [.08, .5], [.15, .16], [.23, .86], [.31, .08], [.39, .92], [.47, .12], [.55, .84], [.63, .24], [.72, .7], [.8, .5], [1, .5]];
/* few: в узкой клетке волн меньше, иначе вместо линии выходит пятно */
const FEW = { fear: u => .5 + .34 * Math.sqrt(Math.max(0, Math.sin(u * 3.1416))) * Math.sin(u * 25.13), build: u => .5 + .38 * u * (1 - Math.max(0, u - .9) * 10) * Math.sin(u * 18.85) };
const FEWJ = [[0, .5], [.14, .5], [.28, .1], [.44, .92], [.6, .12], [.74, .74], [.86, .5], [1, .5]];
const at = (s, u, few) => {
  if (few && FEW[s]) return [u, FEW[s](u)];
  if (s === 'anger') { const J = few ? FEWJ : JAG, j = Math.max(1, J.findIndex(p => p[0] >= u)), [a, y1] = J[j - 1], [b, y2] = J[j]; return [u, y1 + (y2 - y1) * (u - a) / (b - a)]; }
  if (s === 'loop') { const e = Math.sin(u * 3.1416), k = few ? 12.57 : 25.13; return [u + (few ? .2 : .13) * e * Math.sin(u * k), .5 + .32 * e * Math.sin(u * k + 1.57)]; }
  return [u, wave[s](u)];
};
const dPath = Q => Q.length > 1 ? 'M' + Q.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') : '';
/* Маленький образец формы: по нему видно, как выглядит состояние */
const glyph = (s, W0 = 46, H0 = 22) => `<svg class="gl k${kind(s)}" viewBox="0 0 ${W0} ${H0}" width="${W0}" height="${H0}" aria-hidden="true"><path d="${dPath(Array.from({ length: 61 }, (_, i) => { const [x, y] = at(s, i / 60, 1); return [2 + x * (W0 - 4), 2 + y * (H0 - 4)]; }))}"/></svg>`;

/* L = [[когда, что, состояние], ...] или история с развилкой из ways.js */
const moments = (L, key = '') => {
  const fork = typeof L[1] === 'string', C = fork ? L[0] : L, R = fork ? Math.max(L[2].length, L[4].length) : 0, n = C.length + R;
  const li = ([w, t, s], col, span, b) => `<li class="k${kind(s)}" data-s="${s}" style="grid-column:${col}/span ${span}" ${b ? `data-b="${b}" hidden` : ''}><button type="button"><b>${w}</b><em>${ST[s]}</em></button><div>${t}</div></li>`;
  const br = (B, b) => B.map((m, i) => li(m, C.length + 1 + Math.floor(i * R / B.length), Math.floor(R / B.length), b)).join('');
  const way = (b, t) => `<button type="button" class="wy" data-way="${b}" aria-pressed="false">${t}</button>`;
  return `<div class="mo ${fork ? 'fk' : ''}" data-w="mo" data-n="${n}"${key ? ` data-key="${key}"` : ''} style="--n:${n}"><div class="scene"><svg aria-hidden="true"></svg><input type="range" min="0" max="${C.length - 1}" value="0" aria-label="Момент на линии"></div><ol>${C.map((m, i) => li(m, i + 1, 1)).join('')}${fork ? `<li class="ask" style="grid-column:${C.length + 1}/span ${R}"><p>Здесь дорога расходится. Куда пойдёшь?</p><div class="wys" role="group" aria-label="Две дороги" style="--at:${C.length / n}">${way('n', L[3])}${way('o', L[1])}</div></li>${br(L[2], 'o')}${br(L[4], 'n')}` : ''}</ol>${fork ? `<p class="mo2" data-m="${C[C.length - 1][0]}"></p>` : ''}<p class="sr" aria-live="polite"></p></div>`;
};
W.mo = el => {
  const box = $('.scene', el), sv = $('svg', box), rg = $('input', box), ol = $('ol', el), ask = $('.ask', el), LI = $$('li[data-s]', ol), host = el.closest('.stage') || el, N0 = +el.dataset.n, K = 130;
  const WY = $('.wys', el), M2 = $('.mo2', el), lived = new Set(), key = el.dataset.key?.split(':'); let way = '', hov = '', V = false, w = 0, h = 0, q = 0, raf = 0, cur = null, drag = false, G = [], alt = [], end = 0, seen = false;
  const col = s => s ? `var(--k${kind(s)})` : 'var(--kw)', shown = () => LI.filter(l => !l.dataset.b || l.dataset.b === way);
  /* Старый путь уходит вниз, новый поднимается: итог видно ещё до слов */
  const bias = (b, i, u) => !b ? 0 : (b === 'o' ? .27 : -.27) * (i ? 1 : soft(u * 1.7)), amp = b => b ? .46 : ask ? .8 : 1;
  const P = (g, u) => { const [x, y] = at(g.s || 'clear', u), a = g.a + x * (g.z - g.a), c = .5 + (y - .5) * amp(g.b) + bias(g.b, g.i, u); return V ? [8 + (1 - c) * (w - 16), a] : [a, (ask ? 50 : 10) + c * (h - (ask ? 100 : 20))]; };
  const line = (g, to = 1) => Array.from({ length: Math.max(2, Math.floor(K * to) + 1) }, (_, j, A) => P(g, Math.min(to, j / K)));
  const seg = (l, a, z) => ({ l, s: l.dataset.s, a, z, b: l.dataset.b || '', i: 0 });
  const build = () => {
    const W0 = el.clientWidth; if (!W0) return; V = W0 < Math.max(640, N0 * 148); el.classList.toggle('v', V); if (WY && (WY.parentNode === box) === V) (V ? ask : box).append(WY); w = box.clientWidth; h = box.clientHeight;
    const L = shown(), nB = b => LI.filter(l => l.dataset.b === b);
    if (V) {
      const T = el.getBoundingClientRect().top, r = e => { const k = e.getBoundingClientRect(); return [k.top - T, k.bottom - T]; }; G = L.map(l => seg(l, ...r(l))); const ar = ask && r(ask);
      if (ask) { const k = L.findIndex(l => l.dataset.b); if (k < 0) { end = ar[0] + 14; G.push({ s: '', a: ar[0], z: end, b: '', i: 0, l: null }); } else { G.splice(k, 0, { s: '', a: ar[0], z: ar[1], b: '', i: 0, l: null }); end = G[G.length - 1].z; } } else end = G[G.length - 1].z;
      alt = ask ? $$('.wy', ask).map(b => { const k = b.getBoundingClientRect(), y = (k.top + k.bottom) / 2 - T, y0 = r(ask)[0]; return [`M${w / 2} ${y0}C${w / 2} ${y} ${w * .6} ${y} ${w + 6} ${y}`, b.dataset.way]; }) : [];
    } else {
      const c = w / N0, base = N0 - (ask ? Math.max(nB('o').length, nB('n').length) : 0), of = (b, A) => A.map((l, i) => { const m = c * (N0 - base) / A.length, g = seg(l, base * c + i * m, base * c + (i + 1) * m); g.i = i; return g; });
      G = LI.filter(l => !l.dataset.b).map((l, i) => seg(l, i * c, (i + 1) * c)); alt = [];
      if (ask) { for (const b of ['o', 'n']) { const B = of(b, nB(b)); if (b === way) G.push(...B); else alt.push([dPath(B.flatMap(g => line(g))), b]); } }
      end = G[G.length - 1].z;
    }
    G.forEach((g, i) => { if (g.b) g.i = G.slice(0, i).filter(x => x.b).length; });
    const y0 = P(G[0], 0), y1 = P(G[G.length - 1], 1), far = V ? '' : `<path class="far" style="stroke:${col(G[0].s)}" d="M-2000 ${y0[1]}H0"/>${way || !ask ? `<path class="far" style="stroke:${col(G[G.length - 1].s)}" d="M${end} ${y1[1]}h2000"/>` : ''}`;
    sv.setAttribute('viewBox', `0 0 ${w} ${h}`);
    sv.innerHTML = far + alt.map(([d, b]) => `<path class="alt ${b} ${!way ? '' : b === way ? 'on' : 'off'}" data-b="${b}" d="${d}"/>`).join('') + G.map(g => `<path class="far" d="${dPath(line(g))}" style="stroke:${col(g.s)}"/>`).join('') + (V ? '' : `<path class="lit" style="stroke:${col(G[0].s)}" d="M-2000 ${y0[1]}H0"/>`) + G.map(g => `<path class="lit m" style="stroke:${col(g.s)}"/>`).join('') + '<circle class="halo" r="17"/>' + WALK;
    q = Math.min(q, end); put();
  };
  const put = () => {
    if (!G.length) return; const k = Math.max(0, G.findIndex(g => q <= g.z)), g = G[k], u = Math.max(0, Math.min(1, (q - g.a) / (g.z - g.a || 1)));
    $$('.lit.m', sv).forEach((e, j) => e.setAttribute('d', j < k ? dPath(line(G[j])) : j === k && u > 0 ? dPath([...line(g, u), P(g, u)]) : ''));
    const [x, y] = P(g, u); $$('circle', sv).forEach(c => { c.setAttribute('cx', V ? x : Math.max(12, Math.min(w - 12, x))); c.setAttribute('cy', Math.max(12, y)); }); $('.wman', sv).setAttribute('transform', `translate(${V ? x : Math.max(12, Math.min(w - 12, x))} ${Math.max(34, y + 1)}) scale(1.12)`);
    if (g.l && g.l !== cur) { cur = g.l; host.dataset.k = kind(g.s); LI.forEach(l => { const on = l === cur; l.classList.toggle('on', on); $('button', l).setAttribute('aria-pressed', on); }); const L = shown(); rg.max = L.length - 1; rg.value = L.indexOf(cur); rg.setAttribute('aria-valuetext', `${$('b', cur).textContent}: ${ST[g.s]}`); }
  };
  const go = (to, ms) => { cancelAnimationFrame(raf); to = Math.max(0, Math.min(end, to)); if (calm || !ms || document.hidden) { q = to; return put(); } const a = q, t0 = performance.now(), f = t => { if (!el.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0) / ms)); q = a + (to - a) * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)); put(); if (u < 1) raf = requestAnimationFrame(f); else raf = 0; }; raf = requestAnimationFrame(f); };
  const mid = l => { const g = G.find(g => g.l === l); return g ? g.a + (g.z - g.a) * .56 : 0; }, to = l => go(mid(l), 500 + 900 * Math.min(2, Math.abs(mid(l) - q) / (end / N0)));
  const px = e => Math.min(end, e.clientX - box.getBoundingClientRect().left), nudge = x => { if (ask && !way && x >= end - 2) { ask.classList.remove('hey'); void ask.offsetWidth; ask.classList.add('hey'); } };
  box.addEventListener('pointerdown', e => { if (V || e.target.closest('.wy')) return; drag = true; box.setPointerCapture?.(e.pointerId); go(px(e), 260); nudge(px(e)); });
  box.addEventListener('pointermove', e => { if (!drag) return; cancelAnimationFrame(raf); raf = 0; const was = q; q = Math.max(0, px(e)); put(); if (was < end - 2) nudge(q); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => box.addEventListener(k, () => { drag = false; }));
  rg.addEventListener('input', () => to(shown()[+rg.value]));
  const tell = () => { if (M2) M2.innerHTML = g(!way ? '' : lived.size > 1 ? `<b>Обе дороги прожиты.</b> До момента «${M2.dataset.m}» всё одинаково. Дальше развёл один шаг.` : 'Вторая дорога погасла, но не исчезла. Нажми на неё и проживи тоже.'); };
  const mark = b => { way = b; lived.add(b); LI.forEach(l => { if (l.dataset.b) l.hidden = l.dataset.b !== b; }); $$('.wy', el).forEach(x => { x.setAttribute('aria-pressed', x.dataset.way === b); x.classList.toggle('off', x.dataset.way !== b); }); el.classList.add('chosen'); el.dataset.way = b; tell(); };
  const choose = b => {
    const from = G.find(g => g.b)?.a ?? end; mark(b); if (key) rdSet(key[0], key[1], b, el); cur = null; cancelAnimationFrame(raf); raf = 0; build();
    q = V ? G.find(g => !g.l).a : from; put(); const B = shown().filter(l => l.dataset.b); $('.sr', el).textContent = B.map(l => l.innerText.replace(/\s+/g, ' ')).join('. '); go(mid(B[B.length - 1]), 1500 * B.length + 300);
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-way]'); if (b) return choose(b.dataset.way); const l = e.target.closest('li[data-s]'); if (l && !e.target.closest('li > div button, a')) to(l); });
  el.addEventListener('pointerover', e => { const b = e.target.closest?.('.wy')?.dataset.way || ''; if (b !== hov) { hov = b; el.dataset.hov = b; } });
  { const b = key && rdOf(key[0])[key[1]]; if (b && ask) { mark(b); q = 1e9; seen = true; } }
  new ResizeObserver(build).observe(el); build();
  /* На телефоне точка идёт вниз вместе с тобой. На широком экране первый момент проживается сам, дальше ведёшь ты */
  const roll = () => { if (!el.isConnected) return removeEventListener('scroll', roll); if (!V || raf || !G.length) return; const y = Math.min(end, innerHeight * .52 - el.getBoundingClientRect().top); if (y > q) { q = y; put(); } };
  addEventListener('scroll', roll, { passive: true });
  const io = new IntersectionObserver(E => { if (E.some(x => x.isIntersecting) && !seen) { seen = true; io.disconnect(); if (q < 1) to(LI[0]); } }, { threshold: .35 }); io.observe(ol);
};

/* ---------- Нить сверху вниз. Петли: ещё впереди. Ровно: уже пройдено ---------- */
const TANGLE = {};
const threadDown = (box, name, isOn) => {
  const sv = $('svg.thr', box), B = $$('.bead', box), n = B.length; let raf = 0, T = TANGLE[name]?.length === n ? TANGLE[name] : B.map((b, i) => isOn(b, i) ? 0 : 1); TANGLE[name] = T;
  const draw = () => { if (!box.isConnected) return; const r = box.getBoundingClientRect(); if (!r.height) return; const Q = B.map(b => { const q = b.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2, +b.dataset.p]; }), ends = $$('[data-band]', box).map(b => [b.getBoundingClientRect().bottom - r.top, +b.dataset.band]), A0 = r.width > 860 ? 30 : 13; let h = '';
    const inkAt = y => ends.find(e => y <= e[0])?.[1] || 5;
    for (let i = 0; i < n - 1; i++) { const [x, y] = Q[i], [x2, y2] = Q[i + 1], d = y2 - y, k = T[i], m = Math.max(1, Math.round(d / (A0 * 1.75))), A = A0 * (.72 + .28 * Math.sin(i * 2.4)), R = Math.max(d / m * .42, A * .62), sg = i % 2 ? 1 : -1; let run = [], ink = 0; const fl = () => { if (run.length > 1) h += `<path class="p${ink} ${k < .5 ? 'ok' : ''}" d="M${run.join('L')}"/>`; };
      for (let j = 0; j <= 26 * m; j++) { const u = j / (26 * m), e = Math.min(1, Math.sin(u * Math.PI) * 1.7), a = u * Math.PI * 2 * m, v = .74 + .26 * Math.sin(a * .41 + i * 1.7), X = x + (x2 - x) * u + k * A * v * e * Math.sin(a) * sg, Y = y + d * u + k * R * v * e * Math.cos(a) - k * R * e * .2, c = inkAt(Y), s = `${X.toFixed(1)} ${Y.toFixed(1)}`; if (c !== ink) { if (run.length) run.push(s); fl(); run = []; ink = c; } run.push(s); } fl(); }
    sv.innerHTML = h; };
  const tick = () => { let go = false; T.forEach((v, i) => { const to = isOn(B[i], i) ? 0 : 1, dv = to - v; B[i].parentNode.classList.toggle('on', !to); if (Math.abs(dv) > .004) { T[i] = calm ? to : v + dv * .085; go = true; } else T[i] = to; }); draw(); raf = go && box.isConnected ? requestAnimationFrame(tick) : 0; };
  const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
  new ResizeObserver(draw).observe(box); draw(); return run;
};

