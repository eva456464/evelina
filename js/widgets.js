/* ---------- Общие виджеты ---------- */
const max2 = r => { const e = Object.entries(r).sort((a, b) => b[1] - a[1]); return e; };
const topOf = t => S.t[t]?.r ? max2(S.t[t].r)[0][0] : null;

const retest = id => $$('[data-w]', main).forEach(x => x.retest?.(id));
/* Тест: одно утверждение на экране */
W.quiz = (el, id) => {
  const T = TESTS[id], att = id === 'attach'; el.className = 'quiz'; let st = S.t[id] ??= { a: [], r: null };
  el.innerHTML = `<div class="mk"><div class="qz"></div>${mkFig(att ? 1 : 1.05, 'Картинка из твоих ответов')}</div>`; const bx = $('.qz', el), fg = $('.mine', el);
  picture(fg, att ? QPIC.map() : QPIC.web(T, k => T.dict[k].f || T.dict[k].name));
  const pic = () => { const s = fg.see.s, r = {}; T.q.slice(0, st.a.length).forEach((q, i) => r[q[0]] = (r[q[0]] || 0) + st.a[i]); s.to = s.K.map(k => (r[k] || 0) / T.of); s.done = +!!st.r; s.last = st.a.length ? st.a.at(-1) : undefined; if (!st.a.length) s.tr = [[0, 0]]; fg.see.say(); fg.see.run(); };
  const draw = () => {
    pic(); if (st.r) return result(); const i = st.a.length, q = T.q[i];
    bx.innerHTML = `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${T.q.length}" aria-valuenow="${i}" aria-label="Пройдено"><i style="width:${i / T.q.length * 100}%"></i></div><p class="q">${g(q[1])}</p><div class="opts">${SCALE.map((s, n) => `<button type="button" class="opt" data-n="${n}">${s}</button>`).join('')}</div><div class="row mt"><button type="button" class="say" data-back ${i ? '' : 'hidden'}>Назад</button><span class="note">${i + 1} из ${T.q.length}. Отвечай, как есть, а не как хочется.</span></div>`;
  };
  const result = () => {
    const e = max2(st.r), top = e[0][0];
    bx.innerHTML = `<div class="res">${e.map(([k, v], i) => `<div class="${i === 0 && v ? 'max' : ''}"><span>${g(T.name(k))}</span><span class="bar"><i style="width:${v / T.of * 100}%"></i></span><em>${v}</em></div>`).join('')}</div><div class="r-out"></div><button type="button" class="btn g mt" data-re>Пройти заново</button>`;
    $('.r-out', el).innerHTML = g(RESULTS[id](top, st.r, e)); mount($('.r-out', el));
  };
  el.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.n) { st.a.push(+b.dataset.n); if (st.a.length === T.q.length) { st.r = {}; T.q.forEach((q, i) => st.r[q[0]] = (st.r[q[0]] || 0) + st.a[i]); } save(); draw(); if (st.r) retest(id); if (!st.r) $('.opt', el).focus({ preventScroll: true }); }
    if ('back' in b.dataset) { st.a.pop(); save(); draw(); }
    if ('re' in b.dataset) { st = S.t[id] = { a: [], r: null }; save(); draw(); retest(id); }
  };
  draw();
};
const zero = (r, of = 9) => Object.values(r).every(v => v < of / 3);
/* Кто звучит почти вровень с первым. Трое и больше: одного главного нет */
const nearE = e => e.filter(x => x[1] && x[1] >= e[0][1] - 1);
const leadQ = (e, nm, one, low, lim = 5) => { const N = nearE(e); return N.length > 2 ? `Громко сразу несколько: ${N.map(x => nm(x[0])).join(', ')}. Одного главного по этим ответам нет.` : e[0][1] < lim ? low : one; };
const manyQ = (e, row) => { const N = nearE(e); return N.length > 2 ? `<ul class="hon">${N.map(x => `<li>${row(x[0])}</li>`).join('')}</ul><p>Начни с того, что узнаёшь быстрее всего.</p>` : ''; };
/* Самый громкий по тесту: 0 нет, 1 один, 2 вровень с другими */
const isTop = (t, k) => { const R = S.t[t]?.r; if (!R || zero(R, TESTS[t].of)) return 0; const m = Math.max(...Object.values(R)); return R[k] !== m ? 0 : Object.values(R).filter(x => x === m).length > 1 ? 2 : 1; };
const RESULTS = {
  scenario: (k, r, e) => { if (zero(r)) return '<div class="out"><p class="big">Ни один сценарий тебя крепко не держит.</p><p>Или сейчас спокойный период, или отвечал кто-то очень приличный. Можно вернуться в другой день.</p></div>'; const c = SCEN[k], two = e[1][1] && e[1][1] >= e[0][1] - 1 ? `<p>Почти вровень идёт «${SCEN[e[1][0]].f}». Это нормально: в работе один сценарий, в любви другой.</p>` : ''; const M = manyQ(e, x => `<b>${SCEN[x].name}, «${SCEN[x].f}».</b> <span>${SCEN[x].step}</span>`), H = `<p class="big">${leadQ(e, x => `«${SCEN[x].f}»`, `Твой ведущий сценарий: ${c.name}, «${c.f}».`, `Чуть громче остальных: ${c.name}, «${c.f}».`)}</p>`; return M ? `<div class="out">${H}${M}</div>` : `<div class="out">${H}<p>${c.look}</p><p><b>Что он тебе даёт.</b> ${c.gain}</p><p><b>Выход.</b> ${c.exit}</p><p><b>Шаг на сегодня.</b> ${c.step}</p>${two}</div>`; },
  drivers: (k, r, e) => { if (zero(r)) return '<div class="out"><p class="big">Сильно тебя никто не подгоняет.</p><p>Редкость. Проверь ещё раз в неделю с дедлайном.</p></div>'; const c = DRV[k], M = manyQ(e, x => `<b>«${DRV[x].name}».</b> <span>${DRV[x].act}</span>`), H = `<p class="big">${leadQ(e, x => `«${DRV[x].name}»`, `Чаще всего тебя подгоняет «${c.name}».`, `Чуть громче остальных подгоняет «${c.name}».`)}</p>`; return M ? `<div class="out">${H}${M}</div>` : `<div class="out">${H}<p>Голос внутри: «${c.voice}» Когда-то это звучало примерно так: ${c.from}</p><p><b>Плюс.</b> ${c.plus} <b>Цена.</b> ${c.price}</p><p class="quote">${c.perm}</p><p><b>Сегодня.</b> ${c.act}</p></div>`; },
  wounds: (k, r, e) => { if (zero(r)) return '<div class="out"><p class="big">Громко ни одна рана не кричит.</p><p>Посмотри карточки ниже: иногда узнаёшь себя не в тесте, а в описании.</p></div>'; const c = WND[k]; const v = r.violence >= 4 && k !== 'violence' ? '<p><b>И ещё.</b> Карточка «Насилие» отозвалась тоже. Загляни в неё, и не [[одна|один]].</p>' : ''; const M = manyQ(e, x => `<b>${WND[x].name}.</b> <span>«${WND[x].inner}»</span>`), H = `<p class="big">${leadQ(e, x => `«${WND[x].name}»`, `Громче всего говорит рана «${c.name}».`, `Чуть громче остальных: рана «${c.name}».`)}</p>`, V = k === 'violence' || r.violence >= 4 ? '<p class="note">Было ли насилие, тест не знает. Он видит только, как ты реагируешь сейчас. Замирать от крика можно и от тревоги, и от холодного дома. Вспоминать через силу ничего не нужно. Если страшно сейчас, жми «Помощь» наверху.</p>' : ''; return M ? `<div class="out">${H}${M}${v}${V}</div>` : `<div class="out">${H}<p>Внутри звучит: «${c.inner}» Защита бережёт тебя ${c.guard}.</p><p class="quote">${c.phrase}</p><p>Ниже открой её карточку: там выход по шагам.</p>${v}${V}</div>`; },
  attach: (_, r) => {
    if (r.anx + r.avo < 3) return '<div class="out"><p class="big">Ни тревоги, ни дистанции почти не видно.</p><p>Так отвечает и тот, кому правда спокойно, и тот, кто привык не замечать. Спроси близкого, как это выглядит со стороны.</p></div>';
    const a = r.anx >= 5, v = r.avo >= 5, k = a && v ? 3 : a ? 1 : v ? 2 : 0, edge = [r.anx, r.avo].some(x => x === 4 || x === 5);
    const R = [['Надёжная', 'Можешь быть рядом и можешь быть [[одна|один]]. Ссора для тебя неприятность, а не конец света.', 'Береги это. И помни: рядом с очень тревожным или очень холодным человеком любого начнёт качать.'], ['Тревожная', 'Когда он отходит, внутри сирена. Ты догоняешь, проверяешь, пишешь третье сообщение.', 'Твой навык: сначала успокоить тело, потом просить прямо. «Мне тревожно, скажи, что у нас всё в порядке».'], ['Избегающая', 'Когда близко, становится душно. Уходишь в дела, в тишину, в «мне нужно пространство».', 'Твой навык: не исчезать молча. «Мне нужен час [[одной|одному]], в девять вернусь, и поговорим».'], ['Тревожно-избегающая', 'Хочу близко и боюсь близко. Горячо, холодно, снова горячо.', 'Твой навык: замедлиться и копить безопасность по капле. Тут очень помогает терапевт.']][k];
    return `<div class="out"><p class="big">Похоже на тип «${R[0].toLowerCase()}».</p><p>${R[1]}</p><p>${R[2]}</p>${edge ? '<p>Ты у самой границы, один ответ мог всё поменять. Посмотри и на соседнее поле.</p>' : ''}<p class="note">Тип не приговор. Рядом с надёжным человеком и после работы над собой он меняется.</p></div>`;
  }
};

