/* ---------- Страницы ---------- */
const stageOf = n => STAGES[n - 1];
const doneN = () => CH.filter(c => S.done[c.id]).length;
const nextCh = () => CH.find(c => !S.done[c.id]) || CH[CH.length - 1];
const HL2 = { ok: 'Опора есть', mid: 'Полезный образ', no: 'Осторожно' };
const honList = L => `<p class="mw">Потяни за каждую нитку и проверь, держит ли.</p><ul class="hon rp" data-w="hon">${L.map(([k, t]) => `<li class="${k}"><button type="button" aria-pressed="false">${honRope(k)}<b>${HL2[k]}</b></button><span>${t}</span></li>`).join('')}</ul>`;

const P = {};

/* ---------- Одна линия: 28 дней. Урок или одно маленькое дело ---------- */
const DAYS = () => { const d = topOf('drivers'), wn = topOf('wounds'), b = d && DRV[d], c = wn && WND[wn]; return [
  'safety', ['Утром минута длинного выдоха. Вечером лечь на полчаса раньше.'],
  'request', ['Один раз сказать вслух «я хочу…» и закончить фразу.'],
  'childhood', 'voices', ['Поймать внутреннего критика на одной фразе и ответить ему по-доброму.'],
  'scenario', 'drivers', [b ? `Сказать вслух своё разрешение: «${b.perm}»` : 'Одно дело сделать хорошо, а не идеально.'],
  'wounds', [c ? c.out[0] : 'Попросить поддержки у одного человека.'],
  'thoughts', ['Разобрать на бумаге одну мысль: факт, мысль, мысль честнее.'],
  'anger', ['День мягкости: еда, вода, прогулка. Никаких важных решений.'],
  'rewrite', ['Сделать для себя одну вещь, которую тогда никто не сделал.'],
  'shadow', 'borders', ['Сказать одно «нет» без объяснений.'],
  'love', ['Прямо попросить близкого человека об одной вещи.'],
  'talk', ['Похвалить кого-то за поступок и задать один глубокий вопрос.'],
  'money', ['Назвать вслух свою цену или желание и помолчать.'],
  'future'].map((x, i) => typeof x === 'string' ? { n: i + 1, ch: CH.find(c => c.id === x) } : { n: i + 1, t: x[0] }); };
const DAYN = { safety: 1, request: 3, childhood: 5, voices: 6, scenario: 8, drivers: 9, wounds: 11, thoughts: 13, anger: 15, rewrite: 17, shadow: 19, borders: 20, love: 22, talk: 24, money: 26, future: 28 };
const dayOf = id => DAYN[id];
const dayDone = d => d.ch ? !!S.done[d.ch.id] : !!S.ck['d-' + d.n];
const nowDay = () => DAYS().find(d => !dayDone(d)) || null;
const daysN = () => DAYS().filter(dayDone).length;
const mins = c => Math.max(10, Math.round((c.parts.reduce((a, p) => a + (/(\d+) мин/.exec(p.p.time)?.[1] | 0), 0) + c.parts.length * 1.5) / 5) * 5);
const RANGE = ['Дни 1–4', 'Дни 5–12', 'Дни 13–18', 'Дни 19–21', 'Дни 22–28'];


