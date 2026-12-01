/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — HR · who we are
   concept, design & code by ghostly.grl ♥

   your staff badge on a lanyard (drag it, throw it, a spring brings
   it back and it swings), the annual review (stars fill, the score
   counts up), the org chart (lines from boss to team, msn statuses),
   benefits, the leave request that always comes back APPROVED.
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM } = OO;
  const G = window.gsap;
  const pad = (n) => String(n).padStart(2, '0');
  const DAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const fmt = (d) => `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;

  /* ═══════════ the badge: since you first opened this page, your status ═══════════ */
  let since = OO.get('since', null);
  if (!since) { since = Date.now(); OO.set('since', since); }
  const sd = new Date(since);
  $('.js-since').textContent = pad(sd.getDate()) + '.' + pad(sd.getMonth() + 1) + '.' + String(sd.getFullYear()).slice(2);
  const paintSt = () => {
    OO.tick && OO.tick();
    const out = !!OO.isOut, t = out ? 'out of office' : 'in a meeting';
    $('.js-badge-st').textContent = t; $('.badge-st').classList.toggle('out', out);
    const y = $('.js-you-st'); y.textContent = t; y.dataset.st = out ? 'away' : 'busy';
  };
  paintSt(); setInterval(paintSt, 15000);

  /* ═══════════ the lanyard: a spring you can throw ═══════════ */
  const ly = $('.ly'), badge = $('.js-badge'), cord = $('.ly-path');
  const S = { x: 0, y: 0, vx: 0, vy: 0, r: 0, drag: false, px: 0, py: 0, t: 0 };
  let W = 0, TOP = 0, LEN = 0, raf = 0;
  const size = () => { W = ly.clientWidth; TOP = badge.offsetTop; LEN = TOP - 22; };
  const draw = () => {
    const ax = W / 2, ay = 0;
    // the clip point turns with the badge (rotation is around the clip, so it stays put)
    const bx = W / 2 + S.x, by = TOP - 22 + S.y;
    const dist = Math.hypot(bx - ax, by - ay), slack = Math.max(0, LEN - dist);
    const mx = (ax + bx) / 2 - Math.sign(S.x || 1) * slack * .45, my = (ay + by) / 2 + slack * .25;
    const ext = innerWidth > 900 ? 40 : 0;
    cord.setAttribute('d', `M${ax} ${ay - ext} L${ax} ${ay} Q${mx} ${my} ${bx} ${by}`);
    badge.style.transform = `translate(${S.x}px, ${S.y}px) rotate(${S.r}deg)`;
    badge.style.setProperty('--sheen', (50 - S.r * 4) + '%');
  };
  const step = () => {
    if (!S.drag) {
      // a damped spring back to rest, plus the slow office sway
      const sway = RM ? 0 : Math.sin(performance.now() / 1400) * 6;
      const ax = -.045 * (S.x - sway) - .1 * S.vx, ay = -.06 * S.y - .12 * S.vy;
      S.vx += ax; S.vy += ay; S.x += S.vx; S.y += S.vy;
    }
    const target = Math.max(-38, Math.min(38, S.x * .09 + S.vx * 1.4));
    S.r += (target - S.r) * .18;
    draw();
    raf = requestAnimationFrame(step);
  };
  badge.addEventListener('pointerdown', e => {
    S.drag = true; badge.classList.add('drag');
    S.px = e.clientX - S.x; S.py = e.clientY - S.y; S.t = performance.now();
    try { badge.setPointerCapture(e.pointerId); } catch (err) {}
  });
  badge.addEventListener('pointermove', e => {
    if (!S.drag) return;
    let nx = e.clientX - S.px, ny = e.clientY - S.py;
    // rubber band past the length of the cord
    const d = Math.hypot(nx, ny), max = 220;
    if (d > max) { const k = max + (d - max) * .25; nx = nx / d * k; ny = ny / d * k; }
    const now = performance.now(), dt = Math.max(16, now - S.t);
    S.vx = (nx - S.x) / dt * 16; S.vy = (ny - S.y) / dt * 16; S.x = nx; S.y = ny; S.t = now;
  });
  const drop = () => {
    if (!S.drag) return;
    S.drag = false; badge.classList.remove('drag');
    if (Math.hypot(S.vx, S.vy) > 18) OO.toast('please do not throw your badge. it is company property.', 'HR');
  };
  badge.addEventListener('pointerup', drop); badge.addEventListener('pointercancel', drop);
  badge.addEventListener('dblclick', () => OO.toast('access granted: floor 47, the copier, the lift at 17:59.', 'badge scanned'));
  size(); addEventListener('resize', size);
  // it drops in on its cord
  if (!RM) { S.y = -420; S.vy = 0; }
  step();

  /* ═══════════ annual review: the stars ═══════════ */
  const items = $$('.rv-list li');
  items.forEach(li => { $('.stars', li).innerHTML = '<b></b>'.repeat(5); li.querySelector('.stars').setAttribute('aria-label', li.dataset.r + ' out of 5'); });
  const avg = items.reduce((s, li) => s + +li.dataset.r, 0) / items.length;
  const fill = (li) => $$('.stars b', li).forEach((b, i) => setTimeout(() => b.style.setProperty('--fill', i < +li.dataset.r ? '100%' : '0%'), RM ? 0 : i * 110));
  const score = $('.js-rv-n');

  /* ═══════════ org chart: lines from each boss to their team ═══════════ */
  const chart = $('.oc-chart'), svg = $('.oc-lines');
  const lines = () => {
    if (getComputedStyle(svg).display === 'none') return;
    const c = chart.getBoundingClientRect();
    svg.innerHTML = $$('.pp[data-up]', chart).map(p => {
      const up = $(`.pp[data-id="${p.dataset.up}"]`, chart); if (!up) return '';
      const a = up.getBoundingClientRect(), b = p.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - c.left, y1 = a.bottom - c.top, x2 = b.left + b.width / 2 - c.left, y2 = b.top - c.top, m = (y1 + y2) / 2;
      return `<path data-to="${p.dataset.id}" d="M${x1} ${y1} C${x1} ${m} ${x2} ${m} ${x2} ${y2}"/>`;
    }).join('');
  };
  addEventListener('resize', lines);
  if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', lines);
  document.fonts && document.fonts.ready.then(lines);
  lines();
  $$('.pp', chart).forEach(p => {
    const hi = (on) => { $$('.oc-lines path').forEach(l => { if (l.dataset.to === p.dataset.id || $(`.pp[data-id="${l.dataset.to}"]`, chart)?.dataset.up === p.dataset.id) l.style.opacity = on ? 1 : ''; l.style.strokeWidth = ''; }); };
    p.addEventListener('pointerenter', () => hi(true)); p.addEventListener('pointerleave', () => hi(false));
  });

  /* ═══════════ time off: the leave request ═══════════ */
  const lf = $('.js-leave'), days = $('.js-days'), dn = $('.js-days-n'), back = $('.js-back');
  const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d; };
  const backOn = (n) => { const d = tomorrow(); d.setDate(d.getDate() + n); return d; };
  const paintDays = () => {
    const n = +days.value;
    dn.textContent = n + (n === 1 ? ' day' : ' days');
    back.textContent = n >= 365 ? 'next year. maybe.' : fmt(backOn(n));
  };
  days.addEventListener('input', paintDays); paintDays();
  let count = OO.get('leaves', 0);
  const no = () => '#' + String(47 + count).padStart(4, '0');
  $('.js-lf-no').textContent = String(47 + count).padStart(4, '0');
  lf.addEventListener('submit', e => {
    e.preventDefault();
    const n = +days.value, why = $('input[name="why"]:checked', lf).value, label = no();
    $('.js-ok-no').textContent = label;
    $('.js-ok-d').textContent = n + (n === 1 ? ' day' : ' days');
    $('.js-ok-why').textContent = why + '.';
    $('.js-ok-from').textContent = fmt(tomorrow());
    $('.js-ok-back').textContent = n >= 365 ? 'next year. maybe.' : fmt(backOn(n));
    $('.js-ok-cover').textContent = $('.js-cover').value;
    count++; OO.set('leaves', count);
    lf.classList.add('done');
    if (G && !RM) {
      G.from('.ok > *:not(.ok-stamp)', { y: 24, opacity: 0, duration: .8, stagger: .07, ease: 'expo.out' });
      G.fromTo('.ok-stamp', { scale: 3, opacity: 0, rotation: -40 }, { scale: 1, opacity: .9, rotation: -12, duration: .45, delay: .5, ease: 'power4.in', onComplete: () => G.fromTo(lf, { x: -5 }, { x: 0, duration: .4, ease: 'elastic.out(1, .3)' }) });
    }
    OO.toast(`leave request ${label} approved. HR did not read it.`, 'human resources');
  });
  $('.js-ok-again').addEventListener('click', () => {
    lf.classList.remove('done'); $('.js-lf-no').textContent = String(47 + count).padStart(4, '0');
    G && !RM && G.from('.lf-in', { opacity: 0, y: 20, duration: .6, ease: 'expo.out' });
  });
  $('.js-ok-auto').addEventListener('click', () => {
    OO.set('auto', true); paintSt();
    OO.toast('automatic replies are on. you are now out of office, on every page.', 'out of office');
    G && !RM && G.fromTo('.tray', { scale: 1.12 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
  });

  /* ═══════════ without motion ═══════════ */
  if (!G || RM) { items.forEach(fill); score.textContent = avg.toFixed(1); return; }

  /* intro: H and R land, the copy rises, the badge drops on its cord */
  G.from('.hh-h span', { yPercent: 70, opacity: 0, duration: 1.4, stagger: .12, ease: 'expo.out', delay: .1 });
  G.from(['.hh-k', '.hh-s'], { y: 20, opacity: 0, duration: 1, stagger: .1, delay: .5, ease: 'expo.out' });

  /* annual review */
  ['.rv-k', '.rv-h', '.rv-s'].forEach((c, k) => G.from(c, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.rv', start: 'top 75%' } }));
  G.from('.rv-win', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.rv-win', start: 'top 85%' } });
  items.forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 80%', once: true, onEnter: () => fill(li) }));
  ScrollTrigger.create({ trigger: '.rv-sum', start: 'top 85%', once: true, onEnter: () => { const o = { v: 0 }; G.to(o, { v: avg, duration: 1.6, ease: 'power3.out', onUpdate: () => score.textContent = o.v.toFixed(1) }); } });
  G.fromTo('.rv-pic .slot', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.rv-pic', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* org chart: row by row, the lines fade in after */
  ['.oc-k', '.oc-h', '.oc-s'].forEach((c, k) => G.from(c, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.oc', start: 'top 75%' } }));
  $$('.oc-row').forEach((r, k) => G.from($$('.pp', r), { y: 60, scale: .9, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 85%' } }));
  G.from('.oc-lines', { opacity: 0, duration: 1.2, ease: 'power2.out', scrollTrigger: { trigger: '.oc-row--2', start: 'top 70%' } });

  /* benefits: each line slides in, the numbers tick */
  G.from('.bf-h', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.bf', start: 'top 75%' } });
  $$('.bf-list li').forEach(li => G.from(li, { x: -60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 88%' } }));

  /* time off */
  ['.lv-k', '.lv-h', '.lv-s'].forEach((c, k) => G.from(c, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.lv', start: 'top 75%' } }));
  G.from('.lf', { y: 60, opacity: 0, rotation: 1.5, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.lf', start: 'top 85%' } });
  G.fromTo('.lv-pic .slot', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.lv-pic', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* sign off */
  G.from(OO.splitWords($('.sign-q')), { yPercent: 110, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: '.sign', start: 'top 75%' } });
})();