/* Тренажёр с выбором ответа */
W.pick = (el, id) => {
  const P = PICKS[id]; let i = 0, sc = {}, hits = 0; el.classList.add('pickq');
  el.innerHTML = `<div class="mk"><div class="qz"></div>${mkFig(.95, 'Что делает твой ответ')}</div>`; const bx = $('.qz', el), fg = $('.mine', el), pic = c => { const s = fg.see.s; s.i = i; s.c = c; s.q = 0; fg.see.say(); fg.see.run(); };
  picture(fg, { ...PPIC[id], init: s => { s.i = 0; s.c = ''; s.q = 0; }, tick: (s, dt) => { s.q += (1 - s.q) * Math.min(1, dt * 3.5); } });
  const draw = () => {
    if (i >= P.items.length) {
      bx.innerHTML = `<div class="out"><p class="big">${hits} из ${P.items.length}.</p>${P.legend ? `<p>${Object.entries(P.legend).map(([k, n]) => `${g(n)}: ${sc[k] || 0}`).join(' · ')}</p>` : ''}<p>${hits >= P.items.length - 1 ? 'Глаз уже видит. Теперь лови это в живом разговоре.' : 'Нормально. Ты сейчас учишься замечать, а не сдаёшь экзамен.'}</p><button type="button" class="btn g mt" data-re>Ещё раз</button></div>`; return;
    }
    pic(''); const q = P.items[i], o = q[1];
    bx.innerHTML = `<div class="bar"><i style="width:${i / P.items.length * 100}%"></i></div><p class="big-q" style="min-height:3.4em">${g(q[0])}</p><div class="opts col">${o.map((x, n) => `<button type="button" class="opt" data-n="${n}">${g(x[0])}</button>`).join('')}</div><div class="fb" aria-live="polite"></div>`;
  };
  el.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return; if ('re' in b.dataset) { i = 0; sc = {}; hits = 0; return draw(); }
    if ('next' in b.dataset) { i++; draw(); $('button', el)?.focus({ preventScroll: true }); return; }
    if (!b.dataset.n) return; const o = P.items[i][1], x = o[+b.dataset.n], ok = x[1] === P.good; pic(x[1] || '-');
    if (!el.dataset.ans || el.dataset.ans != i) { sc[x[1]] = (sc[x[1]] || 0) + 1; if (ok) hits++; el.dataset.ans = i; }
    $$('.opt', el).forEach((n, j) => { n.classList.toggle('good', o[j][1] === P.good); n.classList.toggle('bad', j === +b.dataset.n && !ok); n.setAttribute('aria-pressed', j === +b.dataset.n); });
    $('.fb', el).innerHTML = `<div class="out">${P.legend ? `<h4>${g(P.legend[x[1]])}</h4>` : ''}<p>${g(x[2])}</p><button type="button" class="btn mt" data-next>${i + 1 < P.items.length ? 'Дальше' : 'Итог'}</button></div>`;
  };
  draw();
};

