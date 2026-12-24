/* ---------- С чего начинается каждая тема ----------
   Если тема про то, как работает организм, впереди тело. Если про повторы, близких и выбор, впереди нитка.
   Справа тот же ящик, что и на главной, внизу та же полоса: четыре состояния, отключить, вернуть. */
const LDB = new Set('thoughts brain adhd body food alco panic trauma anger shadow depr joy phone burn sex ill birth meno sleep'.split(' '));
const leadOf = id => { const k = wOf(id); return !k || !WM[k] || k === 'live' || k === 'abuse' ? '' : `<section class="band ldw s${wReg(k)[2]}" id="tp-lead"><div class="in">${w('lead', k)}</div></section>`; };
W.lead = (el, k) => {
  const i = KNK[k][0], bd = LDB.has(k), B = BSY[i], O1 = [0, 1, 2, 3, 4].filter(j => j !== i); LZ.cut.clear(); LZ.sup.clear(); Object.assign(LZ, { st: 'ok', by: '', act: WR[i][0], arm: false, heal: 0, worse: 0, br: null, r: null, last: '', tab: 'in' });
  el.classList.add('ldr', bd ? 'ldb' : 'ldk'); el.innerHTML = g(`<div class="ldh"><h2 tabindex="-1">${bd ? 'Где это живёт в теле' : 'За что это держится'}</h2><p>${bd ? `Место: ${low1(B.n)}. Внутри тело, вокруг чувства и мысли, снаружи быт и отношения.` : `Нитка «${WR[i][1]}». Слева то, что сюда приводит, справа развилка.`} <button type="button" class="lnk" ${bd ? `data-body="open:${i}"` : `data-wgo="${k}"`}>${bd ? 'Открыть всего человека' : 'Показать на всей карте'}</button></p></div><div class="ldg"><div class="ldv"></div><aside class="ldc"></aside></div>${lzBar()}`);
  const v = $('.ldv', el), cd = $('.ldc', el);
  const item = () => { const q = knItem(k); if (bd) { q.links = O1.map(j => ({ t: 'b', lab: BLK[i][j][0], nm: BSY[j].n, why: BLK[i][j][1] })); q.fe = B.fe; } return q; };
  (bd ? W.body : W.knot)(v, 'at:' + (bd ? i : k));
  const AN = Anat(cd, { cls: 'ldc', item, run: () => v.upd(), go: j => { if (bd) { bOpenAt('open:' + O1[j]); location.hash = '#start'; } else { const x = knRoads(k, '')[j]; location.hash = wHref(x[1] === k ? x[0] : x[1]); } }, link: j => v.hl(j), tab: () => v.upd(1) });
  const bal = () => { LZ.tab = 'bal'; AN.show(); };
  const BR = lzBarOn(el, { sel: () => bd ? 'r:' + WR[i][0] : k, busy: () => false, def: () => bd ? 'Поменяй состояние и посмотри, как отвечает весь человек. Или отключи это место и увидишь, что просядет.' : 'Поменяй состояние и посмотри, как меняется нитка. Или отключи узел и увидишь, что просядет.', sys: bal });
  AN.show(); BR.up();
  el.addEventListener('click', e => { const b = e.target.closest('.ldc [data-pk]'); if (b) location.hash = wHref(b.dataset.pk); });
  lzOn(el, why => { BR.up(); if (why === 'st' && LZ.by === 'bar') { LZ.by = 'node'; if (LZ.tab !== 'bal' && LZ.st !== 'ok') return bal(); } AN.sync(why); });
  v.tk = () => BR.put();
};
