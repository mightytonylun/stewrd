/* STEWRD landing: one pinned chapter, a pointer-led lifted tile, reveal-once, a pausable ticker, copy citation. */
(function () {
  var motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)');
  var wide = window.matchMedia('(min-width: 64rem), (max-width: 63.99rem) and (min-height: 540px)');

  /* reveal once */
  var seen = document.querySelectorAll('[data-reveal], .strip');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -15%' });
    seen.forEach(function (el) { io.observe(el); });
  } else { seen.forEach(function (el) { el.classList.add('is-seen'); }); }

  /* the lifted tile answers the pointer, gently */
  var lifted = document.querySelector('.lifted-in');
  var hero = document.querySelector('.hero');
  if (lifted && hero) {
    var raf = 0;
    hero.addEventListener('pointermove', function (ev) {
      if (!motionOK.matches) return;
      var r = hero.getBoundingClientRect();
      var x = ((ev.clientX - r.left) / r.width - .5) * 2, y = ((ev.clientY - r.top) / r.height - .5) * 2;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { lifted.style.setProperty('--tx', x.toFixed(3)); lifted.style.setProperty('--ty', y.toFixed(3)); });
    });
    hero.addEventListener('pointerleave', function () { lifted.style.setProperty('--tx', 0); lifted.style.setProperty('--ty', 0); });
    hero.addEventListener('pointerup', function (ev) { if (ev.pointerType !== 'mouse') { lifted.style.setProperty('--tx', 0); lifted.style.setProperty('--ty', 0); } });
    /* scroll: the tile settles back into its gap as the hero leaves the screen */
    var floorEl = document.querySelector('.hero-floor'), lraf = 0;
    var lastK = -1;
    function lay() {
      lraf = 0;
      if (!motionOK.matches || !floorEl) { lifted.style.setProperty('--k', 1); return; }
      var r = floorEl.getBoundingClientRect(), vh = window.innerHeight;
      var c = r.top + r.height / 2, p = Math.min(1, Math.max(0, (vh * .3 - c) / (vh * .4)));
      /* only touch the tile when its value changes: past the heading this costs nothing */
      var k = (1 - p).toFixed(3); if (k === lastK) return; lastK = k;
      lifted.style.setProperty('--k', k);
      lifted.classList.toggle('is-laid', p > .98);
    }
    window.addEventListener('scroll', function () { if (!lraf) lraf = requestAnimationFrame(lay); }, { passive: true });
    lay();
  }

  /* ticker pause */
  var ticker = document.querySelector('.ticker'), pause = document.querySelector('.ticker-pause');
  if (ticker && pause) pause.addEventListener('click', function () {
    var on = ticker.classList.toggle('paused');
    pause.setAttribute('aria-pressed', on ? 'true' : 'false');
    pause.textContent = on ? 'Play' : 'Pause';
  });

  /* the pinned method chapter: scroll picks the step */
  var method = document.querySelector('.method'), track = document.querySelector('.method-track');
  var steps = document.querySelectorAll('.step'), links = document.querySelectorAll('.rail a');
  var current = -1;
  function pinned() { return motionOK.matches && wide.matches; }
  function setStep(i) {
    if (i === current) return; current = i;
    method.setAttribute('data-step', i);
    steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  /* the steps follow the scroll: near the end of each step the card hands over to the next (out up, in from below),
     and the switcher pill glides with the finger, so nothing jumps */
  var railOl = document.querySelector('.rail ol'), pill = null;
  if (railOl) { pill = document.createElement('i'); pill.className = 'rail-pill'; pill.setAttribute('aria-hidden', 'true'); railOl.insertBefore(pill, railOl.firstChild); }
  [].forEach.call(document.querySelectorAll('.method .part'), function (el, k) { el.style.setProperty('--i', k % 8 + Math.floor(k / 8)); });
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function clearScrub() { steps.forEach(function (s) { s.style.opacity = ''; s.style.transform = ''; s.style.visibility = ''; }); if (pill) pill.style.opacity = '0'; }
  /* the shown position chases the scroll position, so even a fast flick plays the hand-over out over a moment */
  var shown = -1, target = 0, loop = 0;
  function paint(f) {
    var i = Math.floor(f), t = f - i, x = (i < 3 && t > .5) ? ease((t - .5) / .5) : 0;
    setStep(x > .5 ? i + 1 : i);
    steps.forEach(function (s, k) {
      var v = k === i ? Math.max(0, 1 - x / .6) : (k === i + 1 ? Math.max(0, (x - .4) / .6) : 0);
      s.style.opacity = v.toFixed(3);
      s.style.transform = 'translate3d(0,' + (k === i ? -x * 30 : (1 - x) * 30).toFixed(1) + 'px,0)';
      s.style.visibility = v > .01 ? 'visible' : 'hidden';
    });
    if (pill && links.length) {
      var a = links[i], b = links[Math.min(3, i + 1)], o = railOl.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var l = ra.left + (rb.left - ra.left) * x - o.left, w = ra.width + (rb.width - ra.width) * x;
      pill.style.opacity = '1'; pill.style.width = w + 'px'; pill.style.transform = 'translate3d(' + l.toFixed(1) + 'px,0,0)';
    }
  }
  function tick() {
    var d = target - shown;
    var m = Math.abs(d), v = Math.max(.004, Math.min(.02, m * .1));
    shown = m <= v ? target : shown + (d > 0 ? v : -v);
    paint(shown);
    loop = shown === target ? 0 : requestAnimationFrame(tick);
  }
  function onScroll() {
    if (!pinned()) { method.removeAttribute('data-step'); current = -1; shown = -1; clearScrub(); return; }
    var r = track.getBoundingClientRect(), span = r.height - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / span));
    target = Math.min(3.999, p * 4);
    if (shown < 0 || Math.abs(target - shown) > 2.5) { shown = target; paint(shown); return; }
    if (!loop) loop = requestAnimationFrame(tick);
  }
  if (method && track) {
    var sraf = 0;
    var queue = function () { if (!sraf) sraf = requestAnimationFrame(function () { sraf = 0; onScroll(); }); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    onScroll();
    links.forEach(function (a, k) {
      a.addEventListener('click', function (ev) {
        if (!pinned()) return;
        ev.preventDefault();
        var top = track.getBoundingClientRect().top + window.scrollY;
        var span = track.offsetHeight - window.innerHeight;
        window.scrollTo({ top: top + span * (k + .5) / 4, behavior: 'smooth' });
      });
    });
  }

  /* copy citation */
  var b = document.getElementById('cite-copy');
  if (b) b.addEventListener('click', function () {
    var t = document.getElementById('cite-text').textContent;
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy citation'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {});
  });
})();
/* while the page is moving, mark the root, so heavy glass can rest its blur until scrolling stops */
(function () {
  var root = document.documentElement, t = 0, on = false;
  addEventListener('scroll', function () {
    if (!on) { on = true; root.classList.add('is-scrolling'); }
    clearTimeout(t); t = setTimeout(function () { on = false; root.classList.remove('is-scrolling'); }, 160);
  }, { passive: true });
})();
