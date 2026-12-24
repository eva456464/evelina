/* ---------- Одна система, два взгляда: клубок и тело ----------
   Состояние, отключённые места и вкладка ящика общие. Поэтому полоса внизу, нитки, человек и слова никогда не расходятся.
   cut: 'sleep' не бывает, бывают места карты ('borders') и целые нитки ('r:feel'); sup: опоры, которые сняли */
const LEZ = 5.2, LMS = 900;
const LZ = { lens: 'map', st: 'ok', by: '', act: '', arm: false, cut: new Set(), sup: new Set(), last: '', heal: 0, worse: 0, tab: 'in', L: new Set(), now: { x: [0, 0, 0, 0, 0], K: [0, 0, 0, 0, 0], R: 1, a: 0, b: 2 }, r: null };
const LST = ['off', 'low', 'ok', 'over'];
const lzOn = (el, f) => LZ.L.add({ el, f }), lzGo = why => { LZ.r = null; [...LZ.L].forEach(q => q.el.isConnected ? q.f(why) : LZ.L.delete(q)); };
/* К чему движется вся система: что выбрано, что отключено и насколько уже сделана практика */
const lzRun = () => {
  if (LZ.r) return LZ.r; const i0 = WR.findIndex(r => r[0] === LZ.act), v = { off: -.9, over: .92, low: 0, ok: 0 }[LZ.st], w = WR.map((_, i) => i0 < 0 || i === i0 ? 1 : clip(BWT[i0][i] * 1.2)), rc = WR.map(r => LZ.cut.has('r:' + r[0])), nc = WR.map(r => [...LZ.cut].filter(k => WM[k]?.[1] === r[0]).length);
  const q = bRun(w.map((m, i) => rc[i] ? -.95 : v * m), LZ.sup, 1), n = rc.filter(Boolean).length * 2 + nc.reduce((a, b) => a + b, 0) + LZ.sup.size * 1.3, st = LZ.st !== 'ok' ? LZ.st : LZ.sup.size && q.st !== 'ok' && q.st !== 'low' ? q.st : n >= 6 ? 'off' : n ? 'low' : 'ok';
  const h = clip(LZ.heal), g1 = 1 + LZ.worse * .12, x = q.x.map(z => clip(z * (LZ.st === 'low' && !LZ.sup.size ? .4 : 1) * (1 - h) * g1, -1, 1)), K = q.K.map((z, i) => clip((Math.max(z, LZ.st === 'low' ? w[i] : 0) + nc[i] * .16) * (1 - h)));
  return LZ.r = { x, K, R: mixn(LZ.st === 'low' ? .62 : q.R, 1, h) - LZ.worse * .08, st: h > .96 ? 'ok' : st, a: BMD[st].A * (1 - h) * g1, b: mixn(LST.indexOf(st), 2, h), n };
};
/* Один шаг времени для всего сразу. Быстрые нажатия просто меняют цель, прыжков нет */
const lzStep = dt => { const r = lzRun(), k = calm || document.hidden ? 1 : 1 - Math.exp(-dt * (LZ.heal > 0 && LZ.heal < 1 ? 11 : LEZ)), N = LZ.now; let go = false; const e = (a, b) => Math.abs(b - a) < .003 ? b : (go = true, a + (b - a) * k); N.x = N.x.map((v, i) => e(v, r.x[i])); N.K = N.K.map((v, i) => e(v, r.K[i])); N.R = e(N.R, r.R); N.a = e(N.a, r.a); N.b = e(N.b, r.b); return go; };
const lzHit = () => LZ.st !== 'ok' || LZ.cut.size > 0 || LZ.sup.size > 0;
const lzSet = (st, by = 'bar') => { LZ.st = st; LZ.by = st === 'ok' ? '' : by; LZ.heal = LZ.worse = 0; LZ.last = ''; lzGo('st'); };
const lzCut = k => { const S1 = BSU.some(u => u.k === k) ? LZ.sup : LZ.cut; if (S1.has(k)) { S1.delete(k); LZ.last = S1.size ? [...S1].pop() : ''; } else { S1.add(k); LZ.last = k; } if (LZ.st !== 'ok') { LZ.st = 'ok'; LZ.by = ''; } LZ.heal = LZ.worse = 0; navigator.vibrate?.(S1.has(k) ? 22 : 8); lzGo('cut'); };
const lzReset = () => { LZ.st = 'ok'; LZ.by = ''; LZ.cut.clear(); LZ.sup.clear(); LZ.arm = false; LZ.last = ''; LZ.heal = LZ.worse = 0; lzGo('reset'); };
/* Кто проседает, когда место погасло: те, кто на нём держался, и соседи по нитке */
const lzDep = () => { const d = {}; LZ.cut.forEach(k => { if (!WM[k]) return; wDep(k).forEach(q => { d[q] = (d[q] || 0) + 1; }); const L = STR[WM[k][1]], i = L.indexOf(k); [L[i - 1], L[i + 1]].forEach(q => { if (typeof q === 'string' && !(d[q] >= 1)) d[q] = (d[q] || 0) + .6; }); }); return d; };
const lzList = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1] : a[0] || '';
/* Одна строка о том, что происходит. Никаких всплывающих окон */
const lzSay = def => {
  const k = LZ.last; if (LZ.arm && !LZ.cut.size && !LZ.sup.size) return `<b>Что отключить?</b> Нажми на любое место. Сломать тут ничего нельзя, всё вернётся одной кнопкой.`;
  if (k && WM[k]) { const D = Object.entries(lzDep()).filter(q => !LZ.cut.has(q[0])).sort((a, b) => b[1] - a[1]).slice(0, 3).map(q => `«${WM[q[0]][0]}»`); return `<b>Погасло: «${WM[k][0]}».</b> ${WDP[k][7]}${D.length ? ` <span>Рядом просели ${lzList(D)}.</span>` : ''}`; }
  if (k.slice(0, 2) === 'r:') { const i = WR.findIndex(r => r[0] === k.slice(2)), q = BDR[i]; return `<b>Погасло: ${low1(WR[i][1])}.</b> ${q[0]} <span>Кто тянет за двоих. ${q[1]} Что ломается первым. ${q[2]}</span>`; }
  const u = BSU.find(q => q.k === k); if (u) return `<b>Без ${u.w}.</b> ${u.a} <span>Кто тянет за двоих. ${u.b} Что ломается первым. ${u.c}</span>`;
  if (LZ.st !== 'ok') return `<b>${BMD[LZ.st].n}.</b> ${BMD[LZ.st].l}`; if (LZ.by === 'ok') return `<b>Баланс.</b> ${BMD.ok.l}`; return def;
};
/* Ящик, когда открыто не место, а состояние целиком */
const lzSys = () => { const st = lzRun().st, M = BMD[st]; return { id: 'sys-' + st, c: 1, reg: 'Вся система', ttl: M.n, lead: M.l, sp: '', href: '#topics', wlv: null, pro: '', dst: st === 'ok' ? '' : st, L: BSL[st], trail: [], links: BSW[st].map(([a, b]) => ({ t: 'b', lab: BLK[a][b][0], nm: `${BSY[a].s} → ${low1(BSY[b].s)}`, why: BLK[a][b][1], to: b })), hlp: '' }; };
const LCI = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 10H8M16 10H22"/><path d="M9.500 5.500L14.500 14.500M14.500 5.500L9.500 14.500"/></svg>';
/* Полоса внизу. Одинаковая на карте и в теле: четыре состояния, отключить, вернуть */
const lzBar = (zoom = '') => `<div class="lbar"><p class="lsay" aria-live="polite"></p><div class="lrow"><div class="lst" role="group" aria-label="Состояние всей системы">${LST.map(k => `<button type="button" class="${k}" data-lst="${k}"><span>${BMD[k].n}</span></button>`).join('')}<i aria-hidden="true"></i></div><div class="lto"><button type="button" class="lct" data-lct aria-pressed="false">${LCI}<span>Отключить узел</span></button><button type="button" class="lbk" data-lbk>Вернуть баланс</button></div>${zoom}</div></div>`;
/* sel: что отключать прямо сейчас, если место уже открыто; def: обычные слова в этой строке */
const lzBarOn = (el, o) => {
  const B = $('.lbar', el), sy = $('.lsay', B), bead = $('.lst>i', B), ct = $('.lct', B), bk = $('.lbk', B); let bs = '', bn = -1, bl = -1;
  const up = () => { const r = lzRun(), s = o.sel(), on = s && LZ.cut.has(s), h = g(lzSay(o.def()) + (lzHit() && !s && !o.busy?.() ? ' <button type="button" class="lnk" data-lgo>К балансу отсюда</button>' : '')); $$('[data-lst]', B).forEach(b => b.setAttribute('aria-pressed', b.dataset.lst === r.st)); ct.setAttribute('aria-pressed', s ? !!on : LZ.arm); $('span', ct).textContent = on ? 'Подключить обратно' : 'Отключить узел'; bk.disabled = !lzHit() && !LZ.arm; if (h !== bs) { bs = h; sy.innerHTML = h; } B.dataset.st = lzHit() || LZ.by === 'ok' ? r.st : ''; el.classList.toggle('arm', LZ.arm); el.dataset.st = r.st; put(); };
  const put = () => { const b = LZ.now.b, i = LST.indexOf(lzRun().st); if (b !== bn) { bn = b; bead.style.left = ((b + .5) / 4 * 100).toFixed(2) + '%'; } if (i !== bl) { bl = i; bead.className = LST[i]; } };
  B.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.lst) { e.stopPropagation(); LZ.arm = false; LZ.cut.clear(); LZ.sup.clear(); lzSet(d.lst); if (d.lst === 'ok') { LZ.by = 'ok'; lzGo('say'); } }
    else if ('lct' in d) { e.stopPropagation(); const s = o.sel(); if (s === 'live' || s === 'abuse') { LZ.last = s; return void (sy.innerHTML = bs = g(`<b>Это место не отключаю.</b> ${WDP[s][7]}`)); } if (s) lzCut(s); else { LZ.arm = !LZ.arm; if (LZ.arm && LZ.st !== 'ok') { LZ.st = 'ok'; LZ.by = ''; } lzGo('arm'); } }
    else if ('lbk' in d) { e.stopPropagation(); lzReset(); } else if ('lgo' in d) { e.stopPropagation(); LZ.tab = 'bal'; LZ.arm = false; const st = lzRun().st; if (LZ.st === 'ok' && st !== 'ok') { LZ.st = st; LZ.by = 'bar'; } o.sys(); } });
  up(); return { up, put };
};

