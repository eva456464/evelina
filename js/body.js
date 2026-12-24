/* ---------- Живой человек из ниток ----------
   Одна фигура на весь сайт. Нитки показывают состояние: спокойно лежат, дрожат от разгона, бледнеют и провисают, когда выключено.
   Всё, что движется, считается от одного времени и одних чисел, поэтому нитка, фигурка и кнопка не расходятся */
/* Полуширина тела по росту: 0 макушка, 1 пол */
const BPW = [[0, .002], [.0015, .0115], [.005, .0195], [.012, .0275], [.022, .034], [.036, .0395], [.052, .0415], [.07, .0408], [.088, .0372], [.103, .0325], [.116, .0278], [.128, .0262], [.146, .0268], [.158, .031], [.17, .049], [.183, .0775], [.198, .098], [.222, .102], [.262, .0945], [.3, .091], [.35, .0815], [.395, .0745], [.44, .082], [.49, .0935], [.53, .095], [.56, .0925], [.62, .083], [.68, .069], [.73, .057], [.78, .059], [.82, .055], [.88, .039], [.94, .0285], [.965, .033], [.985, .046], [1, .049]];
const BPL = [[.53, .0475], [.62, .0515], [.73, .055], [.85, .057], [.95, .057], [1, .061]];
const BPA = [[.058, .176, .01], [.092, .197, .021], [.112, .232, .026], [.122, .28, .0245], [.132, .335, .021], [.142, .385, .0185], [.151, .43, .0185], [.161, .49, .0145], [.167, .522, .0118], [.172, .543, .0145], [.176, .568, .0165], [.179, .592, .015], [.181, .612, .0115], [.182, .626, .007], [.1825, .633, .001]];
const bLin = (T, y, k = 1) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1], u = clip((y - a[0]) / (b[0] - a[0])); return mixn(a[k], b[k], u); };
const BFG = (() => {
  const Y = [], n = 84; for (let i = 0; i <= n; i++) { const u = i / n; Y.push(u < .24 ? .15 * (u / .24) ** 1.9 : .15 + (u - .24) / .76 * .85); }
  const sm = y => y < .03 ? bLin(BPW, y) : (bLin(BPW, clip(y - .006)) + bLin(BPW, y) * 2 + bLin(BPW, clip(y + .006))) / 4, body = [], arm = [];
  for (let j = 0; j < 21; j++) { const s = sin((j / 10 - 1) * Math.PI / 2), L = Y.map(y => { const w = sm(y); if (y <= .53) return [s * w, y, s]; const l = s < 0 ? -1 : 1, q = Math.abs(s) * 2 - 1; return [l * (bLin(BPL, y) + q * w / 2), y, s]; }); body.push({ P: L, e: Math.abs(s) }); }
  { const l = Y.filter(y => y > .53); [-1, 1].forEach(k => body.push({ P: l.map(y => [k * (bLin(BPL, y) - bLin(BPW, y) / 2), y, 0]), e: .9 })); }
  const A = sml(BPA.map(q => [q[0], q[1]]), 5), W = sml(BPA.map(q => [q[2], q[1]]), 5);
  [-1, 1].forEach(k => { for (let j = 0; j < 7; j++) { const s = sin((j / 3 - 1) * Math.PI / 2); arm.push({ P: A.map((q, i) => [k * (q[0] + s * W[i][0]), q[1], k * s]), e: Math.abs(s), arm: k }); } });
  return { L: [...body, ...arm], n: body.length };
})();
/* В балансе у каждого места свой цвет, тот же, что у нитки на карте. Разгон уводит его в красный, замирание бледнит, нехватка гасит в серый */
const bCol = (C, x, R = 1, base = C.good) => { const m = (a, b, k) => a.map((q, i) => mixn(q, b[i], clip(k))); const c = x >= 0 ? m(base, C.hot, part(x, .1, .7) * .92) : m(m(base, C.cool, part(-x, .1, .7) * .6), C.paper, part(-x, .1, .8) * .4); return m(c, C.soft, clip((1 - R) * .9) * (1 - part(Math.abs(x), .3, .7))); };
const bRgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const bPal = el => { const C = {}, p = document.createElement('i'); p.hidden = true; el.append(p); for (const k of ['ink', 'soft', 'line', 'hot', 'good', 'cool', 'paper']) { p.style.color = `var(--v-${k})`; C[k] = getComputedStyle(p).color.match(/[\d.]+/g).map(Number).slice(0, 3); } C.z = WR.map(r => { p.style.color = `var(--s${r[2]})`; return getComputedStyle(p).color.match(/[\d.]+/g).map(Number).slice(0, 3); }); p.remove(); return C; };
/* f: x[5] состояние систем, R опоры 0..1, br дыхание −1..1, t время, al видимость, k увеличение, ox, oy, H */
const bPt = (f, x, y, s = 0) => {
  const a = f.a || 0, off = clip(-a), ov = clip(a), hd = clip((.17 - y) / .17), ch = Math.exp(-(((y - .27) / .085) ** 2)), up = y < .5 ? 1 : 0;
  let X = x * (1 + ch * (f.br || 0) * .055 - ch * off * .05), Y = y; Y += off * (.016 * hd + .01 * clip((.34 - y) / .2)) - ov * .009 * Math.exp(-(((y - .2) / .05) ** 2)) - (f.br || 0) * .0025 * up * clip((.36 - y) / .2); X += off * .016 * hd * hd * 1.6;
  if (f.t !== undefined) { X += sin(f.t * .7 + y * 5 + s * 2) * .0016 * (1 - off * .9); if (ov > .02) X += sin(f.t * 37 + y * 60 + s * 9) * .0021 * ov; }
  return [f.ox + X * f.H * f.k, f.oy + Y * f.H * f.k];
};
const bDraw = (cx, C, f) => {
  const { x, R = 1, al = 1 } = f, z = Math.max(1, Math.sqrt(f.k)), y0 = f.oy, y1 = f.oy + f.H * f.k, G = cx.createLinearGradient(0, y0, 0, y1), c = i => bCol(C, x[i], f.K ? 1 - f.K[i] : R, C.z[i]).map((q, j) => mixn(q, C.ink[j], .12)), ink = C.ink.map((q, j) => mixn(q, C.soft[j], .35));
  G.addColorStop(0, bRgb(c(0))); G.addColorStop(.09, bRgb(c(0))); G.addColorStop(.13, bRgb(c(3))); G.addColorStop(.19, bRgb(c(3))); G.addColorStop(.25, bRgb(c(1))); G.addColorStop(.31, bRgb(c(1))); G.addColorStop(.39, bRgb(c(2))); G.addColorStop(.45, bRgb(c(2))); G.addColorStop(.56, bRgb(ink)); G.addColorStop(.84, bRgb(ink)); G.addColorStop(.95, bRgb(c(4))); G.addColorStop(1, bRgb(c(4)));
  const ga = cx.createLinearGradient(0, y0 + f.H * f.k * .17, 0, y0 + f.H * f.k * .62); ga.addColorStop(0, bRgb(c(3))); ga.addColorStop(.3, bRgb(c(3))); ga.addColorStop(.6, bRgb(ink)); ga.addColorStop(1, bRgb(ink));
  cx.lineCap = cx.lineJoin = 'round';
  /* Бумага под нитками, чтобы фигура стояла перед всем остальным */
  const sh = (a, b) => { cx.beginPath(); a.P.forEach((q, i) => { const p = bPt(f, q[0], q[1], q[2]); i ? cx.lineTo(...p) : cx.moveTo(...p); }); for (let i = b.P.length - 1; i >= 0; i--) { const q = b.P[i]; cx.lineTo(...bPt(f, q[0], q[1], q[2])); } cx.closePath(); cx.fillStyle = bRgb(C.paper, al * .92); cx.fill(); cx.fillStyle = bRgb(C.ink, al * .035); cx.fill(); };
  if (!f.thin) { sh(BFG.L[0], BFG.L[20]); sh(BFG.L[BFG.n], BFG.L[BFG.n + 6]); sh(BFG.L[BFG.n + 7], BFG.L[BFG.n + 13]); }
  const lack = 1 - R;
  BFG.L.forEach((q, j) => { if (f.thin && q.e < .9 && j % 3) return; const edge = q.e > .89, gone = !edge && lack > .1 && (j * 7 % 11) / 11 < lack * .8; cx.beginPath(); q.P.forEach((p, i) => { const r = bPt(f, p[0], p[1], p[2]); i ? cx.lineTo(...r) : cx.moveTo(...r); }); cx.strokeStyle = q.arm ? ga : G; cx.globalAlpha = al * (edge ? .95 : gone ? .1 : .46) * (1 - .45 * clip(-(f.a || 0))); cx.lineWidth = (edge ? 1.7 : 1) * z * (f.lw || 1); cx.stroke(); }); cx.globalAlpha = 1;
};
/* Моток системы: ровный, стянутый в узел, провисший или редкий */
const bOrb = (cx, X, Y, r, c, x, o = {}) => {
  const n = o.n || 96, t = o.t || 0, ov = clip(x), off = clip(-x), T = o.R ?? 1; cx.lineCap = 'round'; cx.lineJoin = 'round'; if (o.bg) { cx.beginPath(); cx.arc(X, Y, r * 1.14, 0, TAU); cx.fillStyle = bRgb(o.bg, .96); cx.fill(); }
  /* Витки: в балансе лежат ровным цветком, в разгоне сбиваются в узел, в выключении оседают */
  const nl = T < .75 ? 4 : 7, m = Math.round(n / 3); cx.beginPath(); for (let l = 0; l < nl; l++) { const ph = l * Math.PI / nl + t * .12 + ov * sin(l * 7.3) * .9, ry = (.4 + ov * .3 * sin(l * 4.1)) * r, rx = r * (.97 - ov * .12 * (l % 2)), ox = ov * r * .16 * sin(l * 5.7), oy = ov * r * .16 * cos(l * 3.9), c1 = cos(ph), s1 = sin(ph); for (let i = 0; i <= m; i++) { const a = i / m * TAU, j = 1 + ov * .09 * sin(a * 5 + l * 2 + t * 11), qx = cos(a) * rx * j, qy = sin(a) * ry * j, px = X + ox + (qx * c1 - qy * s1) * (1 + .1 * off), py = Y + oy + (qx * s1 + qy * c1) * (1 - .38 * off) + off * r * .22; i ? cx.lineTo(px, py) : cx.moveTo(px, py); } }
  cx.strokeStyle = bRgb(c, (o.al ?? 1) * (1 - .4 * off)); cx.lineWidth = (o.lw || Math.max(1.1, r * .07)) * (1 + ov * .4); cx.stroke();
  cx.beginPath(); cx.arc(X, Y + off * r * .22, r * 1.02, 0, TAU); if (T < .75) cx.setLineDash([3, 4]); cx.lineWidth = Math.max(1, r * .06); cx.strokeStyle = bRgb(c, (o.al ?? 1) * .75); cx.stroke(); cx.setLineDash([]);
};

