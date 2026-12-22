/* ---------- Своя линия: одно касание в день. Те же формы, что и во всех историях ---------- */
const dk = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysAgo = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const FEEL = ['calm', 'clear', 'build', 'fear', 'anger', 'loop', 'sad', 'off'];
/* Что делать с таким днём: одно действие и куда пойти, если хочется глубже */
const ADV = {
  calm: ['Запиши одним словом, что сегодня помогло. Пригодится в плохой день.', '#me', 'Посмотреть на всю линию'],
  clear: ['Ясная голова редкий гость. Хороший день, чтобы сказать трудное одной фразой.', '#borders', 'Собрать фразу'],
  build: ['Скажи одну фразу, пока это двойка. Тогда не придётся орать на десятке.', '#anger', 'Куда девается проглоченное'],
  fear: ['Сначала тело: ступни в пол, выдох длиннее вдоха, одна минута. Думать потом.', '#safety', 'Минута дыхания'],
  anger: ['Злость охраняет границу. Спроси её: какую?', '#anger', 'Дать злости работу'],
  loop: ['В голове у мысли нет конца, а на бумаге есть. Выпиши всё.', '#thoughts', 'Поймать мысль'],
  sad: ['Грусть не чинят. Ей дают плед и одного живого человека.', '#now', 'Что сделать прямо сейчас'],
  off: ['Пусто часто бывает от усталости. Сначала еда, тёплая вода, сон.', '#safety', 'Вернуться в тело']
};
const feltOn = k => (S.log || {})[k];
const lastDays = n => Array.from({ length: n }, (_, i) => feltOn(dk(daysAgo(i)))).filter(Boolean);
W.week = (el, a) => {
  /* На карте столько недель, сколько уже есть отметок: от двух до четырёх */
  const now = dk(daysAgo(0)), old = Object.keys(S.log || {}).sort()[0], rows = +a > 1 ? Math.max(2, Math.min(+a, Math.ceil((Math.round((daysAgo(0) - new Date((old || now) + 'T12:00:00')) / 864e5) + 1) / 7))) : 1; let sel = now;
  const cell = n => { const d = daysAgo(n), k = dk(d), v = feltOn(k); return `<button type="button" data-d="${k}" data-ago="${n}" aria-pressed="${k === sel}" aria-label="${d.getDate()} ${MON[d.getMonth()]}: ${v ? ST[v[0]] : 'не отмечено'}"><span>${n ? '' : '<b class="td">сегодня</b>'}<span class="${n ? '' : 'nt'}"><b>${WD[d.getDay()]}</b> ${d.getDate()}</span></span><em class="k${v ? kind(v[0]) : ''}">${v ? ST[v[0]] : ''}</em></button>`; };
  const draw = () => $$('.wkr', el).forEach(r => {
    const sv = $('svg', r), w = r.clientWidth, h = sv.clientHeight, c = w / 7; if (!w) return; sv.setAttribute('viewBox', `0 0 ${w} ${h}`); let dot = '';
    sv.innerHTML = $$('button', r).map((b, i) => { const v = feltOn(b.dataset.d), x0 = i * c, Q = v ? Array.from({ length: 111 }, (_, j) => { const [x, y] = at(v[0], j / 110, c < 120); return [x0 + x * c, 8 + y * (h - 16)]; }) : 0; if (b.dataset.d === sel) { const q = Q ? Q[62] : [x0 + c / 2, h / 2]; dot = `<circle class="halo" r="17" cx="${q[0]}" cy="${q[1]}"/><circle class="me" r="9.5" cx="${q[0]}" cy="${q[1]}"/>`; } return Q ? `<path class="lit k${kind(v[0])}" d="${dPath(Q)}"/>` : `<path class="old" d="M${x0 + 3} ${h / 2}H${x0 + c - 3}"/>`; }).join('') + dot;
  });
  const up = foc => {
    const v = feltOn(sel), n = Math.round((daysAgo(0) - new Date(sel + 'T12:00:00')) / 864e5), d = daysAgo(n), L = lastDays(rows * 7), ad = v && ADV[v[0]];
    const top = FEEL.map(f => [f, L.filter(x => x[0] === f).length]).sort((a, b) => b[1] - a[1])[0], low = lastDays(14).filter(x => x[0] === 'sad' || x[0] === 'off').length;
    (el.closest('.stage') || el).dataset.k = v ? kind(v[0]) : 'n';
    el.innerHTML = `${Array.from({ length: rows }, (_, r) => `<div class="wkr"><svg aria-hidden="true"></svg><div class="wkd">${Array.from({ length: 7 }, (_, i) => cell((rows - r) * 7 - 1 - i)).join('')}</div></div>`).join('')}
<div class="wkp"><p><b>${n ? `${d.getDate()} ${MON[d.getMonth()]}` : 'Сегодня'}:</b> на что похоже внутри?</p><div class="feel" role="group" aria-label="Состояние">${FEEL.map(f => `<button type="button" data-f="${f}" aria-pressed="${v?.[0] === f}">${glyph(f)}${ST[f]}</button>`).join('')}</div>
${v ? `<div class="wka"><p aria-live="polite">${ad[0]} <a href="${ad[1]}">${ad[2]}</a></p><label for="wk-word"><span>Одним словом, из-за чего</span><input type="text" id="wk-word" maxlength="60" value="${esc(v[1] || '')}" placeholder="Например, звонок мамы" autocomplete="off"></label></div>` : ''}</div>
${rows > 1 && L.length > 2 ? `<p class="wks">Отмечено дней: ${L.length}. Чаще всего ${ST[top[0]]}: ${top[1]}. Дней, когда было спокойно или ясно: ${L.filter(x => kind(x[0]) === 'g').length}.</p>` : ''}
${low >= 10 ? `<p class="wks"><b>Десять и больше тяжёлых дней за две недели.</b> Это уже не характер и не лень. Покажись врачу или психотерапевту, с этим помогают. <a href="https://findahelpline.com" target="_blank" rel="noopener">Линии помощи по странам</a></p>` : ''}`;
    draw(); if (foc) $(foc, el)?.focus({ preventScroll: true });
  };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) { sel = b.dataset.d; up(`[data-d="${sel}"]`); } if (b.dataset.f) { const L = S.log ||= {}, f = b.dataset.f; if (L[sel]?.[0] === f) delete L[sel]; else L[sel] = [f, L[sel]?.[1] || '']; save(); up(`[data-f="${f}"]`); } });
  el.addEventListener('input', e => { if (e.target.id === 'wk-word' && feltOn(sel)) { S.log[sel][1] = e.target.value; save(); } });
  up(); new ResizeObserver(draw).observe(el);
};

/* ---------- С собой: одна вещь из каждого дня уходит в обычную жизнь ---------- */
const takeList = c => `<div class="take" role="group" aria-label="Что беру с собой">${c.life.map((l, i) => `<button type="button" data-take="${c.id}" data-i="${i}" aria-pressed="${S.plan?.[c.id] === i}"><span>${l}</span><em>${S.plan?.[c.id] === i ? 'со мной' : 'взять с собой'}</em></button>`).join('')}</div><p class="note">Возьми одно. Оно будет ждать тебя на странице «28 дней», пока не попробуешь.</p>`;
const taken = () => Object.entries(S.plan || {}).map(([id, i]) => [CH.find(c => c.id === id), i]).filter(x => x[0]?.life[x[1]]);
const bag = all => { const T = taken().filter(([c]) => all || !S.ck['pl-' + c.id]).slice(all ? 0 : -3); return T.length ? `<div class="bag"><h3>С собой в обычную жизнь</h3>${T.map(([c, i]) => check('pl-' + c.id, `${c.life[i]} <small>день ${dayOf(c.id)}</small>`)).join('')}</div>` : ''; };