/* ---------- Две линзы в одной раме. Заголовок и есть переключатель ---------- */
const lzLens = to => { if (to !== LZ.lens) { LZ.lens = to; LZ.arm = false; lzGo('lens'); } $$('[data-lens]').forEach(b => b.setAttribute('aria-pressed', cur === 'start' && b.dataset.lens === LZ.lens)); };
const lzSw = () => [['body', 'Как я [[устроена|устроен]]'], ['map', 'Распутать клубок']].map(([k, t]) => `<button type="button" data-lens="${k}" aria-pressed="${cur === 'start' && LZ.lens === k}">${t}</button>`).join('');
/* Внутри первой линзы два расстояния: вся карта и одна нитка. Живёт всегда только одно, второе в это время растворяется */
let lzV = 'map';
const lzView = (to, r = '', foc) => $('#world [data-w=lens]')?.view?.(to, r, foc);
W.lens = el => {
  if (LZ.by !== 'bar') LZ.st = 'ok'; if (LZ.st === 'ok') LZ.by = ''; Object.assign(LZ, { act: '', tab: 'in', arm: false, heal: 0, worse: 0, br: null, r: null }); lzV = 'map'; if (wGo) LZ.lens = 'map';
  el.className = 'life'; el.innerHTML = `<div class="lens"><div class="ln" data-l="map"><div></div></div><div class="ln" data-l="body"><div></div></div><svg class="lzf" aria-hidden="true">${WR.map(r => `<circle class="s${r[2]}" r="7"/>`).join('')}</svg></div>`;
  const M = $('[data-l=map]', el), B = $('[data-l=body]', el), m = M.firstChild, b = B.firstChild, fl = $('.lzf', el), C = $$('circle', fl), h1 = $('#h1'), sb = $('#h1s'); let P = null, raf = 0, on = LZ.lens;
  const say = () => { if (h1) h1.textContent = g(on === 'map' ? 'Распутать клубок: пять ниток одной жизни' : 'Как я [[устроена|устроен]]: пять тех же ниток в теле'); if (sb) sb.innerHTML = g(on === 'map' ? lzV === 'map' ? 'Вся жизнь на одной карте. Нажми на любое место.' : 'Одна нитка вблизи. Видно, за что она держится.' : 'Про сон, тревогу, злость и мысли. Нажми туда, где отзывается.'); };
  const put = () => [[M, 'map'], [B, 'body']].forEach(([x, k]) => { x.classList.toggle('on', on === k); x.inert = on !== k; });
  /* Пять бусин перелетают со своих ниток на свои места в теле и обратно */
  const fly = () => { const a = (on === 'map' ? b : m).bd?.(), z = (on === 'map' ? m : b).bd?.(); if (!a || !z || calm || document.hidden) return; const F = P || a, t0 = performance.now(); cancelAnimationFrame(raf); fl.classList.add('on'); const f = t => { if (!el.isConnected) return; const v = clip((t - t0) / LMS), u = soft(v), Z1 = (on === 'map' ? m : b).bd() || z; P = F.map((p, i) => [mixn(p[0], Z1[i][0], u), mixn(p[1], Z1[i][1], u) - sin(u * Math.PI) * 26 * (i % 2 ? 1 : .4)]); C.forEach((c, i) => { c.setAttribute('cx', P[i][0].toFixed(1)); c.setAttribute('cy', P[i][1].toFixed(1)); }); if (v < 1) raf = requestAnimationFrame(f); else { P = null; fl.classList.remove('on'); } }; raf = requestAnimationFrame(f); };
  const q = () => m.lastElementChild, load = () => { const d = document.createElement('div'); d.className = 'lvw'; m.append(d); (lzV === 'map' ? W.world : W.knot)(d, ''); return d; };
  Object.assign(m, { sel: () => q().sel(), show: k => q().show(k), bd: () => q().bd(), pick: k => { el.view('map'); q().pick(k); }, reg: r => q().reg(r), layer: k => { el.view('map'); q().layer(k); } });
  el.view = (to, r, foc) => { if (to === lzV) return; const o = q(); o.inert = true; o.classList.add('out'); setTimeout(() => o.remove(), calm ? 0 : 480); lzV = to; const d = load(); if (!calm) { d.classList.add('in'); void d.offsetWidth; d.classList.remove('in'); } if (r) d.reg(r); say(); if (foc) $('.kbk,.wvw summary', d)?.focus({ preventScroll: true }); };
  load(); W.body(b); put(); say();
  lzOn(el, why => { if (why !== 'lens' || on === LZ.lens) return; const k = LZ.lens === 'body' ? m.sel?.() : b.sel?.(); on = LZ.lens; put(); say(); (on === 'map' ? m : b).show?.(k || ''); fly(); });
  el.map = m; el.body = b; el.layer = k => m.layer(k);
};