/* ---------- Как организм держит удар ----------
   D что разогнали или погасили, U какие опоры сняли, t 0 сразу, 1 через неделю, 2 через месяцы. Это модель для понимания, а не измерение */
const bRun = (D, U, t = 0) => {
  const n = U.size, R = 1 - n / 6 * [.75, .9, 1][t], x0 = D.map((d, i) => d + BSU.reduce((s, u) => s + (U.has(u.k) ? u.e[i] * [.42, .55, .68][t] : 0), 0)); let x = [...x0];
  for (let q = 0; q < [1, 3, 5][t]; q++) x = x0.map((v, i) => D[i] ? clip(v, -1, 1) : clip(v + [.2, .3, .36][t] * x.reduce((s, y, j) => s + y * BWT[j][i], 0), -1, 1));
  const hot = x.filter(v => v > .55).length, out = t === 2 && (hot >= 4 || n >= 4 && hot >= 1); if (out) x = x.map((v, i) => v > .3 ? -.62 - .06 * i : Math.min(v, -.4));
  const m = x.reduce((a, b) => a + b, 0) / 5, mx = Math.max(...x), mn = Math.min(...x);
  const st = out || m < -.42 || mn < -.8 && m < -.24 ? 'off' : m > .42 || mx > .8 && m > .24 ? 'over' : n || mx > .34 || mn < -.34 ? 'low' : 'ok';
  const a = st === 'off' ? clip(m - .2, -.96, -.66) : st === 'over' ? clip(m + .2, .56, .96) : st === 'low' ? n ? clip(-.3 - n * .05, -.52, -.3) : clip(m, -.4, .4) : m * .4;
  const K = x.map((_, i) => clip(BSU.reduce((s, u) => s + (U.has(u.k) ? Math.abs(u.e[i]) * .9 : 0), 0) + (D[i] && Math.abs(D[i]) < .6 ? .2 : 0)));
  return { x, K, R, st, a, n, out, m };
};
/* Состояние целиком, как готовый пример */
const bSet = st => st === 'off' ? { D: [-.9, -.8, -.9, -.6, -.85], U: [] } : st === 'over' ? { D: [.9, .95, .85, .65, .8], U: [] } : st === 'low' ? { D: [0, 0, 0, 0, 0], U: ['sleep', 'one', 'no'] } : { D: [0, 0, 0, 0, 0], U: [] };
/* Отметка человека превращается в те же числа */
const bVal = { off: -.85, low: -.05, ok: 0, over: .85 };
const bMine = V => { const x = V.map(v => bVal[v] ?? 0), c = k => V.filter(v => v === k).length, st = c('off') >= 2 || c('off') && c('off') >= c('over') && c('off') >= c('low') ? 'off' : c('over') ? 'over' : c('off') ? 'off' : c('low') ? 'low' : 'ok'; return { x, K: V.map(v => v === 'low' || v === '?' ? 1 : 0), R: 1 - c('low') * .16, st, a: st === 'off' ? -.55 - c('off') * .08 : st === 'over' ? .5 + c('over') * .08 : st === 'low' ? -.3 - c('low') * .04 : 0 }; };
const bToday = () => S.bd?.d === dk(new Date()) && S.bd.v?.length === 5 && S.bd.v.every(Boolean) ? S.bd : null;

