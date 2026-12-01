/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — inbox · the collection
   concept, design & code by ghostly.grl ♥

   messages (one email per screen: it arrives, the attachment
   downloads, the piece pops out and floats, reading it marks it
   read), the outlook view (three panes, 2004), folders, your road
   to inbox zero, reply = add to bag, automatic replies that really
   switch the taskbar to "out of office".
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM, FINE } = OO;
  const G = window.gsap;
  const P = OO.pieces;
  const pad = (n) => String(n).padStart(2, '0');
  const sizes = (s) => {
    const m = s.match(/(\d+)\D+(\d+)/); if (!m) return ['one size'];
    const a = +m[1], b = +m[2], st = b - a > 8 ? 2 : 1, out = [];
    for (let i = a; i <= b; i += st) out.push(i);
    return out;
  };
  const mb = (p) => (0.6 + (p.price % 97) / 60).toFixed(1) + ' MB';
  const head = (p) => `
    <div class="ml-head">
      <p class="ml-from"><i class="ml-dot"></i><b>${p.from}</b><span>${p.time}</span></p>
      <p class="ml-to"><span>to</span>you<span>cc</span>everyone</p>
      <p class="ml-subj">${p.flag === 'hi' ? '<i class="ml-flag">! high</i>' : ''}<span class="ml-sj">${p.subj.replace(/^! /, '')}</span></p>
    </div>`;

  /* ═══════════ render: messages ═══════════ */
  const mail = $('#mail');
  mail.innerHTML = P.map((p, i) => {
    const sz = sizes(p.sizes);
    return `
    <article class="ml" id="${p.slug}" data-c="${p.cat}" data-p="${p.price}">
      <figure class="ml-win">
        <p class="ml-att"><i class="clip"></i><span>${p.att}</span><small class="ml-st">downloading… ${mb(p)}</small><b class="ml-prog"><i></i></b></p>
        <p class="ml-n">message <b>${pad(i + 1)}</b> / ${pad(P.length)}</p>
        <span class="ml-file" aria-hidden="true">${p.att}</span>
        <div class="ml-floor" aria-hidden="true"></div><i class="ml-shadow" aria-hidden="true"></i>
        <div class="ml-cut"><div class="slot" data-img="PIECES/${p.slug}.png" data-note="${p.kind} (cut out)"></div></div>
        <figure class="ml-worn"><div class="slot" data-img="PIECES/${p.slug}-worn.jpg" data-note="worn, 2004 flash"></div><figcaption>worn ♡</figcaption></figure>
      </figure>
      <div class="ml-t">
        ${head(p)}
        <h2 class="ml-name">${p.name}</h2>
        <p class="ml-kind">${p.kind}</p>
        <p class="ml-body">${p.body}</p>
        <p class="ml-spec">${p.spec} · sizes ${p.sizes}</p>
        <div class="ml-sizes" role="group" aria-label="size">${sz.map((s, k) => `<button${k === Math.floor(sz.length / 2) ? ' class="on"' : ''}>${s}</button>`).join('')}</div>
        <div class="ml-buy"><p class="ml-p">€${p.price},00</p><button class="gpill gpill--ink ml-add js-claim" data-slug="${p.slug}" data-cursor="add it">reply: add to bag</button><button class="gpill ml-fw js-fwd" data-slug="${p.slug}" data-cursor="forward">forward</button></div>
      </div>
    </article>`;
  }).join('');

  /* ═══════════ render: outlook ═══════════ */
  const ol = $('#outlook'), list = $('.ol-list', ol), pane = $('.ol-read', ol);
  list.innerHTML = P.map(p => `
    <li data-slug="${p.slug}" data-c="${p.cat}" data-p="${p.price}" data-cursor="read it">
      <b class="ol-fr">${p.from}</b><span class="ol-tm">${p.time}</span>
      <span class="ol-sj">${p.flag === 'hi' ? '<i class="fl">!</i>' : ''}<i class="clip"></i>${p.subj.replace(/^! /, '')}</span>
      <span class="ol-pr">${p.pre}</span>
    </li>`).join('');
  let sel = P[0].slug;
  const showPane = (slug) => {
    const p = OO.piece(slug); if (!p) return; sel = slug;
    $$('li', list).forEach(li => li.classList.toggle('on', li.dataset.slug === slug));
    pane.innerHTML = `${head(p)}
      <div class="or-att"><div class="slot" data-img="PIECES/${p.slug}.png"></div><div><p class="ml-to"><i class="clip"></i> ${p.att} · ${mb(p)}</p><h3 class="or-name">${p.name}</h3><p class="or-k">${p.kind}</p><p class="or-p">€${p.price},00</p></div></div>
      <p class="ml-body">${p.body}</p>
      <p class="ml-spec">${p.spec} · sizes ${p.sizes}</p>
      <p class="or-row"><button class="gpill gpill--ink js-claim" data-slug="${p.slug}" data-cursor="add it">reply: add to bag</button><button class="gpill js-open" data-slug="${p.slug}" data-cursor="open it">open the message</button></p>`;
    OO.fillSlots(pane); paint();
    markRead(slug);
    if (G && !RM) G.from(pane.children, { opacity: 0, y: 14, duration: .5, stagger: .05, ease: 'power3.out', clearProps: 'all' });
  };
  OO.fillSlots();

  /* ═══════════ read / unread + inbox zero ═══════════ */
  let read = OO.get('read', []).filter(s => OO.piece(s));
  const unreadN = () => P.length - read.length;
  const count = () => {
    const u = unreadN(), c = read.length / P.length;
    $$('.js-unread-n').forEach(n => n.textContent = u);
    $$('.js-rep-n').forEach(n => n.textContent = OO.bag.length);
    $$('.ml').forEach(el => el.classList.toggle('is-read', read.includes(el.id)));
    $$('li', list).forEach(li => li.classList.toggle('is-read', read.includes(li.dataset.slug)));
    $('.meter').style.setProperty('--c', c.toFixed(3));
    const num = $('.meter-n'), from = parseInt(num.textContent) || 0, to = Math.round(c * 100);
    if (G && !RM) G.to({ v: from }, { v: to, duration: .9, ease: 'power3.out', onUpdate() { num.textContent = Math.round(this.targets()[0].v) + '%'; } }); else num.textContent = to + '%';
    $('.meter-s').textContent = u === P.length ? `${u} unread. the 9am can wait.` : u > 3 ? `${u} unread. you're getting through it.` : u > 0 ? `${u} left. almost 5:59.` : 'inbox zero. go home.';
    const st = $('.report-st'), auto = OO.get('auto', false);
    st.textContent = auto ? 'out of office' : u === 0 ? 'inbox zero' : 'in a meeting'; st.classList.toggle('hot', auto || u === 0);
    document.title = (u ? `(${u}) ` : '') + 'inbox — the collection · OUT OF OFFICE';
  };
  const markRead = (slug) => { if (read.includes(slug)) return; read.push(slug); OO.set('read', read); count(); if (unreadN() === 0) setTimeout(() => OO.toast('inbox zero. it’s 5:59 somewhere. go home.', 'outlook'), 900); };
  $('.js-allread').addEventListener('click', () => { read = P.map(p => p.slug); OO.set('read', read); count(); OO.toast('all eight marked as read. none answered.', 'outlook'); });
  $('.js-allunread').addEventListener('click', () => { read = []; OO.set('read', read); count(); OO.toast('eight unread messages. like it’s monday again.', 'outlook'); });

  /* ═══════════ reply = add to bag · forward ═══════════ */
  const paint = () => $$('.js-claim').forEach(b => { const on = OO.bag.includes(b.dataset.slug); b.classList.toggle('on', on); b.textContent = on ? '✓ replied · in your bag' : 'reply: add to bag'; });
  document.addEventListener('click', e => {
    const b = e.target.closest('.js-claim');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      const p = OO.piece(b.dataset.slug), on = OO.claim(p.slug); paint(); count();
      OO.toast(on ? `re: ${p.subj.replace(/^! /, '')} — “${p.name}” is in your bag.` : `reply deleted. “${p.name}” left your bag.`, on ? 'reply sent' : 'bag');
      return;
    }
    const f = e.target.closest('.js-fwd');
    if (f) {
      const p = OO.piece(f.dataset.slug || sel), url = location.href.split('#')[0] + '#' + p.slug;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => OO.toast(`fw: ${p.name} — link copied. forward it to someone in accounts.`, 'forward'), () => OO.toast(`fw: ${p.name} — forwarded to everyone. HR included.`, 'forward'));
    }
  });
  $$('.ml-sizes').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(x => x.classList.toggle('on', x === b)); }));
  paint(); count();

  /* outlook toolbar */
  $('.js-reply', ol).addEventListener('click', () => { const b = $('.js-claim', pane); b && b.click(); });
  $('.js-replyall', ol).addEventListener('click', () => OO.toast('reply all is disabled on this floor. for everyone’s sake.', 'outlook'));
  $('.js-del', ol).addEventListener('click', () => { const li = $('li.on', list); if (G && !RM && li) G.fromTo(li, { x: 0 }, { x: 8, duration: .05, yoyo: true, repeat: 5, clearProps: 'x' }); OO.toast('you can’t delete this. it’s fashion.', 'outlook'); });
  $('.js-sync', ol).addEventListener('click', e => { const b = e.currentTarget; b.classList.add('go'); setTimeout(() => { b.classList.remove('go'); OO.toast('0 new messages. the next collection is still in a meeting.', 'send / receive'); }, 1400); });

  /* ═══════════ folders + view ═══════════ */
  let view = 'mail', F = 'all';
  const match = (el, f) => f === 'all' || (f === 'low' ? +el.dataset.p < 150 : el.dataset.c === f);
  const refresh = () => { if (OO.lenis) OO.lenis.resize(); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  const setF = (f, scroll = true) => {
    F = f;
    $$('.fp').forEach(x => x.classList.toggle('on', x.dataset.f === f));
    $$('.ol-f li[data-f]').forEach(x => x.classList.toggle('on', x.dataset.f === f));
    const mls = $$('.ml'), lis = $$('li', list);
    mls.forEach(el => el.classList.toggle('is-out', !match(el, f)));
    lis.forEach(el => el.classList.toggle('is-out', !match(el, f)));
    const n = mls.filter(el => !el.classList.contains('is-out')).length;
    $('.tools-c').textContent = n; $('.ol-c').textContent = n + (n === 1 ? ' item' : ' items');
    const first = lis.find(el => !el.classList.contains('is-out'));
    if (view === 'outlook' && first && $('li.on', list) && $('li.on', list).classList.contains('is-out')) showPane(first.dataset.slug);
    refresh();
    if (scroll) goTop();
    if (G && !RM && view === 'mail') G.from(mls.filter(el => !el.classList.contains('is-out')).slice(0, 2), { opacity: 0, y: 40, duration: .8, stagger: .07, ease: 'expo.out', clearProps: 'opacity,transform' });
  };
  $$('.fp').forEach(b => b.addEventListener('click', () => setF(b.dataset.f)));
  $$('.ol-f li').forEach(li => li.addEventListener('click', () => {
    if (li.dataset.f) return setF(li.dataset.f, false);
    const go = li.dataset.go;
    if (go[0] === '#') { const t = $(go); OO.lenis ? OO.lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView(); } else location.href = go;
  }));
  const goTop = () => { const y = (view === 'mail' ? mail : ol).getBoundingClientRect().top + scrollY - 80; if (scrollY > y) OO.lenis ? OO.lenis.scrollTo(y, { duration: 1 }) : scrollTo(0, y); };
  const setView = (v) => {
    view = v;
    $$('.vw').forEach(x => x.classList.toggle('on', x.dataset.v === v));
    mail.hidden = v !== 'mail'; ol.hidden = v !== 'outlook';
    if (v === 'outlook' && !$('li.on', list)) { const first = $$('li', list).find(el => !el.classList.contains('is-out')); first && showPane(first.dataset.slug); }
    refresh(); goTop();
    if (G && !RM) G.from(v === 'mail' ? $$('.ml:not(.is-out)').slice(0, 2) : [$('.ol-win')], { opacity: 0, y: 50, scale: .98, duration: .9, ease: 'expo.out', clearProps: 'all' });
  };
  $$('.vw').forEach(b => b.addEventListener('click', () => setView(b.dataset.v)));
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) showPane(li.dataset.slug); });
  list.addEventListener('dblclick', e => { const li = e.target.closest('li'); if (li) goto(li.dataset.slug); });
  pane.addEventListener('click', e => { const o = e.target.closest('.js-open'); if (o) goto(o.dataset.slug); });
  addEventListener('keydown', e => {
    if (view !== 'outlook' || !/^Arrow(Up|Down)$/.test(e.key) || e.target.closest('input, textarea')) return;
    const vis = $$('li', list).filter(el => !el.classList.contains('is-out')), i = vis.findIndex(el => el.dataset.slug === sel);
    const nx = vis[Math.max(0, Math.min(vis.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
    if (nx) { e.preventDefault(); showPane(nx.dataset.slug); nx.scrollIntoView({ block: 'nearest' }); }
  });

  /* open a message */
  const goto = (slug) => {
    if (view !== 'mail') setView('mail');
    const el = document.getElementById(slug); if (!el) return;
    if (el.classList.contains('is-out')) setF('all', false);
    setTimeout(() => { const y = el.getBoundingClientRect().top + scrollY - 70; if (OO.lenis) { OO.lenis.resize(); OO.lenis.scrollTo(y, { duration: 1.6 }); } else scrollTo(0, y); }, 60);
  };
  if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(() => goto(location.hash.slice(1)), 500);

  /* ═══════════ automatic replies ═══════════ */
  const autoS = $('.auto'), sw = $('.js-auto'), go = $('.auto-go'), tray = $('.tray');
  const setAuto = (on, say) => {
    OO.set('auto', on); sw.checked = on; autoS.classList.toggle('on', on); go.textContent = on ? 'turn it off' : 'turn it on';
    if (tray) { tray.classList.toggle('out', on || OO.isOut); $('.tray-s', tray).textContent = on || OO.isOut ? 'out of office' : 'in a meeting'; }
    count();
    if (say) OO.toast(on ? 'automatic replies are on. you are now out of office. leave.' : 'automatic replies off. welcome back to the 9am.', on ? 'out of office' : 'outlook');
    if (on && say && G && !RM) G.fromTo('.tray', { scale: 1.12 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
  };
  const msg = $('.auto-msg'), savedMsg = OO.get('auto-msg', null); if (savedMsg) msg.value = savedMsg;
  msg.addEventListener('input', () => OO.set('auto-msg', msg.value));
  const now = new Date(); $('.auto-from').textContent = 'today, ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
  setAuto(OO.get('auto', false), false);
  sw.addEventListener('change', () => setAuto(sw.checked, true));
  $('.auto-win').addEventListener('submit', e => { e.preventDefault(); setAuto(!OO.get('auto', false), true); });

  /* ═══════════ chat bubble types (msn) ═══════════ */
  $$('.js-chat').forEach((b, k) => {
    const msgs = b.dataset.msgs.split('|'), bt = $('.bt', b); let n = 0;
    setTimeout(() => setInterval(() => {
      n = (n + 1) % msgs.length;
      bt.innerHTML = '<i class="typing"><b></b><b></b><b></b></i>';
      setTimeout(() => { const m = msgs[n]; let c = 0; bt.textContent = ''; const step = () => { bt.textContent = m.slice(0, ++c); if (c < m.length) setTimeout(step, 28 + Math.random() * 40); }; step(); }, 1300);
    }, 7000), 3500 + k * 3000);
  });

  /* without motion: reading = scrolling past */
  if (!G || RM) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) markRead(en.target.id); }), { threshold: .5 });
    $$('.ml').forEach(el => io.observe(el));
    return;
  }

  /* ═══════════ intro: INBOX decodes, the count lands, the mailbox slides in ═══════════ */
  const CH = '▓▒░/\\#@01_.';
  $$('.vh-h span').forEach((s) => {
    const t = s.dataset.t; let f = 0;
    const run = () => { f++; s.textContent = t.split('').map((c, i) => (f > i * 3 + 6 ? c : CH[Math.floor(Math.random() * CH.length)])).join(''); if (f < t.length * 3 + 8) setTimeout(run, 34); else s.textContent = t; };
    setTimeout(run, 200);
  });
  G.from('.vh-h span', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out' });
  G.from('.vh-n', { scale: 0, rotation: -20, opacity: 0, duration: .9, delay: 1.1, ease: 'back.out(2.4)' });
  G.from(['.vh-k', '.vh-s'], { y: 20, opacity: 0, duration: 1, stagger: .1, delay: .5, ease: 'expo.out' });
  G.from('.report', { x: 60, opacity: 0, rotation: 3, duration: 1.3, delay: .4, ease: 'expo.out' });
  G.from('.report dl div, .report-btns', { opacity: 0, x: 16, duration: .6, stagger: .06, delay: .8, ease: 'power3.out' });
  G.from('.tools', { y: 30, opacity: 0, duration: 1, delay: .7, ease: 'expo.out' });

  /* the wide photo opens like a window, UNREAD glows in letter by letter */
  G.fromTo('.vh-pic', { clipPath: 'inset(12% 18% round 60px)' }, { clipPath: 'inset(0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.vh-pic', start: 'top 95%', end: 'top 25%', scrub: true } });
  G.fromTo('.vh-pic .slot', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.vh-pic', start: 'top bottom', end: 'bottom top', scrub: true } });
  G.from('.vh-glow span', { opacity: 0, y: 40, filter: 'blur(14px)', duration: 1.2, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.vh-pic', start: 'top 55%' } });
  G.from('.bubble--vh', { scale: .4, opacity: 0, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: '.vh-pic', start: 'top 45%' } });

  /* ═══════════ messages: arrive, download, pop, float ═══════════ */
  $$('.ml').forEach((ml, i) => {
    const win = $('.ml-win', ml), cut = $('.ml-cut', ml), slot = $('.slot', cut), file = $('.ml-file', ml), worn = $('.ml-worn', ml);
    const att = $('.ml-att', ml), bar = $('.ml-prog i', ml), st = $('.ml-st', ml), hd = $('.ml-head', ml), sj = $('.ml-sj', ml);
    const p = OO.piece(ml.id), done = read.includes(p.slug);
    // the file name slides behind the piece
    G.fromTo(file, { xPercent: 4 }, { xPercent: -46, ease: 'none', scrollTrigger: { trigger: ml, start: 'top bottom', end: 'bottom top', scrub: true } });
    // the window opens, the piece rises
    G.fromTo(win, { clipPath: 'inset(10% 10% round 60px)' }, { clipPath: 'inset(0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: ml, start: 'top 95%', end: 'top 30%', scrub: true } });
    G.fromTo(cut, { y: 100 }, { y: -30, ease: 'none', scrollTrigger: { trigger: ml, start: 'top bottom', end: 'bottom top', scrub: true } });
    // it floats, like a file being dragged
    G.to(slot, { y: -14, rotation: i % 2 ? -1.4 : 1.4, duration: 2.6 + i * .2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    G.to($('.ml-shadow', ml), { scaleX: .82, opacity: .6, duration: 2.6 + i * .2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    // the email arrives: header drops in, the subject types, the attachment downloads, the piece pops out, it's read
    const words = OO.splitWords($('.ml-name', ml)), subj = sj.textContent;
    G.set(bar, { scaleX: 0 }); G.set(slot, { scale: .55, opacity: 0 }); G.set(worn, { opacity: 0, y: 40 });
    const tl = G.timeline({ scrollTrigger: { trigger: ml, start: 'top 55%' } });
    tl.from(hd, { y: -30, opacity: 0, scale: .96, duration: .8, ease: 'back.out(1.6)' })
      .from(att, { x: i % 2 ? 40 : -40, opacity: 0, duration: .6, ease: 'expo.out' }, '<')
      .add(() => { let c = 0; sj.textContent = ''; const step = () => { sj.textContent = subj.slice(0, ++c); if (c < subj.length) setTimeout(step, 16 + Math.random() * 22); }; step(); }, '<.15')
      .to(bar, { scaleX: 1, duration: 1.1, ease: 'power1.inOut', onUpdate() { st.textContent = 'downloading… ' + Math.round(this.progress() * 100) + '%'; }, onComplete() { st.textContent = '✓ downloaded · ' + mb(p); } }, '<')
      .to(slot, { scale: 1, opacity: 1, duration: .9, ease: 'back.out(1.8)' })
      .from(words, { yPercent: 110, duration: 1, stagger: .06, ease: 'expo.out' }, '<')
      .from($$('.ml-kind, .ml-body, .ml-spec, .ml-sizes, .ml-buy', ml), { opacity: 0, y: 16, duration: .7, stagger: .05, ease: 'power3.out' }, '<.2')
      .fromTo(worn, { opacity: 0, y: 40, rotation: 0 }, { opacity: 1, y: 0, rotation: i % 2 ? -3 : 3, duration: .9, ease: 'back.out(1.6)' }, '<.2')
;
    // it counts as read once it has stayed on screen for a moment
    let rt = 0;
    ScrollTrigger.create({ trigger: ml, start: 'top 45%', end: 'bottom 55%', onToggle: (self) => {
      clearTimeout(rt);
      if (self.isActive && !read.includes(p.slug)) rt = setTimeout(() => { if (self.isActive && !mail.hidden) { markRead(p.slug); G.fromTo($('.ml-dot', ml), { scale: 2.2 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); } }, 1800);
    } });
    if (done) { st.textContent = '✓ downloaded · ' + mb(p); }
    // the piece turns toward the cursor
    if (FINE) {
      const ry = G.quickTo(cut, 'rotationY', { duration: .8, ease: 'power3' }), rx = G.quickTo(cut, 'rotationX', { duration: .8, ease: 'power3' }), mx = G.quickTo(cut, 'x', { duration: .8, ease: 'power3' });
      G.set(win, { perspective: 1000 });
      win.addEventListener('pointermove', e => { const r = win.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; ry(dx * 18); rx(-dy * 10); mx(dx * 24); });
      win.addEventListener('pointerleave', () => { ry(0); rx(0); mx(0); });
    }
  });

  /* ═══════════ automatic replies ═══════════ */
  G.from(OO.splitWords($('.auto-h')), { yPercent: 110, duration: 1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: '.auto', start: 'top 70%' } });
  G.fromTo('.auto-pic', { clipPath: 'inset(16% round 60px)' }, { clipPath: 'inset(0% round 22px)', ease: 'none', scrollTrigger: { trigger: '.auto-pic', start: 'top 95%', end: 'top 45%', scrub: true } });
  G.from('.auto-win', { y: 80, opacity: 0, rotation: 1.5, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.auto-win', start: 'top 85%' } });
  G.from('.auto-in > *', { opacity: 0, x: -14, duration: .7, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.auto-win', start: 'top 70%' } });

  /* ═══════════ sign off ═══════════ */
  G.from(OO.splitWords($('.sign-q')), { yPercent: 110, duration: 1.1, stagger: .045, ease: 'expo.out', scrollTrigger: { trigger: '.sign', start: 'top 70%' } });
  G.from('.sign-row > *', { y: 24, opacity: 0, duration: .9, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.sign-row', start: 'top 90%' } });
  G.from('.ft > *', { y: 50, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.ft', start: 'top 85%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
