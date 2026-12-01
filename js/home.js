/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — home · v4 "2004, today"
   concept, design & code by ghostly.grl ♥

   loader (the name glows in) → hero (huge photo, glowing spaced
   title, bubbles pop) → the column (the cut-out girl steps down
   into the collection) → collection (cozy cards) → campaign (glass
   frames drift with the mouse) → dashboard (live notifications,
   rings, a player) → after hours (the worn poster, prompt bar)
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM, FINE } = OO;
  const G = window.gsap;

  /* ═══════════ the collection grid ═══════════ */
  const grid = $('#grid');
  if (grid) {
    grid.innerHTML = OO.pieces.map(p => `
      <li class="pc">
        <a href="inbox.html#${p.slug}" class="pc-pic" data-cursor="${p.name}"><div class="slot" data-img="PIECES/${p.slug}.jpg" data-note="${p.kind}"></div><span class="pc-v">${p.tag}</span></a>
        <p class="pc-n">${p.name}</p>
        <p class="pc-k">${p.kind}</p>
        <div class="pc-row"><span class="pc-p">€${p.price},00</span><button class="pc-add js-claim" data-slug="${p.slug}" data-cursor="add it">add to bag</button></div>
      </li>`).join('');
    OO.fillSlots(grid);
  }
  const paint = () => $$('.js-claim').forEach(b => { const on = OO.bag.includes(b.dataset.slug); b.classList.toggle('on', on); b.textContent = on ? '✓ in your bag' : 'add to bag'; });
  paint();
  document.addEventListener('click', e => {
    const b = e.target.closest('.js-claim'); if (!b) return;
    e.preventDefault();
    const p = OO.piece(b.dataset.slug), on = OO.claim(p.slug); paint();
    OO.toast(on ? `“${p.name}” is in your bag. it was a business need.` : `“${p.name}” left your bag. finance is relieved.`, on ? 'added to bag' : 'bag');
  });
  $$('.qty').forEach(q => { const n = $('b', q); q.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; n.textContent = Math.max(1, +n.textContent + (b.getAttribute('aria-label') === 'more' ? 1 : -1)); }); });

  /* ═══════════ the dashboard: notifications that keep coming ═══════════ */
  const NOTES = [
    ['monday 9:02', 'calendar', 'the 9am has been moved to 9am.'],
    ['monday 11:47', 'HR', 'a note about your skirt. please see attached.'],
    ['tuesday 14:10', 'accounts', 'where is that blouse from??'],
    ['tuesday 17:59', 'out of office', 'automatic reply: back never.'],
    ['wednesday 10:15', 'the 4th floor', 'reply-all: who took my stapler'],
    ['thursday 16:30', 'HR', 'slingbacks spotted in the 9am. again.'],
    ['friday 13:58', 'calendar', 'it is friday after lunch. go home.']
  ];
  const notif = $('#notif');
  if (notif) {
    let ni = 4;
    const li = (n) => `<li><b>${n[0].split(' ')[0]}<small>${n[0].split(' ')[1]}</small></b><span><b>${n[1]}</b><br>${n[2]}</span></li>`;
    notif.innerHTML = NOTES.slice(0, 4).map(li).join('');
    setInterval(() => {
      if (document.hidden) return;
      const r = notif.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      notif.insertAdjacentHTML('afterbegin', li(NOTES[ni++ % NOTES.length]));
      if (G && !RM) G.from(notif.firstElementChild, { opacity: 0, x: -20, duration: .6, ease: 'expo.out' });
      while (notif.children.length > 4) notif.lastElementChild.remove();
    }, 5200);
  }
  $$('.d-tabs button').forEach(b => b.addEventListener('click', () => { $$('.d-tabs button').forEach(x => x.classList.toggle('on', x === b)); }));

  /* the newsletter (prompt bar) */
  $$('.js-memo').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const v = f.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { OO.toast(v ? `“${v}” is a great excuse, but we need an email.` : 'type an email (or an excuse, but then an email).', 'delivery failure'); f.email.focus(); return; }
    OO.toast('memo sent. HR has been cc’d.', 'message sent'); f.reset();
  }));

  /* ═══════════ hero intro (after the loader) ═══════════ */
  const intro = () => {
    OO.lock(false);
    if (!G || RM) return;
    const tl = G.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero-pic .slot', { scale: 1.14, duration: 2.4 }, 0)
      .from('.glow span', { opacity: 0, filter: 'blur(14px)', y: 20, duration: 1.4, stagger: { each: .05, from: 'center' }, clearProps: 'filter' }, .2)
      .from('.hero-sub', { opacity: 0, y: 14, duration: 1 }, .9)
      .from('.hero-pills .gpill', { opacity: 0, y: 16, scale: .9, duration: .9, stagger: .1 }, 1.05)
      .from('.bubble--a', { opacity: 0, scale: .6, transformOrigin: 'left bottom', duration: .7, ease: 'back.out(2)' }, 1.5)
      .from('.bubble--b', { opacity: 0, scale: .6, transformOrigin: 'right bottom', duration: .7, ease: 'back.out(2)' }, 1.9)
      .from('.top, .hero-foot', { opacity: 0, duration: 1 }, 1.1);
    G.to('.bubble--a', { y: -8, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.6 });
    G.to('.bubble--b', { y: 8, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.8 });
  };

  /* ═══════════ loader ═══════════ */
  const ld = $('.ld');
  const seen = (() => { try { return sessionStorage.getItem('ooo-seen'); } catch (e) { return null; } })();
  const endLoad = () => {
    if (!ld || ld._done) return; ld._done = true;
    try { sessionStorage.setItem('ooo-seen', '1'); } catch (e) {}
    if (G && !RM) { G.to(ld, { opacity: 0, duration: .7, ease: 'power2.inOut', onComplete: () => { ld.style.display = 'none'; } }); setTimeout(intro, 250); }
    else { ld.style.display = 'none'; intro(); }
  };
  if (!ld) intro();
  else if (!G || RM) setTimeout(endLoad, 300);
  else {
    OO.lock(true);
    const fast = !!seen;
    /* first visit: it waits for you to choose sound or silence (that click is what lets the music start) */
    const ask = () => { $('.ld-s').innerHTML = 'clocked in <b>♥</b> how do you want to come in?'; G.to('.ld-enter', { autoAlpha: 1, y: 0, duration: .8, ease: 'expo.out' }); G.from('.ld-enter .gpill', { y: 14, opacity: 0, duration: .8, stagger: .1, ease: 'expo.out' }); };
    const tl = G.timeline({ onComplete: fast ? endLoad : ask }); ld._tl = tl;
    tl.from('.ld-t span', { opacity: 0, filter: 'blur(10px)', duration: fast ? .5 : .9, stagger: fast ? .02 : .05, ease: 'power2.out' })
      .to('.ld-t', { textShadow: '0 0 18px rgba(201,86,138,.45)', duration: .6 }, '-=.3')
      .to('.ld-line i', { scaleX: 1, duration: fast ? .5 : 1.1, ease: 'power2.inOut' }, .2)
      .from('.ld-s', { opacity: 0, duration: .5 }, .3)
      .add(() => { $('.ld-s').innerHTML = 'clocked in <b>♥</b>'; })
      .to({}, { duration: .3 });
    $$('.js-enter').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (b.dataset.sound === '1' && OO.music) OO.music.play(0).catch(() => {}); endLoad(); }));
    ld.addEventListener('click', () => { if (tl.isActive()) { tl.progress(1); } });
  }

  if (!G || !window.ScrollTrigger || RM) return;

  /* hero: the photo drifts, the title lifts away */
  G.to('.hero-pic .slot', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  G.to('.glow', { yPercent: -40, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* the column + the girl stepping down into the collection */
  G.from(OO.splitWords($('.col-q')), { yPercent: 110, duration: 1.2, stagger: .035, ease: 'expo.out', scrollTrigger: { trigger: '.col', start: 'top 65%', once: true } });
  G.from(OO.splitWords($('.after-h')), { yPercent: 110, duration: 1.1, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: '.after-r', start: 'top 80%', once: true } });
  G.from('.col-p, .col-more, .col-k', { y: 20, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.col', start: 'top 55%', once: true } });
  /* photos open like windows: a small rounded pane that grows to full size */
  ['.col-pic .slot', '.cf-pic .slot', '.after-pic .slot', '.ft-a .slot', '.ft-b .slot'].forEach(s => {
    const el = $(s); if (!el) return;
    G.fromTo(el, { clipPath: 'inset(18% 18% 18% 18% round 60px)', scale: 1.12 }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', scale: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 80%', once: true } });
  });
  G.fromTo('.girl', { yPercent: -18 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.col', start: 'center bottom', end: 'bottom top', scrub: true } });
  G.from('.bubble--girl', { opacity: 0, scale: .6, transformOrigin: 'left bottom', duration: .7, ease: 'back.out(2)', scrollTrigger: { trigger: '.girl', start: 'top 70%', once: true } });

  /* collection */
  G.from('.coll-h', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.coll', start: 'top 70%', once: true } });
  G.from('.filters span, .coll-feat > *', { y: 30, opacity: 0, duration: 1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.coll', start: 'top 65%', once: true } });
  G.from('.nums li', { y: 20, opacity: 0, duration: .9, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.nums', start: 'top 85%', once: true } });
  G.from('.pc', { y: 70, opacity: 0, duration: 1.2, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.grid', start: 'top 85%', once: true } });

  /* campaign: frames float in, then drift with the mouse at different depths */
  const camp = $('.camp');
  /* the frames fly in from the edges and settle as you scroll into the campaign */
  const scat = [[-70, 30, -14], [-40, 60, 10], [70, 20, 12], [50, 70, -9]];
  $$('.camp .glass').forEach((g, i) => {
    const [x, y, r] = scat[i] || [0, 40, 0];
    G.fromTo(g, { xPercent: x, yPercent: y, rotation: r, scale: .8, opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: camp, start: 'top 95%', end: 'top 15%', scrub: 1 } });
  });
  G.from('.camp-girl, .camp-say > *, .camp-rmb', { y: 40, opacity: 0, duration: 1.4, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: camp, start: 'top 50%', once: true } });
  const deep = $$('.camp [data-d]');
  deep.forEach((el, i) => G.to(el, { y: '+=10', duration: 3 + i * .4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  if (FINE) {
    const q = deep.map(el => ({ x: G.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), d: +el.dataset.d }));
    camp.addEventListener('pointermove', e => { const dx = e.clientX / innerWidth - .5; q.forEach(o => o.x(dx * -36 * o.d)); });
  }

  /* dashboard: widgets pop in, rings fill */
  G.from('.d-grid > .w', { y: 40, opacity: 0, scale: .96, duration: .9, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: '.d-grid', start: 'top 80%', once: true } });
  ScrollTrigger.create({ trigger: '.w-rings', start: 'top 85%', once: true, onEnter: () => {
    $$('.ring').forEach(r => {
      const c = $('.r-on', r), b = $('b', r), to = +b.dataset.to, n = { v: 0 };
      G.fromTo(c, { strokeDashoffset: 100.53 }, { strokeDashoffset: 100.53 * (1 - to / 100), duration: 1.6, ease: 'power3.out' });
      G.to(n, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(n.v) + '%'; } });
    });
  } });

  /* after hours: the poster arrives, the worn type stamps in */
  G.from('.worn span', { scale: 1.5, opacity: 0, duration: .5, stagger: .12, ease: 'power4.in', delay: 1, scrollTrigger: { trigger: '.after', start: 'top 70%', once: true } });
  G.from('.after-r > :not(.after-h)', { y: 30, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.after-r', start: 'top 80%', once: true } });

  /* footer */
  G.from('.ft-big', { letterSpacing: '.9em', opacity: 0, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.ft', start: 'top 80%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();

/* ═══════════════════════════════════════════════════════════════
   the cooler motion: chat typing, cursor-reactive title, ticker,
   card tilt (the music + sparkles live in js/sound.js)
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM, FINE } = OO;
  const G = window.gsap;

  const tick = $('.tick-track'), hp = $('.hero-pic .slot');

  if (!G || RM) return;

  /* ═══════════ the ticker: loops, speeds up with your scroll ═══════════ */
  if (tick) {
    const w = () => tick.scrollWidth / 3;
    const tw = G.to(tick, { x: () => -w(), duration: Math.max(40, (window.OO_MUSIC || []).length * 7), ease: 'none', repeat: -1 });
    let boost = 1;
    if (OO.lenis) OO.lenis.on('scroll', ({ velocity }) => { boost = 1 + Math.min(6, Math.abs(velocity) * .35); });
    G.ticker.add(() => { tw.timeScale(boost); boost += (1 - boost) * .05; });
    $('.tick').addEventListener('pointerenter', () => G.to(tw, { timeScale: .2, duration: .5 }));
  }

  /* ═══════════ chat bubbles: they type their next message (msn, 2004) ═══════════ */
  $$('.js-chat').forEach((b, k) => {
    const msgs = b.dataset.msgs.split('|'), bt = $('.bt', b); let n = 0;
    const next = () => {
      n = (n + 1) % msgs.length;
      bt.innerHTML = '<i class="typing"><b></b><b></b><b></b></i>';
      setTimeout(() => {
        const m = msgs[n]; let c = 0; bt.textContent = '';
        const step = () => { bt.textContent = m.slice(0, ++c); if (c < m.length) setTimeout(step, 28 + Math.random() * 40); };
        step();
      }, 1300);
    };
    setTimeout(() => setInterval(next, 7200), 4000 + k * 3600);
  });

  /* ═══════════ the hero title: letters lean toward the cursor ═══════════ */
  const hero = $('.hero');
  if (hero && FINE) {
    const sp = $$('.glow span').map(s => ({ s, y: G.quickTo(s, 'y', { duration: .6, ease: 'power3' }), sc: G.quickTo(s, 'scale', { duration: .6, ease: 'power3' }) }));
    const pic = G.quickTo(hp, 'rotationY', { duration: 1, ease: 'power3' }), pic2 = G.quickTo(hp, 'rotationX', { duration: 1, ease: 'power3' });
    G.set(hero, { perspective: 1200 });
    let live = false; setTimeout(() => { live = true; }, 3200);
    hero.addEventListener('pointermove', e => {
      if (!live) return;
      sp.forEach(o => { const r = o.s.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); const k = Math.max(0, 1 - d / 260); o.y(-k * 26); o.sc(1 + k * .12); });
      const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5; pic(dx * 4); pic2(-dy * 3);
    });
    hero.addEventListener('pointerleave', () => { sp.forEach(o => { o.y(0); o.sc(1); }); pic(0); pic2(0); });
  }

  /* ═══════════ collection cards: 3d tilt ═══════════ */
  if (FINE) $$('.pc').forEach(c => {
    const rx = G.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }), ry = G.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' });
    G.set(c, { transformPerspective: 900 });
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 10); rx(-((e.clientY - r.top) / r.height - .5) * 10); });
    c.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

})();