/* ---------- Дорога из того места, где ты сейчас, в баланс ----------
   Подписи лежат прямо на линиях. Фигурка идёт ровно настолько, насколько сделана практика: одно число на всё */
let bRn = 0;
const bRoad = (box, st, o = {}) => {
  const Q = BMD[st], id = 'br' + ++bRn; let rd = -1, i = 0, p = 0, u = 0, raf = 0, tm = 0, W0 = 0, H0 = 0, L = [], pk = '', done = 0, sayd = '';
  box.innerHTML = g(`<div class="brs"><svg role="group" aria-label="Две дороги из состояния «${Q.n}»"></svg></div><div class="brp"></div>`); const sv = $('svg', box), bx = $('.brp', box);
  const stop = () => { clearInterval(tm); tm = 0; cancelAnimationFrame(raf); raf = 0; o.breath?.(null); }, live = () => box.isConnected && $('.brp', box) === bx;
  const lay = () => { const w = box.clientWidth; if (!w) return; const nar = w < 430, h = nar ? 190 : 206, x0 = 20, y0 = h * .54, x1 = w - 22, ya = 46, yb = h - 40; W0 = w; H0 = h; sv.setAttribute('viewBox', `0 0 ${w} ${h}`); sv.style.height = h + 'px';
    const D = [`M${x0} ${y0}C${w * .13} ${y0} ${w * .15} ${ya} ${w * .3} ${ya}S${w * .8} ${ya + 10} ${x1} ${ya}`, `M${x0} ${y0}C${w * .13} ${y0} ${w * .15} ${yb} ${w * .3} ${yb}S${w * .8} ${yb - 10} ${x1} ${yb}`], T = [Q.good, Q.bad];
    sv.innerHTML = g(D.map((d, j) => `<g class="brr ${j ? 'b' : 'g'}${st === 'ok' ? ' k' : ''}" role="button" tabindex="0" data-r="${j}" aria-label="${T[j]}"><path class="ht" d="${d}"/><path class="ln" d="${d}"/><path class="gl" id="${id}${j}" pathLength="1" d="${d}"/><text dy="-11"><textPath href="#${id}${j}" startOffset="${nar ? '60%' : '58%'}" text-anchor="middle">${T[j]}</textPath></text></g>`).join('') + `<circle class="br0 ${st}" cx="${x0}" cy="${y0}" r="5"/><text class="bre" x="${x1 + 14}" y="${ya + 27}" text-anchor="end">${st === 'ok' ? 'Глубже' : 'Баланс'}</text><text class="bre d" x="${x1 + 14}" y="${yb + 27}" text-anchor="end">${Q.be}</text><circle class="brx" cx="${x1}" cy="${ya}" r="7"/><circle class="brx d" cx="${x1}" cy="${yb}" r="5"/>`) + `<g class="brw">${WALK}</g>`;
    L = [0, 1].map(j => { const e = $('#' + id + j, sv), n = e.getTotalLength(), P = Array.from({ length: 81 }, (_, q) => { const z = e.getPointAtLength(n * q / 80); return [z.x, z.y]; }); P.n = n; return P; });
    /* Длинная подпись ужимается, но не обрезается */
    $$('.brr text', sv).forEach((t, j) => { let z = nar ? 14.5 : 16; t.style.fontSize = z + 'px'; while (z > 11.5 && t.getComputedTextLength() > L[j].n * .68) { z -= .5; t.style.fontSize = z + 'px'; } }); put(); };
  const at1 = (P, v) => { const z = clip(v) * 80, q = Math.min(79, Math.floor(z)), f = z - q; return [mixn(P[q][0], P[q + 1][0], f), mixn(P[q][1], P[q + 1][1], f)]; };
  /* Одно число u двигает фигурку, закрашивает нитку и меняет человека наверху */
  const put = () => { if (!L.length) return; const q = at1(L[Math.max(0, rd)], rd < 0 ? 0 : u); $('.brw', sv).setAttribute('transform', `translate(${q[0].toFixed(1)} ${(q[1] + 1).toFixed(1)})`); $$('.brr', sv).forEach((e, j) => { e.classList.toggle('on', rd === j); e.classList.toggle('no', rd >= 0 && rd !== j); e.setAttribute('aria-pressed', rd === j); $('.gl', e).style.strokeDashoffset = rd === j ? 1 - u : 1; }); o.on?.(rd < 0 ? 0 : u, rd); };
  const slide = (to, ms, end) => { cancelAnimationFrame(raf); const a = u, t0 = performance.now(); if (calm || document.hidden || !ms) { u = to; put(); return end?.(); } const f = t => { if (!live()) return; const v = clip((t - t0) / ms); u = mixn(a, to, soft(v)); put(); if (v < 1) raf = requestAnimationFrame(f); else end?.(); }; raf = requestAnimationFrame(f); };
  const n = Q.h.length, prog = (v, now) => { p = clip(v); const to = (i + p) / n; if (now) { cancelAnimationFrame(raf); u = to; put(); } else slide(to, 260); const r = $('.bpd', bx); if (r) r.style.setProperty('--p', p); };
  const step = foc => {
    stop(); p = 0; const s = Q.h[i], B = BSU.find(q => q.k === pk) || BSU[0], t = s.k === 'deed' && B ? `Одно дело на сегодня. ${B.do}` : s.t;
    const pad = (x, c = '') => `<button type="button" class="bpd ${c}" data-pad><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="go" cx="50" cy="50" r="46" pathLength="1"/></svg><b>${x}</b></button>`;
    const ctl = { hold: () => pad(s.b), tap: () => pad(`${s.b}<small>0 из ${s.n}</small>`), rub: () => `<div class="brb" data-rub tabindex="0" role="slider" aria-label="Води по нитке туда и обратно" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i><b></b></div>`, time: () => pad(s.s, 'tm'), breath: () => pad('начать', 'br'), grip: () => pad(s.b, 'gr'), pick: () => `<div class="bpk">${BSU.map(q => `<button type="button" data-pk="${q.k}">${q.n}</button>`).join('')}</div>`, rule: () => `<div class="bpk">${BRL.map((q, j) => `<button type="button" data-pk="${j}">«${q[0]}»</button>`).join('')}</div>`, write: () => `<textarea rows="2" aria-label="Новое правило" placeholder="${esc(plain(g(BRL[+pk || 0][1])))}">${esc(S.bd?.rule || '')}</textarea>`, deed: () => '' }[s.k]();
    bx.innerHTML = g(`<div class="bstp"><p class="wrr">${Q.pn}. Шаг ${i + 1} из ${n}</p><p class="bt" tabindex="-1">${t}</p>${ctl}<div class="bnv"><button type="button" class="btn${s.k === 'deed' || s.k === 'write' ? '' : ' g'}" data-nx>${s.k === 'deed' ? 'Беру на сегодня' : i === n - 1 ? 'Готово' : 'Дальше'}</button><button type="button" class="lnk" data-bk>${i ? 'Шаг назад' : 'К развилке'}</button></div></div>`);
    if (i / n !== u) slide(i / n, 200); wire(s); if (foc) $('.bt', bx).focus({ preventScroll: true });
  };
  const next = () => { stop(); if (i < n - 1) { i++; step(1); } else { done = 1; slide(1, 420); end(); } };
  const auto = () => { stop(); prog(1, 1); setTimeout(() => { if (live() && !done && p >= 1) next(); }, 650); };
  const wire = s => {
    const pd = $('[data-pad]', bx), lb = pd && $('b', pd);
    if (s.k === 'hold' || s.k === 'grip') { let on = 0, last = 0, v = 0, R1 = 0, rel = 0; const need = s.k === 'hold' ? s.s : 5, rn = s.n || 1;
      const tk = () => { if (!pd.isConnected) return stop(); const t = performance.now(), dt = Math.min(.3, (t - last) / 1000); last = t; if (rel) { v += dt; if (v >= 6) { v = 0; rel = 0; R1++; if (R1 >= rn) return auto(); lb.textContent = s.b; } else lb.textContent = 'отпусти'; } else if (on) { v = Math.min(need, v + dt); if (v >= need) { if (s.k === 'hold') return auto(); rel = 1; v = 0; pd.classList.remove('dn'); navigator.vibrate?.(30); } else lb.textContent = Math.ceil(need - v); } else if (!v) return; else lb.textContent = s.b;
        pd.style.setProperty('--q', rel ? 1 - v / 6 : v / need); const f = s.k === 'hold' ? v / need : (R1 + (rel ? .5 + v / 12 : v / need / 2)) / rn; p = f; u = (i + f) / n; put(); };
      const dn = e => { if (e.type === 'keydown') { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (e.repeat) return; } on = 1; last = performance.now(); pd.classList.add('dn'); if (e.pointerId !== undefined) pd.setPointerCapture?.(e.pointerId); if (!tm) tm = setInterval(tk, 40); }, up = () => { on = 0; pd.classList.remove('dn'); if (!rel) lb.textContent = s.b; };
      pd.addEventListener('pointerdown', dn); pd.addEventListener('keydown', dn); ['pointerup', 'pointercancel', 'keyup', 'blur'].forEach(k => pd.addEventListener(k, up)); pd.addEventListener('contextmenu', e => e.preventDefault()); }
    if (s.k === 'tap') { let c = 0; pd.onclick = () => { if (c >= s.n) return; c++; $('small', pd).textContent = `${c} из ${s.n}`; pd.style.setProperty('--q', c / s.n); navigator.vibrate?.(12); if (c >= s.n) auto(); else prog(c / s.n); }; }
    if (s.k === 'rub') { const rb = $('[data-rub]', bx); let x = null, dr = 0, c = 0, pos = .5; const go = v => { const d = Math.sign(v - pos); if (Math.abs(v - pos) > .02) { if (d !== dr) { dr = d; c += 1; } c += Math.abs(v - pos) * .5; pos = v; rb.style.setProperty('--x', v); rb.style.setProperty('--h', Math.min(1, c / s.n)); rb.setAttribute('aria-valuenow', Math.round(Math.min(1, c / s.n) * 100)); if (c >= s.n) { if (p < 1) auto(); } else prog(c / s.n, 1); } };
      rb.addEventListener('pointerdown', e => { x = 1; rb.setPointerCapture?.(e.pointerId); }); rb.addEventListener('pointermove', e => { if (!x) return; const r = rb.getBoundingClientRect(); go(clip((e.clientX - r.left - 24) / (r.width - 48))); }); ['pointerup', 'pointercancel'].forEach(k => rb.addEventListener(k, () => { x = null; })); rb.addEventListener('keydown', e => { const d = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (d === undefined) return; e.preventDefault(); go(d ? .9 : .1); }); }
    if (s.k === 'time') { let v = 0, last = 0; pd.onclick = () => { if (tm) { clearInterval(tm); tm = 0; pd.classList.remove('dn'); return; } last = performance.now(); pd.classList.add('dn'); tm = setInterval(() => { if (!pd.isConnected) return stop(); const t = performance.now(); v += (t - last) / 1000; last = t; if (v >= s.s) { lb.textContent = '0'; return auto(); } lb.textContent = Math.ceil(s.s - v); pd.style.setProperty('--q', v / s.s); prog(v / s.s, 1); }, 60); }; }
    if (s.k === 'breath') { let T0 = 0; const cyc = 10.5; pd.onclick = () => { if (tm) { stop(); lb.textContent = 'начать'; pd.style.setProperty('--b', 0); return; } T0 = performance.now() - p * s.n * cyc * 1000; tm = setInterval(() => { if (!pd.isConnected) return stop(); const v = (performance.now() - T0) / 1000, c = v % cyc; if (v >= s.n * cyc) { o.breath?.(null); return auto(); } const b = c < 2.4 ? soft(c / 2.4) * .72 : c < 3.5 ? .72 + soft((c - 2.4) / 1.1) * .28 : 1 - soft((c - 3.5) / 6.4), w1 = c < 2.4 ? 'вдох' : c < 3.5 ? 'ещё чуть' : 'выдох'; if (lb.textContent !== w1) lb.textContent = w1; pd.style.setProperty('--b', b); pd.style.setProperty('--q', v / s.n / cyc); o.breath?.(b * 2 - 1); prog(v / s.n / cyc, 1); }, 33); }; }
  };
  const save1 = a => { const B = S.bd ||= {}; (B.log ||= []).push([dk(new Date()), st, a]); if (B.log.length > 60) B.log.shift(); save(); };
  const end = () => { const s = done === 1; bx.innerHTML = g(s ? `<div class="bstp"><p class="bt" tabindex="-1">Как сейчас?</p><div class="bpk three"><button type="button" data-an="1">Легче</button><button type="button" data-an="0">Так же</button><button type="button" data-an="-1">Тяжелее</button></div></div>` : `<div class="bstp"><p class="bt" tabindex="-1">${sayd}</p><div class="bnv"><button type="button" class="btn g" data-again>Пройти ещё раз</button><button type="button" class="lnk" data-bk="0">К развилке</button></div></div>`); $('.bt', bx).focus({ preventScroll: true }); };
  const idle = () => { bx.innerHTML = g(rd === 1 ? `<div class="bstp"><p class="bt" tabindex="-1">${Q.bt}</p><div class="bnv"><button type="button" class="btn g" data-bk="0">Вернуться к развилке</button></div></div>` : `<p class="bwr">${Q.w}</p><button type="button" class="btn" data-r="0">${Q.pn}</button> <span class="soft">${Q.m}</span><details class="bev"><summary>Что об этом известно</summary><p>${Q.ev}</p></details>`); };
  const go = r => { stop(); done = 0; if (r === rd && r === 0) return; rd = r; u = 0; i = 0; put(); if (r === 1) { bx.innerHTML = '<p class="bwr">…</p>'; slide(1, 1100, () => { idle(); $('.bt', bx).focus({ preventScroll: true }); }); } else step(1); };
  box.addEventListener('click', e => { const b = e.target.closest('[data-r],[data-nx],[data-bk],[data-pk],[data-an],[data-again]'); if (!b || !box.contains(b) || $('.brp', box) !== bx) return; e.stopPropagation(); const d = b.dataset; if (d.r !== undefined) return go(+d.r);
    if ('nx' in d) { const s = Q.h[i]; if (s.k === 'write') { (S.bd ||= {}).rule = $('textarea', bx).value.trim(); save(); } if (s.k === 'deed' && pk) { (S.bd ||= {}).step = [dk(new Date()), pk]; save(); toast('Записано на сегодня'); } return next(); }
    if ('bk' in d) { stop(); done = 0; if (rd === 0 && i > 0 && d.bk !== '0') { i--; return step(1); } rd = -1; u = 0; i = 0; put(); idle(); return $('[data-r]', bx)?.focus({ preventScroll: true }); }
    if ('pk' in d) { pk = d.pk; $$('[data-pk]', bx).forEach(x => x.setAttribute('aria-pressed', x === b)); return auto(); }
    if ('an' in d) { const a = +d.an; save1(a); sayd = a > 0 ? Q.ok : a ? 'Тогда остановись. Это не провал. Открой глаза, назови, где ты, и побудь рядом с живым человеком. Совсем плохо, жми «Помощь» вверху.' : Q.same; done = 2; o.end?.(a); return end(); }
    rd = -1; go(0); });
  sv.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const q = e.target.closest('[data-r]'); if (q) { e.preventDefault(); go(+q.dataset.r); } });
  new ResizeObserver(() => { if (box.clientWidth !== W0 && live()) lay(); }).observe(box); lay(); idle(); return { stop, st };
};