P.start = () => `
<section class="band wtop" id="world"><div class="in"><div class="wth1"><h1 id="h1" tabindex="-1">Карта одной жизни</h1><p>Ты можешь быть [[любой|любым]]. Нет списка, [[какой ты должна|каким ты должен]] быть. Есть места, где бывает человек, и дороги между ними. Найди, где ты сейчас. Всё остальное откроется прямо здесь.</p></div>${w('world')}</div></section>
${bestMine()}
<section class="band"><div class="in"><div><h2>Прежде чем начать</h2><p>Всё, что напишешь, лежит только в этом браузере. Сайт помогает понять себя, но не заменяет терапевта, особенно с травмой, депрессией и насилием.</p><p>Обращаться ко мне:</p><div class="chips">${[['f', 'она'], ['m', 'он']].map(([k, t]) => `<button type="button" class="chip" data-sex="${k}" aria-pressed="${S.sex === k}">${t}</button>`).join('')}<button type="button" class="chip" data-easy aria-pressed="${!!S.easy}">Лёгкое чтение: крупнее и просторнее</button></div></div></div></section>`;
/* Весь путь в объёме */
P.way = () => { const d = nowDay(), n = daysN(), began = n > 0 || S.story || Object.keys(S.f).length > 0; return `<section class="hero" id="hero"><div class="txt"><div>${!d ? `<h1 id="h1">28 дней пройдено</h1><p>Нить распутана. Старая программа ещё будет возвращаться, и это нормально. Ты уже знаешь, как вернуться на линию.</p>` : began ? `<h1 id="h1">${d.ch ? d.ch.title : 'Сегодня одно дело'}</h1><p>День ${d.n} из 28. ${d.ch ? d.ch.lead : d.t}</p>` : `<h1 id="h1">Не знаешь, куда идти? Иди по нитке.</h1><p>Детские решения, обиды, чужие голоса: всё смоталось в один клубок. Распутаем его за 28 дней. Каждый день одна тема или одно дело, по порядку.</p>`}
<div class="row night act">${!d ? '<a class="btn" href="#me">Открыть мою карту</a>' : d.ch ? `<a class="btn" href="#${d.ch.id}">${began ? `Открыть день ${d.n}` : 'Начать с первого дня'}</a>` : `<button type="button" class="btn" data-deed="${d.n}">Сделано, закрыть день ${d.n}</button>`}<a class="btn g" href="#start" data-today>Показать на карте жизни</a></div></div></div>
<div class="wrap" id="knot"><canvas aria-hidden="true"></canvas><div class="dots">${STAGES.map((s, i) => `<a href="#${CH.find(c => c.st === s.n).id}" style="left:${10 + i * 20}%;top:50%" tabindex="-1">${s.name}</a>`).join('')}</div><button type="button" class="pull" id="pull" aria-pressed="false">Потянуть за нитку</button></div>
<div class="lv" id="lv" hidden><div class="lvt"></div><button type="button" class="lvx btn g">Закрыть путь</button><div class="lvc" aria-live="polite"></div><div class="lvn"><button type="button" data-lv="-1" aria-label="Предыдущий день"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div><input type="range" min="1" max="28" value="1" aria-label="День пути"><div class="lvs">${STAGES.map((s, i) => `<button type="button" class="s${s.n}" data-st="${i}" style="flex:${[4, 8, 6, 3, 7][i]}">${s.name}</button>`).join('')}</div></div><button type="button" data-lv="1" aria-label="Следующий день"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div></section><section class="band" id="days"><div class="in ${taken().length ? 'half' : ''}"><div><h2>28 дней на одной нити</h2><p class="mw">Петли это то, что ещё впереди. Закрываешь день, и нитка на этом месте распрямляется. Нажми на любой день и посмотри, что в нём. Его можно растянуть на три, долгов тут нет.</p></div>${bag()}</div><div class="in">${w('d28')}</div></section>
<section class="band pr"><div class="in"><h2>Почему такой порядок</h2><div class="two">${see('order', 0)}<div class="body"><p>Каждый этап стоит на предыдущем. Вынь любой и посмотри, что будет дальше по нитке.</p><p><a href="#why">Как этот порядок проверяли</a></p><p>Хочешь увидеть все пять этапов на одном примере? <a href="#story">Пройди одну ситуацию целиком</a>, это пять минут.</p></div></div></div></section>`; };
P.story = P_story; P.now = P_now;

const TEAS = { safety: 'Окно, дыхание, заземление, сон. И что делать, когда накрыло.', request: 'Есть, хочу, не надо. И перевод жалобы в запрос.', childhood: 'Что решил ребёнок до семи лет и почему круг крутится.', voices: 'Бабка на лавке, Взрослый и Ребёнок. Настраиваем хор.', scenario: 'Геракл, Сизиф, Арахна, Дамокл, Тантал и забытый шестой.', drivers: 'Пять приказов и разрешения, которые их отменяют.', wounds: 'Отвержение, неполноценность, отшельник, порядок, насилие.', thoughts: 'Почему видим только то, во что верим. Двенадцать искажений.', anger: 'Обида, аутоагрессия, карта тела и практика «Со мной так нельзя».', rewrite: 'Кинозал, переписать сцену, послания рода, отгоревать.', shadow: 'Что бесит, что восхищает и при чём тут деньги.', borders: 'Тренажёр ответов, неделя «нет», лестница просьб.', love: 'Привязанность, игры, треугольник, договор до ссоры.', talk: 'Глубокие вопросы, точная похвала, психотипы, таблица голода.', money: 'Потолок, поток денег, навык и мечта с планом.', future: 'Письмо из будущего, слепые зоны и что дальше.' };
CH.forEach(c => c.teaser = TEAS[c.id]);

