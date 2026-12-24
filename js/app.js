/* ---------- Навигация, диалоги, запуск ---------- */
const root = document.documentElement, main = $('#main-content'), dlg = $('#dlg'), drawer = $('#drawer');
const ld = (a, b) => S.dark ? b : a, COL = n => [ld('#ffffff', '#07222a'), { 1: [ld('#22332f', '#93aaa5'), ld('#5a716c', '#dbe7e4')], 2: [ld('#0d5647', '#3fae97'), ld('#1f927a', '#8fe3cf')], 3: [ld('#7d1420', '#ff7a66'), ld('#ae363a', '#ffc2b0')], 4: [ld('#1f4470', '#5f9be0'), ld('#3b73b0', '#b0d2f8')], 5: [ld('#8a4524', '#dd9e76'), ld('#c0764d', '#f3d3bd')] }[n]];
let first = true, cur = '', goWeb = false, wantPart = '', wantBo = -1, goNet = false, wJump = false;

function chrome() {
  root.classList.toggle('easy', !!S.easy); { const d = nowDay(), b = $('#b-next'), st = daysN() > 0 || Object.keys(S.f).length > 0; b.innerHTML = !d ? 'Моя карта' : `<span class="wide2">${st ? 'Продолжить: ' : 'Начать: '}</span>день ${d.n}`; b.setAttribute('href', !d ? '#me' : d.ch ? '#' + d.ch.id : '#way'); b.setAttribute('aria-label', !d ? 'Моя карта' : `${st ? 'Продолжить' : 'Начать'}: день ${d.n}`); b.classList.toggle('here', !!d?.ch && cur === d.ch.id); const at = wOf(cur), R = at && wReg(at); $('#strip').innerHTML = g(`<i aria-hidden="true"></i>${WR.map(r => `<button type="button" class="s${r[2]}${R === r ? ' on' : ''}" data-reg="${r[0]}" aria-expanded="false" aria-controls="drawer"><b>${r[5]}</b>${R === r ? `<small>${WM[at][0]}</small>` : ''}</button>`).join('')}`); }
  drawer.innerHTML = `<div class="dmap"></div><div class="quick"><a href="#start" data-body="open">${g("Как я [[устроена|устроен]]")}</a><a href="#start" data-body="me">Где я сегодня</a><a href="#start" data-lens="map">Распутать клубок</a><a href="#way">28 дней</a><a href="#topics">Темы</a><a href="#us">Она и он</a><a href="#now">Прямо сейчас</a><a href="#cases">Ситуации из жизни</a><a href="#lab">Практика в деле</a><a href="#me">Моя карта</a><a href="#map">Как всё связано</a><a href="#story">Одна ситуация целиком</a><a href="#words">Словарь</a><button type="button" data-set>Настройки</button><button type="button" data-help>Помощь, если плохо</button></div><details class="dday"><summary>28 дней по порядку</summary><div class="cols">${STAGES.map(s => `<div><h2>${s.name}</h2><ol>${CH.filter(c => c.st === s.n).map(c => `<li class="${S.done[c.id] ? 'on' : ''}" ${cur === c.id ? 'aria-current="page"' : ''}><a href="#${c.id}">${g(c.title)}</a> <small>день ${dayOf(c.id)}</small></li>`).join('')}</ol></div>`).join('')}</div></details>`;
  $('#foot').innerHTML = `<div class="in tri"><div><h3>Распутать клубок</h3><p>Для самопознания. Не заменяет психотерапевта и врача. Если тебе опасно или хочется причинить себе вред, звони 112 или в экстренную службу своей страны.</p></div><div><h4>Идти</h4><a href="#start" data-body="open">${g("Как я [[устроена|устроен]]")}</a><br><a href="#start" data-body="me">Где я сегодня</a><br><a href="#start" data-lens="map">Распутать клубок</a><br><a href="#way">28 дней на одной нити</a><br><a href="#topics">Темы</a><br><a href="#us">Она и он</a><br><a href="#now">Прямо сейчас</a><br><a href="#cases">Ситуации из жизни</a><br><a href="#lab">Практика в деле</a><br><a href="#story">Одна ситуация целиком</a><br><a href="#map">Как всё связано</a><br><a href="#me">Моя карта</a></div><div><h4>Проверить</h4><a href="#why">Почему такой порядок</a><br><a href="#honest">Что тут наука, а что образ</a><br><a href="#words">Словарь</a><br><button type="button" class="lnk" data-help>Помощь, если плохо</button><br><button type="button" class="lnk" data-set>Настройки</button></div></div>`;
}
/* Меню это и есть карта: на широком экране целиком, на телефоне пять краёв списком */
const openDrawer = (on, reg = '') => { drawer.hidden = !on; $('#b-path').setAttribute('aria-expanded', on && !reg); drawer.dataset.reg = on ? reg : ''; $$('#strip button').forEach(b => b.setAttribute('aria-expanded', on && b.dataset.reg === reg)); if (!on) return; const m = $('.dmap', drawer); if (innerWidth >= 960) { m.className = 'dmap'; m.innerHTML = '<div></div>'; W.world(m.firstChild, 'menu'); if (reg) m.firstChild.reg(reg); } else { const at = wOf(cur); m.className = 'dmap dl'; m.innerHTML = g(`<p class="mw">Пять ниток одной жизни. Открой любую и иди, куда нужно.</p>${WR.map(r => `<details class="s${r[2]}" ${at && WM[at][1] === r[0] ? 'open' : ''}><summary>${r[1]}</summary><div>${Object.keys(WM).filter(k => WM[k][1] === r[0]).map(k => `<a href="${wHref(k)}" ${k === at ? 'aria-current="page"' : ''}>${WM[k][0]}</a>`).join('')}</div></details>`).join('')}`); } drawer.scrollTop = 0; };

