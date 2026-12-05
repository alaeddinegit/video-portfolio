(() => {
  const C = window.SITE || {};
  const V = window.VIDEOS || [];
  const $ = (s, r = document) => r.querySelector(s);
  const PLAY = '<svg viewBox="0 0 12 14"><path d="M0 0l12 7-12 7z"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* name + year */
  document.querySelectorAll('[data-name]').forEach(n => (n.textContent = C.name || 'Portfolio'));
  if (C.name) document.title = C.name + ' — Video Portfolio';
  $('#year').textContent = $('#year2').textContent = new Date().getFullYear();

  const by = cat => V.filter(v => v.cat === cat);
  const cine = by('cine'), events = by('event'), talk = by('talk');

  /* hero */
  const hero = V.find(v => v.hero) || cine[0];
  const hv = $('#heroVideo');
  if (hero) { hv.poster = hero.poster; hv.src = hero.preview; }

  /* ticker */
  const clients = [...new Set(V.map(v => v.client))];
  const set = clients.map(c => `<span class="ticker__item">${esc(c)}</span>`).join('');
  $('#ticker').innerHTML = set + set;

  /* cards */
  const card = (v, extra = '') => `
    <button class="card reveal ${extra}" data-id="${v.id}" aria-label="Play ${esc(v.title)}">
      <img src="${v.poster}" alt="" loading="lazy">
      <video muted loop playsinline preload="none" data-src="${v.preview}"></video>
      <span class="card__shade"></span>
      <span class="card__play">${PLAY}</span>
      <span class="card__meta">
        <span class="card__kicker">${esc(v.kicker)} · ${v.dur}</span>
        <span class="card__title" style="display:block">${esc(v.title)}</span>
      </span>
    </button>`;

  const feat = cine.find(v => v.feature) || cine[0];
  if (feat) $('#cineFeature').innerHTML = card(feat, 'feature reveal-clip');
  $('#cineGrid').innerHTML = cine.filter(v => v !== feat).map(v => card(v)).join('');
  $('#talkGrid').innerHTML = talk.map(v => card(v)).join('');

  $('#programme').innerHTML = events.map((v, i) => `
    <button class="prow reveal" data-id="${v.id}" data-peek="${v.preview}">
      <span class="prow__idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="prow__title">${esc(v.title)}</span>
      <span class="prow__info">${esc(v.client)} · ${esc(v.kicker)}</span>
      <span class="prow__dur">${v.dur}</span>
      <span class="prow__btn">${PLAY}</span>
    </button>`).join('');

  /* stats */
  const secs = V.reduce((a, v) => a + (v.seconds || 0), 0);
  $('#stats').innerHTML = [
    [V.length, 'Films in this reel'],
    [clients.length, 'Brands & clients'],
    [Math.round(secs / 60) + ' min', 'Of finished edit'],
  ].map(([v, l]) => `<div class="stat"><div class="stat__v" data-count="${v}">${v}</div><div class="stat__l">${l}</div></div>`).join('');

  /* contact */
  if (C.email) $('#ctaWrap').innerHTML = `<a class="btn" href="mailto:${esc(C.email)}">Start your project <span>→</span></a>`;
  else if (C.whatsapp) $('#ctaWrap').innerHTML = `<a class="btn" href="https://wa.me/${esc(C.whatsapp)}" target="_blank" rel="noopener">Start your project <span>→</span></a>`;
  $('#links').innerHTML = (C.links || []).map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('');

  /* intro */
  const intro = $('#intro'), bar = $('#introBar'), cnt = $('#introCount');
  let p = 0;
  const finish = () => {
    if (intro.classList.contains('done')) return;
    intro.classList.add('done'); document.body.classList.remove('locked');
    requestAnimationFrame(() => document.documentElement.classList.add('loaded'));
    hv.play().catch(() => {});
  };
  const tick = setInterval(() => {
    p = Math.min(100, p + Math.random() * 14 + 4);
    bar.style.transform = `scaleX(${p / 100})`; cnt.textContent = String(Math.floor(p)).padStart(3, '0');
    if (p >= 100) { clearInterval(tick); setTimeout(finish, 350); }
  }, 90);
  setTimeout(finish, 4500);

  /* scroll reveal */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal,.reveal-clip').forEach((el, i) => {
    el.style.transitionDelay = (el.closest('.grid') ? (i % 4) * 0.08 : 0) + 's';
    io.observe(el);
  });

  /* autoplay previews when in view */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const c = e.target, vid = $('video', c);
    if (e.isIntersecting) {
      if (!vid.src) vid.src = vid.dataset.src;
      vid.play().then(() => c.classList.add('playing')).catch(() => {});
    } else { vid.pause(); }
  }), { threshold: .35 });
  document.querySelectorAll('.card').forEach(c => vio.observe(c));

  /* programme hover peek */
  const peek = $('#peek'), pv = $('video', peek);
  let mx = 0, my = 0, px = 0, py = 0;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() { px += (mx - px) * .14; py += (my - py) * .14; peek.style.left = px + 'px'; peek.style.top = py + 'px'; requestAnimationFrame(loop); })();
  document.querySelectorAll('.prow').forEach(r => {
    r.addEventListener('mouseenter', () => { if (pv.getAttribute('src') !== r.dataset.peek) pv.src = r.dataset.peek; pv.play().catch(() => {}); peek.classList.add('on'); });
    r.addEventListener('mouseleave', () => { peek.classList.remove('on'); pv.pause(); });
  });

  /* rec bar: timecode + chapter */
  const tc = $('#tc'), prog = $('#progress'), chap = $('#chapter');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const t0 = performance.now();
  const pad = n => String(n).padStart(2, '0');
  (function clock() {
    const t = (performance.now() - t0) / 1000;
    tc.textContent = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(Math.floor(t) % 60)}:${pad(Math.floor((t % 1) * 25))}`;
    requestAnimationFrame(clock);
  })();
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let cur = '00 · Opening';
    chapters.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .5) cur = s.dataset.chapter; });
    chap.textContent = cur;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* lightbox */
  const lb = $('#lightbox'), lbv = $('#lbVideo');
  const open = id => {
    const v = V.find(x => x.id === id); if (!v) return;
    $('#lbTitle').textContent = `${v.client} · ${v.title} · ${v.dur}`;
    lbv.poster = v.poster; lbv.src = v.full;
    lb.classList.add('open'); document.body.classList.add('locked');
    lbv.play().catch(() => {});
  };
  const close = () => { lb.classList.remove('open'); document.body.classList.remove('locked'); lbv.pause(); setTimeout(() => lbv.removeAttribute('src'), 500); };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-id]'); if (t) open(t.dataset.id);
  });
  $('#lbClose').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lightbox__frame')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });
})();