/* Пошаговая практика с таймером */
W.steps = (el, id) => {
  const P = STEPS[id]; let i = -1, left = 0, tm = null, voice = false; el.className = 'steps';
  el.innerHTML = `<div class="mk"><div class="qz"></div>${mkFig(.8, 'Дорога этой практики')}</div>`; const bx = $('.qz', el), fg = $('.mine', el), pic = () => { const n = P.s.length, s = fg.see.s; s.to = i < 0 ? 0 : i >= n ? 1 : (i + 1 - Math.max(0, left) / P.s[i][2]) / n; fg.see.run(); }; picture(fg, road(SPIC[id]));
  const stop = () => { clearInterval(tm); tm = null; };
  const draw = () => {
    pic();
    if (i < 0) { bx.innerHTML = `<ol class="pre">${P.s.map(x => `<li>${g(x[0])}</li>`).join('')}</ol><div class="row mt"><button type="button" class="btn" data-go>Начать</button><button type="button" class="btn g" data-gov>Начать с голосом</button><span class="note">Веду по одному шагу с таймером. Остановиться можно в любой момент.</span></div>`; return; }
    if (i >= P.s.length) { stop(); bx.innerHTML = `<p class="now">${g(P.end)}</p><button type="button" class="btn g" data-re>Повторить</button>`; return; }
    bx.innerHTML = `<div class="bar"><i style="width:${(i + 1) / P.s.length * 100}%"></i></div><p class="now mt" aria-live="polite">${g(P.s[i][0])}<span class="sm">${g(P.s[i][1])}</span></p><div class="row"><span class="clock" aria-label="Осталось секунд">${left}</span><button type="button" class="btn g" data-pause>${tm ? 'Пауза' : 'Продолжить'}</button><button type="button" class="btn" data-next>${i + 1 < P.s.length ? 'Дальше' : 'Закончить'}</button><button type="button" class="say" data-re>Остановиться</button></div>`;
  };
  const tick = () => { if (!el.isConnected) return stop(); left--; const c = $('.clock', el); if (c) c.textContent = Math.max(0, left); pic(); if (left <= 0) stop(), $('[data-pause]', el)?.setAttribute('hidden', ''); };
  const go = n => { stop(); i = n; if (i >= 0 && i < P.s.length) { left = P.s[i][2]; tm = setInterval(tick, 1000); } draw(); if (voice && i >= 0 && i < P.s.length) { Voice.stop(); Voice.say(plain(g(P.s[i][0] + ' ' + P.s[i][1]))); } };
  el.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('go' in d) { voice = false; go(0); } if ('gov' in d) { voice = true; go(0); } if ('next' in d) go(i + 1); if ('re' in d) { Voice.stop(); go(-1); }
    if ('pause' in d) { if (tm) stop(); else tm = setInterval(tick, 1000); b.textContent = tm ? 'Пауза' : 'Продолжить'; return; } $('.btn', el)?.focus({ preventScroll: true }); };
  draw();
};

/* Вставляем ответы в фразу по-человечески: строчная буква в середине, без двойных точек */
const knit = h => h.replace(/\u0001([^\u0002]*)\u0002(\.?)/g, (m, t, dot, at) => {
  const prev = h.slice(0, at).replace(/[\s\u0002]+$/, '').slice(-1), next = dot || h[at + m.length] || '';
  if (/[а-яёa-z,:(]/i.test(prev)) t = t.replace(/^[А-ЯЁ](?=[а-яё\s])/, c => c.toLowerCase());
  if (/[.,»:)]/.test(next)) t = t.replace(/\.$/, '');
  return t + (dot && /[!?…]$/.test(t) ? '' : dot);
});

