/* ---------- Ситуации с развилкой: в каждой теме, на главной и на странице «Ситуации» ---------- */
let LALL = null, wantLife = null;
const BADST = ['fear', 'anger', 'sad', 'off', 'loop', 'build'];
/* Чувство ситуации: последнее тяжёлое состояние перед развилкой, а если его нет, то первое на старом пути */
const lifeAll = () => LALL ||= TORD.flatMap(t => LIFE[t].map(([a, n, f, y, p, o = {}], i) => { if (typeof f === 'string') { const [d, j] = f.split(':'); f = TL[d][+j]; } return { t, i, a, n, f, y, p, ...o, s: [...f[0]].reverse().concat(f[2]).map(m => m[2]).find(x => BADST.includes(x)) || 'loop' }; }));
const CAR = { jeal: 'pair', cheat: 'pair', break: 'pair', sex: 'pair', abuse: 'pair', inlaw: 'fam', grief: 'fam', kids: 'kids', birth: 'kids', meno: 'body', food: 'body', age: 'body', lonely: 'ppl', friend: 'ppl', forg: 'ppl', proc: 'work', burn: 'work', job: 'work', move: 'work', date: 'pair', nokid: 'pair', old: 'fam', sib: 'fam', solo: 'fam', leave: 'fam', nest: 'kids', panic: 'body', ill: 'body', debt: 'work', later: 'ppl', pens: 'work', grand: 'fam', genes: 'fam', play: 'kids', school: 'ppl', split: 'fam', teen: 'kids', sleep: 'body', flow: 'work', home: 'fam', again: 'work' };
const caseArea = c => CAR[c.k] || 'self';
const VOICE2 = { woman: '[[|Здесь говорит она. Так слышно, что у неё внутри.]]', man: '[[Здесь говорит он. Так слышно, что у него внутри.|]]' };
const lifeSection = id => `<section class="band" id="tp-life"><div class="in"><h2 tabindex="-1">Как это бывает в жизни</h2><p class="mw">${LIFE[id].length} ситуаций. Выбери похожую, дойди до развилки и посмотри, куда ведёт каждый путь. ${VOICE2[id] || ''}</p>${w('life', id)}</div></section>`;