function route() {
  Voice.stop(); const id = location.hash.slice(1) || 'start', c = CH.find(c => c.id === id); if (!c && !P[id]) { if (id === 'main-content') return; location.hash = '#start'; return; }
  cur = id; wJump = id === 'start' && !!wGo; openDrawer(false); main.innerHTML = g((c ? chapter(c) : P[id]()) + (c ? '' : flowBar(id))); mount(main); G3.clear(); popOff(); linkPage(); chrome(); spy();
  const h = $('h1', main); document.title = 'Распутать клубок';
  if (!first) { scrollTo(0, 0); h.tabIndex = -1; h.focus({ preventScroll: true }); } first = false; if (id === 'start' && wJump) { wJump = 0; toLife(); }
  const T = TOPIC[id.slice(2)]; if (c || T) { $$('[data-say]', main).forEach(b => b.onclick = () => { const x = $$('.know .body', main)[b.dataset.say].cloneNode(true); $('.say', x).remove(); Voice.say(x.textContent.replace(/\s+/g, ' ').trim(), b); }); }
  if (c) paging(c);
  if (T) { const f = $('.idea', main); if (wantIdea) { const i = wantIdea; wantIdea = ''; openIdea(i); } else { f.open = true; fillIdea(f); } if (wantPart) { $('#tp-' + wantPart)?.scrollIntoView({ block: 'start' }); wantPart = ''; } }
  if (id === 'start') wantWalk = 0; if (id === 'way') level();
  if (id === 'topics') { $('#tq').addEventListener('input', findUp); if (goWeb) { goWeb = false; $('#web').scrollIntoView({ block: 'start' }); } }
  if (id === 'map' && goNet) { goNet = false; const sk = $('[data-w=sky]', main); sk.go(mapSel); sk.previousElementSibling.scrollIntoView({ block: 'start' }); }
  if (id === 'words') $('#wq').addEventListener('input', () => $('.dct').up());
}