/* Форма: поля -> готовый текст */
W.form = (el, id) => {
  const F = FORMS[id];
  el.innerHTML = `<div class="mk"><div>${F.f.map(x => field(x[0], g(x[1]), g(x[2] || ''), x[3] || {})).join('')}</div><div class="ow">${MINE['f:' + id] ? w('own', 'f:' + id) : ''}<div class="o"></div></div></div>`;
  const ph = Object.fromEntries(F.f.map(x => [x[0], g(x[2] || '')])), out = () => { const eg = F.f.every(x => !val(x[0])), v = k => { const x = esc(eg ? ph[k] : val(k)).trim(); return x && `\u0001${x}\u0002`; }, o = (eg ? '<p class="note">Пример. Начни писать, и здесь будет твоё</p>' : '') + knit(F.out(v)); $('.o', el).innerHTML = `<div class="out" style="margin-top:0">${g(o)}</div>${F.nocopy ? '' : '<button type="button" class="btn g mt" data-copy>Скопировать</button>'}`; };
  bindFields(el); { const m = $('[data-w=own]', el); if (m) W.own(m, m.dataset.a); } el.addEventListener('input', out); el.addEventListener('click', e => { if (e.target.closest('[data-copy]')) copy($('.out', el).innerText.trim()); }); out();
};
const or = (v, d) => v || `<span class="note">${d}</span>`;
const FORMS = {
  conflict: { f: [['cf-gas', 'Одна часть меня хочет…', 'зарабатывать много и чтобы меня знали', { line: true }], ['cf-brake', 'Другая часть боится, что…', 'меня начнут осуждать, а близкие отвернутся', { line: true }], ['cf-good', 'Что хорошего делает для меня вторая?', 'Бережёт отношения и покой'], ['cf-pact', 'Как договориться, чтобы обе были живы?', 'Веду блог под своим именем, но не читаю комментарии после девяти']],
    out: v => `<p class="big">Газ: «${or(bare(v('cf-gas')), 'хочу…')}». Тормоз: «${or(bare(v('cf-brake')), 'боюсь…')}».</p><p>Тормоз не враг, он ${or(v('cf-good'), 'что бережёт')}.</p><p><b>Договор.</b> ${or(v('cf-pact'), 'как обе части получат своё')}</p>` },
  father: { f: [['fa-miss', 'Чего мне не додал отец? А мама?', 'Папа не защищал. Мама не хвалила'], ['fa-when', 'Когда очень хотелось, чтобы он был рядом?', 'Когда меня травили в шестом классе'], ['fa-ask', 'Где я теперь жду этого от партнёра?', 'Проверяю, заступится ли он. Молчу и жду, что сам догадается'], ['fa-good', 'Что хорошего всё-таки досталось? Можно «ничего».', 'Упрямство и умение чинить всё на свете'], ['fa-new', 'Как я дам себе это [[сама|сам]] и как попрошу прямо?', 'Скажу: мне важно, чтобы ты был на моей стороне при людях']],
    out: v => `<p class="big">Мне не хватило: ${or(v('fa-miss'), 'чего')}.</p><p>Партнёр это не обязан вернуть. Он про это даже не знает.</p><p class="big">Теперь я говорю прямо: ${or(v('fa-new'), 'просьба')}</p><p class="note">Отца можно не прощать. Достаточно перестать искать его в другом человеке.</p>` },
  grief: { f: [['gr-what', 'Чего у меня не было и уже не будет?', 'Папы, который забирает из садика', { line: true }], ['gr-feel', 'Что я чувствую, когда это пишу?', 'Злюсь и хочется плакать', { line: true }], ['gr-now', 'Что я могу дать себе сейчас вместо этого?', 'Людей, которые приходят, когда обещали', { line: true }]],
    out: v => `<p class="big">Этого не было: ${or(v('gr-what'), 'чего')}. Мне жаль.</p><p>Я чувствую: ${or(v('gr-feel'), 'что')}. Это можно чувствовать сколько нужно.</p><p><b>Сейчас я даю себе:</b> ${or(v('gr-now'), 'что могу')}</p>` },
  request: { f: [['rq-raw', 'Что болит? Напиши как есть, даже если про другого.', 'Хочу, чтобы он начал больше зарабатывать'], ['rq-want', 'Если это случится, что появится у тебя?', 'Спокойствие и чувство, что я не [[одна|один]] всё тяну'], ['rq-mine', 'Что из этого в твоей власти?', 'Поговорить о деньгах, назвать свою сумму, перестать закрывать всё [[самой|самому]]'], ['rq-sign', 'По какому признаку ты поймёшь, что получилось?', 'У нас есть общий план, и я не проверяю счёт каждую ночь', { line: true }]],
    out: v => `<p class="note">Твой запрос</p><p class="big">Я хочу: ${or(v('rq-want'), 'что появится у меня')}. Для этого я ${or(v('rq-mine'), 'что я могу сделать')}. Я пойму, что получилось, когда ${or(v('rq-sign'), 'видимый признак')}.</p><p>Проверь: он про тебя, без «не», и его можно увидеть глазами.</p>` },
  gain: { f: [['gn-sit', 'Что повторяется и не нравится?', 'Я опять не [[запустила|запустил]] блог'], ['gn-good', 'Что хорошего я от этого получаю? Честно.', 'Меня никто не критикует, и можно не позориться'], ['gn-other', 'Как получить это же, но без такой цены?', 'Показать первые три поста двум друзьям, а не всему миру']],
    out: v => `<p class="big">Ситуация «${or(bare(v('gn-sit')), 'что повторяется')}» бережёт меня: ${or(v('gn-good'), 'выгода')}.</p><p><b>То же самое, но дешевле:</b> ${or(v('gn-other'), 'другой способ')}</p>` },
  decision: { f: [['dc-ev', 'Что случилось? Одна сцена, без самой страшной.', '[[Хотела|Хотел]] рассказать стишок, а воспитательница сказала: ты шепелявишь, не пойдёшь'], ['dc-dec', 'Что ребёнок решил про себя и про мир?', 'Высовываться стыдно'], ['dc-now', 'Как это решение живёт в тебе сейчас?', 'Молчу на встречах, не веду блог'], ['dc-new', 'Что решает взрослый человек, которым ты [[стала|стал]]?', 'Мой голос нужен, даже если он не идеальный']],
    out: v => `<ul class="chain"><li class="${v('dc-ev') ? 'has' : ''}"><small>Событие</small><div class="v">${or(v('dc-ev'), 'одна сцена')}</div></li><li class="${v('dc-dec') ? 'has' : ''}"><small>Детское решение</small><div class="v">${or(v('dc-dec'), 'вывод')}</div></li><li class="${v('dc-now') ? 'has' : ''}"><small>Моя жизнь сегодня</small><div class="v">${or(v('dc-now'), 'как проявляется')}</div></li><li class="${v('dc-new') ? 'has' : ''}"><small>Новое решение</small><div class="v">${or(v('dc-new'), 'что решаю сейчас')}</div></li></ul>` },
  thought: { f: [['th-sit', 'Что случилось? Только факты, как на видео.', '[[Написала|Написал]] ему в 14:00. В 19:00 ответа нет', { line: true }], ['th-tho', 'Что пронеслось в голове?', 'Ему всё равно, я [[надоела|надоел]]', { line: true }], ['th-fee', 'Что чувствую и где в теле? Сила от 0 до 100.', 'Тревога 80, сжало горло', { line: true }], ['th-for', 'Какие факты за эту мысль?', 'Не ответил пять часов'], ['th-aga', 'Какие факты против?', 'Утром сам написал. Сегодня у него переезд офиса'], ['th-new', 'Мысль честнее', 'Он занят. Мне тревожно, это моя старая рана. Спрошу вечером прямо']],
    out: v => `<p class="note">Было</p><p class="big">${or(v('th-tho'), 'мысль')}</p><p class="note">Стало</p><p class="big">${or(v('th-new'), 'мысль честнее')}</p><p>Теперь снова оцени силу чувства от 0 до 100. Если упало хоть на десять, работает.</p>` },
  worst: { f: [['wr-1', 'Что будет самого худшего, если…', 'Попрошу прибавку, и мне откажут', { line: true }], ['wr-2', 'Если это случится, что я буду делать?', 'Расстроюсь, вечером позвоню сестре, через месяц подниму вопрос ещё раз'], ['wr-3', 'Что самое лучшее? А что самое вероятное?', 'Лучшее: дадут всё. Вероятное: попросят обосновать']],
    out: v => `<p class="big">Даже если ${or(v('wr-1'), 'худшее')}, я ${or(v('wr-2'), 'мой план')}.</p><p><b>Скорее всего будет так:</b> ${or(v('wr-3'), 'лучшее и вероятное')}</p>` },
  angerm: { f: [['an-b', 'Какая моя граница была нарушена?', 'Со мной нельзя говорить унизительно'], ['an-d', 'Что я сделаю иначе в следующий раз?', 'Скажу «стоп» на первой фразе, а не на десятой']],
    out: v => `<p class="big">Моя злость защищала: ${or(v('an-b'), 'что она защищала')}.</p><p class="big">Теперь я ${or(v('an-d'), 'моё действие')}.</p>` },
  newdec: { wide: false, f: [['nd-kid', 'Что ребёнок решил тогда?', 'Я никому не [[нужна|нужен]]', { line: true }], ['nd-new', 'Что ты решаешь теперь?', 'Я [[нужна|нужен]] себе, и я умею выбирать тех, кто рядом', { line: true }], ['nd-act', 'Один поступок, который это доказывает', 'Позвоню другу [[первой|первым]]', { line: true }]],
    out: v => `<p class="note">Тогда</p><p class="big">«${or(bare(v('nd-kid')), 'детское решение')}»</p><p class="note">Теперь</p><p class="big">«${or(bare(v('nd-new')), 'новое решение')}»</p><p><b>Сделаю:</b> ${or(v('nd-act'), 'поступок')}</p>` },
  family: { f: [['fm-1', 'Какую фразу о жизни повторяли бабушки и дедушки?', '«Живи тихо, не высовывайся»', { line: true }], ['fm-2', 'А мама и папа?', '«Кому ты [[нужна|нужен]] со своими идеями»', { line: true }], ['fm-3', 'От чего эта фраза их когда-то спасала?', 'Кто высовывался, того забирали'], ['fm-4', 'Что из этого ты берёшь, а что возвращаешь?', 'Беру осторожность. Возвращаю страх быть [[заметной|заметным]]']],
    out: v => `<p class="big">«${or(bare(v('fm-1')), 'фраза старших')}» → «${or(bare(v('fm-2')), 'фраза родителей')}»</p><p>Им это помогло: ${or(v('fm-3'), 'как спасало')}. Спасибо. Время другое.</p><p class="big">${or(v('fm-4'), 'что беру, что возвращаю')}</p>` },
  envy: { f: [['ev-who', 'Кому завидую и чему именно?', 'Девочке с новой машиной и кучей сумок', { line: true }], ['ev-real', 'Что за этим стоит на самом деле?', 'Лёгкость. Она не пашет до ночи и умеет просить'], ['ev-step', 'Первый маленький шаг присвоить это себе', 'Попросить о помощи с проектом сегодня до вечера', { line: true }]],
    out: v => `<p class="note">Зависть показала</p><p class="big">Мне нужна не «${or(bare(v('ev-who')), 'картинка')}», а ${or(v('ev-real'), 'что за ней')}.</p><p><b>Беру себе:</b> ${or(v('ev-step'), 'первый шаг')}</p>` },
  origin: { f: [['or-q', 'Какое качество тебя восхищает, а себе не разрешаешь?', 'Она спокойно говорит людям «нет»', { line: true }], ['or-when', 'Когда так вести себя было небезопасно? Кто наступал на твои границы?', 'В родительском доме свои правила, спорить нельзя, иначе неделя молчания'], ['or-now', 'Что изменилось с тех пор?', 'Я живу отдельно, [[сама|сам]] плачу, меня нельзя оставить без ужина'], ['or-dose', 'Где попробуешь это качество в маленькой дозе?', 'Скажу «нет» на лишнюю встречу в среду', { line: true }]],
    out: v => `<p class="big">Тогда ${or(v('or-q'), 'это качество')} было опасно: ${or(v('or-when'), 'почему')}.</p><p class="big">Сейчас ${or(v('or-now'), 'что изменилось')}.</p><p>Возвращаю себе дозу: ${or(v('or-dose'), 'маленькая проба')}</p><p class="note">Маленькая доза показывает психике, что теперь это безопасно. Тогда она перестаёт тормозить.</p>` },
  bound: { f: [['bn-fact', 'Факт. Что человек делает?', 'Когда ты повышаешь голос', { line: true }], ['bn-feel', 'Что со мной?', 'я сжимаюсь и перестаю тебя слышать', { line: true }], ['bn-want', 'Чего я хочу?', 'Говори со мной спокойно', { line: true }], ['bn-then', 'Что сделаю я, если это продолжится?', 'я выйду и вернусь через полчаса', { line: true }]],
    out: v => `<p class="big">«${or(v('bn-fact'), 'Когда ты…')}, ${or(v('bn-feel'), 'со мной…')}. ${or(v('bn-want'), 'Я хочу…')}. Если нет, ${or(v('bn-then'), 'я сделаю…')}».</p><p class="note">Граница это то, что сделаешь ты. «Не смей» это просьба с кулаками.</p>` },
  ask: { f: [['as-what', 'Чего я хочу? Так, чтобы можно было сфотографировать.', 'Букет красных роз', { line: true }], ['as-why', 'Почему мне это важно?', 'Я чувствую, что ты обо мне думаешь', { line: true }], ['as-no', 'Если откажет, что я сделаю?', 'Спрошу, что возможно. Или куплю себе [[сама|сам]] и не буду считать это доказательством нелюбви']],
    out: v => `<p class="big">«Хочу попросить: ${or(v('as-what'), 'чего хочу')}. Мне это важно, потому что ${or(v('as-why'), 'почему')}. Как тебе?»</p><p>И отказ не конец света: ${or(v('as-no'), 'мой план')}</p>` },
  deal: { f: [['dl-sign', 'Как понять, что крышу сейчас сорвёт? У меня и у него.', 'Я говорю быстро и тычу фактами. Он замолкает и смотрит в сторону'], ['dl-word', 'Наше стоп-слово', 'Чайник', { line: true }], ['dl-time', 'На сколько расходимся? Не меньше 20 минут и не дольше суток.', '40 минут', { line: true }], ['dl-do', 'Что делает каждый в паузе?', 'Я иду гулять, он в душ. Никто не пишет и не строит речь прокурора'], ['dl-back', 'Кто возвращается и с какой фразы?', 'Кто сказал стоп-слово, тот и возвращается: «Я на твоей стороне. Давай ещё раз»'], ['dl-no', 'Чего мы не делаем никогда?', 'Не оскорбляем, не угрожаем уходом, не наказываем молчанием']],
    out: v => `<h4>Наш договор на случай ссоры</h4><p><b>Признаки.</b> ${or(v('dl-sign'), 'как поймём')}</p><p><b>Стоп-слово.</b> ${or(v('dl-word'), 'одно слово')}</p><p><b>Пауза.</b> ${or(v('dl-time'), 'сколько')}. ${or(v('dl-do'), 'что делаем')}</p><p><b>Возвращение.</b> ${or(v('dl-back'), 'кто и как')}</p><p><b>Никогда.</b> ${or(v('dl-no'), 'запреты')}</p>` },
  praise: { f: [['pr-did', 'Что он сделал? Поступок, а не «ты умный».', 'Ты заранее забронировал и всё продумал', { line: true }], ['pr-q', 'Какое качество за этим?', 'надёжность', { line: true }], ['pr-me', 'Что с тобой от этого происходит?', 'мне спокойно, и я могу расслабиться', { line: true }]],
    out: v => `<p class="big">«${or(v('pr-did'), 'Поступок')}. Я вижу в этом ${or(v('pr-q'), 'качество')}. И ${or(v('pr-me'), 'что со мной')}».</p><p class="note">Говори, только если это правда. Лесть чувствуют телом.</p>` },
  skill: { f: [['sk-want', 'Чего хочу?', 'Зарабатывать в два раза больше', { line: true }], ['sk-skill', 'Какого навыка у меня нет? Без стыда, это просто список.', 'Не умею называть цену и не проваливаться в скидку'], ['sk-hold', 'Мне сложнее притянуть или удержать?', 'Притянуть могу, удержать нет: деньги сразу утекают', { line: true }], ['sk-one', 'Самый маленький кусок навыка на эту неделю', 'Назвать цену вслух пять раз перед зеркалом и один раз клиенту', { line: true }]],
    out: v => `<p class="big">Я признаю и принимаю: ${or(v('sk-skill'), 'чего пока не умею')}. Я даю этому место быть.</p><p>Руку на грудь и скажи это вслух. Не для самобичевания, а чтобы перестать тратить силы на притворство.</p><p><b>Слабое место.</b> ${or(v('sk-hold'), 'притянуть или удержать')}</p><p><b>На этой неделе.</b> ${or(v('sk-one'), 'один кусочек')}</p>` },
  woop: { f: [['wo-w', 'Мечта на месяц', 'Взять двух клиентов по новой цене', { line: true }], ['wo-o', 'Самое классное, что будет, когда получится', 'Закрою отпуск и перестану считать каждую покупку', { line: true }], ['wo-b', 'Что ВНУТРИ меня помешает?', 'Испугаюсь паузы после слов о цене и [[сама|сам]] предложу скидку', { line: true }], ['wo-p', 'Если это случится, то я…', 'сделаю выдох, досчитаю до пяти и промолчу', { line: true }]],
    out: v => `<p class="big">Я хочу: ${or(v('wo-w'), 'мечта')}. Тогда ${or(v('wo-o'), 'лучшее')}.</p><p class="big">Если ${or(v('wo-b'), 'внутреннее препятствие')}, то я ${or(v('wo-p'), 'действие')}.</p>` },
  letter: { f: [['fu-how', 'Как у [[неё|него]] это получилось?', '[[Она перестала ждать, что её заметят, и начала говорить первой|Он перестал ждать, что его заметят, и начал говорить первым]]'], ['fu-out', 'Как мне выйти из того, где я сейчас?', 'Закрыть один долг, взять одну неделю тишины и записаться к терапевту'], ['fu-blind', 'Чего я в себе не вижу?', 'Что люди давно меня уважают, а я всё проверяю'], ['fu-word', 'Одна фраза от [[неё|него]], чтобы носить с собой', 'Ты уже можешь', { line: true }]],
    out: v => `<p class="note">Письмо от меня через пять лет</p><p class="big">«${or(bare(v('fu-word')), 'одна фраза')}»</p><p>${or(v('fu-how'), 'как получилось')}</p><p>${or(v('fu-out'), 'как выйти')}</p><p>${or(v('fu-blind'), 'чего не вижу')}</p>` }
};

