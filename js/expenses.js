/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — expenses · your bag
   concept, design & code by ghostly.grl ♥

   the bag (OO.bag, shared with every page) as expenses_fw26.xls:
   cells you can select (the formula bar shows them), qty + / −,
   remove, =SUM; the unclaimed pieces; the receipt that prints out
   of the slot as you scroll; the approval chain. no payment here:
   you pay when you collect. everything stays in localStorage.
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM } = OO;
  const G = window.gsap;
  const pad = (n) => String(n).padStart(2, '0');
  const eur = (n) => '€' + n.toLocaleString('en-GB');
  const CAT = { top: 'office supplies', bottom: 'uniform', acc: 'travel & entertainment' };
  const DAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  let qty = OO.get('qty', {});
  const q = (s) => Math.max(1, qty[s] || 1);
  const items = () => OO.bag.map(s => OO.piece(s)).filter(Boolean);
  const total = () => items().reduce((t, p) => t + p.price * q(p.slug), 0);
  const count = () => items().reduce((t, p) => t + q(p.slug), 0);
  let orders = OO.get('orders', []);
  const claimNo = () => String(47 + orders.length).padStart(4, '0');

  /* ═══════════ the sheet ═══════════ */
  const rows = $('.js-rows'), ref = $('.js-ref'), fx = $('.js-fx');
  const cell = (col, r, html, f, cls = '') => `<td class="${cls}" data-ref="${col}${r}" data-f="${String(f).replace(/"/g, '&quot;')}">${html}</td>`;
  const render = () => {
    const its = items();
    let h = `<tr class="hd"><td class="xl-n">1</td>${['receipt', 'item', 'category', 'qty', 'unit', 'total', ''].map((t, i) => cell('ABCDEFG'[i], 1, t, t || ' ')).join('')}</tr>`;
    if (!its.length) {
      h += `<tr class="empty"><td class="xl-n">2</td><td colspan="7">no expenses yet. the collection is <a href="inbox.html">in your inbox →</a></td></tr>`;
    } else {
      its.forEach((p, i) => {
        const r = i + 2, n = q(p.slug);
        h += `<tr class="it" data-s="${p.slug}"><td class="xl-n">${r}</td>`
          + cell('A', r, `<div class="rcpt"><span class="slot slot--cut" data-img="PIECES/${p.slug}.png"></span></div>`, `=IMAGE("receipt_${p.slug}.png")`)
          + cell('B', r, `<p class="it-n">${p.name}<small>${p.kind}</small></p>`, p.name)
          + cell('C', r, `<span class="it-c">${CAT[p.cat]}</span>`, CAT[p.cat])
          + cell('D', r, `<span class="qty"><button type="button" class="js-minus" aria-label="one less" data-cursor="less">−</button><b>${n}</b><button type="button" class="js-plus" aria-label="one more" data-cursor="more">+</button></span>`, n, 'num')
          + cell('E', r, eur(p.price), p.price, 'num')
          + cell('F', r, eur(p.price * n), `=D${r}*E${r}`, 'num')
          + cell('G', r, `<button type="button" class="x-del js-del" aria-label="remove ${p.name}" data-cursor="remove">×</button>`, ' ')
          + '</tr>';
      });
    }
    const last = its.length + 1, r1 = last + 1;
    h += `<tr class="sm"><td class="xl-n">${r1}</td>${cell('A', r1, '', ' ')}${cell('B', r1, 'collection', 'collection')}${cell('C', r1, 'showroom, 47th floor', 'showroom, 47th floor')}${cell('D', r1, '', ' ', 'num')}${cell('E', r1, '', ' ', 'num')}${cell('F', r1, eur(0), '=0', 'num')}${cell('G', r1, '', ' ')}</tr>`;
    h += `<tr class="sm"><td class="xl-n">${r1 + 1}</td>${cell('A', r1 + 1, '', ' ')}${cell('B', r1 + 1, 'tax', 'tax')}${cell('C', r1 + 1, "it's for work", "it's for work")}${cell('D', r1 + 1, '', ' ', 'num')}${cell('E', r1 + 1, '', ' ', 'num')}${cell('F', r1 + 1, eur(0), '=0*BUSINESS_EXPENSE', 'num')}${cell('G', r1 + 1, '', ' ')}</tr>`;
    h += `<tr class="tot"><td class="xl-n">${r1 + 2}</td>${cell('A', r1 + 2, '', ' ')}${cell('B', r1 + 2, 'total claimed', 'total claimed')}${cell('C', r1 + 2, '', ' ')}${cell('D', r1 + 2, count(), its.length ? `=SUM(D2:D${last})` : '=0', 'num')}${cell('E', r1 + 2, '', ' ', 'num')}${cell('F', r1 + 2, eur(total()), its.length ? `=SUM(F2:F${r1 + 1})` : '=0', 'num')}${cell('G', r1 + 2, '', ' ')}</tr>`;
    for (let k = 3; k <= 4; k++) h += `<tr class="pad"><td class="xl-n">${r1 + k}</td>${'ABCDEFG'.split('').map(c => cell(c, r1 + k, '', ' ')).join('')}</tr>`;
    rows.innerHTML = h;
    OO.fillSlots(rows);
    unclaimed(); receipt(); totals();
  };
  rows.addEventListener('click', e => {
    const tr = e.target.closest('tr.it'), s = tr && tr.dataset.s;
    if (e.target.closest('.js-plus')) { qty[s] = Math.min(9, q(s) + 1); OO.set('qty', qty); render(); return; }
    if (e.target.closest('.js-minus')) { if (q(s) > 1) { qty[s] = q(s) - 1; OO.set('qty', qty); render(); } return; }
    if (e.target.closest('.js-del')) {
      const go = () => { delete qty[s]; OO.set('qty', qty); OO.claim(s); };
      if (G && !RM) G.to(tr, { opacity: 0, x: 40, duration: .3, ease: 'power2.in', onComplete: go }); else go();
      OO.toast('expense removed. finance noticed anyway.', 'expenses');
      return;
    }
    const td = e.target.closest('td[data-ref]'); if (!td) return;
    $$('td.sel', rows).forEach(t => t.classList.remove('sel'));
    td.classList.add('sel'); ref.textContent = td.dataset.ref; fx.textContent = td.dataset.f;
  });
  OO.on('bag', render);

  /* ═══════════ unclaimed pieces ═══════════ */
  const un = $('.js-un');
  const unclaimed = () => {
    const rest = OO.pieces.filter(p => !OO.bag.includes(p.slug));
    un.innerHTML = rest.length ? rest.map(p => `<button type="button" class="un-c" data-s="${p.slug}" data-cursor="claim it"><span class="slot slot--cut" data-img="PIECES/${p.slug}.png"></span>${p.name} <em>${eur(p.price)}</em></button>`).join('') : '<p class="un-none">everything is claimed. finance is impressed.</p>';
    OO.fillSlots(un);
  };
  un.addEventListener('click', e => { const c = e.target.closest('.un-c'); if (!c) return; OO.claim(c.dataset.s); OO.toast('added to the report. it was for work.', 'expenses'); });

  /* ═══════════ totals everywhere ═══════════ */
  const big = $('.js-big'); let shown = 0;
  const totals = () => {
    const t = total();
    $('.js-sub').textContent = eur(t); $('.js-top-tot').textContent = eur(t); $('.js-af-tot').textContent = eur(t); $('.js-rc-tot').textContent = eur(t);
    $$('.bag-n').forEach(n => n.textContent = OO.bag.length);
    if (G && !RM) { const o = { v: shown }; G.to(o, { v: t, duration: 1.2, ease: 'power3.out', onUpdate: () => big.textContent = Math.round(o.v).toLocaleString('en-GB') }); }
    else big.textContent = t.toLocaleString('en-GB');
    shown = t;
  };

  /* ═══════════ the receipt ═══════════ */
  const receipt = () => {
    const d = new Date();
    $('.js-rc-date').textContent = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    $('.js-rc-no').textContent = '#' + claimNo();
    const its = items();
    $('.js-rc-list').innerHTML = its.length ? its.map(p => `<li><span>${q(p.slug)} × ${p.name}</span><span>${eur(p.price * q(p.slug))}</span><small>${CAT[p.cat]}</small></li>`).join('') : '<li class="none">nothing yet. a receipt for nothing.</li>';
  };

  /* ═══════════ submit for approval ═══════════ */
  $('.js-claim-no').textContent = 'no. ' + claimNo(); $('.js-af-no').textContent = 'no. ' + claimNo();
  const fit = OO.get('fitting', null);
  const fitTxt = () => { if (!fit) return null; const [y, m, dd] = fit.date.split('-').map(Number), d = new Date(y, m - 1, dd); return `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} · ${pad(fit.h)}:00 · conference room 47B`; };
  $('.js-pk-fit').textContent = fit ? fitTxt() : 'no fitting booked yet · we hold it for 7 days';
  if (fit) { $('.js-af-name').value = fit.name; $('.js-af-mail').value = fit.mail; }
  const af = $('.js-af');
  const status = (ok) => { $('.js-sum-st').textContent = ok ? 'approved' : 'draft'; $('.js-sum-st').classList.toggle('ok', ok); $('.js-xh-st').textContent = ok ? 'approved' : 'draft'; };
  af.addEventListener('submit', e => {
    e.preventDefault();
    if (!OO.bag.length) { OO.toast('the report is empty. claim something first.', 'finance'); return; }
    const nm = $('.js-af-name'), ml = $('.js-af-mail');
    const okN = nm.value.trim().length > 0, okM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ml.value.trim());
    nm.classList.toggle('bad', !okN); ml.classList.toggle('bad', !okM);
    if (!okN || !okM) { OO.toast(!okN ? 'finance needs a name on the claim.' : 'that email bounced. try again.', 'finance'); return; }
    const pick = $('input[name="pick"]:checked', af).value, t = total();
    const no = 'OOO-' + claimNo();
    orders.push({ no, items: OO.bag.map(s => ({ s, q: q(s) })), total: t, pick, at: Date.now() }); OO.set('orders', orders);
    $('.js-ord').textContent = no;
    $('.js-ch-s').textContent = {
      fitting: fit ? `ready on the rail for your fitting, ${fitTxt()}. you pay there, in person.` : 'we hold it in the showroom for 7 days. book your fitting and pay there, in person.',
      desk: 'on your desk tomorrow at 9:00, in an internal envelope marked confidential. pay when it arrives.',
      lift: `${new Date().getHours() * 60 + new Date().getMinutes() < 1079 ? 'today' : 'tomorrow'} at 17:59, at the lift on the 47th floor. look for the sunglasses. pay at the doors.`
    }[pick] + ` total ${eur(t)}.`;
    $('.js-ch-fit').textContent = fit ? 'see your fitting' : 'book your fitting';
    af.classList.add('done'); status(true);
    // the chain: one approval after another, then the stamp
    const lis = $$('.ch-list li'); lis.forEach(l => l.classList.remove('ok'));
    lis.forEach((l, k) => setTimeout(() => { l.classList.add('ok'); G && !RM && G.fromTo($('i', l), { scale: .4 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); }, RM ? 0 : 300 + k * 650));
    if (G && !RM) {
      G.set('.ch-ok', { opacity: 0, y: 20 });
      G.to('.ch-ok', { opacity: 1, y: 0, duration: .8, delay: 300 + lis.length * 650 > 0 ? (300 + lis.length * 650) / 1000 : 0, ease: 'expo.out' });
      G.fromTo('.ch-stamp', { scale: 3, opacity: 0, rotation: -40 }, { scale: 1, opacity: .9, rotation: -12, duration: .45, delay: (300 + lis.length * 650) / 1000 + .4, ease: 'power4.in', onComplete: () => G.fromTo(af, { x: -5 }, { x: 0, duration: .4, ease: 'elastic.out(1, .3)' }) });
    }
    setTimeout(() => OO.toast(`expense report ${no} approved. it's a business expense now.`, 'finance'), RM ? 0 : 300 + lis.length * 650);
    // the bag is filed: empty it for the next report
    qty = {}; OO.set('qty', qty);
    OO.bag.slice().forEach(s => OO.claim(s));
    $('.js-claim-no').textContent = 'no. ' + claimNo();
  });
  $('.js-ch-new').addEventListener('click', () => {
    af.classList.remove('done'); status(false); $('.js-af-no').textContent = 'no. ' + claimNo();
    OO.lenis ? OO.lenis.scrollTo('#sheet', { duration: 1.6 }) : $('#sheet').scrollIntoView({ behavior: 'smooth' });
  });

  render(); status(false);

  if (!G || RM) return;

  /* ═══════════ motion ═══════════ */
  G.from('.xh-h > *', { yPercent: 60, opacity: 0, duration: 1.3, stagger: .1, ease: 'expo.out', delay: .1 });
  G.from(['.xh-k', '.xh-s'], { y: 20, opacity: 0, duration: 1, stagger: .1, delay: .5, ease: 'expo.out' });
  G.from('.sum', { x: 60, opacity: 0, rotation: 3, duration: 1.3, delay: .4, ease: 'expo.out' });
  G.from('.sum dl div, .sum-go', { opacity: 0, x: 16, duration: .6, stagger: .06, delay: .8, ease: 'power3.out' });

  G.from('.xl', { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.xl', start: 'top 88%' } });
  ScrollTrigger.create({ trigger: '.xl', start: 'top 70%', once: true, onEnter: () => G.from($$('.xl-t tbody tr', rows), { opacity: 0, x: -20, duration: .5, stagger: .05, ease: 'power3.out' }) });
  G.from('.un', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.un', start: 'top 92%' } });

  /* the receipt prints out of the slot */
  ['.rc-h', '.rc-s'].forEach((c, k) => G.from(c, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.rc', start: 'top 75%' } }));
  G.fromTo('.js-paper', { yPercent: -100 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.rc-r', start: 'top 80%', end: 'bottom 70%', scrub: .6 } });
  G.fromTo('.rc-pic .slot', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.rc-pic', start: 'top bottom', end: 'bottom top', scrub: true } });

  ['.ap-k', '.ap-h', '.ap-s'].forEach((c, k) => G.from(c, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.ap', start: 'top 75%' } }));
  G.from('.af', { y: 60, opacity: 0, rotation: 1.5, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.af', start: 'top 85%' } });

  G.from(OO.splitWords($('.sign-q')), { yPercent: 110, duration: 1.1, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: '.sign', start: 'top 75%' } });
})();
