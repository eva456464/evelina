/* ---------- Понять глазами: у каждой мысли своя картинка, и её можно двигать рукой ----------
   SEE[тема][мысль] = { q: что сделать, r: [слева, справа] ползунок, p: [варианты], b: [кнопки], tg: [переключатели],
                        v: начало ползунка, max: сколько нажатий, h: высота, act, tick, draw(d, s), say } */
const SEE = {};
const mixn = (a, b, k) => a + (b - a) * k, clip = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = x => { x = clip(x); return x * x * (3 - 2 * x); }, part = (x, a, b) => soft((x - a) / (b - a));
const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;

/* Плавная линия через точки */
const sml = (P, n = 6) => { const R = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u; R.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u3))); } } R.push(P[P.length - 1]); return R; };
const PROF = [[-.5, 1.5], [-.52, 1.12], [-.72, .74], [-.95, .3], [-1, -.15], [-.86, -.6], [-.5, -.92], [0, -1.04], [.45, -.93], [.74, -.64], [.84, -.32], [.8, -.12], [.9, .1], [1.04, .3], [.92, .39], [.89, .48], [.96, .57], [.88, .64], [.94, .73], [.85, .82], [.87, .97], [.7, 1.1], [.36, 1.06], [.2, 1.2], [.24, 1.5]];
const FLAT = new Set(['line', 'paper', 'soft', 'night']);
/* Кольцо у вопроса: что делать рукой и сколько ещё не увидено */
const HANDS = { m: 'M3 12h18M7 7l-5 5 5 5M17 7l5 5-5 5', t: 'M12 3v5M4.5 6.5L8 10M19.5 6.5L16 10M12 11a4 4 0 1 1 0 8 4 4 0 0 1 0-8' };
const see = (id, j) => {
  const F = SEE[id]?.[j]; if (!F) return ''; if (F.w) return w(F.w, '');
  const say = typeof F.say === 'function' ? F.say({ v: F.v ?? 0, p: 0, n: 0, on: (F.tg || []).map(() => 0), d: {} }) : F.say[0];
  return `<figure class="sf" data-w="see" data-a="${id}:${j}"><p class="sq">${F.q}</p><i class="hn${S.sn?.[id + ':' + j] ? ' all' : ''}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${HANDS[F.r || F.xy || F.p ? 'm' : 't']}"/><path class="ck" d="M5 12.5l4.6 4.6L19 7.5"/></svg></i><canvas${F.h ? ` style="--k:${F.h}"` : ''} role="img" aria-label="${plain(g(F.q + '. ' + say)).replace(/"/g, '&quot;')}"></canvas>
<div class="su">${F.p ? `<div class="chips" role="group" aria-label="Варианты">${F.p.map((t, i) => `<button type="button" class="chip" data-p="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>` : ''}${F.tg ? `<div class="chips" role="group" aria-label="Включить и выключить">${F.tg.map((t, i) => `<button type="button" class="chip" data-tg="${i}" aria-pressed="false">${t}</button>`).join('')}</div>` : ''}${F.b ? `<div class="chips">${F.b.map((t, i) => `<button type="button" class="chip bb" data-b="${i}">${t}</button>`).join('')}</div>` : ''}${F.r ? `<label class="sr2"><span>${F.r[0]}</span><input type="range" min="0" max="100" value="${(F.v ?? 0) * 100}" aria-label="${F.r[0]}, ${F.r[1]}"><span>${F.r[1]}</span></label>` : ''}</div>
<figcaption aria-live="polite">${say}</figcaption></figure>`;
};

W.see = (el, a) => { const [id, j] = a.split(':'); picture(el, SEE[id][j]); };
const picture = (el, F) => {
  const cv = $('canvas', el), cx = cv.getContext('2d'), sy = $('figcaption', el), rg = $('input', el);
  const s = { v: F.v ?? 0, x: F.v ?? 0, p: 0, pk: (F.p || []).map((_, i) => +!i), on: (F.tg || []).map(() => 0), o: (F.tg || []).map(() => 0), n: 0, m: 0, t: 0, k: 99, hit: -1, d: {} }; F.init?.(s);
  let C = {}, w = 0, h = 0, raf = 0, vis = false, last = 0, frame = 0, was = '';
  const probe = document.createElement('i'); probe.hidden = true; el.append(probe);
  const read = () => { if (!el.isConnected) return; for (const k of ['ink', 'soft', 'line', 'hot', 'good', 'cool', 'paper', 'night']) { probe.style.color = `var(--v-${k})`; const m = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number); C[k] = getComputedStyle(probe).color.startsWith('color(') ? m.slice(0, 3).map(x => x * 255) : m.slice(0, 3); } };
  const css = (c, al = 1) => { if (typeof c === 'string') c = C[c] || C.ink; return `rgba(${c.map(Math.round)},${al})`; };
  let lab = [];
  const d = {
    X: p => p * w, Y: p => p * h, C,
    mix: (a, b, k) => { a = typeof a === 'string' ? C[a] : a; b = typeof b === 'string' ? C[b] : b; return a.map((x, i) => mixn(x, b[i], clip(k))); },
    heat: k => d.mix('good', 'hot', part(k, .25, .7)),
    /* Толстая нитка скручена и лежит на бумаге: тень, витки, свет сверху слева */
    Y(P, c, lw, al) {
      const pt = new Path2D(), W0 = [255, 255, 255], K0 = [8, 22, 28], C1 = typeof c === 'string' ? C[c] || C.ink : c; P.forEach((q, i) => i ? pt.lineTo(q[0], q[1]) : pt.moveTo(q[0], q[1]));
      cx.save(); cx.translate(lw * .3, lw * .7); cx.strokeStyle = css(K0, .1 * al); cx.lineWidth = lw * 1.15; cx.stroke(pt); cx.restore(); cx.strokeStyle = css(C1, al); cx.lineWidth = lw; cx.stroke(pt);
      const st = Math.max(4, lw * .95), a = lw * .4, b = lw * .34; let need = st * .5; cx.beginPath(); for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], D = Math.hypot(P[i][0] - x, P[i][1] - y); if (D < .01) continue; const ux = (P[i][0] - x) / D, uy = (P[i][1] - y) / D; let p = need; for (; p < D; p += st) { const X = x + ux * p, Y = y + uy * p; cx.moveTo(X - ux * b - uy * a, Y - uy * b + ux * a); cx.lineTo(X + ux * b + uy * a, Y + uy * b - ux * a); } need = p - D; }
      cx.lineCap = 'butt'; cx.strokeStyle = css(d.mix(C1, K0, .5), .24 * al); cx.lineWidth = Math.max(.8, lw * .11); cx.stroke(); cx.lineCap = 'round'; cx.save(); cx.translate(-lw * .08, -lw * .2); cx.strokeStyle = css(d.mix(C1, W0, .78), .5 * al); cx.lineWidth = lw * .2; cx.stroke(pt); cx.restore();
    },
    L(P, c = 'ink', lw = 4, al = 1, dash) { if (P.length < 2 || al <= .01) return; if (lw < 5) lw *= .8; if (lw >= 5 && !dash && al > .5 && !FLAT.has(c)) return d.Y(P, c, lw, al); cx.beginPath(); P.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.strokeStyle = css(c, al); cx.lineWidth = lw; cx.setLineDash(dash || []); cx.stroke(); cx.setLineDash([]); },
    F(P, c, al = 1) { cx.beginPath(); P.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.closePath(); cx.fillStyle = css(c, al); cx.fill(); },
    D(x, y, r, c = 'ink', al = 1) { if (!(r > 0) || al <= .01 || !isFinite(x + y + r)) return; if (r >= 7 && al > .7 && !FLAT.has(c)) { const C1 = typeof c === 'string' ? C[c] || C.ink : c, q = cx.createRadialGradient(x - r * .36, y - r * .42, r * .05, x, y, r); cx.beginPath(); cx.arc(x + r * .16, y + r * .34, r, 0, TAU); cx.fillStyle = css([8, 22, 28], .05 * al); cx.fill(); q.addColorStop(0, css(d.mix(C1, [255, 255, 255], .3), al)); q.addColorStop(.5, css(C1, al)); q.addColorStop(1, css(d.mix(C1, [8, 22, 28], .12), al)); cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fillStyle = q; cx.fill(); return; } cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fillStyle = css(c, al); cx.fill(); },
    O(x, y, r, c = 'ink', lw = 4, al = 1, a0 = 0, a1 = TAU, dash) { if (r <= 0 || al <= .01) return; if (lw >= 6 && !dash && al > .5 && !FLAT.has(c)) { const n = Math.max(20, Math.round(r * Math.abs(a1 - a0) / 4)); return d.Y(Array.from({ length: n + 1 }, (_, i) => { const a = mixn(a0, a1, i / n); return [x + cos(a) * r, y + sin(a) * r]; }), c, lw, al); } cx.beginPath(); cx.arc(x, y, r, a0, a1); cx.strokeStyle = css(c, al); cx.lineWidth = lw; cx.setLineDash(dash || []); cx.stroke(); cx.setLineDash([]); },
    G(x, y, r, c, al = 1) { r = Math.min(r, Math.max(r * .45, Math.min(x, y, w - x, h - y))); if (r <= 0 || al <= .01) return; const q = cx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, css(c, al)); q.addColorStop(1, css(c, 0)); cx.fillStyle = q; cx.fillRect(x - r, y - r, r * 2, r * 2); },
    R(x, y, a, b, c, al = 1, r = 0) { if (a <= 0 || b <= 0 || al <= .01) return; cx.beginPath(); cx.roundRect(x, y, a, b, r); if (a > 12 && b > 12 && al > .7 && !FLAT.has(c)) { const C1 = typeof c === 'string' ? C[c] || C.ink : c, q = cx.createLinearGradient(x, y, x, y + b); q.addColorStop(0, css(d.mix(C1, [255, 255, 255], .16), al)); q.addColorStop(1, css(d.mix(C1, [8, 22, 28], .1), al)); cx.fillStyle = q; } else cx.fillStyle = css(c, al); cx.fill(); },
    B(x, y, a, b, c = 'ink', lw = 3, al = 1, r = 14, dash) { if (al <= .01) return; cx.beginPath(); cx.roundRect(x, y, a, b, r); cx.strokeStyle = css(c, al); cx.lineWidth = lw; cx.setLineDash(dash || []); cx.stroke(); cx.setLineDash([]); },
    /* Ты: точка с ореолом */
    /* «Я» и другие люди: маленькая фигура стоит на линии, а не шарик */
    me(x, y, c = 'ink', r = 10, o = {}) { if (r < 2 || !isFinite(x + y + r)) return; const H = r * 3.6, f = Math.max(y + r * .95, H + 2); cx.beginPath(); cx.ellipse(x, f, r * .95, r * .22, 0, 0, TAU); cx.fillStyle = css(c, .16); cx.fill(); d.per(x, f, H, c, o.al ?? 1, { wide: 1.18, kid: o.kid }); },
    /* Человек: голова и плечи одним силуэтом, стоит на y. o.out рисует только контур */
    per(x, y, H, c = 'ink', al = 1, o = {}) {
      const W0 = o.wide || 1, kid = o.kid ? 1.42 : 1, ns = o.kid ? .73 : .8, V = [[.024, ns + .035], [.026, ns], [.05, ns - .022], [.098, ns - .045], [.121, ns - .085], [.117, ns - .15], [.1, .53], [.086, .44], [.098, .33], [.094, .17], [.083, 0]].map(([a, b]) => [a * W0 * (b > ns - .03 ? 1 : 1), b]), S2 = q => sml(V.map(([a, b]) => [x + q * a * H, y - b * H]), 6), P = [...S2(-1).reverse(), ...S2(1)], rx = H * .056 * kid, ry = H * .072 * kid, hy = y - H * (ns + .025) - ry * .93;
      const pt = new Path2D(); P.forEach((q, i) => i ? pt.lineTo(q[0], q[1]) : pt.moveTo(q[0], q[1])); pt.closePath(); const hd = new Path2D(); hd.ellipse(x, hy, rx, ry, 0, 0, TAU);
      if (al > .01) { if (o.out) { cx.strokeStyle = css(c, al); cx.lineWidth = o.lw ? o.lw * .75 : 2.2; cx.setLineDash(o.dash || []); cx.stroke(pt); cx.stroke(hd); cx.setLineDash([]); } else { const q = cx.createLinearGradient(0, y - H, 0, y), C1 = typeof c === 'string' ? C[c] || C.ink : c; q.addColorStop(0, css(d.mix(C1, [255, 255, 255], .1), al)); q.addColorStop(.45, css(C1, al)); q.addColorStop(1, css(C1, al * .5)); cx.fillStyle = q; cx.fill(pt); cx.fill(hd); } } return [x, hy, ry, y - H * .55]; },
    /* Профиль: смотрит вправо, f = -1 влево */
    prof(x, y, R, c = 'ink', al = 1, f = 1, fill = .07) { const P = sml(PROF.map(([a, b]) => [x + a * R * f, y + b * R]), 7); d.F(P, c, al * fill); d.L(P, c, 4, al); return P; },
    /* Облачко со словами */
    say(str, x, y, o = {}) {
      const z = o.z || d.z * .95, al = o.al ?? 1; if (al <= .02) return; cx.font = `600 ${z}px "Golos Text",system-ui,sans-serif`; const mw = Math.min(o.mw || w * .42, w - 30); let q = '', n = 1, W1 = 0;
      for (const t of String(g(str)).split(' ')) { const u = q ? q + ' ' + t : t; if (q && cx.measureText(u).width > mw) { n++; q = t; } else q = u; W1 = Math.max(W1, cx.measureText(q).width); }
      const bw = W1 + 24, bh = n * z * 1.22 + 16, bx = clip(x - bw / 2, 3, w - bw - 3), by = clip(y - bh / 2, 3, h - bh - 3);
      if (o.to) d.L([[clip(o.to[0], bx + 14, bx + bw - 14), o.to[1] > y ? by + bh : by], o.to], o.c || 'ink', 2.5, al * .7); d.R(bx, by, bw, bh, 'paper', al, 12); d.B(bx, by, bw, bh, o.c || 'ink', 2.5, al, 12); d.T(str, bx + bw / 2, by + bh / 2, { b: 1, c: o.c || 'ink', al, mw: mw + 1, z, flat: 1 });
    },
    /* Подпись никогда не выходит за край и не сливается с линией */
    T(str, x, y, o = {}) {
      if (o.al !== undefined && o.al <= .02) return; const z = o.z || d.z; cx.font = `${o.b ? 600 : 500} ${z}px "Golos Text",system-ui,sans-serif`; cx.textBaseline = 'middle'; cx.textAlign = 'left'; str = g(str);
      const mw = Math.min(o.mw || w * .5, w - 8), L = []; let q = ''; for (const t of String(str).split(' ')) { const u = q ? q + ' ' + t : t; if (q && cx.measureText(u).width > mw) { L.push(q); q = t; } else q = u; } L.push(q);
      const W1 = Math.max(...L.map(t => cx.measureText(t).width)), al = o.a || 'c', lh = z * 1.22; let x0 = al === 'c' ? x - W1 / 2 : al === 'r' ? x - W1 : x; x0 = clip(x0, 4, Math.max(4, w - W1 - 4)); y = clip(y, z * .7 + (L.length - 1) * lh / 2, h - z * .7 - (L.length - 1) * lh / 2);
      lab.push([str, x0, x0 + W1, y, L.length * lh / 2]); const F0 = cx.font; txt.push(() => { cx.font = F0; cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.globalAlpha = o.al ?? 1; L.forEach((t, i) => { const tw = cx.measureText(t).width, tx = x0 + (al === 'c' ? (W1 - tw) / 2 : al === 'r' ? W1 - tw : 0), ty = y + (i - (L.length - 1) / 2) * lh; if (!o.flat) { cx.strokeStyle = css('paper'); cx.lineWidth = 6; cx.lineJoin = 'round'; cx.strokeText(t, tx, ty); } cx.fillStyle = css(o.c || 'ink'); cx.fillText(t, tx, ty); }); cx.globalAlpha = 1; }); return W1;
    },
    /* Волна из точки в точку: сила, частота, фаза */
    wv(x0, y0, x1, y1, amp, n = 6, ph = 0, env = 1) { const D = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / D, ny = (x1 - x0) / D, K = Math.max(24, Math.min(320, Math.round(D / 2.4))); return Array.from({ length: K + 1 }, (_, i) => { const u = i / K, e = env === 1 ? soft(u / .12) * soft((1 - u) / .12) : typeof env === 'function' ? env(u) : 1, q = amp * e * sin(u * n * TAU + ph); return [mixn(x0, x1, u) + nx * q, mixn(y0, y1, u) + ny * q]; }); },
    /* Состояние той же формы, что и во всех историях */
    st(name, x0, x1, y, amp) { return Array.from({ length: 121 }, (_, i) => { const [x, q] = at(name, i / 120, (x1 - x0) < 130); return [mixn(x0, x1, x), y + (q - .5) * 2 * amp]; }); },
    bz(x0, y0, x1, y1, x2, y2, x3, y3) { return Array.from({ length: 49 }, (_, i) => { const u = i / 48, v = 1 - u; return [v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]; }); },
    on(P, u) { u = clip(u) * (P.length - 1); const i = Math.min(P.length - 2, Math.floor(u)), f = u - i; return [mixn(P[i][0], P[i + 1][0], f), mixn(P[i][1], P[i + 1][1], f)]; },
    cut: (P, a, b) => P.slice(Math.floor(clip(a) * (P.length - 1)), Math.ceil(clip(b) * (P.length - 1)) + 1),
    /* Клубок: k от 0 (ровная петля) до 1 (узел) */
    K(x, y, r, k, c = 'hot', lw = 4, al = 1, tt = 0) { const n = Math.round(260 * (.5 + k)), P = []; for (let i = 0; i <= n; i++) { const u = i / n * TAU * (1 + k * 6); const q = r * (1 - k * .42 * (.5 + .5 * sin(u * 1.37 + tt))); P.push([x + q * cos(u + .5 * k * sin(u * .43 + tt * .6)), y + q * sin(u * (1 + k * .13) + k * 1.2 * sin(u * .31))]); } d.L(P, c, lw, al); },
    A(x0, y0, x1, y1, c = 'ink', lw = 4, al = 1) { const a = Math.atan2(y1 - y0, x1 - x0), q = lw * 2.4 + 4; d.L([[x0, y0], [x1, y1]], c, lw, al); d.L([[x1 - q * cos(a - .55), y1 - q * sin(a - .55)], [x1, y1], [x1 - q * cos(a + .55), y1 - q * sin(a + .55)]], c, lw, al); },
    /* Лицо одной линией. Только там, где чувство узнают по лицу */
    face(x, y, r, o, c = 'ink', al = 1) { d.O(x, y, r, c, 3.4, al); const e = r * .34, m = r * (o.w || .42); for (const q of [-1, 1]) { o.shut ? d.L([[x + q * e - r * .12, y - r * .12], [x + q * e + r * .12, y - r * .12]], c, 3.4, al) : d.D(x + q * e, y - r * .12, r * .075, c, al); const b = (o.brow || 0) * r * .16; d.L([[x + q * (e + r * .17), y - r * .4 - (o.brow || 0) * r * .06 + (o.one && q > 0 ? -r * .12 : 0)], [x + q * (e - r * .17), y - r * .4 + b + (o.one && q > 0 ? -r * .12 : 0)]], c, 3.4, al); } d.L(Array.from({ length: 21 }, (_, i) => { const u = i / 10 - 1; return [x + u * m, y + r * .42 + (o.mouth || 0) * r * .26 * (u * u - .5) * -1 * (o.one ? (u + 1) * .6 : 1) + (o.wob ? sin(u * 9) * r * .05 : 0)]; }), c, 3.8, al); }
  };
  const size = () => { w = cv.clientWidth; h = cv.clientHeight; const q = Math.min(2.5, devicePixelRatio || 1); cv.width = w * q; cv.height = h * q; d.w = w; d.h = h; d.sm = w < 480; d.z = root.classList.contains('easy') ? (d.sm ? 16 : 19) : d.sm ? 15 : 17.5; };
  let txt = [];
  const paint = () => { if (!w) return; const q = cv.width / w; cx.setTransform(q, 0, 0, q, 0, 0); cx.clearRect(0, 0, w, h); cx.lineCap = cx.lineJoin = 'round'; lab = []; txt = []; F.draw(d, s); txt.forEach(f => f()); };
  const settle = () => { s.x = s.v; s.m = s.n; s.pk = s.pk.map((_, i) => +(i === s.p)); s.o = [...s.on]; s.k = 99; s.t = 1.3; for (let i = 0; i < 90; i++) F.tick?.(s, .05, d); };
  const step = dt => { const e = 1 - Math.exp(-dt * 7); s.t += dt; s.k += dt; s.x += (s.v - s.x) * (s.drag ? 1 - Math.exp(-dt * 30) : e); s.m += (s.n - s.m) * e; s.pk = s.pk.map((x, i) => x + (+(i === s.p) - x) * e); s.o = s.o.map((x, i) => x + (s.on[i] - x) * e); F.tick?.(s, dt, d); };
  const loop = n => { raf = 0; if (!vis || !el.isConnected) return; const dt = clip((n - last) / 1000 || .016, 0, .05); last = n; if (!(frame++ % 40)) read(); step(dt); if (frame % 10 === 5) say(); paint(); raf = requestAnimationFrame(loop); };
  const run = () => { if (calm) { read(); settle(); say(); paint(); } else if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const say = () => { const f = F.say, t = typeof f === 'function' ? f(s) : f[F.p ? s.p : F.r ? Math.min(f.length - 1, Math.floor(s.v * f.length)) : Math.min(s.n, f.length - 1)]; if (t !== was) { was = t; sy.innerHTML = g(t); } };
  const one = F.b && F.max && F.b.length === 1 && !F.act, all = (F.p?.length || 0) + (F.tg?.length || 0) + (F.r ? 3 : 0) + (F.b ? one ? F.max : F.b.length : 0), got = new Set(F.p ? ['p0'] : []), ring = $('.hn', el);
  const saw = k => { got.add(k); if (!ring) return; const q = Math.min(1, got.size / Math.max(1, all)); ring.style.setProperty('--e', q); if (q >= 1 && !ring.classList.contains('all')) { ring.classList.add('all'); (S.sn ||= {})[el.dataset.a] = 1; save(); el.closest('.idea')?.classList.add('did'); } };
  const third = () => 'r' + Math.min(2, Math.floor(s.v * 3)), slide = v => { s.v = clip(v); if (F.r) saw(third()); if (rg) rg.value = s.v * 100; say(); run(); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset; el.classList.add('used'); if (D.p || D.tg || D.b) saw(D.p ? 'p' + D.p : D.tg ? 't' + D.tg : one ? 'b' + Math.min(F.max, s.n + 1) : 'b' + D.b);
    if (D.p) { s.p = +D.p; s.k = 0; $$('[data-p]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); F.act?.(s, 'p', s.p); }
    if (D.tg) { const i = +D.tg; s.on[i] = +!s.on[i]; s.hit = i; s.k = 0; b.setAttribute('aria-pressed', !!s.on[i]); F.act?.(s, 'tg', i); }
    if (D.b) { const i = +D.b; s.hit = i; s.k = 0; if (F.act) F.act(s, 'b', i); else s.n = F.max && s.n >= F.max ? 0 : s.n + 1; if (F.max && F.b.length === 1) b.textContent = g(s.n >= F.max ? 'Ещё раз сначала' : F.b[0]); }
    if (rg) rg.value = s.v * 100; say(); run(); });
  ['pointerdown', 'pointerup', 'pointercancel', 'blur'].forEach((k, i) => rg?.addEventListener(k, () => { s.drag = !i; }));
  rg?.addEventListener('input', () => { el.classList.add('used'); s.v = rg.value / 100; saw(third()); say(); run(); });
  /* По самой картинке тоже можно вести пальцем */
  if (F.own) F.own(el, cv, s, run, say); else if (F.r || F.xy) { let dn = false; const mv = e => { const r = cv.getBoundingClientRect(), x = clip((e.clientX - r.left) / r.width), y = clip((e.clientY - r.top) / r.height); if (F.xy) { F.xy(s, x, y); if (F.p) saw('p' + s.p); $$('[data-p]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === s.p)); say(); run(); } else slide(clip((e.clientX - r.left - 15) / (r.width - 30))); };
    cv.style.cursor = 'grab'; cv.addEventListener('pointerdown', e => { dn = s.drag = true; cv.setPointerCapture?.(e.pointerId); mv(e); }); cv.addEventListener('pointermove', e => dn && mv(e)); ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { dn = s.drag = false; })); }
  else if (F.p && $('[data-p]', el)) { let dn = false, w0 = -1; const mv = e => { const r = cv.getBoundingClientRect(), i = Math.min(F.p.length - 1, Math.floor(clip((e.clientX - r.left) / r.width) * F.p.length)); if (i !== w0) { w0 = i; if (i !== s.p) $(`[data-p="${i}"]`, el)?.click(); } }; cv.style.cursor = 'grab'; cv.addEventListener('pointerdown', e => { dn = true; w0 = -1; cv.setPointerCapture?.(e.pointerId); mv(e); }); cv.addEventListener('pointermove', e => dn && mv(e)); ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { dn = false; })); }
  else if (F.b && $('[data-b]', el)) { cv.style.cursor = 'pointer'; cv.addEventListener('click', () => $('[data-b]', el)?.click()); }
  else if (F.tg && $('[data-tg]', el)) { cv.style.cursor = 'pointer'; /* Нажала на слово в картинке, сработала его кнопка. Мимо слова: следующая по очереди. Все сразу никогда */
    cv.addEventListener('click', e => { const q = cv.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top, hit = lab.filter(l => x > l[1] - 14 && x < l[2] + 14 && Math.abs(y - l[3]) < l[4] + 10).sort((a, b) => Math.abs(y - a[3]) - Math.abs(y - b[3])).map(l => F.tg.findIndex(t => plain(g(t)).toLowerCase().slice(0, 5) === l[0].toLowerCase().slice(0, 5))).find(i => i >= 0), n = s.on.indexOf(0), i = hit ?? (n >= 0 ? n : Math.max(0, s.hit)); $(`[data-tg="${i}"]`, el)?.click(); }); }
  was = null; read(); say();
  new ResizeObserver(() => { size(); read(); if (calm) settle(); paint(); }).observe(cv);
  const io = new IntersectionObserver(E => { vis = E.some(x => x.isIntersecting); if (vis && !el.seen) { el.seen = 1; if (!calm) s.k = 0; } if (!el.isConnected) return io.disconnect(); run(); }); io.observe(cv);
  document.fonts?.ready.then(() => paint()); el.see = { s, F, step, settle, paint, slide, say, run };
};