/* Карточки с переворотом */
/* Линия на карточке: пока закрыто, видно только то, что прилетело. Открыто: что с этим делает инструмент */
const HIT = 'M6 27H18L28 9 42 46 56 7 70 47 84 10 98 43 108 27H120';
const FLINE = {
  react: ['M120 27C140 27 142 7 157 7S173 41 157 41 147 12 178 12 204 27 234 27', 'M120 27H234', 'M120 27C132 27 134 7 147 7H193C206 7 208 27 220 27H234', 'M126 5V49M126 27H234', 'M120 27H176C206 27 206 5 176 5H66M78 0L66 5 78 11', 'M120 27C137 27 141 47 166 47S206 27 234 27'].map(b => `<path class="fa" d="${HIT}"/><path class="fb2" pathLength="1" d="${b}"/>`),
};
/* Монета: одна и та же сила, две стороны. Её поворачивают рукой, и слова меняются вместе с ней.
   На обеих сторонах поровну линий: снаружи они рваные, с изнанки спокойные */
const COIN = (n, back) => Array.from({ length: 9 }, (_, k) => { const R = 40 + k * 11.5, A = (k % 2 ? 4.5 : 7) * (back ? .8 : 1.1), P = Array.from({ length: 241 }, (_, i) => { const a = i / 240 * TAU, w = n * a + k * .7, q = back ? sin(w) : Math.asin(sin(w)) / 1.57 * (1 + .5 * sin(a * 3 + k)); return `${(150 + (R + A * q) * cos(a)).toFixed(1)} ${(150 + (R + A * q) * sin(a)).toFixed(1)}`; }); return `<path d="M${P.join('L')}Z"/>`; }).join('');
const flCoin = (el, id) => {
  const F = FLIP[id], own = id === 'annoy', T = F.map(x => own ? ['', x[1]] : (i => [x[1].slice(0, i + 1).replace('Тёмная сторона: ', ''), x[1].slice(i + 2).replace('Золотая: ', '')])(x[1].indexOf('.'))), up1 = t => t.charAt(0).toUpperCase() + t.slice(1); let i = 0, r = 0, raf = 0, dn = null, side = -1; const seen = new Set();
  el.className = 'cng'; el.innerHTML = g(`<div class="cnl">${fan(F.map(x => x[0]), 'c', { rl: 1, l: own ? 'Кто бесит' : 'Какое качество' })}</div><div class="cnv"><button type="button" class="cn" aria-label="Повернуть монету"><span class="cne"></span><span class="cnf"></span><span class="cnf rv"></span></button><p class="cnh" aria-hidden="true">Поверни монету</p></div><div class="cnt"><h4></h4><div class="cnx"><div><small>${own ? 'Что вижу в другом' : 'Тёмная сторона'}</small><p></p></div><div class="rv"><small>${own ? 'Что это говорит про меня' : 'Та же сила с другой стороны'}</small><p></p></div></div><button type="button" class="lnk" data-nx>${own ? 'Следующий человек' : 'Следующее качество'}</button><p class="sr" aria-live="polite"></p></div>`);
  const cn = $('.cn', el), X = $$('.cnx>div', el), B = $$('.fb', el), W1 = own ? ['бесит', 'хочу'] : ['тень', 'золото'], face = (e, bk) => { e.innerHTML = `<svg viewBox="0 0 300 300" aria-hidden="true"><circle class="o" cx="150" cy="150" r="148"/>${COIN(9 + i * 2, bk)}<circle class="c" cx="150" cy="150" r="46"/></svg><b>${W1[+!!bk]}</b>`; };
  const put = () => { const c = cos(r * Math.PI), bk = c < 0; cn.style.setProperty('--r', (r * 180).toFixed(1) + 'deg'); X[0].style.opacity = part(c, -.1, .6); X[1].style.opacity = part(-c, -.1, .6); X[0].inert = bk; X[1].inert = !bk; if (+bk !== side) { side = +bk; el.classList.toggle('back', bk); } };
  const to = (t, done) => { cancelAnimationFrame(raf); const a = r, t0 = performance.now(), ms = calm || document.hidden ? 0 : 620; const f = n => { const u = ms ? clip((n - t0) / ms) : 1; r = a + (t - a) * (1 - (1 - u) ** 3); put(); if (u < 1) raf = requestAnimationFrame(f); else done?.(); }; f(t0); }, told = () => { const bk = side > 0; if (bk) { seen.add(i); B[i].classList.add('ok'); } $('.sr', el).textContent = plain(X[side].innerText); };
  const set = (n, first) => { i = n; B.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); face($$('.cnf', el)[0]); face($$('.cnf', el)[1], 1); $('h4', el).innerHTML = g(F[i][0]); $('p', X[0]).innerHTML = g(own ? 'Кажется, дело только в <<нём|ней>>. Поверни монету: чего ты себе не разрешаешь?' : up1(T[i][0])); $('p', X[1]).innerHTML = g(up1(T[i][1])); if (!first) { r = r % 2; to(0); } else put(); };
  cn.addEventListener('pointerdown', e => { dn = { x: e.clientX, r, m: 0 }; cancelAnimationFrame(raf); cn.setPointerCapture?.(e.pointerId); }); cn.addEventListener('pointermove', e => { if (!dn) return; const d = e.clientX - dn.x; dn.m = Math.max(dn.m, Math.abs(d)); r = dn.r + d / 240; put(); });
  let drg = false; const end = () => { if (!dn) return; drg = dn.m > 6; if (drg) { const v = r - dn.r, base = Math.round(dn.r); to(base + (Math.abs(v) > .22 ? Math.sign(v) * Math.max(1, Math.round(Math.abs(v))) : 0), told); } dn = null; }; cn.addEventListener('pointerup', end); cn.addEventListener('pointercancel', end);
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b === cn) { if (drg) { drg = false; return; } to(Math.round(r) + 1, told); } else if (b.dataset.c) set(+b.dataset.c); else if ('nx' in b.dataset) set((i + 1) % F.length); });
  set(0, 1); strands($('.fan', el));
};
/* Укол летит в тебя. Что с ним станет дальше, решает инструмент в руке */
const flLine = (el, id) => {
  const F = FLIP[id], V = FLINE[id]; let i = 0; el.className = 'fll'; el.innerHTML = g(`<figure class="fls"><svg viewBox="0 0 240 78" role="img"><text x="6" y="8">укол</text><path class="fa" d="${HIT}"/><g class="q"></g><path class="gr" d="M100 62H140"/><path class="m" transform="translate(120 62) scale(.86)" d="${MAN}"/><text class="e" x="234" y="8" text-anchor="end"></text></svg></figure>${fan(F.map(x => x[0]), 'c', { rl: 1, l: 'Инструменты' })}<div class="flt" aria-live="polite"><h4></h4><p></p></div>`);
  const OUT = ['отлетел шуткой', 'не за что зацепиться', 'пауза, и ты вернёшься', 'дальше не идёт', 'вернулся хозяину', 'прошёл мимо'], set = n => { i = n; $$('.fb', el).forEach((b, j) => b.setAttribute('aria-pressed', j === i)); $('.q', el).innerHTML = V[i].replace(/<path class="fa"[^>]*\/>/, ''); $('.e', el).textContent = OUT[i]; $('h4', el).innerHTML = g(F[i][0]); $('p', $('.flt', el)).innerHTML = g(F[i][1]); $('svg', el).setAttribute('aria-label', `Укол: ${OUT[i]}`); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) set(+b.dataset.c); }); set(0); strands($('.fan', el));
};
W.flip = (el, id) => (id === 'react' ? flLine : flCoin)(el, id);
const FLIP = {
  annoy: [
    ['Громкая. Орёт и не стесняется', 'Я [[запретила|запретил]] себе злиться вслух. Та самая злая мегера, которой нельзя было быть. Хочу права на голос.', 'Бесит'], ['С сумками и машиной, ничего не делает', 'Хочу такой же лёгкости: просить, получать и не пахать до смерти, чтобы заслужить.', 'Бесит'], ['Матерится при людях', 'Хочу свободы не быть [[удобной и приличной|удобным и приличным]] двадцать четыре часа.', 'Бесит'], ['Хвастается своими успехами', 'Хочу, чтобы меня видели. И разрешения гордиться без «ну просто повезло».', 'Бесит'], ['Ленится и не стыдится', 'Хочу отдыхать без оправданий. Мой драйвер «Торопись» сейчас в ярости.', 'Бесит'], ['Очень духовная и всех прощает', 'Иногда за светлой улыбкой спрятано презрение. А во мне? Кого я тихо считаю ниже себя?', 'Бесит'], ['Флиртует и чувствует себя желанной', 'Хочу нравиться и не чувствовать за это стыда. Дома за такое могли назвать нехорошим словом.', 'Бесит'], ['Наглый, лезет вперёд', 'Хочу называть свою цену и занимать место. Наглость с уважением называется уверенность.', 'Бесит']],
  scale: [
    ['Сила', 'Тёмная сторона: давлю, командую. Если запретить её целиком, вместе с давлением уходит умение вести.', 'Золото рядом с тенью'], ['Злость', 'Тёмная сторона: крушу. Золотая: защищаю себя и своих. Одна энергия, разный руль.', 'Золото рядом с тенью'], ['Эгоизм', 'Тёмная сторона: мне плевать на других. Золотая: я тоже есть в списке.', 'Золото рядом с тенью'], ['Хитрость', 'Тёмная сторона: обману. Золотая: придумаю, найду ход, договорюсь.', 'Золото рядом с тенью'], ['Сексуальность', 'Тёмная сторона: стыд и «таких не уважают». Золотая: я [[живая|живой]] и мне это нравится.', 'Золото рядом с тенью'], ['Лень', 'Тёмная сторона: ничего не хочу. Золотая: берегу силы и не бегу туда, куда мне не надо.', 'Золото рядом с тенью']],
  react: [
    ['Шутка', 'Когда кольнули слегка и отношения дороги. «О, премия за тактичность уходит…» Не годится, если шутишь каждый раз вместо «мне больно».', 'Инструмент'], ['Покерфейс', 'Когда ждут, что ты взорвёшься. Лицо спокойное, пауза, взгляд. Тишина звучит громче крика.', 'Инструмент'], ['Выйти из комнаты', 'Когда идёт на повышенных. Скажи, когда вернёшься. Без этого уход превращается в наказание игнором.', 'Инструмент'], ['Одна фраза', '«Со мной такой тон недопустим. Успокоишься, поговорим». Повторяй теми же словами, не объясняй по кругу.', 'Инструмент'], ['Вопрос', '«Что ты сейчас хочешь этим сказать?» Возвращает колкость хозяину, а ты остаёшься [[целой|целым]].', 'Инструмент'], ['Дать место его тени', 'Он злится, и это его чувство. Не чини, не спасай, не ввязывайся. «Вижу, что ты злишься. Я рядом, когда будешь готов говорить».', 'Инструмент']]
};