W.life = (el, a) => {
  const all = a === 'all', IT = all ? lifeAll() : lifeAll().filter(x => x.t === a), LIM = all ? 7 : 99, wide = () => el.clientWidth >= 860; let ar = all ? (S.lar ?? 'pair') : '', fe = '', cur = null, more = false;
  const fit = x => (!ar || x.a === ar) && (!fe || x.s === fe), cnt = (k, v) => IT.filter(x => (k === 'a' ? x.a === v && (!fe || x.s === fe) : x.s === v && (!ar || x.a === ar))).length;
  const get = () => { const L = IT.filter(fit); return fe ? L : L.sort((a, b) => BADST.indexOf(a.s) - BADST.indexOf(b.s) || IT.indexOf(a) - IT.indexOf(b)); };
  el.innerHTML = g(`${all ? `<div class="lff"><div role="group" aria-label="Где это"><b>Где это</b><div class="chips">${[['', 'Везде'], ...Object.entries(AREA)].map(([k, t]) => `<button type="button" class="chip" data-ar="${k}">${t}</button>`).join('')}</div></div><div role="group" aria-label="Что внутри"><b>Что внутри</b><div class="chips lfs">${BADST.map(k => `<button type="button" class="chip" data-fe="${k}">${glyph(k, 50, 22)}<span>${ST[k]}</span></button>`).join('')}<button type="button" class="chip" data-any>Не знаю, покажи любую</button></div></div></div>` : ''}<div class="lf"><div class="lfl"></div><div class="lfr"></div></div><p class="sr" aria-live="polite"></p>`);
  const box = $('.lfl', el), side = $('.lfr', el), pan = document.createElement('div'); pan.className = 'lfp';
  const btn = x => $$('.lfb', box).find(b => b.dataset.k === `${x.t}:${x.i}`);
  const place = () => { if (!cur) return pan.remove(); const b = btn(cur), W1 = wide(); el.classList.toggle('one', !W1); if (W1) { if (pan.parentNode !== side) side.append(pan); } else if (b && b.nextElementSibling !== pan) b.after(pan); };
  const show = (x, foc) => {
    cur = x; $$('.lfb', box).forEach(b => { const on = x && b.dataset.k === `${x.t}:${x.i}`; b.setAttribute('aria-expanded', !!on); b.classList.toggle('on', !!on); }); if (!x) return place();
    const L = get(), nx = L[(L.indexOf(x) + 1) % L.length], P1 = ideaOf(x.p).p.h.replace(/[.?!]$/, ''), C1 = x.cs && caseOf(x.cs);
    pan.innerHTML = g(`<p class="lfa">${AREA[x.a]}${all ? ` · ${TOPIC[x.t].s}` : ''}</p><h3 tabindex="-1">${x.n}</h3>${moments(x.f)}<p class="lfw">Выбери любую дорогу, даже плохую. Дальше откроется, что под ней.</p><div class="lfy"><h4>Почему так</h4><p>${x.y}</p>${w('doll', `${x.t}:${x.i}`)}</div>${nx && nx !== x ? `<button type="button" class="lfn" data-nx="${nx.t}:${nx.i}"><small>Следующая</small><b>${nx.n}</b></button>` : ''}`);
    place(); $$('.mo', pan).forEach(m => W.mo(m)); W.doll($('[data-w=doll]', pan), `${x.t}:${x.i}`); if (foc) { const b = btn(x); $('h3', pan).focus({ preventScroll: true }); const y = (wide() ? el.querySelector('.lf') : b || pan).getBoundingClientRect().top; if (y < 70 || y > innerHeight * .6) scrollTo({ top: scrollY + y - 130, behavior: calm ? 'auto' : 'smooth' }); }
  };
  const list = pick => {
    const L = get(), cut = more ? L.length : LIM, V = L.slice(0, cut), cs = all && ar ? CASES.filter(c => caseArea(c) === ar) : [];
    pan.remove(); box.innerHTML = g((V.length ? V.map((x, i) => `${!fe && x.s !== V[i - 1]?.s ? `<h4 class="lfg">${ST[x.s]}</h4>` : ''}<button type="button" class="lfb k${kind(x.s)}" data-k="${x.t}:${x.i}" aria-expanded="false">${glyph(x.s, 44, 22)}<span>${x.n}</span><em>${pips(`${x.t}:${x.i}`)}</em></button>`).join('') : '<p class="mw">Здесь пока пусто. Сними один из фильтров.</p>') + (L.length > cut ? `<button type="button" class="chip more mt" data-more>Ещё ${L.length - cut}</button>` : '') + (cs.length ? `<div class="lfc"><h4>Подробно по этой теме</h4><div class="chips">${cs.map(c => `<a class="chip" href="#c-${c.k}">${c.n}</a>`).join('')}</div></div>` : ''));
    $$('[data-ar]', el).forEach(b => { const n = b.dataset.ar ? cnt('a', b.dataset.ar) : IT.filter(x => !fe || x.s === fe).length; b.setAttribute('aria-pressed', b.dataset.ar === ar); b.disabled = !n; b.dataset.n = n; }); $$('[data-fe]', el).forEach(b => { b.setAttribute('aria-pressed', b.dataset.fe === fe); b.disabled = !cnt('s', b.dataset.fe); });
    $('.sr', el).textContent = `Ситуаций: ${L.length}`; show(pick && L.includes(pick) ? pick : wide() ? V[0] : null);
  };
  const jump = (x, foc) => { if (all) { ar = x.a; fe = ''; more = IT.filter(fit).indexOf(x) >= LIM; } list(x); show(x, foc); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !el.contains(b)) return; const D = b.dataset;
    if ('ar' in D) { ar = D.ar; more = false; S.lar = ar; save(); if (fe && !cnt('s', fe)) fe = ''; list(); }
    else if ('fe' in D) { fe = fe === D.fe ? '' : D.fe; more = false; list(); }
    else if ('any' in D) { let x; do x = IT[Math.floor(Math.random() * IT.length)]; while (x === cur); jump(x, 1); }
    else if ('more' in D) { more = true; const k = $$('.lfb', box).length; list(cur); $$('.lfb', box)[k]?.focus(); }
    else if (D.k) { const x = IT.find(x => `${x.t}:${x.i}` === D.k); if (x === cur && !wide()) show(null); else show(x, 1); }
    else if (D.nx) { const x = IT.find(x => `${x.t}:${x.i}` === D.nx); if (!btn(x)) { more = true; list(x); } show(x, 1); } });
  el.addEventListener('depth', e => { const b = $$('.lfb', box).find(b => b.dataset.k === e.detail); if (b) $('em', b).innerHTML = pips(e.detail); });
  let w0 = 0; new ResizeObserver(() => { const k = wide() ? 1 : 2; if (w0 && k !== w0) { if (k === 1 && !cur) show(IT.filter(fit)[0]); else place(); } w0 = k; }).observe(el);
  const wl = wantLife && IT.find(x => `${x.t}:${x.i}` === wantLife); list(wl); if (wl && !all) { wantLife = null; setTimeout(() => $('#tp-life')?.scrollIntoView({ block: 'start' }), 30); }
};

