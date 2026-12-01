/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — meeting · the 1:1 fitting
   concept, design & code by ghostly.grl ♥

   the real next working days as a work week: other people's
   pointless meetings (the same ones every time you come back, they
   are seeded by the date), free hours you can take, the invite
   (your bag already ticked), accepted → add to calendar (.ics),
   propose new time, cancel. + the reminder you can't get rid of,
   the agenda with its red now-line. stays in localStorage only.
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM } = OO;
  const G = window.gsap;
  const P = OO.pieces;
  const pad = (n) => String(n).padStart(2, '0');
  const HOURS = [10, 11, 12, 13, 14, 15, 16, 17];
  const DAY = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const key = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = (d) => DAY[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
  const short = (d) => DAY[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
  const hh = (h) => pad(h) + ':00';

  /* ═══════════ the working days ═══════════ */
  const NOW = new Date();
  const isWork = (d) => d.getDay() > 0 && d.getDay() < 6;
  const start = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
  if (NOW.getHours() >= 17) start.setDate(start.getDate() + 1); // the last hour has already started
  while (!isWork(start)) start.setDate(start.getDate() + 1);
  const DAYS = []; // three work weeks
  for (const d = new Date(start); DAYS.length < 15; d.setDate(d.getDate() + 1)) if (isWork(d)) DAYS.push(new Date(d));
  const isToday = (d) => key(d) === key(NOW);
  const isPast = (d, h) => isToday(d) && h <= NOW.getHours();

  /* other people's meetings, seeded by the date so they don't move */
  const TITLES = ['the 9am (at 10)', 'sync about the sync', 'quarterly something', 'all hands', 'a call that could be an email', 'brainstorm (mandatory fun)', 'budget review', '1:1 with your manager', 'team lunch (unpaid)', 'offsite planning', 'the 4pm that runs late', 'stand-up (seated)', 'alignment', 'touch base', 'circle back', 'deck review v7'];
  const seed = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; };
  const plan = (d) => {
    const r = seed(key(d) + 'ooo'), evs = []; let h = 0;
    while (h < HOURS.length) {
      if (r() < .58) { const len = Math.min(r() < .35 ? 2 : 1, HOURS.length - h); evs.push({ i: h, len, t: TITLES[Math.floor(r() * TITLES.length)] }); h += len; }
      else h++;
    }
    // never a fully booked day: free the 17:00 (leaving early is a right)
    const busy = evs.reduce((n, e) => n + e.len, 0);
    if (busy > 6) { const last = evs[evs.length - 1]; if (last.i + last.len === HOURS.length) { last.len > 1 ? last.len-- : evs.pop(); } }
    return evs;
  };
  const busyAt = (d, h) => plan(d).some(e => HOURS[e.i] <= h && h < HOURS[e.i] + e.len);

  /* ═══════════ state ═══════════ */
  let book = OO.get('fitting', null);
  if (book && (fromKey(book.date) < new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate()))) { book = null; OO.set('fitting', null); }
  let pick = null, wk = 0;
  if (book) { const i = DAYS.findIndex(d => key(d) === book.date); if (i > -1) wk = Math.floor(i / 5); }

  /* ═══════════ the calendar ═══════════ */
  const grid = $('.grid');
  const render = () => {
    const days = DAYS.slice(wk * 5, wk * 5 + 5);
    $('.js-range').textContent = short(days[0]) + ' – ' + short(days[4]);
    $('.js-week').textContent = wk === 0 ? 'this week' : wk === 1 ? 'next week' : 'in two weeks';
    $('.js-prev').disabled = wk === 0; $('.js-next').disabled = wk === 2;
    let h = '<span></span>' + days.map((d, c) => `<p class="g-day${isToday(d) ? ' today' : ''}" style="grid-column:${c + 2};grid-row:1">${DAY[d.getDay()].slice(0, 3)}<b>${d.getDate()} ${MON[d.getMonth()]}</b></p>`).join('');
    h += HOURS.map((x, r) => `<p class="g-hr" style="grid-column:1;grid-row:${r + 2}">${hh(x)}</p>`).join('');
    days.forEach((d, c) => {
      const evs = plan(d);
      HOURS.forEach((x, r) => {
        const at = `grid-column:${c + 2};grid-row:${r + 2}`;
        const ev = evs.find(e => e.i === r);
        if (ev) { h += `<div class="g-ev g-busy" style="grid-column:${c + 2};grid-row:${r + 2} / span ${ev.len}"><b>${ev.t}</b><small>${hh(x)}–${hh(x + ev.len)}</small></div>`; return; }
        if (busyAt(d, x)) return;
        if (book && book.date === key(d) && book.h === x) { h += `<div class="g-ev g-you" style="${at}"><b>1:1 fitting ♡</b><small>47B · ${book.name.toLowerCase()}</small></div>`; return; }
        if (isPast(d, x)) { h += `<div class="g-ev g-past" style="${at}"><small>${hh(x)} · gone</small></div>`; return; }
        const on = pick && pick.date === key(d) && pick.h === x;
        h += `<button type="button" class="g-ev g-free${on ? ' pick' : ''}" style="${at}" data-d="${key(d)}" data-h="${x}" data-cursor="${short(d)}, ${hh(x)}"><b>${on ? 'yours ♡' : 'free'}</b><small>${hh(x)}–${pad(x)}:59</small></button>`;
      });
    });
    grid.innerHTML = h + '<i class="g-now" hidden></i>';
    nowLine();
  };
  const nowLine = () => {
    const line = $('.g-now', grid), t = $('.g-day.today', grid), m = NOW.getHours() * 60 + NOW.getMinutes();
    if (!t || m < 600 || m >= 1080) return;
    const rows = $$('.g-hr', grid), r = Math.floor((m - 600) / 60), row = rows[r];
    line.hidden = false;
    line.style.left = t.offsetLeft + 'px'; line.style.width = t.offsetWidth + 'px';
    line.style.top = (row.offsetTop + row.offsetHeight * ((m % 60) / 60)) + 'px';
  };
  addEventListener('resize', nowLine);
  $('.js-prev').addEventListener('click', () => { wk = Math.max(0, wk - 1); render(); pop(); });
  $('.js-next').addEventListener('click', () => { wk = Math.min(2, wk + 1); render(); pop(); });
  const pop = () => { if (G && !RM) G.from($$('.g-ev', grid), { scale: .85, opacity: 0, duration: .5, stagger: { each: .012, from: 'start' }, ease: 'back.out(1.6)' }); };

  /* ═══════════ next available ═══════════ */
  const firstFree = () => { for (const d of DAYS) for (const x of HOURS) if (!busyAt(d, x) && !isPast(d, x) && !(book && book.date === key(d) && book.h === x)) return { date: key(d), h: x }; return null; };
  const paintNext = () => {
    const f = firstFree(); if (!f) return;
    const d = fromKey(f.date);
    $('.js-nx-d').textContent = isToday(d) ? 'today' : nice(d);
    $('.js-nx-t').textContent = hh(f.h);
  };
  $('.nx-go').addEventListener('click', e => {
    if (book) return; // the calendar shows yours
    const f = firstFree(); if (!f) return;
    const i = DAYS.findIndex(d => key(d) === f.date); wk = Math.floor(i / 5);
    choose(f.date, f.h);
  });

  /* ═══════════ the invite ═══════════ */
  const inv = $('.js-inv'), nm = $('.js-name'), ml = $('.js-mail'), chips = $('.js-chips');
  let sel = book ? book.pieces.slice() : OO.bag.slice();
  chips.innerHTML = P.map(p => `<button type="button" class="chip" data-s="${p.slug}" data-cursor="${p.kind.split(',')[0]}"><span class="slot slot--cut" data-img="PIECES/${p.slug}.png"></span>${p.name}</button>`).join('');
  OO.fillSlots(chips);
  const paintChips = () => {
    $$('.chip', chips).forEach(c => c.classList.toggle('on', sel.includes(c.dataset.s)));
    $('.js-inv-msg').textContent = sel.length + (sel.length === 1 ? ' piece' : ' pieces') + ' · 59 minutes';
  };
  chips.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    const s = c.dataset.s; sel = sel.includes(s) ? sel.filter(x => x !== s) : sel.concat(s); paintChips();
    G && !RM && G.fromTo(c, { scale: .9 }, { scale: 1, duration: .4, ease: 'back.out(3)' });
  });
  paintChips();

  const when = (b) => { const d = fromKey(b.date); return `${nice(d)} · ${hh(b.h)}–${pad(b.h)}:59`; };
  const choose = (date, h) => {
    pick = { date, h }; render();
    const w = $('.js-inv-when'); w.textContent = when(pick); w.classList.add('set');
    $('.js-inv-path').textContent = short(fromKey(date)) + ', ' + hh(h);
    G && !RM && G.fromTo(w, { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: .5, ease: 'expo.out' });
    const r = inv.getBoundingClientRect();
    if (r.top > innerHeight - 120 || r.bottom < 0) OO.lenis ? OO.lenis.scrollTo(inv, { offset: -30, duration: 1.4 }) : inv.scrollIntoView({ behavior: 'smooth' });
    if (!book) setTimeout(() => nm.focus({ preventScroll: true }), 300);
  };
  grid.addEventListener('click', e => {
    const b = e.target.closest('.g-free'); if (!b) return;
    if (book) { OO.toast('you already have a fitting. propose a new time to move it.', 'calendar'); return; }
    choose(b.dataset.d, +b.dataset.h);
  });

  const paintBooked = (fresh) => {
    inv.classList.toggle('done', !!book);
    const st = $('.js-top-st');
    if (!book) { st.textContent = 'no meetings booked'; $('.js-rem-in').textContent = 'in 15 minutes'; return; }
    const d = fromKey(book.date);
    $('.js-acc-when').textContent = isToday(d) ? 'today at ' + hh(book.h) : DAY[d.getDay()] + ' at ' + hh(book.h);
    const names = book.pieces.map(s => OO.piece(s)).filter(Boolean).map(p => p.name);
    $('.js-acc-s').textContent = `${when(book)} · conference room 47B · ${names.length ? 'ready on the rail: ' + names.join(', ') + '.' : 'bring nothing. we have everything.'}`;
    st.innerHTML = `<b>1</b> meeting · ${short(d)} ${hh(book.h)}`;
    $('.js-rem-in').textContent = isToday(d) ? 'today at ' + hh(book.h) : DAY[d.getDay()] + ', ' + hh(book.h);
    if (fresh && G && !RM) {
      G.from('.acc > *', { y: 24, opacity: 0, duration: .8, stagger: .08, ease: 'expo.out' });
      const you = $('.g-you', grid); you && G.from(you, { scale: 1.6, opacity: 0, rotation: -6, duration: .7, ease: 'back.out(2)' });
    }
  };
  if (book) { nm.value = book.name; ml.value = book.mail; }

  inv.addEventListener('submit', e => {
    e.preventDefault();
    if (!pick) { OO.toast('pick a free hour in the calendar first. the pink ones.', 'calendar'); G && !RM && G.fromTo('.cal-win', { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); return; }
    const okN = nm.value.trim().length > 0, okM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ml.value.trim());
    nm.classList.toggle('bad', !okN); ml.classList.toggle('bad', !okM);
    if (!okN || !okM) { OO.toast(!okN ? 'who is this meeting with? add your name.' : 'that email bounced. try again.', 'meeting request'); return; }
    book = { date: pick.date, h: pick.h, name: nm.value.trim(), mail: ml.value.trim(), pieces: sel.slice() };
    OO.set('fitting', book); pick = null;
    render(); paintBooked(true); paintNext();
    OO.toast('meeting accepted. your calendar is one hour more interesting.', 'conference room 47B');
  });

  /* add to calendar: a real .ics */
  $('.js-ics').addEventListener('click', () => {
    if (!book) return;
    const d = book.date.replace(/-/g, ''), st = new Date();
    const stamp = st.getUTCFullYear() + pad(st.getUTCMonth() + 1) + pad(st.getUTCDate()) + 'T' + pad(st.getUTCHours()) + pad(st.getUTCMinutes()) + '00Z';
    const items = book.pieces.map(s => OO.piece(s)).filter(Boolean).map(p => p.name).join(', ') || 'everything';
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//out of office//1:1 fitting//EN', 'BEGIN:VEVENT',
      `UID:${d}${pad(book.h)}-fitting@outofoffice`, `DTSTAMP:${stamp}`, `DTSTART:${d}T${pad(book.h)}0000`, `DTEND:${d}T${pad(book.h)}5900`,
      'SUMMARY:1:1 fitting · out of office', 'LOCATION:conference room 47B\\, 47th floor\\, porta nuova\\, milano',
      `DESCRIPTION:try on: ${items}. leave early.`, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:1:1 fitting in 15 minutes', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'out-of-office-fitting.ics';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    OO.toast('added. it will remind you 15 minutes before. like we do.', 'calendar');
  });
  $('.js-move').addEventListener('click', () => {
    sel = book.pieces.slice(); paintChips();
    book = null; OO.set('fitting', null); pick = null;
    $('.js-inv-when').textContent = 'pick a new free hour in the calendar'; $('.js-inv-when').classList.remove('set'); $('.js-inv-path').textContent = 'untitled';
    render(); paintBooked(); paintNext(); pop();
    OO.toast('pick a new time. the old one is free again.', 'calendar');
  });
  $('.js-cancel').addEventListener('click', () => {
    book = null; OO.set('fitting', null); pick = null;
    $('.js-inv-when').textContent = 'pick a free hour in the calendar'; $('.js-inv-when').classList.remove('set'); $('.js-inv-path').textContent = 'untitled';
    render(); paintBooked(); paintNext();
    OO.toast('meeting cancelled. HR was notified. they were relieved.', 'calendar');
  });

  /* ═══════════ the reminder you can't get rid of ═══════════ */
  const rem = $('.js-rem'); let mins = 15, remT = 0;
  const back = (ms, msg) => { clearTimeout(remT); remT = setTimeout(() => { rem.classList.remove('off'); if (msg) OO.toast(msg, '1 reminder'); }, ms); };
  $$('.js-rem-x').forEach(b => b.addEventListener('click', () => { rem.classList.add('off'); back(14000, 'dismissed. it came back. it always does.'); }));
  $('.js-snooze').addEventListener('click', () => {
    rem.classList.add('off');
    if (!book) { mins += 5; $('.js-rem-in').textContent = `in ${mins} minutes`; }
    back(6000);
  });

  /* ═══════════ go ═══════════ */
  render(); paintBooked(); paintNext();

  if (!G || RM) return;

  /* intro: the 1:1 assembles, the card slides in, the photo opens, ACCEPT glows */
  G.from('.mt-a', { yPercent: -60, opacity: 0, duration: 1.3, ease: 'expo.out', delay: .1 });
  G.from('.mt-b', { yPercent: 60, opacity: 0, duration: 1.3, ease: 'expo.out', delay: .2 });
  G.from('.mt-c', { scale: 0, rotation: -90, opacity: 0, duration: 1, ease: 'back.out(2)', delay: .7 });
  G.from(['.mt-k', '.mt-s'], { y: 20, opacity: 0, duration: 1, stagger: .1, delay: .5, ease: 'expo.out' });
  G.from('.nx', { x: 60, opacity: 0, rotation: 3, duration: 1.3, delay: .4, ease: 'expo.out' });
  G.from('.nx dl div, .nx-go, .nx-d, .nx-t', { opacity: 0, x: 16, duration: .6, stagger: .06, delay: .8, ease: 'power3.out' });
  G.fromTo('.mt-pic', { clipPath: 'inset(12% 18% round 60px)' }, { clipPath: 'inset(0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.mt-pic', start: 'top 95%', end: 'top 25%', scrub: true } });
  G.fromTo('.mt-pic .slot', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.mt-pic', start: 'top bottom', end: 'bottom top', scrub: true } });
  G.from('.mt-glow span', { opacity: 0, y: 40, filter: 'blur(14px)', duration: 1.2, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.mt-pic', start: 'top 55%' } });
  G.from('.rem', { y: -30, scale: .9, opacity: 0, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: '.mt-pic', start: 'top 45%' } });

  /* agenda: the red now-line walks down the hour as you scroll */
  const list = $('.ag-list'), now = $('.ag-now'), lab = $('.js-ag-now'), items = $$('.ag-list li');
  G.from(items, { y: 50, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 80%' } });
  ScrollTrigger.create({
    trigger: list, start: 'top 60%', end: 'bottom 60%', scrub: true,
    onUpdate: (s) => {
      const y = s.progress * list.offsetHeight;
      G.set(now, { y });
      lab.textContent = '00:' + pad(Math.round(s.progress * 59));
      items.forEach(li => li.classList.toggle('on', li.offsetTop <= y + 2));
    }
  });
  ['.ag-k', '.ag-h', '.ag-s'].forEach((c, k) => G.from(c, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.ag', start: 'top 75%' } }));

  /* calendar + invite */
  ['.cal-k', '.cal-h', '.cal-s'].forEach((c, k) => G.from(c, { y: 40, opacity: 0, duration: 1.1, delay: k * .08, ease: 'expo.out', scrollTrigger: { trigger: '.cal', start: 'top 75%' } }));
  G.from('.cal-win', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.cal-win', start: 'top 85%' } });
  ScrollTrigger.create({ trigger: '.cal-win', start: 'top 70%', once: true, onEnter: pop });
  G.from('.inv', { x: 60, opacity: 0, rotation: 2, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.cal-win', start: 'top 75%' } });

  /* conference room 47B */
  G.from('.rm-h', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.rm', start: 'top 75%' } });
  $$('.rm-grid figure').forEach(f => {
    G.fromTo(f, { clipPath: 'inset(14% 10% round 40px)' }, { clipPath: 'inset(0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 45%', scrub: true } });
    G.fromTo($('.slot', f), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  G.from('.rm-spec dl div', { x: 30, opacity: 0, duration: .7, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: '.rm-spec', start: 'top 80%' } });

  /* sign off */
  G.from(OO.splitWords($('.sign-q')), { yPercent: 110, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: '.sign', start: 'top 75%' } });
})();