/* Отметки с прогрессом */
W.list = (el, id) => {
  const L = LISTS[id];
  el.innerHTML = `<div class="mk"><div>${L.map((t, i) => check(`${id}-${i}`, g(t))).join('')}</div>${w('own', 'l:' + id)}</div>`;
  bindFields(el); W.own($('[data-w=own]', el), 'l:' + id);
};
const LISTS = {
  no7: ['Первое. «Нет» продавцу, рассылке, лишнему кофе. Разминка.', 'Второе. «Нет» без объяснений. Просто «спасибо, нет».', 'Третье. «Нет» на работе или в быту, где обычно соглашаешься.', 'Четвёртое. «Нет» другу или подруге. Мягко и твёрдо.', 'Пятое. «Нет» семье. Одно, небольшое.', 'Шестое. «Нет» партнёру или человеку, чьё мнение для тебя важно.', 'Седьмое. «Нет» [[самой|самому]] себе: внутренней бабке, которая гонит мыть полы в полночь.'],
  ask7: ['Спроси у прохожего дорогу, даже если знаешь.', 'Попроси в кафе то, чего нет в меню.', 'Попроси коллегу о мелочи.', 'Попроси скидку. Спокойно, с улыбкой.', 'Попроси близкого о том, что обычно делаешь [[сама|сам]].', 'Попроси о подарке или внимании словами, а не намёком.', 'Попроси о деньгах, цене или прибавке.']
};