/* ---------- Почему такой порядок: вынь этап и посмотри ---------- */
SEE.order = [{ h: .95, q: 'Вынь один этап из нитки', p: ['Всё на месте', ...STAGES.map(s => 'Без: ' + s.name.toLowerCase())],
  draw(d, s) { const { w, h } = d, y = h * .5, X = i => w * (.1 + i * .2), off = s.p - 1, k = off < 0 ? 0 : s.pk[s.p], P = Array.from({ length: 401 }, (_, i) => { const u = i / 400, x = u * w, z = off < 0 ? 0 : k * part(x, X(off) - w * .04, X(off) + w * .14), a = x / w * (d.sm ? 60 : 84); return [x + z * w * .035 * cos(a), y + sin(u * 9 - s.t * 1.3) * h * .035 * (1 - z) + z * h * .17 * sin(a)]; }); let c = off < 0 ? 401 : P.findIndex(p => p[0] > X(off)); d.L(P.slice(0, c + 1), 'good', 6); if (c < 401) d.L(P.slice(c), 'hot', 4.5);
    STAGES.forEach((q, i) => { const o = s.pk[i + 1], bad = off >= 0 && i > off; const yy = y; if (o < .5) d.D(X(i), yy, 13, bad ? 'hot' : 'ink'); else d.O(X(i), yy, 13 + o * 5, 'hot', 3.5, 1, 0, TAU, [4, 7]); d.T(q.name, X(i), i % 2 ? h * .88 : h * .12, { b: o > .5, c: o > .5 || bad ? 'hot' : 'ink', mw: w * (d.sm ? .36 : .22), z: d.sm ? 13.5 : d.z }); }); },
  say: ['Нитка идёт ровно, потому что каждый этап держит следующий.', '<b>Без опоры</b> детство трогать рано. Накроет, и вместо понимания будет второй удар.', '<b>Без «откуда это»</b> злость летит в тех, кто рядом, а не туда, где началось.', '<b>Без прожитого</b> «нет» выходит бумажным: сказать [[сказала|сказал]], а внутри всё кипит или пусто.', '<b>Без своей тени</b> раздаёшь другим то, что лежит у тебя: силу, наглость, лень.', '<b>Без последнего</b> всё понятно, а живёшь по-старому. Понимание само ничего не делает.'] }];

