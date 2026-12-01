/* ═══════════════════════════════════════════════════════════════
   OUT OF OFFICE — sound · music for leaving at 5:59
   concept, design & code by ghostly.grl ♥

   shared by every page: real 30s previews (itunes) of 2004, one
   track at a time. the taskbar speaker plays/pauses on every page,
   the track and the second carry over when you change page.
   an analyser drives every .eq, the .glow title and --bass.
   + the y2k sparkles that trail the cursor.
   ═══════════════════════════════════════════════════════════════ */
(() => {
  const OO = window.OO, { $, $$, RM, FINE } = OO;
  const G = window.gsap;
  const L = window.OO_MUSIC || [];
  const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  /* ═══════════ the engine ═══════════ */
  const a = new Audio(); a.preload = 'auto';
  const M = (OO.music = { i: 0, on: false, shuf: false, rep: false, a });
  let ctx = null, an = null, data = null, vol = null;
  const wire = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ctx = new C();
    const src = ctx.createMediaElementSource(a);
    an = ctx.createAnalyser(); an.fftSize = 64; an.smoothingTimeConstant = .78;
    vol = ctx.createGain(); vol.gain.value = 0;
    src.connect(an); an.connect(vol); vol.connect(ctx.destination);
    data = new Uint8Array(an.frequencyBinCount);
  };
  const fade = (to, s = .6) => { if (!vol) { a.volume = to; return; } const t = ctx.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(vol.gain.value, t); vol.gain.linearRampToValueAtTime(to, t + s); };
  const load = (i) => { M.i = (i + L.length) % L.length; a.src = L[M.i].audio; paint(); };
  M.play = (i, quiet) => {
    wire();
    if (i != null && (i !== M.i || !a.src)) load(i); else if (!a.src) load(0);
    return a.play().then(() => { M.on = true; fade(.85, .8); paint(); viz(); }).catch(() => { if (!quiet) OO.toast('your browser held the music. click play again.', 'media player'); throw 0; });
  };
  M.pause = () => { M.on = false; fade(0, .35); setTimeout(() => { if (!M.on) a.pause(); }, 360); paint(); };
  M.toggle = () => (M.on ? M.pause() : M.play().catch(() => {}));
  M.next = () => M.play(M.shuf ? Math.floor(Math.random() * L.length) : M.i + 1).catch(() => {});
  M.prev = () => M.play(a.currentTime > 3 ? M.i : M.i - 1).catch(() => {});
  a.addEventListener('ended', () => (M.rep ? M.play(M.i).catch(() => {}) : M.next()));

  /* ═══════════ carry over between pages ═══════════ */
  const KEY = 'ooo-music';
  addEventListener('pagehide', () => { try { sessionStorage.setItem(KEY, JSON.stringify({ i: M.i, t: a.currentTime || 0, on: M.on || !!M._wasOn })); } catch (e) {} });
  let saved = null; try { saved = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  if (saved && L[saved.i]) {
    load(saved.i);
    a.addEventListener('loadedmetadata', () => { if (saved.t < a.duration - 1) a.currentTime = saved.t; }, { once: true });
    if (saved.on) {
      // browsers want a gesture on every new page: try, else resume on the first click / key
      const resume = () => { removeEventListener('pointerdown', resume, true); removeEventListener('keydown', resume, true); if (!M.on) M.play(null, true).catch(() => {}); };
      M.play(null, true).catch(() => { addEventListener('pointerdown', resume, true); addEventListener('keydown', resume, true); });
    }
  }

  /* ═══════════ the ui: player, list, taskbar, hero pill, ticker ═══════════ */
  const list = $('.pl-list'), tick = $('.tick-track');
  if (list) list.innerHTML = L.map((t, i) => `<li data-i="${i}" data-cursor="play"><img src="${t.cover}" alt=""><span>${t.title}<br><small>${t.artist}</small></span><small>${t.year}</small></li>`).join('');
  if (tick) {
    const one = L.map((t, i) => `<span class="tick-i" data-i="${i}" data-cursor="play"><img src="${t.cover}" alt="">${t.title} <small>${t.artist} · ${t.year}</small></span><span class="tick-s">✦</span>`).join('');
    tick.innerHTML = `<span class="tick-i"><small>music for leaving at 5:59</small></span><span class="tick-s">✦</span>` + one + one + one;
  }
  function paint() {
    const t = L[M.i]; if (!t) return;
    document.body.classList.toggle('music-on', M.on);
    const n = $('.pl-name'), b = $('.pl-by'), c = $('.pl-cover img');
    if (n) n.textContent = t.title; if (b) b.textContent = `${t.artist} · ${t.year}`; if (c && !c.src.endsWith(t.cover)) c.src = t.cover;
    $$('.pl-list li').forEach(li => li.classList.toggle('on', +li.dataset.i === M.i));
    $$('.tick-i[data-i]').forEach(s => s.classList.toggle('on', M.on && +s.dataset.i === M.i));
    $$('.pl-play').forEach(p => { p.textContent = M.on ? '❚❚' : '▶'; p.dataset.cursor = M.on ? 'pause' : 'play'; });
    $$('.np-t').forEach(np => np.textContent = M.on ? `now playing · ${t.title} — ${t.artist}` : (np.dataset.idle || 'music for leaving at 5:59'));
    $$('.snd').forEach(s => s.dataset.cursor = M.on ? `♫ ${t.title}` : 'music');
    OO.emit('music', M);
  }
  paint();
  document.addEventListener('click', e => {
    const p = e.target.closest('.js-play'); if (p) { e.preventDefault(); M.toggle(); return; }
    const li = e.target.closest('.pl-list li, .tick-i[data-i]'); if (li) { M.play(+li.dataset.i).catch(() => {}); return; }
    if (e.target.closest('.pl-next')) M.next();
    else if (e.target.closest('.pl-prev')) M.prev();
    else if (e.target.closest('.pl-shuf')) { M.shuf = !M.shuf; e.target.closest('.pl-shuf').classList.toggle('on', M.shuf); }
    else if (e.target.closest('.pl-rep')) { M.rep = !M.rep; e.target.closest('.pl-rep').classList.toggle('on', M.rep); }
    const bar = e.target.closest('.pl-bar'); if (bar && a.duration) { const r = bar.getBoundingClientRect(); a.currentTime = (e.clientX - r.left) / r.width * a.duration; }
  });
  a.addEventListener('timeupdate', () => {
    const f = $('.pl-fill'), c = $('.pl-cur'), d = $('.pl-dur');
    if (f && a.duration) f.style.width = (a.currentTime / a.duration * 100) + '%';
    if (c) c.textContent = mmss(a.currentTime); if (d && a.duration) d.textContent = mmss(a.duration);
  });
  addEventListener('keydown', e => { if (e.code === 'Space' && !e.target.closest('input, textarea, button, select')) { e.preventDefault(); M.toggle(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && M.on) { M.pause(); M._wasOn = true; } else if (!document.hidden && M._wasOn) { M._wasOn = false; M.play(null, true).catch(() => {}); } });

  /* ═══════════ the visualizer: equalizers, glowing titles, --bass ═══════════ */
  let raf = 0;
  function viz() {
    cancelAnimationFrame(raf);
    const bs = $$('.eq b'), glows = $$('.glow');
    const loop = () => {
      if (!an) return;
      an.getByteFrequencyData(data);
      bs.forEach((b, i) => { const v = data[(i * 3 + 1) % data.length] / 255; b.style.setProperty('--h', v.toFixed(2)); });
      const bass = (data[0] + data[1] + data[2] + data[3]) / 1020;
      document.documentElement.style.setProperty('--bass', bass.toFixed(3));
      if (!RM) glows.forEach(g => g.style.textShadow = `0 0 ${14 + bass * 30}px rgba(255,255,255,.9), 0 0 ${38 + bass * 60}px rgba(255,255,255,${.45 + bass * .3}), 0 0 ${80 + bass * 80}px rgba(231,166,195,${bass * .7})`);
      if (M.on || bass > .01) raf = requestAnimationFrame(loop);
      else { bs.forEach(b => b.style.setProperty('--h', 0)); glows.forEach(g => g.style.textShadow = ''); document.documentElement.style.setProperty('--bass', 0); }
    };
    loop();
  }

  /* ═══════════ y2k sparkles trailing the cursor ═══════════ */
  if (G && FINE && !RM) {
    let lx = 0, ly = 0;
    addEventListener('pointermove', e => {
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 34 || document.body.classList.contains('is-loading')) return;
      lx = e.clientX; ly = e.clientY;
      const s = document.createElement('i'); s.className = 'spark'; s.textContent = Math.random() > .5 ? '✦' : '✧';
      s.style.color = Math.random() > .4 ? 'var(--pink)' : '#fff';
      document.body.append(s);
      G.fromTo(s, { x: e.clientX + 8, y: e.clientY + 8, scale: .4 + Math.random() * .8, rotation: Math.random() * 90, opacity: 1 }, { y: '+=' + (24 + Math.random() * 30), x: '+=' + (Math.random() * 30 - 15), rotation: '+=120', scale: 0, opacity: 0, duration: .9 + Math.random() * .5, ease: 'power2.out', onComplete: () => s.remove() });
    }, { passive: true });
  }
})();
