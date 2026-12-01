/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — shared engine (window.OO) · v4 "2004, today"
   concept, design & code by ghostly.grl ♥

   image slots, lenis, the taskbar + start menu (the nav, from v1),
   the tray clock (in a meeting / out of office), the bag, the old
   arrow cursor, magnetic pills, balloons, pages still being drafted,
   clock out, tab title, konami (casual friday), console
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = (window.OO = {});
  const RM = (OO.RM = matchMedia('(prefers-reduced-motion: reduce)').matches);
  const FINE = (OO.FINE = matchMedia('(hover: hover) and (pointer: fine)').matches);
  const $ = (OO.$ = (s, r = document) => r.querySelector(s));
  const $$ = (OO.$$ = (s, r = document) => [...r.querySelectorAll(s)]);
  OO.get = (k, d) => { try { const v = localStorage.getItem('ooo-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  OO.set = (k, v) => { try { localStorage.setItem('ooo-' + k, JSON.stringify(v)); } catch (e) {} };
  OO.pieces = window.OO_PIECES || [];
  OO.piece = (slug) => OO.pieces.find(p => p.slug === slug);
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const bus = {};
  OO.on = (n, f) => (bus[n] = bus[n] || []).push(f);
  OO.emit = (n, d) => (bus[n] || []).forEach(f => f(d));

  /* ═══════════ image slots: drop a file in img/ and it appears ═══════════ */
  OO.fillSlot = (el) => {
    const path = el.dataset.img;
    el.dataset.label = 'img/' + path + (el.dataset.note ? ' — ' + el.dataset.note : '');
    const base = path.replace(/\.(jpe?g|png|webp)$/i, '');
    const tries = [path, base + '.png', base + '.webp', base + '.jpg', base + '.jpeg'].filter((v, i, a) => a.indexOf(v) === i);
    const go = (i) => {
      if (i >= tries.length) return;
      const im = new Image(); im.alt = ''; im.decoding = 'async';
      im.onload = () => { el.prepend(im); el.classList.add('has-img'); };
      im.onerror = () => go(i + 1);
      im.src = 'img/' + tries[i];
    };
    go(0);
  };
  OO.fillSlots = (root = document) => $$('.slot[data-img]', root).forEach(el => { if (!el.dataset.label) OO.fillSlot(el); });
  OO.fillSlots();

  /* ═══════════ lenis ═══════════ */
  if (window.Lenis && !RM) {
    const lenis = (OO.lenis = new Lenis({ duration: 1.2, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true }));
    if (window.ScrollTrigger) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.6 }); } }));
  }
  OO.lock = (on) => { document.body.classList.toggle('is-loading', on); if (OO.lenis) on ? OO.lenis.stop() : OO.lenis.start(); };
  OO.top = () => { scrollTo(0, 0); if (OO.lenis) OO.lenis.scrollTo(0, { immediate: true, force: true }); };
  OO.top();

  /* ═══════════ taskbar + start menu ═══════════ */
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('.bar a, .start a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === here));
  const orb = $('.orb'), start = $('.start');
  const setStart = (on) => { document.body.classList.toggle('start-open', on); orb && orb.setAttribute('aria-expanded', on); start && start.setAttribute('aria-hidden', !on); };
  OO.setStart = setStart;
  orb && orb.addEventListener('click', e => { e.stopPropagation(); setStart(!document.body.classList.contains('start-open')); });
  document.addEventListener('click', e => { if (!e.target.closest('.start, .orb')) setStart(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setStart(false); });

  /* ═══════════ the tray: real clock + status ═══════════ */
  const tray = $('.tray');
  const tick = () => {
    const d = new Date(), h = d.getHours(), day = d.getDay();
    const out = OO.get('auto', false) || day === 0 || day === 6 || h < 10 || h >= 18 || (day === 5 && h >= 14);
    OO.isOut = out;
    if (!tray) return;
    tray.classList.toggle('out', out);
    $('.tray-s', tray).textContent = out ? 'out of office' : 'in a meeting';
    $('.tray-t', tray).textContent = String(h).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  };
  OO.tick = tick; tick(); setInterval(tick, 15000);

  /* ═══════════ the bag ═══════════ */
  OO.bag = OO.get('bag', []).filter(s => OO.piece(s));
  const bagT = $('.task--bag');
  const paintBag = () => $$('.bag-n').forEach(n => n.textContent = OO.bag.length);
  paintBag();
  OO.claim = (slug) => {
    const i = OO.bag.indexOf(slug);
    if (i > -1) OO.bag.splice(i, 1); else OO.bag.push(slug);
    OO.set('bag', OO.bag); paintBag();
    if (bagT) { bagT.classList.remove('bump'); void bagT.offsetWidth; bagT.classList.add('bump'); }
    OO.emit('bag', OO.bag);
    return i === -1;
  };

  /* ═══════════ cursor: the old arrow + a tooltip ═══════════ */
  const cur = $('.cur');
  if (cur && FINE && !RM) {
    document.body.classList.add('has-cur');
    const t = $('.cur-t', cur);
    addEventListener('pointermove', e => { cur.style.transform = `translate(${e.clientX - 2}px,${e.clientY - 2}px)`; }, { passive: true });
    document.addEventListener('pointerover', e => {
      const el = e.target.closest('[data-cursor],a,button,input');
      if (el) { const l = el.dataset.cursor || (el.tagName === 'A' ? 'open' : el.tagName === 'INPUT' ? 'type' : 'click'); if (t.textContent !== l) t.textContent = l; cur.classList.add('big'); }
      else cur.classList.remove('big');
    });
    addEventListener('pointerdown', () => cur.classList.add('down'));
    addEventListener('pointerup', () => cur.classList.remove('down'));
    document.addEventListener('pointerleave', () => cur.classList.remove('big'));
  }

  /* ═══════════ magnetic ═══════════ */
  OO.magnet = (el, k = .25) => {
    if (!FINE || RM || !window.gsap) return;
    const qx = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * k); qy((e.clientY - r.top - r.height / 2) * k); });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  };
  $$('.mgn, .orb').forEach(el => OO.magnet(el));

  /* ═══════════ split text into words (for line-by-line reveals) ═══════════ */
  OO.splitWords = (el) => {
    if (!el) return [];
    const out = [];
    const walk = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(w); return; }
            const o = document.createElement('span'); o.className = 'wd'; const i = document.createElement('span'); i.textContent = w; o.append(i); frag.append(o); out.push(i);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('wd')) walk(n);
      });
    };
    walk(el);
    return out;
  };

  /* ═══════════ toast = the taskbar balloon ═══════════ */
  const toast = $('.toast'); let toT = 0;
  OO.toast = (msg, k) => {
    if (!toast) return;
    $('.toast-t', toast).textContent = msg; $('.toast-k', toast).textContent = k || 'HR';
    toast.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => toast.classList.remove('on'), 4200);
  };
  const HR = [['we noticed your skirt. we have notes.', 'HR · 1 new message'], ['someone in accounts asked where your blouse is from.', 'HR · 1 new message'], ['reminder: the 9am is mandatory. kitten heels are not.', 'calendar']];
  let hrI = 0;
  setTimeout(() => { const go = () => { if (document.hidden || document.body.classList.contains('is-loading') || hrI >= HR.length) return; const m = HR[hrI++]; OO.toast(m[0], m[1]); }; go(); setInterval(go, 45000); }, 28000);

  /* ═══════════ pages still being drafted ═══════════ */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href$=".html"], a[href*=".html#"]');
    if (!a || a.target || e.metaKey || e.ctrlKey) return;
    if (location.protocol === 'file:') return;
    const href = a.getAttribute('href');
    e.preventDefault();
    fetch(href.split('#')[0], { method: 'HEAD', cache: 'no-store' }).then(r => {
      if (r.ok) location.href = href;
      else { setStart(false); OO.toast(`“${(a.textContent.trim() || 'this page').toLowerCase().replace(/\s+/g, ' ').replace(/^\d+/, '')}” is still being drafted. access pending.`, 'file not found'); }
    }).catch(() => { location.href = href; });
  });

  /* ═══════════ clock out ═══════════ */
  const off = $('.off');
  $$('.js-off').forEach(b => b.addEventListener('click', () => { setStart(false); if (!off) return; OO.lock(true); off.classList.add('on'); }));
  off && off.addEventListener('click', () => { off.classList.remove('on'); OO.lock(false); OO.top(); OO.toast('welcome back. you were gone 0 minutes. HR noticed anyway.', 'clocked in'); });

  /* ═══════════ tab title ═══════════ */
  const title = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? '(1) automatic reply: back never' : title; });

  /* ═══════════ konami: casual friday ═══════════ */
  const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let ki = 0;
  addEventListener('keydown', e => {
    ki = (e.key === K[ki] || e.key.toLowerCase() === K[ki]) ? ki + 1 : (e.key === K[0] ? 1 : 0);
    if (ki === K.length) { ki = 0; document.body.classList.remove('casual'); void document.body.offsetWidth; document.body.classList.add('casual'); OO.toast('it\u2019s casual friday. HR has left the building. jeans allowed (low-rise only).', 'all staff'); setTimeout(() => document.body.classList.remove('casual'), 1800); }
  });

  /* ═══════════ console ═══════════ */
  console.log(`%c
                 /\\_/\\
                ( o.o )      OUT OF OFFICE · office siren womenswear
           .---( > ^ < )--.  47th floor, porta nuova, milano
           |  .--------.  |
           |  |  OOO   |  |  dressed for the meeting.
           |  '--------'  |  gone before it ends.
           '---.______.---'
              __|____|__
        _                  _    _                         _
  __ _ | |__    ___   ___ | |_ | | _   _      __ _  _ __ | |
 / _\` || '_ \\  / _ \\ / __|| __|| || | | |    / _\` || '__|| |
| (_| || | | || (_) |\\__ \\| |_ | || |_| | _ | (_| || |   | |
 \\__, ||_| |_| \\___/ |___/ \\__||_| \\__, |(_) \\__, ||_|   |_|
 |___/                             |___/     |___/    ♥
   concept, design & code by ghostly.grl`, 'font-family:monospace;color:#c9568a');
  console.log('%ctry OO.help()', 'font:12px monospace;color:#4f9fbc');
  OO.help = () => { console.log(['OO.pieces .......... the collection', 'OO.claim(slug) ..... add / remove from the bag', 'OO.toast("hi") ..... a balloon', '↑↑↓↓←→←→ b a ....... casual friday'].join('\n')); return 'automatic reply: back never.'; };
})();