function knot() {
  /* Клубок распутан ровно настолько, сколько дней пройдено */
  const base = Math.min(1, daysN() / 28 * .9), wr = $('#knot'), hero = $('#hero'), b = $('#pull'), big = innerWidth >= 900, o = big ? { cx: .74, cy: .5, r: .41, rw: .235, ly: .84, la: .035 } : { cx: .5, cy: .5, r: .39, ly: .5, la: .13 };
  const t = new Thread($('canvas', wr), { bg: ld('#ffffff', '#07222a'), col: [ld('#98282d', '#ff8267'), ld('#de6f5c', '#ffb09b'), ld('#14695d', '#5fd0c4')], t: base, lw: big ? 8 : 5, ...o }); let free = false, down = null;
  const set = (on, ms = 1900) => { free = on; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Запутать обратно' : 'Потянуть за нитку'; hero.classList.toggle('free', on); $$('.dots a', wr).forEach(a => a.tabIndex = on ? 0 : -1); t.to(on ? 1 : base, ms); };
  const place = () => { $$('.dots a', wr).forEach((a, i) => { const u = .1 + i * .2; a.style.top = (o.ly + Math.sin(u * Math.PI * 4 + .4) * o.la) * 100 + '%'; }); }; place();
  b.onclick = () => set(!free);
  wr.addEventListener('pointerdown', e => { if (e.target.closest('a')) return; down = [e.clientX, t.t]; cancelAnimationFrame(t.raf); });
  wr.addEventListener('pointermove', e => { if (!down) return; t.t = Math.max(0, Math.min(1, down[1] + (e.clientX - down[0]) / (wr.clientWidth * .55))); t.draw(); });
  const up = e => { if (!down) return; const mv = Math.abs(e.clientX - down[0]); down = null; if (mv < 6) return set(!free); set(t.t > .4, 900); };
  wr.addEventListener('pointerup', up); wr.addEventListener('pointerleave', up); wr.addEventListener('pointercancel', () => { if (down) { down = null; set(free, 600); } });
  if (!calm) { let last = 0; const f = n => { if (!wr.isConnected) return; if (!free && !down && base < .02 && t.t < .02 && n - last > 40 && scrollY < innerHeight) { last = n; t.time = n; t.draw(); } requestAnimationFrame(f); }; requestAnimationFrame(f); }
}

/* Диалоги */
function openDlg(html) { dlg.innerHTML = `<div class="pad"><button type="button" class="btn g x" data-x>Закрыть</button>${g(html)}</div>`; mount(dlg); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const SOS = () => `<h2 id="dlg-h">Я здесь. Давай по одному.</h2><p><b>Если тебе угрожают или ты можешь причинить себе вред, звони прямо сейчас: 112</b> или в экстренную службу своей страны (в США и Канаде 911, кризисная линия там 988).</p><p>Линии помощи. Россия: <a href="tel:+74959895050">+7 495 989-50-50</a>. Украина: <a href="tel:0800332029">0 800 33 20 29</a>. Казахстан: <a href="tel:111">111</a>. Беларусь: <a href="tel:133">133</a>. Другие страны: <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>. Или позвони живому человеку и скажи: «Мне плохо, побудь со мной».</p><div class="chips mt"><a class="chip" href="#c-live">Не хочется жить</a><a class="chip" href="#c-abuse">Мне с <<ним|ней>> страшно</a><a class="chip" href="#now">Что-то случилось сейчас</a></div><h3 style="margin-top:28px">Подыши со мной</h3>${w('breath')}<h3 style="margin-top:28px">Если мысли скачут</h3>${w('steps', 'ground')}<p class="note mt">Сегодня больше не копаем. Еда, вода, тепло, сон. Остальное завтра.</p>`;
const SET = () => `<h2 id="dlg-h">Настройки</h2><h4>Обращаться ко мне</h4><div class="chips">${[['f', 'она'], ['m', 'он']].map(([k, t]) => `<button type="button" class="chip" data-sex="${k}" aria-pressed="${S.sex === k}">${t}</button>`).join('')}</div><h4 class="mt">Мой партнёр в вопросах и таблицах</h4><div class="chips">${[['m', 'он'], ['f', 'она']].map(([k, t]) => `<button type="button" class="chip" data-par="${k}" aria-pressed="${(S.par || (S.sex === 'm' ? 'f' : 'm')) === k}">${t}</button>`).join('')}</div><h4 class="mt">Фон</h4><div class="chips"><button type="button" class="chip" data-bg="" aria-pressed="${!S.dark}">белый</button><button type="button" class="chip" data-bg="1" aria-pressed="${!!S.dark}">тёмный, для вечера</button></div><h4 class="mt">Чтение</h4><button type="button" class="chip" data-easy aria-pressed="${!!S.easy}">Лёгкое чтение: крупнее и просторнее</button><p class="note" style="margin-top:8px">Удобно при дислексии и усталости. Ещё под каждой мыслью есть «Послушать».</p><h4 class="mt">Мои ответы</h4><p>Они лежат только в этом браузере. Почистишь его, и они исчезнут. Поэтому раз в неделю сохраняй копию.</p><div class="row"><button type="button" class="btn" data-backup>Сохранить копию</button><label class="btn g" for="imp">Загрузить копию</label><input type="file" id="imp" accept=".json,.txt,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></div><p class="mt"><button type="button" class="say" data-wipe>Стереть все ответы</button></p>`;
const backup = () => saveFile('klubok-kopiya.json', JSON.stringify(S, null, 1));
const redraw = () => { const y = scrollY; first = true; route(); scrollTo(0, y); };

const lzEl = () => cur === 'start' && $('#world [data-w=lens]'), toLife = () => { const t = $('#world .lens').getBoundingClientRect().top; if (t < 40 || t > innerHeight * .4) scrollTo({ top: scrollY + t - 78, behavior: calm ? 'auto' : 'smooth' }); };
$('#b-path').onclick = () => openDrawer(drawer.hidden || !!drawer.dataset.reg);
$('#strip').onclick = e => { const b = e.target.closest('[data-reg]'), m = lzEl(); if (b && m) { openDrawer(false); const q = b.dataset.reg; if (LZ.lens === 'body') m.body.at('open:' + WR.findIndex(r => r[0] === q)); else m.map.reg(q); toLife(); } else if (b) openDrawer(drawer.hidden || drawer.dataset.reg !== b.dataset.reg, b.dataset.reg); };
document.addEventListener('pointerdown', e => { if (!drawer.hidden && !e.target.closest('#drawer,#top')) openDrawer(false); });
$('#b-sos').onclick = () => { openDrawer(false); openDlg(SOS()); };
$('#skip').onclick = e => { e.preventDefault(); main.focus(); };
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]') || e.target.closest('a[href^="#"]')) dlg.close(); });
dlg.addEventListener('close', () => { Voice.stop(); dlg.innerHTML = ''; });
drawer.addEventListener('click', e => { if (e.target.closest('a')) openDrawer(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) { openDrawer(false); $('#b-path').focus(); } });
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (b = q('[data-sex]')) { S.sex = b.dataset.sex; if (!S.parSet) S.par = S.sex === 'm' ? 'f' : 'm'; save(); redraw(); if (dlg.open) openDlg(SET()); }
  if (b = q('[data-bg]')) { S.dark = !!b.dataset.bg; save(); skin(); redraw(); openDlg(SET()); }
  if (b = q('[data-par]')) { S.par = b.dataset.par; S.parSet = true; save(); redraw(); openDlg(SET()); }
  if (b = q('[data-story]')) { S.story = b.dataset.story; save(); if (b.dataset.to && location.hash !== '#story') location.hash = '#story'; else { redraw(); $(`[data-story="${S.story}"]`, main)?.focus({ preventScroll: true }); } }
  if (q('[data-restory]')) { S.story = null; save(); redraw(); $('[data-story]', main)?.focus({ preventScroll: true }); }
  if (b = q('[data-deed]')) { S.ck['d-' + b.dataset.deed] = true; save(); if (b.closest('#hero')) wantWalk = +b.dataset.deed; toast(`День ${b.dataset.deed} закрыт`); redraw(); }
  if (b = q('[data-take]')) { const P = S.plan ||= {}, k = b.dataset.take, i = +b.dataset.i; if (P[k] === i) delete P[k]; else { P[k] = i; delete S.ck['pl-' + k]; } save(); $$(`[data-take="${k}"]`, main).forEach(x => { const on = P[k] === +x.dataset.i; x.setAttribute('aria-pressed', on); $('em', x).textContent = on ? 'со мной' : 'взять с собой'; }); }
  if (q('[data-set]')) { openDrawer(false); openDlg(SET()); }
  if (q('[data-help]')) { openDrawer(false); openDlg(SOS()); }
  if (b = q('[data-jump]')) { const s = document.getElementById(b.dataset.jump); s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); $('button', s)?.focus({ preventScroll: true }); }
  if (b = q('[data-lens]')) { openDrawer(false); if (lzEl()) { lzLens(b.dataset.lens); toLife(); } else { LZ.lens = b.dataset.lens; location.hash = '#start'; } }
  if (b = q('[data-life]')) wantLife = b.dataset.life;
  if (b = q('[data-wgo]')) { const k = b.dataset.wgo, m = lzEl(); if (m) { e.preventDefault(); openDrawer(false); lzLens('map'); m.map.pick(k); toLife(); } else { wGo = k; if (!b.matches('a')) location.hash = '#start'; } }
  if (b = q('[data-body]')) { const m = lzEl(); if (m) { e.preventDefault(); openDrawer(false); lzLens('body'); m.body.at(b.dataset.body); toLife(); } else { bOpenAt(b.dataset.body); if (!b.matches('a')) location.hash = '#start'; } }
  if (q('[data-quit]')) return location.replace('about:blank');
  if (q('[data-easy]')) { S.easy = !S.easy; save(); root.classList.toggle('easy', S.easy); $$('[data-easy]').forEach(x => x.setAttribute('aria-pressed', S.easy)); }
  if (q('[data-backup]')) backup();
  if (q('[data-copyme]')) copy(meText());
  if (b = q('[data-copyfrom]')) copy($(b.dataset.copyfrom).innerText.trim());
  if (b = q('[data-node]')) { mapSel = b.dataset.node; const nt = cur === 'map' && $('[data-w=sky]', main); if (nt) { e.preventDefault(); nt.go(mapSel); nt.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); } else goNet = cur !== 'map'; }
  if (b = q('a[data-pos]')) { const k = b.getAttribute('href').slice(1); (S.pos ||= {})[k] = +b.dataset.pos; save(); if (cur === k) { e.preventDefault(); redraw(); $('.knots', main).scrollIntoView({ block: 'start' }); } }
  if (b = q('[data-nowi]')) nowI = +b.dataset.nowi;
  if (b = q('[data-web]')) { webSel = b.dataset.web; goWeb = true; }
  if (b = q('[data-whole]')) { const i = +b.dataset.whole; S.whole = [...(S.whole || []).filter(x => x !== i), i]; save(); }
  if (b = q('[data-part]')) { wantPart = b.dataset.part; wantBo = +(b.dataset.bo ?? -1); }
  if (b = q('[data-bday]')) { S.best[b.dataset.bday].d.push(dk(new Date())); save(); toast('Отмечено'); redraw(); }
  if (b = q('[data-idea]')) { e.preventDefault(); openIdea(b.dataset.idea); }
  if (b = q('[data-to]:not([data-story])')) { const s = $('#tp-' + b.dataset.to); if (s) { s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); $('h2', s).focus({ preventScroll: true }); } }
  if (b = q('[data-say3]')) { const x = b.closest('.body').cloneNode(true); $('.say', x).remove(); Voice.say(x.textContent.replace(/\s+/g, ' ').trim(), b); }
  if (b = q('[data-done]')) { S.done[b.dataset.done] = 1; save(); toast(`День ${dayOf(b.dataset.done)} закрыт`); wantWalk = dayOf(b.dataset.done); location.hash = nowDay() ? '#way' : '#me'; }
  if (b = q('[data-wipe]')) { if (b.dataset.sure) { const keep = { sex: S.sex, easy: S.easy, par: S.par, dark: S.dark }; S = Object.assign(blank(), keep); save(); dlg.close(); redraw(); toast('Все ответы стёрты'); } else { b.dataset.sure = 1; b.textContent = 'Точно стереть? Вернуть нельзя. Нажми ещё раз'; } }
});
document.addEventListener('toggle', e => { if (e.target.matches?.('.idea') && e.target.open) fillIdea(e.target); }, true);
document.addEventListener('change', async e => {
  if (cur === 'way' && e.target.id.startsWith('c-d-')) { setTimeout(() => { redraw(); document.getElementById(e.target.id)?.focus({ preventScroll: true }); }, 60); return; }
  if (e.target.id !== 'imp' || !e.target.files[0]) return;
  try { const d = JSON.parse(await e.target.files[0].text()); if (d?.v !== 1 || typeof d.f !== 'object') throw 0; S = Object.assign(blank(), d); save(); dlg.close(); redraw(); toast('Копия загружена'); } catch (x) { toast('Это не похоже на копию с этого сайта'); }
});
addEventListener('hashchange', route);
route();