/* ---------- Дальше по нитке: у каждой страницы есть продолжение ---------- */
const stepCard = () => { const d = nowDay(); return !d ? ['Твой путь', 'Моя карта', '28 дней пройдено. Посмотри, что изменилось.', '#me'] : ['Твой путь', d.ch ? `День ${d.n}. ${d.ch.title}` : `День ${d.n}. Одно дело`, d.ch ? `${mins(d.ch)} минут: увидеть, понять, попробовать.` : d.t, d.ch ? '#' + d.ch.id : '#way']; };
const topicCard = (k, lab, why) => [lab, TOPIC[k].n, why || TOPIC[k].d, '#t-' + k];
const dayCard = k => { const D = TOPIC[k].i.filter(i => i[0] === 'd').map(i => i.split(':')[1]), id = D.sort((a, b) => D.filter(x => x === b).length - D.filter(x => x === a).length)[0], c = CH.find(c => c.id === id); return ['Прожить по шагам', `День ${dayOf(id)}. ${c.title}`, 'Та же тема, но с упражнениями по порядку.', '#' + id]; };
const sitCard = ['Узнать себя', 'Ситуации из жизни', `Больше ста. Выбираешь, где это и что внутри.`, '#cases'], labCard = ['Увидеть, что изменится', 'Практика в деле', 'Одна ситуация без практики и с ней, звено за звеном.', '#lab'], topCard = ['Понять глубже', 'Все темы', 'Четырнадцать тем с живыми схемами и балансом.', '#topics'];
const flowOf = id => {
  if (id.startsWith('t-')) { const k = id.slice(2), q = TORD.indexOf(k), L = TLINK.find(e => e[0] === k), nx = TORD[(q + 1) % TORD.length], far = L && L[1] !== nx ? L[1] : TORD[(q + 2) % TORD.length]; return [topicCard(nx, 'Следующая тема'), topicCard(far, 'К чему это ведёт', L && far === L[1] ? L[2] : ''), dayCard(k)]; }
  if (id.startsWith('c-')) { const c = caseOf(id.slice(2)), G = CASES.filter(x => x.g === c.g), nx = G[(G.indexOf(c) + 1) % G.length], i = c.to.map(x => x[0]).find(i => i[1] === ':'), k = i ? topicOfIdea(i) : 'self'; return [topicCard(k, 'Понять, откуда это'), nx !== c ? ['Рядом с этим', nx.n, nx.q, '#c-' + nx.k] : sitCard, stepCard()]; }
  return ({
    topics: () => [stepCard(), sitCard, ['Вдвоём', 'Она и он', 'Девять слоёв: как устроен каждый и где вы сходитесь.', '#us']],
    lab: () => [topCard, sitCard, stepCard()],
    cases: () => [labCard, stepCard(), ['Горит сейчас', 'Прямо сейчас', 'Четыре коротких шага на ближайшие двадцать минут.', '#now']],
    us: () => [topicCard('talk', 'Научиться говорить'), topicCard('love', 'Понять притяжение'), ['Прожить по шагам', `День ${dayOf('love')}. ${CH.find(c => c.id === 'love').title}`, 'Договор до ссоры, расстояние и круг погони.', '#love']],
    now: () => [labCard, topicCard('brain', 'Почему так накрывает'), stepCard()],
    me: () => [stepCard(), topCard, ['Вдвоём', 'Она и он', 'Положить рядом свою карту и карту второго.', '#us']],
    map: () => [stepCard(), topCard, labCard],
    story: () => [stepCard(), sitCard, topCard],
    words: () => [topCard, ['Проверить', 'Что тут наука, а что образ', 'Какие слова из исследований, а какие просто помогают.', '#honest'], stepCard()],
    honest: () => [topicCard('methods', 'Выбрать метод'), ['Проверить', 'Почему такой порядок', 'Одиннадцать споров, после которых всё переделали.', '#why'], stepCard()],
    why: () => [stepCard(), ['Увидеть целиком', 'Как всё связано', 'Причины, круг и выход на одной карте.', '#map'], topCard]
  }[id] || (() => []))();
};
/* Конец страницы: от этого места расходятся дороги. У случая свои, у темы соседние темы. Цвет дороги это цвет нитки, на которую она выводит */
const outOf = id => { const L = flowOf(id); if (!id.startsWith('c-')) return [L, []]; const c = caseOf(id.slice(2)); return [c.to.map(([i, t]) => { const q = caseTo(i); return ['', q[1], t, q[0], q[2]]; }), L.slice(1)]; };
const flowBar = id => { const L = flowOf(id), at = !CH.some(c => c.id === id) && wOf(id); if (at) { const M = outOf(id)[1]; return `<nav class="band flw" aria-label="Куда дальше"><div class="in"><h2>Куда дальше</h2>${w('fork', id)}<p class="flx">${M.map(([k, t, x, h, q = '']) => `<a href="${h}" ${q}><small>${k}</small> ${t}</a>`).join('')}<a href="#start" data-wgo="${at}"><small>Вернуться</small> На карту жизни</a></p></div></nav>`; } return L.length ? `<nav class="band flw" aria-label="Куда дальше"><div class="in"><h2>Дальше по нитке</h2><div class="flr" data-w="flow"><svg aria-hidden="true"></svg>${L.map(([k, t, x, h, at = '']) => `<a href="${h}" ${at}><small>${k}</small><b>${t}</b><span>${x}</span></a>`).join('')}</div></div></nav>` : ''; };
/* Нитка впереди в петлях, пройденная ровная. Наводишь на шаг, и она распутывается до него */
W.flow = el => {
  const sv = $('svg', el), A = $$('a', el); let q = 0, to = 0, raf = 0, w = 0, h = 0, V = false, X = [];
  const draw = () => { if (!w) return; const len = V ? h : w, amp = V ? 9 : 17, N1 = Math.round(len / 2.2), T = [[], []], me = clip(q, 0, len); for (let i = 0; i <= N1; i++) { const p = i / N1 * len, k = part(p, me, me + 70), a = p * (V ? .16 : .115), m = p + k * amp * 1.25 * cos(a), c = (V ? 14 : 26) + k * amp * sin(a) + (1 - k) * 3 * sin(p * .02); T[p <= me ? 0 : 1].push(V ? `${c.toFixed(1)} ${m.toFixed(1)}` : `${m.toFixed(1)} ${c.toFixed(1)}`); } if (T[0].length) T[1].unshift(T[0][T[0].length - 1]);
    const y = (V ? 14 : 26) + 3 * sin(me * .02); sv.innerHTML = `<path class="fa" d="M${T[1].join('L')}"/><path class="fb" d="M${(T[0].length > 1 ? T[0] : ['0 0', '0 0']).join('L')}"/><circle cx="${V ? y : me}" cy="${V ? me : y}" r="10"/>`; };
  const tick = () => { q += (to - q) * .12; if (Math.abs(to - q) < .6) q = to; draw(); raf = q !== to && el.isConnected ? requestAnimationFrame(tick) : 0; }, go = x => { to = x; if (calm || document.hidden) { q = to; draw(); } else if (!raf) raf = requestAnimationFrame(tick); };
  const size = () => { w = sv.clientWidth; h = sv.clientHeight; V = el.clientWidth < 700; sv.setAttribute('viewBox', `0 0 ${w} ${h}`); const r = el.getBoundingClientRect(); X = A.map(a => { const b = a.getBoundingClientRect(); return V ? b.top - r.top + 22 : b.left - r.left + 14; }); if (!raf) { q = to = X[0]; } draw(); };
  A.forEach((a, i) => ['pointerenter', 'focus'].forEach(k => a.addEventListener(k, () => { A.forEach(x => x.classList.toggle('on', x === a)); go(X[i]); }))); A[0]?.classList.add('on'); new ResizeObserver(size).observe(el); size();
};
/* Где я на странице темы: полоска и подсветка раздела */
const spy = () => { const nv = $('.tnav', main); if (!nv) return; const B = $$('[data-to]', nv), up = () => { if (!nv.isConnected) return removeEventListener('scroll', up); let k = 0; B.forEach((b, i) => { const s = $('#tp-' + b.dataset.to); if (s && s.getBoundingClientRect().top < innerHeight * .38) k = i; }); B.forEach((b, i) => { b.toggleAttribute('aria-current', i === k); if (i === k && !b.dataset.c) { B.forEach(x => delete x.dataset.c); b.dataset.c = 1; const r = $('.in', nv); r.scrollTo({ left: b.offsetLeft - r.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); } }); const m = $('.flw', main) || main.lastElementChild, hd = nv.previousElementSibling, y0 = hd.offsetTop + hd.offsetHeight, y1 = scrollY + m.getBoundingClientRect().top - innerHeight * .6; nv.style.setProperty('--p', clip((scrollY - y0 + 80) / Math.max(1, y1 - y0))); }; addEventListener('scroll', up, { passive: true }); up(); };
