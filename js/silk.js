/* ---------- Карта из ниток ----------
   У каждой темы своя шёлковая нитка, она отходит от чёрной нитки жизни и собирает свои места, как бусины.
   Состояние видно по самой нитке. Баланс: дышит. Перегруз: натянулась, покраснела, по ней идёт рябь.
   Дефицит: потускнела и провисла вместе с местами. Диссоциация: бледный пунктир, который отошёл от нитки жизни.
   Отключённое место: нитка порвана, соседи просели. */
const STR = {
  me: ['brain', 'thoughts', 'adhd', 'self', 'childhood', 'play', 'sib', 'solo', 'split', 'genes', [112, 704], 'school', 'teen', 'leave', 'perf', 'esteem'],
  feel: [[416, 350, 1, 410], 'food', 'shadow', 'anger', 'body', 'panic', [462, 46], 'trauma', 'depr', 'joy', 'alco', 'phone', 'sleep', [620, 350, 1, 630]],
  near: [[740, 351, 1, 736], 'home', 'inlaw', 'kids', 'birth', 'nokid', 'old', 'nest', [694, 752], [600, 764], 'forg', 'lonely', 'friend', 'talk', 'us', 'man', 'woman', [476, 414], 'date', 'love', 'jeal', 'sex', 'cheat', 'break', 'abuse'],
  work: [[740, 351, 1, 736], 'move', 'money', 'job', 'borders', 'burn', [856, 50, 0, 846], 'proc', 'debt', 'flow', [930, 290, 0, 896], [862, 347, 1, 846]],
  turn: ['future', 'bore', 'meno', 'grief', 'methods', 'live', 'ill', 'age', 'future', 'again', 'pens', 'later', 'grand', [1064, 104]]
};
/* Куда нитка отходит от нитки жизни, когда связь потеряна */
const STV = { me: [-13, -7], feel: [0, -17], near: [0, 19], work: [5, -17], turn: [8, 18] };
const Silk = cv => {
  const c = cv.getContext('2d'); let L = [], K = [], own = 0, ownT = 0, al = {}, alT = {}, N = {}, Z = { x: [0, 0, 0, 0, 0], K: [0, 0, 0, 0, 0] };
  /* Плавная кривая через точки. У каждой точки: место, нормаль, длина, номер отрезка, доля отрезка и точка на туго натянутой нитке */
  const curve = P => { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], d = P[i + 1], e = P[i + 2] || d, sg = Math.hypot(d[0] - b[0], d[1] - b[1]), n = Math.max(3, Math.round(sg / 5)), ml = (p, q) => { const h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return Math.min(.8, sg * 1.05 / h); }, m0 = ml(a, d), m1 = ml(b, e); for (let j = 0; j < n; j++) { const u = j / n, v = u * u, w = v * u, q = z => (2 * w - 3 * v + 1) * b[z] + (w - 2 * v + u) * (d[z] - a[z]) * m0 + (-2 * w + 3 * v) * d[z] + (w - v) * (e[z] - b[z]) * m1; O.push([q(0), q(1), i, u, mixn(b[0], d[0], u), mixn(b[1], d[1], u)]); } } const z = P[P.length - 1]; O.push([z[0], z[1], P.length - 2, 1, z[0], z[1]]);
    let s = 0; return O.map((p, i) => { const a = O[Math.max(0, i - 1)], b = O[Math.min(O.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += Math.hypot(p[0] - O[i - 1][0], p[1] - O[i - 1][1]); return { x: p[0], y: p[1], nx: -(b[1] - a[1]) / h, ny: (b[0] - a[0]) / h, s, i: p[2], u: p[3], w: 4 * p[3] * (1 - p[3]), z: p[3] * p[3] * (3 - 2 * p[3]), tx: p[4], ty: p[5] }; }); };
  const mx = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), css = a => `rgb(${a.map(Math.round).join()})`;
  /* Узел: петля идёт сама через себя. Моток: ровные витки */
  const KN = Array.from({ length: 121 }, (_, i) => { const t = i / 120 * TAU; return [sin(3 * t + .5) * (.82 + .18 * cos(t)), sin(4 * t) * (.8 + .2 * sin(2 * t))]; }), CO = Array.from({ length: 121 }, (_, i) => { const t = i / 120, a = t * TAU * 3.25 + 2.2, r = .5 + .5 * t; return [cos(a) * r, sin(a) * r]; });
  /* Сдвиг места: провисает, поджимается или отходит вместе со своей ниткой */
  const move = (q, n) => { const x = n.x1 ?? Z.x[q.i], ov = clip(x), of = clip(-x), lk = clip(Math.max(Z.K[q.i], n.k1 || 0)), v = STV[q.r]; if (n.att) return [v[0] * of, v[1] * of]; return [v[0] * of + (q.cx - n.x) * .055 * ov + lk * n.w * 5 * (n.i % 2 ? 1 : -1), v[1] * of + (q.cy - n.y) * .055 * ov + lk * n.w * 19 + (n.d || 0) * 15 + (n.c || 0) * 5]; };
  const e1 = (a, b, k) => Math.abs(a - b) > .004 ? a + (b - a) * k : b;
  return {
    /* P: места, f: перенос точки края на экранную раскладку (null, если такой точки здесь нет), C: цвета */
    set(P, f, C, keys, S1 = STR) {
      const o = Object.fromEntries(K.map(q => [q.k, q.v])), old = N; N = {}; L = Object.entries(S1).map(([r, A], i) => { const E = A.map(q => { const a = Array.isArray(q), p = a ? f(r, q) : P[q]; return p && { k: a ? '' : q, x: p[0], y: p[1], att: a && q[2] ? 1 : 0 }; }).filter(Boolean), at = E.filter(q => q.att || q.k === 'childhood' || q.k === 'future'), q = { r, i, c: C[r], E, p: curve(E.map(q => [q.x, q.y])), cx: E.reduce((s, q) => s + q.x, 0) / E.length, cy: E.reduce((s, q) => s + q.y, 0) / E.length };
        const z = at.length ? at : [E[0]]; E.forEach((n, j) => { n.i = j; n.w = .3 + .7 * clip(Math.min(...z.map(a => Math.hypot(a.x - n.x, a.y - n.y))) / 230); n.d = n.dt = n.c = n.ct = 0; if (n.k) { if (N[n.k]) { E[j] = N[n.k]; return; } if (old[n.k]) ['d', 'dt', 'c', 'ct', 'x1', 'k1', 'xt', 'kt'].forEach(h => n[h] = old[n.k][h]); N[n.k] = n; n.q = q; } });
        const sa = q.p.filter(p => (p.u === 0 || p.u === 1) && z.some(a => Math.hypot(a.x - p.x, a.y - p.y) < 1)).map(p => p.s); q.p.forEach(p => p.a = Math.min(...sa.map(s => Math.abs(s - p.s)))); q.S0 = E.map((_, j) => q.p.find(p => p.i === j)?.s ?? q.p[q.p.length - 1].s); q.p.forEach(p => { p.l = p.s - q.S0[p.i]; p.r = (q.S0[p.i + 1] ?? q.p[q.p.length - 1].s) - p.s; }); return q; });
      K = keys.map((k, i) => ({ k, v: o[k] || 0, t: 0, i })); },
    /* v: место -> -1 узел … 1 моток; a: насколько видна нитка каждой темы; s: своё состояние места; cut, dep: отключено и просело */
    aim(v, a, o, s = {}, cut = new Set(), dep = {}) { K.forEach(q => q.t = v[q.k] || 0); alT = a; ownT = +o; Object.values(N).forEach(n => { n.ct = +cut.has(n.k); n.dt = clip(dep[n.k] || 0, 0, 2); const q = s[n.k]; n.xt = q === 'over' ? .9 : q === 'off' ? -.9 : q ? 0 : null; n.kt = q === 'low' ? 1 : 0; }); },
    step(k, now) { let go = false; Z = now; const e = (a, b) => { const v = e1(a, b, k); if (v !== a) go = true; return v; }; K.forEach(q => q.v = e(q.v, q.t)); own = e(own, ownT); L.forEach(q => al[q.r] = e(al[q.r] ?? 1, alT[q.r] ?? 1)); Object.values(N).forEach(n => { n.d = e(n.d, n.dt); n.c = e(n.c, n.ct); n.k1 = e(n.k1 || 0, n.kt || 0); if (n.xt == null) { if (n.x1 != null) { n.x1 = e(n.x1, Z.x[n.q.i]); if (Math.abs(n.x1 - Z.x[n.q.i]) < .01) n.x1 = null; } } else n.x1 = e(n.x1 ?? Z.x[n.q.i], n.xt); }); return go; },
    lines: () => L.map(q => q.p),
    pos(k) { const n = N[k]; if (!n) return null; const d = move(n.q, n); return [n.x + d[0], n.y + d[1]]; },
    draw(w, h, { k, x, y }, C, t = 0) {
      const d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineJoin = 'round'; const T0 = clip(3.9 * k ** .9, 2.3, 10.5), sd = clip((T0 - 2.9) / 2.6), sg = [19, 33, 31];
      L.forEach(q => {
        const A = clip(al[q.r] ?? 1, .12, 1), X0 = Z.x[q.i], K0 = Z.K[q.i], M = q.E.map(n => move(q, n)), V = q.E.map(n => ({ x: n.x1 ?? X0, K: clip(Math.max(K0, n.k1 || 0) + (n.d || 0) * .55), c: n.c || 0 })), n = q.p.length, X = new Float32Array(n), Y = new Float32Array(n), hid = new Uint8Array(n);
        /* Где сейчас каждая точка нитки */
        for (let i = 0; i < n; i++) { const p = q.p[i], a = V[p.i], b = V[p.i + 1], xv = mixn(a.x, b.x, p.z), ov = clip(xv), of = clip(-xv), lk = mixn(a.K, b.K, p.z), m = M[p.i], z = M[p.i + 1], tg = .82 * ov, len = p.l + p.r, ca = a.c * clip(1 - p.l / 46), cb = b.c * clip(1 - p.r / 46);
          const br = t ? (1 - ov) * (1 - of * .8) * (1 - lk * .5) * 2.5 * p.w * sin(t * .95 + p.s / 74 + q.i * 1.3) + ov * 2 * Math.min(1, p.w * 2.2) * sin(p.s / 6.4 - t * 11) : ov * 1.4 * p.w * sin(p.s / 6.4);
          const px = mixn(p.x, p.tx, tg) + mixn(m[0], z[0], p.z) + p.nx * br, py = mixn(p.y, p.ty, tg) + mixn(m[1], z[1], p.z) + p.ny * br + lk * p.w * Math.min(24, len * .2) + (ca * ca + cb * cb) * 15; X[i] = px * k + x; Y[i] = py * k + y; hid[i] = (of > .02 && p.a < 34 * of) || p.l < 15 * a.c || p.r < 15 * b.c ? 1 : 0; }
        const line = (i0, i1, off, dx, dy, lw, st, a2, dash) => { let pen = 0; c.beginPath(); for (let i = i0; i <= i1; i++) { if (hid[i]) { pen = 0; continue; } const p = q.p[i], o = off ? off(p) : 0, u = X[i] + p.nx * o + dx, v = Y[i] + p.ny * o + dy; pen ? c.lineTo(u, v) : c.moveTo(u, v); pen = 1; } if (dash) { c.setLineDash(dash); c.lineDashOffset = -q.p[i0].s * k; c.lineCap = 'butt'; } else c.lineCap = 'round'; c.lineWidth = lw; c.strokeStyle = st; c.globalAlpha = a2; c.stroke(); if (dash) c.setLineDash([]); };
        const xm = V.reduce((s, v) => s + v.x, 0) / V.length, of0 = clip(-xm), sh = A * (1 - of0 * .8) * (1 - K0 * .4), end = n - 1; line(0, end, 0, 1.5, T0 * 1.25, T0 * 2.4, css(sg), .014 * sh); line(0, end, 0, 1, T0 * .8, T0 * 1.3, css(sg), (.02 + .03 * sd) * sh);
        if (of0 > .05) line(0, end, 0, 0, 0, T0 * 2.6, css(mx(q.c, C.cool || q.c, .6)), .09 * of0 * A);
        for (let s = 0, i = 0; s < q.E.length - 1; s++) { const i0 = i; while (i < n - 1 && q.p[i].i === s) i++; const a = V[s], b = V[s + 1], xv = (a.x + b.x) / 2, ov = clip(xv), of = clip(-xv), lk = (a.K + b.K) / 2, T = T0 * (1 - ov * .12 - of * .3 - lk * .16), f = .18 + own * .34; let cc = mx(q.c, C.hot, .9 * ov); cc = mx(cc, C.soft || sg, .5 * lk); cc = mx(cc, C.cool || q.c, .5 * of); const g1 = u => css(mx(cc, C.p, clip(1 - (1 - u) * A * (1 - .52 * of) * (1 - .34 * lk) * (1 + ov * .22), 0, .95))), ds = of > .04 ? [Math.max(3, T0 * (2.6 - of * .9)), T0 * 1.7 * of] : null, tw = 5.2 - ov * 1.6;
          line(i0, i, 0, 0, 0, T, g1(f + .3 * sd - .06 * (1 - sd)), 1, ds); if (sd > .03) for (let j = 0; j < 3; j++) line(i0, i, p => T * .3 * sin(p.s / tw + j * TAU / 3), 0, 0, T * .27, g1(f + (j - 1) * .16), .95 * sd * (1 - of * .6), ds); }
        line(0, end, 0, -T0 * .12, -T0 * .2, T0 * .16, '#fff', (.5 - own * .35) * sd * A * (1 - of0 * .7)); });
      K.forEach(q => { const v = q.v, m = Math.abs(v); if (m < .03) return; const p0 = this.pos(q.k), S0 = v < 0 ? KN : CO, R = (v < 0 ? 13 + 9 * m : 8 + 7 * m) * Math.max(.8, k ** .7), X = p0[0] * k + x, Y = p0[1] * k + y, n = Math.max(2, Math.round(clip(m * 2.6) * 120)), a = q.i * 1.7, o = cos(a), s = sin(a), t1 = clip(2.7 * k ** .6, 2, 4.6), col = v < 0 ? C.hot : C.good, P = S0.slice(0, n + 1).map(([u, z]) => [X + (u * o - z * s) * R, Y + (u * s + z * o) * R]);
        const go = (lw, st, al2, dx = 0, dy = 0) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)); c.lineWidth = lw; c.strokeStyle = st; c.globalAlpha = al2; c.stroke(); };
        c.lineCap = 'round'; c.globalAlpha = .92; c.fillStyle = css(C.p); c.beginPath(); c.arc(X, Y, R * .95, 0, TAU); c.fill(); go(t1 * 1.8, css(sg), .07, 1, t1); for (let i = 0; i < P.length - 1; i += 6) { c.beginPath(); P.slice(i, i + 8).forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.globalAlpha = 1; c.lineCap = 'butt'; c.lineWidth = t1 + 2; c.strokeStyle = css(C.p); c.stroke(); c.lineCap = 'round'; c.lineWidth = t1; c.strokeStyle = css(mx(col, C.p, .12)); c.stroke(); } go(t1 * .22, '#fff', .5, -t1 * .15, -t1 * .15); });
      c.globalAlpha = 1;
    }
  };
};
