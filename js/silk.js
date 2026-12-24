/* ---------- Карта из ниток ----------
   У каждой темы своя шёлковая нитка, она отходит от чёрной нитки жизни и собирает свои места, как бусины.
   В «Моё» нитка отвечает тебе: где тяжело, она затянута в узел, где хорошо, лежит ровным мотком. */
const STR = {
  me: ['brain', 'thoughts', 'adhd', 'self', 'childhood', 'esteem', 'perf', 'sib', 'leave', 'solo'],
  feel: [[416, 350, 1], 'food', 'shadow', 'anger', 'body', 'panic', [422, 54], [494, 50], 'trauma', 'depr', 'joy', 'alco', 'phone', [620, 350, 1]],
  work: [[740, 351, 1], 'move', 'money', 'job', 'borders', 'burn', [822, 58], [894, 60], 'proc', 'debt', [930, 268], [862, 347, 1]],
  near: [[740, 351, 1], 'inlaw', 'kids', 'birth', 'nokid', 'old', 'nest', [694, 752], [600, 764], 'forg', 'lonely', 'friend', 'talk', 'us', 'man', 'woman', [476, 414], 'date', 'love', 'jeal', 'sex', 'cheat', 'break', 'abuse'],
  turn: ['future', 'bore', 'meno', 'grief', 'methods', 'live', 'ill', 'age', 'future']
};
const Silk = cv => {
  const c = cv.getContext('2d'); let L = [], K = [], own = 0, ownT = 0, al = {}, alT = {};
  /* Плавная кривая через точки, шаг около четырёх единиц карты */
  const curve = P => { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], d = P[i + 1], e = P[i + 2] || d, n = Math.max(3, Math.round(Math.hypot(d[0] - b[0], d[1] - b[1]) / 4)), m = .62; for (let j = 0; j < n; j++) { const u = j / n, v = u * u, w = v * u, q = z => (2 * w - 3 * v + 1) * b[z] + (w - 2 * v + u) * (d[z] - a[z]) * m + (-2 * w + 3 * v) * d[z] + (w - v) * (e[z] - b[z]) * m; O.push([q(0), q(1)]); } } O.push(P[P.length - 1]); let s = 0; return O.map((p, i) => { const a = O[Math.max(0, i - 1)], b = O[Math.min(O.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += Math.hypot(p[0] - O[i - 1][0], p[1] - O[i - 1][1]); return [p[0], p[1], -(b[1] - a[1]) / h, (b[0] - a[0]) / h, s]; }); };
  const mix = (a, b, k) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join()})`;
  /* Узел: петля идёт сама через себя. Моток: ровные витки */
  const KN = Array.from({ length: 121 }, (_, i) => { const t = i / 120 * TAU; return [sin(3 * t + .5) * (.82 + .18 * cos(t)), sin(4 * t) * (.8 + .2 * sin(2 * t))]; }), CO = Array.from({ length: 121 }, (_, i) => { const t = i / 120, a = t * TAU * 3.25 + 2.2, r = .5 + .5 * t; return [cos(a) * r, sin(a) * r]; });
  const near1 = (a, b, e = .004) => Math.abs(a - b) > e;
  return {
    /* P: места, f: перенос точки края на экранную раскладку (null, если такой точки здесь нет), C: цвета */
    set(P, f, C, keys) { L = Object.entries(STR).map(([r, A]) => ({ r, c: C[r], p: curve(A.map(q => Array.isArray(q) ? f(r, q) : P[q]).filter(Boolean)) })); const o = Object.fromEntries(K.map(q => [q.k, q.v])); K = keys.map((k, i) => ({ k, p: P[k], v: o[k] || 0, t: 0, i })); },
    /* v: место -> -1 узел … 1 моток; a: насколько видна нитка каждой темы */
    aim(v, a, o) { K.forEach(q => q.t = v[q.k] || 0); alT = a; ownT = +o; },
    step() { let go = false; const e = (a, b) => near1(a, b) ? (go = true, a + (b - a) * .1) : b; K.forEach(q => q.v = e(q.v, q.t)); own = e(own, ownT); L.forEach(q => al[q.r] = e(al[q.r] ?? 1, alT[q.r] ?? 1)); return go; },
    done() { K.forEach(q => q.v = q.t); own = ownT; L.forEach(q => al[q.r] = alT[q.r] ?? 1); },
    draw(w, h, { k, x, y }, C) {
      const d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; const T = clip(5.4 * k ** .75, 3.2, 11);
      const line = (p, o, dx, dy, lw, st, a) => { c.beginPath(); p.forEach((q, i) => { const v = o ? o(q) : 0, X = q[0] * k + x + q[2] * v + dx, Y = q[1] * k + y + q[3] * v + dy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.lineWidth = lw; c.strokeStyle = st; c.globalAlpha = a; c.stroke(); };
      L.forEach(q => { const A = al[q.r] ?? 1, f = .18 + own * .34, B = Math.max(.14, A), ph = i => s => T * .3 * sin(s[4] / 5.2 + i * TAU / 3); line(q.p, 0, 1.5, T * 1.25, T * 2.4, 'rgb(19,33,31)', .022 * B); line(q.p, 0, 1, T * .8, T * 1.3, 'rgb(19,33,31)', .05 * B); line(q.p, 0, 0, 0, T, mix(q.c, C.p, f + .3), B); [0, 1, 2].forEach(i => line(q.p, ph(i), 0, 0, T * .27, mix(q.c, C.p, f + (i - 1) * .16), B * .95)); line(q.p, 0, -T * .12, -T * .2, T * .16, '#fff', (.5 - own * .35) * B); });
      K.forEach(q => { const v = q.v, m = Math.abs(v); if (m < .03) return; const S0 = v < 0 ? KN : CO, R = (v < 0 ? 13 + 9 * m : 8 + 7 * m) * Math.max(.8, k ** .7), X = q.p[0] * k + x, Y = q.p[1] * k + y, n = Math.max(2, Math.round(clip(m * 2.6) * 120)), a = q.i * 1.7, o = cos(a), s = sin(a), t = clip(2.7 * k ** .6, 2, 4.6), col = v < 0 ? C.hot : C.good, P = S0.slice(0, n + 1).map(([u, z]) => [X + (u * o - z * s) * R, Y + (u * s + z * o) * R]);
        const go = (lw, st, al2, dx = 0, dy = 0) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)); c.lineWidth = lw; c.strokeStyle = st; c.globalAlpha = al2; c.stroke(); };
        c.globalAlpha = .92; c.fillStyle = mix(C.p, C.p, 0); c.beginPath(); c.arc(X, Y, R * .95, 0, TAU); c.fill(); go(t * 1.8, 'rgb(19,33,31)', .07, 1, t); for (let i = 0; i < P.length - 1; i += 6) { c.beginPath(); P.slice(i, i + 8).forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.globalAlpha = 1; c.lineCap = 'butt'; c.lineWidth = t + 2; c.strokeStyle = mix(C.p, C.p, 0); c.stroke(); c.lineCap = 'round'; c.lineWidth = t; c.strokeStyle = mix(col, C.p, .12); c.stroke(); } go(t * .22, '#fff', .5, -t * .15, -t * .15); });
      c.globalAlpha = 1;
    }
  };
};
