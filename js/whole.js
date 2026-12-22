/* ---------- Вся картина: от детства до сегодняшнего вечера, и где в ней ты ----------
   Шесть слоёв слева направо. LAYS: [имя, что это, почему ведёт дальше]. WN: [слой, имя, понятие]. WP: [фраза, цепочка, выход, что там сделать] */
const LAYS = [
  ['Детство', 'что было', 'Ребёнок не думает «маме тяжело». Он делает вывод про себя.'],
  ['Вывод', 'что [[решила|решил]] о себе', 'С таким выводом жить страшно. Нужна защита.'],
  ['Защита', 'как [[спаслась|спасся]]', 'Защита работает. Но чувства под ней никуда не деваются.'],
  ['Чувство', 'что внутри', 'Чувство, у которого нет слов, выходит поступком.'],
  ['Поведение', 'что видно снаружи', 'Здесь ты себя и ловишь. А значит, здесь можно выбрать.'],
  ['Поворот', 'где можно иначе', 'Новый поступок, повторённый много раз, даёт новый вывод о себе.']
];
const WN = {
  a0: [0, 'Хвалили за результат', 'driver'], a1: [0, 'Было не до меня', 'attach'], a2: [0, 'Злиться было нельзя', 'anger'], a3: [0, 'Дома было страшно', 'alarm'], a4: [0, 'То тепло, то холодно', 'hotcold'],
  b0: [1, 'Любят за успех', 'lesser'], b1: [1, 'Меня не выберут', 'reject'], b2: [1, 'Злиться значит быть [[плохой|плохим]]', 'good'], b3: [1, 'Расслаблюсь, и прилетит', 'damokl'], b4: [1, 'Надеяться можно только на себя', 'order'],
  c0: [2, 'Стараться сильнее всех', 'driver'], c1: [2, 'Быть [[удобной|удобным]]', 'good'], c2: [2, 'Всё держать под контролем', 'order'], c3: [2, 'Держать дистанцию', 'counter'], c4: [2, 'Цепляться и проверять', 'codep'],
  d0: [3, 'Стыд', 'impost'], d1: [3, 'Проглоченная злость', 'anger'], d2: [3, 'Тревога', 'worst'], d3: [3, 'Одиночество', 'hermit'], d4: [3, 'Усталость', 'burn'],
  f0: [5, 'Сказать прямо', 'no'], f1: [5, 'Попросить', 'ask'], f2: [5, 'Разрешить себе', 'permit'], f3: [5, 'Опора в теле', 'safe'], f4: [5, 'Ближе по шагам', 'close']
};
const WE = {
  'a0 b0': 'Радовались пятёркам, а не тебе. Ребёнок запомнил цену любви.', 'a1 b1': '[[Звала|Звал]], не пришли. Ребёнок решает: дело во мне.', 'a1 b4': '[[Звала|Звал]], не пришли. Проще решить, что никто и не нужен.', 'a2 b2': 'За злость стыдили или переставали разговаривать. Значит, она опасна.', 'a3 b3': 'Тишина могла кончиться в любую минуту.', 'a4 b1': 'Сегодня обняли, завтра не заметили. Ребёнок ищет, что он сделал не так.',
  'b0 c0': 'Раз любят за успех, нужно больше успеха.', 'b1 c4': 'Если не держать, уйдут.', 'b1 c1': 'Чтобы выбрали, нельзя никого напрягать.', 'b2 c1': 'Улыбайся, и не отвернутся.', 'b3 c2': 'Если всё проверить, может, не прилетит.', 'b4 c3': 'Не подпустишь близко, не сделают больно.', 'b4 c2': 'Хочешь, чтобы было сделано, сделай [[сама|сам]].',
  'c0 d0': 'Планка растёт, и ты всегда чуть ниже.', 'c0 d4': 'Отдых надо заслужить, а заслужить никак не выходит.', 'c1 d1': 'Каждое «мне не трудно» складывается внутрь.', 'c1 d3': 'Любят [[удобную|удобного]]. А [[настоящую|настоящего]] никто не видел.', 'c2 d2': 'Проверять можно бесконечно, спокойнее не становится.', 'c2 d4': 'Держать всё одной рукой тяжело.', 'c3 d3': 'Больно не делают. И тепло не доходит.', 'c4 d2': 'Телефон молчит, и внутри сирена.'
};
const WP = [
  ['Не могу назвать цену', 'a0 b0 c0 d0', 'Стыдно брать за то, в чём сомневаешься.', 'f2', 'Назови цифру и помолчи. Сначала разрешаешь вслух, верить начинаешь потом.'],
  ['Получилось, а радости нет', 'a0 b0 c0 d4', 'Порадоваться нечем, силы ушли на подвиг.', 'f2', 'Поставь флажок до новой цели: ужин, выдох, «я [[дошла|дошёл]]».'],
  ['Сравниваю себя со всеми', 'a0 b0 c0 d0', 'Стыд всё время ищет, кто лучше.', 'f2', 'Спроси не «кто выше», а «моё ли это вообще».'],
  ['Молчу, потом взрываюсь', 'a2 b2 c1 d1', 'Терпение кончается не на важном, а на чашке.', 'f0', 'Скажи на двойке, а не на десятке: «Мне это не нравится».'],
  ['«Мне всё равно», а челюсть сжата', 'a2 b2 c1 d1', 'Рот говорит «всё равно», тело с ним не согласно.', 'f0', 'Закончи одну фразу: «Я злюсь, что…» Пока без адресата.'],
  ['Не умею просить', 'a1 b1 c1 d3', '[[Привыкла|Привык]] справляться, а попросить страшно.', 'f1', 'Одна маленькая просьба в день, понятная, как фотография.'],
  ['Всё делаю [[сама|сам]] и злюсь', 'a1 b4 c2 d4', 'Сил нет, и обидно, что никто не догадался.', 'f1', 'Отдай одно дело целиком. И не переделывай за другим.'],
  ['Ухожу [[первой|первым]]', 'a1 b4 c3 d3', 'Легче уйти, чем ждать, пока бросят.', 'f4', 'Останься на один вечер дольше, чем хочется сбежать.'],
  ['Догоняю тех, кто уходит', 'a4 b1 c4 d2', 'Тревогу гасит только ответ, и ненадолго.', 'f3', 'Сначала успокой тело, потом пиши. Тело успокоится, и половину писать не захочется.'],
  ['Проверяю всё по три раза', 'a3 b3 c2 d2', 'Ещё разок, и отпустит. На минуту.', 'f3', 'Проверь один раз, выдохни и отойди. Тревога поднимется и спадёт [[сама|сама]].'],
  ['Всё хорошо, а я жду беды', 'a3 b3 c2 d2', 'Тревога не верит, что бывает просто хорошо.', 'f3', 'Назови пять вещей, которые видишь. Сейчас тихо. Проверь ещё раз: тихо.']
];
WP[9][4] = WP[9][4].replace('[[сама|сама]]', 'сама');
const wPath = i => [...WP[i][1].split(' '), 'e' + i, WP[i][3]], wName = k => k[0] === 'e' ? WP[+k.slice(1)][0] : WN[k][1], wWhy = (a, b) => b[0] === 'e' ? WP[+b.slice(1)][2] : a[0] === 'e' ? WP[+a.slice(1)][4] : WE[a + ' ' + b];
const LAYT = { childhood: 0, self: 1, thoughts: 1, shadow: 2, woman: 2, man: 2, anger: 3, body: 3, brain: 3, love: 4, talk: 4, money: 4, borders: 5, methods: 5 };
/* Полоска «где эта тема в общей картине» */
const layStrip = t => { const k = LAYT[t]; return `<ol class="lays" aria-label="Где эта тема в общей картине">${LAYS.map((l, i) => `<li${i === k ? ' class="on" aria-current="true"' : ''}><b>${l[0]}</b><span>${l[1]}</span></li>`).join('')}</ol><p class="mw">Эта тема живёт в слое «${LAYS[k][0].toLowerCase()}». ${LAYS[k][2]} <a href="#map">Вся картина и ты в ней</a></p>`; };
W.whole = el => {
  const A = S.whole = (S.whole || []).filter(i => WP[i]); let act = A[A.length - 1] ?? -1, node = null, wr;
  const cols = [0, 1, 2, 3, 4, 5].map(c => c === 4 ? WP.map((_, i) => 'e' + i) : Object.keys(WN).filter(k => WN[k][0] === c)), ED = [...new Set(WP.flatMap((_, i) => { const p = wPath(i); return p.slice(1).map((k, j) => p[j] + ' ' + k); }))];
  el.innerHTML = g(`<div class="wq"><h3>Что из этого про тебя?</h3><div class="chips">${WP.map((x, i) => `<button type="button" class="chip" data-k="e${i}">${x[0]}</button>`).join('')}</div></div><div class="whl"><div class="wg">${cols.map((L, c) => `<div class="wc" data-c="${c}"><button type="button" class="wt" data-l="${c}"><b>${LAYS[c][0]}</b><span>${LAYS[c][1]}</span></button><div class="wl">${L.map(k => `<button type="button" class="wn" data-k="${k}"><i class="al"></i>${wName(k)}<i class="ar"></i></button>`).join('')}</div></div>`).join('')}</div></div><ul class="wky" aria-label="Цвета ниток"><li><i class="dt kh"></i>выбранная нитка</li><li><i class="dt kc"></i>другие твои</li><li><i class="dt kg"></i>где повернуть</li><li><i class="dt kl"></i>так бывает у других</li></ul><p class="note wf">Это частые пути, а не закон. Характер, усталость, здоровье и человек рядом тоже решают. Не узнаёшь себя слева, не подгоняй.</p><div class="wo" aria-live="polite"></div>`);
  const box = $('.whl', el), out = $('.wo', el), B = Object.fromEntries($$('.wn', el).map(b => [b.dataset.k, b]));
  const lit = () => { const N = new Map(), E2 = new Map(), add = (i, v) => { const p = wPath(i); p.forEach((k, j) => { N.set(k, Math.max(N.get(k) || 0, v)); if (j) { const e = p[j - 1] + ' ' + k; E2.set(e, Math.max(E2.get(e) || 0, v)); } }); }; if (node) WP.forEach((_, i) => wPath(i).includes(node) && add(i, 2)); else { A.forEach(i => add(i, 1)); if (act >= 0) add(act, 2); } return [N, E2]; };
  const spec = () => { const [, E2] = lit(), ver = getComputedStyle(box).getPropertyValue('--stack').trim() === '1', q = k => $('.al', B[k]), z = k => $('.ar', B[k]); return { beads: [], lines: ED.filter(e => e.split(' ').every(k => B[k].offsetWidth)).map(e => { const [a, b] = e.split(' '), v = E2.get(e) || 0; return { a: z(a), b: q(b), c: v ? (b[0] === 'f' ? '--v-good' : v === 2 ? '--v-hot' : '--v-cool') : '--v-line', r: v === 2 ? .056 : v ? .04 : .013, n: 64, ver }; }).sort((x, y) => x.r - y.r) }; };
  /* Узел, где сходится больше всего твоих ниток */
  const hub = () => { const C = {}; A.forEach(i => WP[i][1].split(' ').slice(1).forEach(k => { C[k] = (C[k] || 0) + 1; })); return Object.entries(C).filter(x => x[1] > 1).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))[0]; };
  const up = foc => { const [N] = lit(), any = N.size > 0, hb = hub(); el.classList.toggle('any', any); Object.entries(B).forEach(([k, b]) => { b.classList.toggle('on', (N.get(k) || 0) === 2); b.classList.toggle('mid1', N.get(k) === 1); b.classList.toggle('hub', !!hb && hb[0] === k && !node); if (k[0] === 'e') b.setAttribute('aria-pressed', A.includes(+k.slice(1))); }); $$('.wq .chip', el).forEach(b => b.setAttribute('aria-pressed', A.includes(+b.dataset.k.slice(1))));
    if (node) { const L = WP.map((_, i) => i).filter(i => wPath(i).includes(node)), c = WN[node][0], nd = WN[node][2]; out.innerHTML = g(`<h3 tabindex="-1">«${WN[node][1]}»</h3><p>${LAYS[c][0]}: ${LAYS[c][1]}. ${HOME[nd][0]}</p><p><b>Куда это выходит:</b> ${L.map(i => `<button type="button" class="lnk" data-k="e${i}">${WP[i][0].toLowerCase()}</button>`).join(', ')}.</p><div class="row">${nodeBtn(nd)}</div>`); }
    else if (act < 0) out.innerHTML = g(`<h3>Как это читать</h3><p>Слева то, что было. Справа то, что можно сделать сегодня. Отметь в «поведении» всё, что про тебя. Нажми на любое другое слово и увидишь, что через него проходит.</p>`);
    else { const p = wPath(act); out.innerHTML = g(`${A.length > 1 ? `<div class="chips">${A.map(i => `<button type="button" class="chip" data-a="${i}" aria-pressed="${i === act}">${WP[i][0]}</button>`).join('')}</div>` : ''}<h3 tabindex="-1">Твоя нитка: ${WP[act][0].toLowerCase()}</h3><ol class="ws">${p.map((k, j) => `<li${j === 5 ? ' class="x"' : ''}>${j ? `<p>${wWhy(p[j - 1], k)}</p>` : ''}<small>${LAYS[j][0]}</small><b>${wName(k)}</b></li>`).join('')}</ol>${hb ? `<div class="out fine"><p class="big">Общий узел: «${wName(hb[0]).toLowerCase()}».</p><p>Здесь сходятся ${hb[1]} ${hb[1] < 5 ? 'твои нитки' : 'твоих ниток'}. Начни отсюда: одно дело, а легче может стать сразу в нескольких местах.</p>${nodeBtn(WN[hb[0]][2])}</div>` : ''}<div class="row">${nodeBtn(WN[p[5]][2]).replace('Разобраться', 'Попробовать: ' + low1(WN[p[5]][1]))}<button type="button" class="btn g" data-off>Убрать эту нитку</button></div>`); }
    if (!wr) wr = wiresOn(box, spec); else { wr.k = 1; wr.lay(); } if (foc && innerWidth < 900 && any) scrollTo({ top: scrollY + box.getBoundingClientRect().top - 80, behavior: calm ? 'auto' : 'smooth' }); };
  el.addEventListener('click', e => { const b = e.target.closest('button'), D = b?.dataset; if (!b) return; if (D.l) { const c = +D.l; node = null; $$('.wt', el).forEach(x => x.classList.toggle('on', x === b)); out.innerHTML = g(`<h3>${LAYS[c][0]}: ${LAYS[c][1]}</h3><p>${LAYS[c][2]}</p>`); return; } $$('.wt', el).forEach(x => x.classList.remove('on'));
    if (D.k) { if (D.k[0] === 'e') { node = null; const i = +D.k.slice(1), at0 = A.indexOf(i); if (at0 < 0) { A.push(i); act = i; } else if (act !== i) act = i; else { A.splice(at0, 1); act = A[A.length - 1] ?? -1; } save(); } else node = node === D.k ? null : D.k; up(1); } else if (D.a) { act = +D.a; up(); } else if ('off' in D) { A.splice(A.indexOf(act), 1); act = A[A.length - 1] ?? -1; save(); up(); } }); up();
};

/* На «Моей карте»: выбранные нитки и где их повернуть */
const myWhole = () => { const A = (S.whole || []).filter(i => WP[i]); return !A.length ? '' : `<section class="band"><div class="in"><h2>Мои нитки</h2><ul class="tln">${A.map(i => `<li class="o"><a href="#map" data-whole="${i}">${WP[i][0]}</a><span>Поворот: ${low1(WN[WP[i][3]][1])}. ${WP[i][4]}</span></li>`).join('')}</ul><p class="mt"><a href="#map">Вся картина</a></p></div></section>`; };
