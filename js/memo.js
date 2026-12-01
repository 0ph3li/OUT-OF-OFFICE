/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — memo · the column
   concept, design & code by ghostly.grl ♥

   the routing slip (initial it), the column (words ink in as you
   read, HR highlights + margin comments you can resolve), the dress
   code with track changes (markup / final / original, accept all),
   back issues (memo 02 keeps redrafting its title), reply all.
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM } = OO;
  const G = window.gsap;
  const pad = (n) => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const MOB = matchMedia('(max-width: 900px)').matches;
  const typeIn = (el, txt, sp = 34, done) => { let c = 0; el.textContent = ''; el.classList.add('caret'); const step = () => { el.textContent = txt.slice(0, ++c); if (c < txt.length) el._t = setTimeout(step, sp + Math.random() * sp); else { el.classList.remove('caret'); done && done(); } }; clearTimeout(el._t); step(); };

  /* ═══════════ the routing slip ═══════════ */
  const D = new Date();
  $('.js-date').textContent = D.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }).toLowerCase() + ' · ' + now();
  const ini = $('.js-initial');
  const paintIni = () => { if (OO.get('initial', false)) { ini.classList.add('done'); ini.innerHTML = '<i>x.o.</i>'; ini.dataset.cursor = 'initialled'; } };
  paintIni();
  ini.addEventListener('click', () => {
    if (OO.get('initial', false)) return;
    OO.set('initial', true); paintIni();
    G && !RM && G.fromTo(ini, { scale: 1.6, rotation: -8 }, { scale: 1, rotation: 0, duration: .7, ease: 'back.out(2)' });
    OO.toast('initialled. HR has a copy. so does the copier.', 'memo 01');
  });

  /* ═══════════ chat bubble types (msn) ═══════════ */
  $$('.js-chat').forEach((b, k) => {
    const msgs = b.dataset.msgs.split('|'), bt = $('.bt', b); let n = 0;
    setTimeout(() => setInterval(() => {
      n = (n + 1) % msgs.length;
      bt.innerHTML = '<i class="typing"><b></b><b></b><b></b></i>';
      setTimeout(() => { const m = msgs[n]; let c = 0; bt.textContent = ''; const step = () => { bt.textContent = m.slice(0, ++c); if (c < m.length) setTimeout(step, 28 + Math.random() * 40); }; step(); }, 1300);
    }, 7000), 3500 + k * 3000);
  });

  /* ═══════════ HR comments: placement, open count, resolve ═══════════ */
  const notes = $('.cl-notes');
  const cmts = $$('.cmt'), marks = $$('.cl-txt mark');
  const mk = (i) => marks.find(m => m.dataset.c === String(i));
  const cm = (i) => cmts.find(c => c.dataset.c === String(i));
  let res = OO.get('memo-res', []);
  if (MOB) cmts.forEach(c => { const p = mk(c.dataset.c).closest('.cl-p'); p.after(c); });
  const place = () => {
    if (MOB) return;
    const top = notes.getBoundingClientRect().top; let floor = -Infinity;
    cmts.forEach(c => {
      const y = Math.max(mk(c.dataset.c).getBoundingClientRect().top - top - 16, floor);
      c.style.top = y + 'px'; floor = y + c.offsetHeight + 14;
    });
  };
  const count = () => {
    const open = cmts.length - res.length;
    $$('.js-open-n').forEach(n => n.textContent = open);
    $('.cl-rail-hr').innerHTML = open ? '<i class="typing"><b></b><b></b><b></b></i> HR is reading' : '✓ HR has left the document';
    $('.js-resolve-all').hidden = !open;
  };
  const resolve = (i, quiet) => {
    if (!res.includes(i)) res.push(i);
    OO.set('memo-res', res);
    cm(i).classList.add('res'); cm(i).classList.remove('hot'); mk(i).classList.add('res'); mk(i).classList.remove('hot');
    count();
    if (!quiet && res.length === cmts.length) OO.toast('all comments resolved. HR has opened a new thread.', 'track changes');
  };
  res.forEach(i => resolve(i, true));
  cmts.forEach(c => {
    const i = c.dataset.c, m = mk(i);
    $('.cmt-x', c).addEventListener('click', () => resolve(i));
    const hot = (on) => { if (res.includes(i)) return; c.classList.toggle('hot', on); m.classList.toggle('hot', on); };
    [c, m].forEach(el => { el.addEventListener('pointerenter', () => hot(true)); el.addEventListener('pointerleave', () => hot(false)); });
    m.addEventListener('click', () => { if (!res.includes(i)) { c.classList.add('on'); m.classList.add('on'); if (MOB) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
  });
  $('.js-resolve-all').addEventListener('click', () => cmts.forEach((c, k) => setTimeout(() => resolve(c.dataset.c), k * 120)));
  count();
  addEventListener('resize', place);
  addEventListener('load', place);
  if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', place);
  document.fonts && document.fonts.ready.then(place);
  place();
  const showC = (i) => { mk(i).classList.add('on'); cm(i).classList.add('on'); };

  /* ═══════════ the dress code, revised ═══════════ */
  const RULES = [
    ['skirts must reach the knee.', 'skirts must reach the ankle. slowly.', 'the-long-meeting'],
    ['shirts must be opaque.', 'shirts must be transparent about their intentions.', 'full-transparency'],
    ['jackets stay buttoned at all times.', 'no buttons. four bows. untie in any order.', 'action-items'],
    ['closed-toe shoes only.', 'closed toe, open heel. 5 cm, no more.', 'back-to-back'],
    ['trousers sit at the natural waist.', 'trousers sit on the hip, where 2004 left them.', 'bottom-line'],
    ['keep eye contact in meetings.', 'keep eye contact over thin metal frames.', 'read-receipt'],
    ['do not take work home.', 'take it home. in leather. never bring it back.', 'take-home'],
    ['reply to every email within 24 hours.', 'flag it red. reply never.', 'high-priority']
  ];
  const list = $('.dc-list'), win = $('.dc-win');
  list.innerHTML = RULES.map(([o, n, s], i) => {
    const p = OO.piece(s);
    return `<li class="dc-r" data-i="${i}"><span class="dc-n">${pad(i + 1)}</span>
      <p class="dc-t"><span class="del">${o}</span><span class="ins" data-t="${n}"></span><small class="dc-by">revised by the girl by the window · see “${p.name}”, €${p.price}</small></p>
      <a class="dc-pc" href="inbox.html#${s}" data-cursor="${p.name}" aria-label="${p.name}"><span class="slot slot--cut" data-img="PIECES/${s}.png"></span></a></li>`;
  }).join('');
  OO.fillSlots(list);
  const rows = $$('.dc-r', list);
  const finish = (r) => { const ins = $('.ins', r); clearTimeout(ins._t); ins.classList.remove('caret'); ins.textContent = ins.dataset.t; r.classList.add('done'); };
  const revise = (r) => { if (r.classList.contains('done')) return; r.classList.add('done'); const ins = $('.ins', r); setTimeout(() => typeIn(ins, ins.dataset.t, 26), 520); };
  const setMode = (m) => {
    if (m !== 'markup') rows.forEach(finish);
    win.dataset.m = m;
    $$('.dc-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    if (OO.lenis) OO.lenis.resize(); window.ScrollTrigger && ScrollTrigger.refresh();
  };
  $$('.dc-seg button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));
  const acc = $('.js-accept'), st = $('.js-dc-st');
  const accept = (on, quiet) => {
    OO.set('memo-accepted', on);
    win.classList.toggle('accepted', on);
    if (on) {
      rows.forEach(finish);
      const go = () => { setMode('final'); st.textContent = '0 changes pending · accepted by you'; acc.textContent = '↺ reject all'; acc.dataset.cursor = 'reject all'; };
      if (G && !RM && !quiet) G.to($$('.del', list), { opacity: 0, x: -14, duration: .35, stagger: .04, ease: 'power2.in', onComplete: () => { G.set($$('.del', list), { clearProps: 'all' }); go(); } });
      else go();
      if (!quiet) OO.toast('changes accepted. the dress code is now the collection.', 'track changes');
    } else {
      setMode('markup'); st.textContent = '8 changes pending'; acc.textContent = '✓ accept all changes'; acc.dataset.cursor = 'accept all';
      if (!quiet) OO.toast('all changes rejected. HR is relieved. briefly.', 'track changes');
    }
  };
  acc.addEventListener('click', () => accept(!OO.get('memo-accepted', false)));
  if (OO.get('memo-accepted', false)) accept(true, true);

  /* ═══════════ back issues: memo 02 keeps redrafting ═══════════ */
  const DRAFTS = ['casual friday, a tragedy.', 'the cardigan, reconsidered.', 'what to wear to quit.', 'the 9am, in heels.'];
  const dr = $('.js-draft'); let di = 0;
  const redraft = () => {
    const t = DRAFTS[di = (di + 1) % DRAFTS.length], [a, b] = t.split(', ');
    const el = dr; el.classList.add('caret');
    let s = el.textContent; const del = () => { s = s.slice(0, -1); el.textContent = s; if (s.length) setTimeout(del, 22); else { let c = 0; const full = b ? a + ', ' + b : a; const add = () => { c++; const cur = full.slice(0, c), cut = a.length + 2; el.innerHTML = c > cut && b ? `${full.slice(0, cut)}<em>${full.slice(cut, c)}</em>` : cur; if (c < full.length) setTimeout(add, 50 + Math.random() * 60); else { el.classList.remove('caret'); saved = Date.now(); paintSaved(); } }; add(); } };
    del();
  };
  if (!RM) setInterval(() => { if (!document.hidden) redraft(); }, 9000);
  let saved = Date.now();
  const sv = $('.js-saved');
  const paintSaved = () => { const m = Math.floor((Date.now() - saved) / 60000); sv.textContent = m < 1 ? 'just now' : m + ' min ago'; };
  setInterval(paintSaved, 20000);
  const nt = $('.js-notify');
  const paintN = () => { const on = OO.get('notify', false); nt.classList.toggle('on', on); nt.textContent = on ? 'cc’d ✓' : 'notify me'; };
  paintN();
  nt.addEventListener('click', () => { OO.set('notify', !OO.get('notify', false)); paintN(); OO.toast(OO.get('notify', false) ? 'you’ll be cc’d on memo 02. bcc’d, actually.' : 'removed from the list. finally.', 'memo 02'); });
  $('.js-top').addEventListener('click', e => { e.preventDefault(); OO.lenis ? OO.lenis.scrollTo(0, { duration: 2 }) : scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ═══════════ reply all ═══════════ */
  const RA = $('.ra-list'), raN = $('.js-ra-n');
  const BOTS = [['legal', 'we advised against this.'], ['accounts', 'please remove me from this list.'], ['the intern', '+1'], ['your manager', 'who is this?'], ['IT department', 'reply-all has been disabled. (it hasn’t)'], ['HR', 'noted.'], ['reception', 'can everyone stop replying all'], ['the board', 'unsubscribe']];
  let mine = OO.get('replies', []);
  const bubble = (who, t, time, me) => { const li = document.createElement('li'); li.className = 'rp' + (me ? ' rp--me' : ''); li.innerHTML = '<p class="rp-h"><b></b><span></span></p><p class="rp-t"></p>'; $('b', li).textContent = who; $('span', li).textContent = time; $('.rp-t', li).textContent = t; RA.append(li); return li; };
  const paintRA = () => { raN.textContent = 5 + mine.length; };
  mine.forEach(r => bubble(r.who, r.t, r.time, r.who === 'you'));
  paintRA();
  const toEnd = () => RA.scrollTo({ top: RA.scrollHeight, behavior: RM ? 'auto' : 'smooth' });
  $('.js-ra').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('.ra-in'), t = inp.value.trim(); if (!t) return;
    const r = { who: 'you', t, time: now() }; mine.push(r); OO.set('replies', mine.slice(-30));
    const li = bubble(r.who, r.t, r.time, true); inp.value = '';
    G && !RM && G.from(li, { y: 20, scale: .9, opacity: 0, duration: .5, ease: 'back.out(2)', transformOrigin: '100% 100%' });
    paintRA(); toEnd();
    OO.toast('replied all. 412 people were notified. sorry.', 'message sent');
    // someone always answers
    const ty = document.createElement('li'); ty.className = 'rp rp--typing'; ty.innerHTML = '<i class="typing"><b></b><b></b><b></b></i>';
    setTimeout(() => { RA.append(ty); toEnd(); }, 900);
    setTimeout(() => {
      ty.remove();
      const [who, txt] = BOTS[mine.length % BOTS.length], b = { who, t: txt, time: now() };
      mine.push(b); OO.set('replies', mine.slice(-30));
      const l2 = bubble(b.who, b.t, b.time, false);
      G && !RM && G.from(l2, { y: 20, scale: .9, opacity: 0, duration: .5, ease: 'back.out(2)', transformOrigin: '0% 100%' });
      paintRA(); toEnd();
    }, 2600);
  });
  RA.scrollTop = RA.scrollHeight;

  /* ═══════════ without motion: everything is already there ═══════════ */
  if (!G || RM) {
    marks.forEach(m => showC(m.dataset.c));
    rows.forEach(finish);
    setTimeout(place, 50);
    return;
  }

  /* ═══════════ intro: the question rises, the slip slides in, the stamp lands ═══════════ */
  G.from('.mh-h .ln > span', { yPercent: 110, rotation: 3, duration: 1.3, stagger: .09, ease: 'expo.out', delay: .1 });
  G.from(['.mh-k', '.mh-s'], { y: 20, opacity: 0, duration: 1, stagger: .1, delay: .5, ease: 'expo.out' });
  G.from('.slip', { x: 60, y: 30, opacity: 0, rotation: 5, duration: 1.3, delay: .6, ease: 'expo.out' });
  G.from('.slip dl div, .slip-f', { opacity: 0, x: 16, duration: .6, stagger: .06, delay: 1, ease: 'power3.out' });
  G.timeline({ delay: 1.7 })
    .from('.stamp', { scale: 3.2, opacity: 0, rotation: -30, duration: .45, ease: 'power4.in' })
    .to('.slip', { keyframes: [{ x: -5, y: 3, duration: .05 }, { x: 4, y: -2, duration: .06 }, { x: 0, y: 0, duration: .08 }] });
  G.fromTo('.mh-pic', { clipPath: 'inset(10% 16% round 60px)' }, { clipPath: 'inset(0% 0% round 28px)', duration: 1.6, delay: .3, ease: 'expo.out' });
  G.fromTo('.mh-pic .slot', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.mh-pic', start: 'top bottom', end: 'bottom top', scrub: true } });
  G.from('.bubble--mh', { scale: .4, opacity: 0, duration: .8, delay: 1.4, ease: 'back.out(2)' });

  /* page reading bar */
  G.to('.rd-fill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: .3 } });

  /* ═══════════ the column: words ink in as you read ═══════════ */
  $$('.cl-p, .cl-q').forEach(p => {
    const ws = OO.splitWords(p);
    G.fromTo(ws, { opacity: .14 }, { opacity: 1, stagger: .08, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 52%', scrub: .4 } });
  });
  G.from('.cl-q', { x: 60, ease: 'none', scrollTrigger: { trigger: '.cl-q', start: 'top bottom', end: 'top 40%', scrub: true } });
  $$('.cl-pic').forEach(f => {
    G.fromTo(f, { clipPath: 'inset(14% 10% round 40px)' }, { clipPath: 'inset(0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 45%', scrub: true } });
    G.fromTo($('.slot', f), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  marks.forEach(m => ScrollTrigger.create({ trigger: m, start: 'top 62%', once: true, onEnter: () => showC(m.dataset.c) }));
  const left = $('.js-left'), pct = $('.js-pct');
  ScrollTrigger.create({ trigger: '.cl-txt', start: 'top 70%', end: 'bottom 55%', onUpdate: (s) => { pct.textContent = Math.round(s.progress * 100); left.textContent = Math.max(0, Math.ceil(4 * (1 - s.progress))); } });

  /* ═══════════ dress code: strike, then type the new rule ═══════════ */
  ['.dc-k', '.dc-h', '.dc-s'].forEach((s, k) => G.from(s, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.dc', start: 'top 75%' } }));
  G.from('.dc-win', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.dc-win', start: 'top 85%' } });
  rows.forEach(r => ScrollTrigger.create({ trigger: r, start: 'top 78%', once: true, onEnter: () => revise(r) }));
  G.fromTo('.dc-pic .slot', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.dc-pic', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ═══════════ back issues fly in, then tilt to the cursor ═══════════ */
  G.from('.bi-h', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.bi', start: 'top 75%' } });
  G.from('.iss', { y: 120, rotationX: -25, rotationY: (i) => (i - 1) * 18, opacity: 0, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.bi-row', start: 'top 85%' } });
  if (OO.FINE) $$('.iss').forEach(c => {
    const rx = G.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }), ry = G.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' });
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 10); rx(-((e.clientY - r.top) / r.height - .5) * 10); });
    c.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  /* ═══════════ reply all: the thread arrives one by one ═══════════ */
  G.from('.ra-h', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ra', start: 'top 75%' } });
  G.from('.ra-list .rp', { y: 24, scale: .92, opacity: 0, duration: .6, stagger: .18, ease: 'back.out(1.8)', transformOrigin: '0% 100%', scrollTrigger: { trigger: '.ra-win', start: 'top 75%' } });

  /* ═══════════ sign off ═══════════ */
  const sq = OO.splitWords($('.sign-q'));
  G.from(sq, { yPercent: 110, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: '.sign', start: 'top 75%' } });
})();