/* День: одна мысль на экране, и порядок всегда один: увидеть, понять, попробовать */
const row = (label, html, cls = '') => `<section class="rw ${cls}"><h3><i></i>${label}</h3><div class="ct">${html}</div></section>`;
const chapter = c => {
  const i = CH.indexOf(c), nx = CH[i + 1], st = stageOf(c.st), n = c.parts.length, D = dayOf(c.id), names = ['Зачем', ...c.parts.map(p => p.h), 'Итог'];
  const lb = (st, t) => `${glyph(st, 40, 20)}<span>${t}</span>`;
  const idea = (p, j) => `<section class="band stage" data-k="g"><div class="in"><p class="lb">${lb('loop', 'Увидеть')}</p><h2 tabindex="-1">${p.h}</h2>${moments(TL[c.id][j], `${c.id}:${j + 1}`)}</div></section>
<section class="band know"><div class="in"><h3 class="lb">${lb('build', 'Понять')}</h3><p class="cr" hidden></p><div class="two">${see(c.id, j)}<div class="body">${p.t}<button type="button" class="say" data-say="${j}">Послушать</button></div></div></div></section>
<section class="band pr do"><div class="in"><p class="lb">${lb('clear', 'Попробовать')}</p><p class="cr" hidden></p><div class="hd"><h3>${p.p.h}</h3>${p.p.time ? `<span>${p.p.time}</span>` : ''}</div>${p.p.d ? `<p class="mw">${p.p.d}</p>` : ''}<div class="wd">${MINE[c.id + j] ? `<div class="mk${MINE[c.id + j].wide ? ' w1' : ''}"><div>${p.p.w}</div>${w('own', c.id + j)}</div>` : p.p.w}</div></div></section>`;
  return `<article class="s${c.st} chap" data-ch="${c.id}"><header class="open band"><div class="in"><div><p class="where"><b>День ${D} из 28</b> · ${st.name} · около ${mins(c)} минут</p><h1 id="h1" tabindex="-1">${c.title}</h1><p class="lead">${c.lead}</p></div>${twoBox(c.id)}</div></header>
<nav class="knots" aria-label="Части дня"><ol>${names.map((t, k) => `<li><button type="button" data-k="${k}"><i></i><span>${t}</span></button></li>`).join('')}</ol></nav>
<div class="scr" data-scr="0"><div class="band"><div class="in flow"><h2 tabindex="-1">Зачем этот день</h2>${RECALL[c.id] ? row('Вспомни', `<p class="rq">${RECALL[c.id][0]}</p><details><summary>Сначала ответь [[сама|сам]], потом открой</summary><p>${RECALL[c.id][1]}</p></details>`) : ''}${row('Почему сегодня', see('sk-' + c.id, 0))}${row('Твоя ситуация', lensCard(c.id))}</div></div></div>
${c.parts.map((p, j) => `<div class="scr" data-scr="${j + 1}">${idea(p, j)}</div>`).join('')}
<div class="scr" data-scr="${n + 1}"><div class="band"><div class="in flow"><h2 tabindex="-1">Итог дня ${D}</h2>${row('Твой след за день', trailBox(c.id))}${row('В обычной жизни', takeList(c))}${row('Насколько это доказано', honList(c.hon))}${row('Больше по теме', dayTopics(c))}${row('Закрыть день', `<div class="pr box"><p>Достаточно одного пункта, который правда.</p>${c.done.map((d, j) => check(`dn-${c.id}-${j}`, d)).join('')}<div class="row mt"><button type="button" class="btn" data-done="${c.id}">Закрыть день ${D}</button>${nx ? `<a href="#${nx.id}">Сразу к следующей теме: ${nx.title.toLowerCase()}</a>` : ''}</div></div>`)}</div></div>${`<div class="band soft"><div class="in"><h2>С чем связан этот день</h2>${w('net', c.links.concat(nodesOfDay(c.id)).filter((k, i, A) => A.indexOf(k) === i).join())}</div></div>`}</div>
${c.safe ? `<section class="band s1 fill"><div class="in"><div style="max-width:70ch">${c.safe}<div class="row mt night"><a class="btn" href="https://findahelpline.com" target="_blank" rel="noopener">Найти линию помощи в своей стране</a></div></div></div></section>` : ''}
<div class="pager"><div class="in"><button type="button" class="btn g" data-go="-1">Назад</button><button type="button" class="btn" data-go="1"></button><button type="button" class="lnk" data-all></button></div></div></article>`;
};
const paging = c => {
  const el = $('.chap', main), names = ['Зачем', ...c.parts.map(p => g(p.h)), 'Итог'], last = names.length - 1, rd = roadOf($('.knots', el), c), SC = $$('.scr', el), words = () => SC.forEach((s, j) => j && j < last && carry(s, c, j)); S.pos ||= {}; let k0 = -1;
  el.addEventListener('way', e => { const { j, b } = e.detail; rd.draw(); words(); $('[data-w=trail]', el)?.up(); if (!j) $(`[data-a="sk-${c.id}:0"] [data-p="${b === 'n' ? 0 : 1}"]`, el)?.click(); });
  const up = foc => { const k = Math.min(S.pos[c.id] || 0, last), all = !!S.all; el.classList.toggle('all', all); el.classList.toggle('deep', !all && k > 0);
    $$('.scr', el).forEach((s, j) => s.hidden = !all && j !== k); $$('.knots button', el).forEach((b, j) => { b.classList.toggle('on', j <= k); if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const [bk, fw] = $$('.pager [data-go]', el); bk.disabled = !k; bk.hidden = fw.hidden = all; fw.hidden ||= k === last; fw.textContent = k < last ? 'Дальше: ' + names[k + 1] : ''; rd.draw(); rd.go(k); if (!all && k0 >= 0 && k0 !== k) { SC[k].style.setProperty('--sd', k > k0 ? 1 : -1); SC[k].classList.remove('come'); void SC[k].offsetWidth; SC[k].classList.add('come'); } k0 = k; $('.pager [data-all]', el).textContent = all ? 'Показывать по одной мысли' : 'Показать весь день сразу';
    if (foc) { const h = $('.scr:not([hidden]) h2', el); if (!all) { h?.focus({ preventScroll: true }); $('.knots', el).scrollIntoView({ block: 'start' }); } } };
  el.addEventListener('click', e => { const b = e.target.closest('.knots [data-k],.pager [data-go],.pager [data-all]'); if (!b) return; if ('all' in b.dataset) { S.all = !S.all; save(); up(1); return; }
    const to = b.dataset.k != null ? +b.dataset.k : (S.pos[c.id] || 0) + +b.dataset.go; S.pos[c.id] = Math.max(0, Math.min(last, to)); save(); if (S.all && b.dataset.k != null) { up(); $(`[data-scr="${to}"]`, el).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } else up(1); }); words(); up(); if (rdOf(c.id)[0] === 'o') $(`[data-a="sk-${c.id}:0"] [data-p="1"]`, el)?.click();
};

/* Карта связей */
let mapSel = 'anger';
P.map = () => `<section class="band s1 fill ph"><div class="in two"><div><h1 id="h1" tabindex="-1">Как всё связано</h1></div><div><p>Ни одна беда не живёт отдельно. Потяни за нитку и увидишь, что за чем идёт, почему и где её можно перерезать.</p></div></div></section>
<section class="band" id="allsky"><div class="in"><h2>Весь клубок сразу</h2><p class="mw">Сначала целая картина. Потом нажимай на слово, и останется только его нитка: откуда она идёт и к чему ведёт. Отмечай своё, и клубок станет твоим.</p>${w('sky')}</div></section>
<section class="band soft"><div class="in"><h2>Рассмотреть одно вблизи</h2><p class="mw">Здесь то понятие, которое ты [[выбрала|выбрал]] выше. Нажми на соседнее слово, и клубок перекатится туда.</p><div data-w="net"></div></div></section>
<section class="band" id="whole"><div class="in"><h2>Шесть слоёв, и где в них ты</h2><p class="mw">Так психология объясняет путь от детства до сегодняшнего вечера. Отметь, что про тебя, и загорится твоя нитка.</p><div data-w="whole"></div></div></section>
<section class="band soft"><div class="in"><h2>Потяни за нитку</h2>${w('chain')}</div></section>
<section class="band stage" data-k="t"><div class="in"><h2>Как это запуталось</h2>${moments([['Детство', 'Ребёнок принял решение о себе.', 'sad'], ['Фильтр', 'Стал замечать только то, что его подтверждает.', 'build'], ['Сценарий', 'Повёл к одному и тому же финалу.', 'loop'], ['Драйвер', 'Погнал быстрее и лучше.', 'fear'], ['Рана', 'Осталась и болит, когда заденут.', 'sad'], ['Злость', 'Спряталась или полетела в себя.', 'anger'], ['Тень', 'Часть тебя ушла туда вместе с ней.', 'off']])}</div></section><section class="band stage" data-k="g"><div class="in"><h2>Как это распутывается</h2>${moments([['Опора', 'Тело спокойно, можно думать.', 'calm'], ['Ясная голова', 'Факт отдельно, придумка отдельно.', 'clear'], ['Злость', 'Получила работу: охранять границу.', 'up'], ['Ребёнок', 'За ним пришли. Решение другое.', 'up'], ['Золото', 'Спрятанное вернулось домой.', 'up'], ['«Нет» и «прошу»', 'Сказаны вслух, одной фразой.', 'clear'], ['Близость и деньги', 'Приходят к тому, кто их выдерживает.', 'calm']])}</div></section>`;

/* Моя карта */
const mine = () => {
  const sc = topOf('scenario'), d = topOf('drivers'), wn = topOf('wounds'), q = k => val(k);
  return [
    ['Детское решение', q('dc-dec') && `«${esc(bare(q('dc-dec')))}»`, 'childhood', 'Найти в дне 5: «Кто написал программу»'],
    ['Мой сценарий', sc && !zero(S.t.scenario.r) && `${SCEN[sc].name}: «${SCEN[sc].f}»`, 'scenario', 'Пройти тест на сценарий', sc && SCEN[sc].trap],
    ['Кто меня подгоняет', d && !zero(S.t.drivers.r) && `«${DRV[d].name}»`, 'drivers', 'Пройти тест на драйвер', d && DRV[d].price],
    ['Какая рана под этим', wn && !zero(S.t.wounds.r) && WND[wn].name, 'wounds', 'Пройти тест на рану', wn && `Защита бережёт ${WND[wn].guard}.`],
    ['Что защищает моя злость', q('an-b') && esc(q('an-b')), 'anger', 'Сделать практику злости'],
    ['Что было в тени', S.torch.length && S.torch.map(esc).join(', '), 'shadow', 'Посветить фонариком'],
    ['Моё новое решение', (q('nd-new') || q('dc-new')) && `«${esc(bare(q('nd-new') || q('dc-new')))}»`, 'rewrite', 'Переписать сцену'],
    ['Моё разрешение', d && !zero(S.t.drivers.r) && DRV[d].perm, 'drivers', 'Появится после теста на драйвер'],
    ['Мой запрос', q('rq-want') && `Я хочу: ${esc(q('rq-want'))}`, 'request', 'Собрать запрос'],
    ['Фраза от [[будущей|будущего]] себя', q('fu-word') && `«${esc(bare(q('fu-word')))}»`, 'future', 'Сходить на встречу']
  ];
};
const USE = () => `<h2>Как доставать карту в жизни</h2><p class="mw">Карта нужна не на полке. Она нужна в ту минуту, когда несёт.</p>${see('use', 0)}`;
const SAMPLE = `<div class="card" style="margin-top:28px"><h3>Как выглядит собранная карта</h3><p class="note">Придуманный пример, чтобы увидеть нить целиком</p>${[['Детское решение', '«Высовываться стыдно»'], ['Драйвер', '«Радуй других», тогда не выгонят'], ['Рана', 'Неполноценность: сейчас увидят, какая я на самом деле'], ['Сценарий', '«Почти»: блог почти готов уже третий год'], ['Злость', 'Со мной нельзя было так разговаривать'], ['Тень', 'Яркость'], ['Новое решение', '«Мой голос нужен, даже неидеальный»'], ['Поступок', 'Выложила первое видео. Руки тряслись. Никто не умер']].map(([a, b]) => `<p style="margin:.55em 0"><small>${a}</small><br><b>${b}</b></p>`).join('').replace('какая я', '[[какая|какой]] я').replace('Выложила', '[[Выложила|Выложил]]')}</div>`;
P.me = () => {
  const M = mine(), n = M.filter(m => m[1]).length;
  return `<section class="band s1 fill ph"><div class="in two"><h1 id="h1" tabindex="-1">Моя карта</h1><div><p style="font-size:19px">${n ? `Собрано ${n} из ${M.length}. ${n < 4 ? 'Нить уже видна.' : n < M.length ? 'Уже видно, как одно тянет за собой другое.' : 'Вся нить у тебя в руках.'}` : 'Пока пусто, и это честно. Карта соберётся сама, пока ты идёшь день за днём.'}</p><div class="row night s1"><button type="button" class="btn" data-copyme ${n ? '' : 'disabled'}>Скопировать карту</button><button type="button" class="btn g" data-backup>Сохранить копию всего</button></div></div></div></section>
<section class="band" id="myw"><div class="in"><h2>Где я на карте жизни</h2>${w('world', 'mine')}</div></section>
<section class="band stage wkb" data-k="n"><div class="in"><h2>Моя линия</h2><p class="mw">Нажми на любой день, чтобы отметить или поправить.</p><div class="wk" data-w="week" data-a="4"></div></div></section>
<section class="band"><div class="in half"><ul class="chain">${M.map(m => `<li class="${m[1] ? 'has' : ''}"><small>${m[0]}</small>${m[1] ? `<div class="v">${m[1]}</div>${m[4] ? `<p class="note">${m[4]}</p>` : ''}` : `<div><a href="#${m[2]}">${m[3]}</a></div>`}</li>`).join('')}</ul><div>${USE()}${n < 4 ? SAMPLE : ''}</div></div></section>${taken().length ? `<section class="band pr"><div class="in">${bag(1)}</div></section>` : ''}${myWhole()}${bestMine()}${myBal()}${myLens()}${myWins()}`;
};
const lensMine = () => LK.map((k, i) => [k, LENS[k][0], LENS[k][1], val('ln-' + k), i]).filter(x => x[3]);
const meText = () => 'Моя карта\n\n' + mine().filter(m => m[1]).map(m => `${m[0]}: ${plain(g(String(m[1])))}`).join('\n') + (lensMine().length ? `\n\nМоя ситуация: ${plain(g(storyName()))}\n` + lensMine().map(x => `${x[1]}: ${x[3]}`).join('\n') : '') + (taken().length ? '\n\nБеру с собой\n' + taken().map(([c, i]) => plain(g(c.life[i]))).join('\n') : '') + '\n';
const myLens = () => { const L = lensMine(); return `<section class="band s2 pr"><div class="in"><h2>${S.story ? `Моя ситуация: ${storyName()}` : 'Моя ситуация'}</h2>${L.length ? `<ol class="lz">${L.map(x => `<li><small>${x[1]}</small><b>${esc(x[3])}</b></li>`).join('')}</ol><p class="note">${L.length} из 16. Прочитай сверху вниз: это одна нитка.</p>` : '<p>В начале каждого дня есть вопрос про твою ситуацию. Ответы соберутся здесь, и ты прочитаешь их подряд, как одну нитку.</p>'}<div class="row mt"><a class="btn" href="#story">${L.length ? 'Дописать' : 'Выбрать ситуацию'}</a></div></div></section>`; };
const myWins = () => { const V = (S.wins || []).slice(-8).reverse(); return !V.length ? '' : `<section class="band"><div class="in"><h2>Это считается: ${S.wins.length}</h2><ul class="lk">${V.map(([d, i]) => `<li><span><b>${esc(d)}</b></span><span>${NOW[i] ? NOW[i].n : ''}</span></li>`).join('')}</ul></div></section>`; };

/* Честный фильтр */
P.honest = () => `<section class="band s1 fill ph"><div class="in two"><h1 id="h1" tabindex="-1">Что тут наука, а что образ</h1><div><p style="font-size:19px">В психологии рядом лежат проверенное, полезное и опасное. Образ может помогать, даже если он не доказан. Плохо, когда образ выдают за факт и отменяют им врача.</p></div></div></section><section class="band pr s4"><div class="in" data-w="sort"></div></section>
<section class="band"><div class="in"><h2>А что такое эзотерика?</h2><div class="two">${see('eso', 0)}<div class="body"><p>Это знание, которое нельзя проверить: карты, знаки, энергии, карма. Оно умеет утешать и давать красивые картинки. Гештальт с картами Таро ничего плохого не сделает.</p></div></div></div></section>
<section class="band"><div class="in"><h2>Откуда это известно</h2><p>Исследования и обзоры по самым спорным темам, все на английском. Остальные пометки опираются на учебную базу КПТ, схема-терапии и транзактного анализа.</p><ul class="lk">${HON.filter(h => h[3]).map(h => `<li><span><b>${HL[h[1]]}</b></span><span>${h[0]} <a href="${h[3]}" target="_blank" rel="noopener">Источник</a></span></li>`).join('')}</ul></div></section>`;
/* Почему такой порядок */
P.why = () => { const D = [
  ['Зачем опора? Давай сразу к травмам, там самое интересное.', 'Самое интересное там для зрителя. А для того, кто внутри, это второй удар. В работе с травмой давно договорились о трёх этапах: безопасность, проживание, возвращение в жизнь.', 'Опора стоит первой. Ссылка «Помощь» есть наверху каждой страницы.'],
  ['День злости: собрать обидчиков и избить подушку. Все так делают!', 'Делают многие, а в исследованиях злость от этого не падает. Она разогревается.', 'Упор в стену, голос, граница и обязательное остывание. Сила осталась, разгон убрали.'],
  ['Регресс под гипнозом быстрее вытащит всё забытое.', 'Быстрее вытащит и то, чего не было. И человек в это поверит.', 'Работаем с тем, что помнишь. Приём называется переписывание образов, у него есть исследования.'],
  ['«Триггер всегда про тебя». Красиво же.', 'Красиво, пока рядом не тот, кто бьёт. Тогда эта фраза заставляет искать вину в себе.', 'Перед тенью стоят четыре вопроса: моё это или его поступок.'],
  ['Если хвалить только за деньги, он будет больше давать.', 'Возможно. А потом поймёт, что его видят банкоматом, и закроет кассу вместе с душой.', 'Хвалим поступки и качества, которые хочется видеть чаще. Покупки тоже, но не только.'],
  ['Проучить его так, чтобы понял.', 'Наказание учит прятаться, а не понимать.', 'Вместо «проучить» граница: что сделаю я, если это повторится.'],
  ['Заботливый родитель 50, Взрослый 40, Ребёнок 60, критик 5.', 'В сумме 155 процентов. Мысль верная, арифметика нет.', 'Пересчитано до ста: критику 5, забота, Взрослый и Ребёнок делят остальное.'],
  ['Деньги надо ставить первыми, за этим же все приходят.', 'Приходят за деньгами, а застревают на просьбе, стыде и «нет».', 'Деньги идут после границ. Зато там не мотивация, а поток: притянуть, назвать, удержать.'],
  ['Покажи всё сразу, пусть видно, какой это труд.', 'Видно. И закрывается через минуту. Длинный текст понимают головой, а меняются на своей истории.', 'Одна мысль на экране, под ней сразу практика. А в истории есть развилка: выбираешь [[сама|сам]] и видишь оба конца.'],
  ['Нарисуй персонажей, так веселее.', 'Веселее. Но про боль в мультике не думают, его просто смотрят.', 'Вместо рисунков линия: что происходит внутри и в какой момент.'],
  ['[[Прочитала, поняла, пошла|Прочитал, понял, пошёл]] дальше. Зачем возвращаться?', 'Потому что через неделю от прочитанного остаётся «было что-то полезное». Держится то, что пришлось доставать из головы.', 'Каждый день начинается с вопроса «Вспомни» и заканчивается одной вещью, которую берёшь с собой в жизнь.']];
  DISP = D; return `<section class="band s1 fill ph"><div class="in two"><h1 id="h1" tabindex="-1">Как этот порядок проверяли на прочность</h1><div><p style="font-size:19px">Сначала был план. Потом с ним спорили: что будет, если человек попадёт сюда ночью, после ссоры, с тяжёлым детством? Всё, что не выдержало, переделали.</p></div></div></section>
<section class="band"><div class="in"><h2>Одиннадцать споров</h2><p class="mw">Каждая идея звучит хорошо, пока по ней не прошёл живой человек.</p>${w('disp')}</div></section>
<section class="band pr s2"><div class="in"><h2>Что добавлено к заметкам</h2><div>${w('added')}</div></div></section>
<section class="band"><div class="in"><h2>Порядок и что сломается без него</h2>${w('order2')}</div></section>`; };

/* Словарь */
P.words = () => `<section class="band s1 fill ph"><div class="in two"><h1 id="h1" tabindex="-1">Словарь человеческим языком</h1><div><label class="f" for="wq" style="margin:0"><span>Найти слово</span><input type="text" id="wq" placeholder="Например, проекция" autocomplete="off"></label></div></div></section><section class="band"><div class="in">${w('dict')}</div></section>`;
