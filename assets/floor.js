/* STEWRD: the loose floor. A few tiles sit off the grid at the top of the page; they settle into their places
   as you scroll down, drift from the pointer, and a tap lifts a tile out or lays it back. */
(function () {
  var floors = [].slice.call(document.querySelectorAll('.hero-floor .floor, .p-floor .floor'));
  if (!floors.length) return;
  var motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)');
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  floors.forEach(function (floor) {
    var box = floor.parentElement, hero = box.closest('.hero, .p-hero');
    var cells = [].slice.call(floor.querySelectorAll('.cell'));
    var n = parseInt(getComputedStyle(floor).getPropertyValue('--n'), 10) || Math.round(Math.sqrt(cells.length + floor.querySelectorAll('.gap').length));
    var want = parseInt(box.getAttribute('data-loose'), 10) || 5;
    var r = rnd(location.pathname.length * 31 + n * 7 + want);
    var mid = (n - 1) / 2, all = [].slice.call(floor.children), picked = [];
    /* prefer cells near the edge facing up the screen (top-left and top-right in floor space) */
    var cand = cells.filter(function (c) { var i = all.indexOf(c), row = Math.floor(i / n), col = i % n; return row + col < n + 1 && !c.closest('.lifted'); });
    /* some floors mark different loose tiles for phone and laptop, so they land on the clear floor beside the words */
    var wideNow = matchMedia('(min-width: 861px)').matches;
    var marked = cells.filter(function (c) { return c.hasAttribute('data-lo') || c.hasAttribute(wideNow ? 'data-lo-l' : 'data-lo-s'); });
    if (marked.length) picked = marked;
    else while (picked.length < want && cand.length) picked.push(cand.splice(Math.floor(r() * cand.length), 1)[0]);
    function place(c) {
      var i = all.indexOf(c), row = Math.floor(i / n), col = i % n;
      var ox = col - mid, oy = row - mid, len = Math.hypot(ox, oy) || 1;
      /* stays beside its own slot: a short way out from the centre, lifted a little towards the top of the screen */
      var far = .32 + r() * .2;
      c.style.setProperty('--dx', ((ox / len) * far - .22 - r() * .12) * 100 + '%');
      c.style.setProperty('--dy', ((oy / len) * far - .22 - r() * .12) * 100 + '%');
      c.style.setProperty('--rot', Math.round((r() - .5) * 36) + 'deg');
    }
    /* with reduced motion the floor is shown laid, so nothing looks broken; a tap still lifts a tile */
    picked.forEach(function (c) { c.classList.add('loose'); c._s = motionOK.matches ? 1 : 0; place(c); });
    floor.classList.add('is-live');

    var p = 0;
    function paint() {
      cells.forEach(function (c) { if (c.classList.contains('loose')) c.style.setProperty('--k', ((c._s || 0) * (c._t ? 1 : 1 - p)).toFixed(3)); });
    }
    var raf = 0, stop = 0, last = -1;
    function onScroll() {
      if (!motionOK.matches || !hero || raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var h = hero.offsetHeight || innerHeight;
        p = Math.min(1, Math.max(0, scrollY / (h * .6)));
        /* past the heading nothing changes: skip the work, so the chapters below scroll freely */
        if (p === last) return;
        last = p;
        if (!floor.classList.contains('scrolling')) floor.classList.add('scrolling');
        clearTimeout(stop); stop = setTimeout(function () { floor.classList.remove('scrolling'); }, 140);
        paint();
      });
    }
    addEventListener('scroll', onScroll, { passive: true });

    var mine = [];
    function isOut(el) { return el.classList.contains('loose') && (el._s === 1 || parseFloat(el.style.getPropertyValue('--k') || '1') > .05); }
    function isHole(el) { var wide = matchMedia('(min-width: 861px)').matches; return el.classList.contains('gap') || el.classList.contains('void') || el.classList.contains('gone') || el.classList.contains('drift') || (el.classList.contains('gap-s') && !wide) || (el.classList.contains('gap-l') && wide); }
    function crowded(c) {
      var i = all.indexOf(c), row = Math.floor(i / n), col = i % n;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue; var rr = row + dr, cc = col + dc; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        var nb = all[rr * n + cc]; if (nb && (isHole(nb) || (nb.classList.contains('cell') && isOut(nb)))) return true;
      }
      return false;
    }
    /* a tap: a loose tile is laid back with a click; a laid tile lifts out and comes to rest off the grid */
    box.addEventListener('click', function (e) {
      var c = e.target.closest('.cell');
      if (c && c.matches('.gap-s, .gap-l')) return;
      /* loose tiles are small on a phone: a tap near one counts */
      if (!c || !floor.contains(c)) {
        var best = null, bd = 30;
        picked.forEach(function (p) {
          if (!p.classList.contains('loose')) return;
          var b = p.querySelector('.tile').getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), dd = Math.hypot(dx, dy) - b.width / 2;
          if (dd < bd) { bd = dd; best = p; }
        });
        c = best; if (!c) return;
      }
      var out = c.classList.contains('loose') && parseFloat(c.style.getPropertyValue('--k')) > .05;
      c._t = 1;
      if (out) { c._s = 0; mine = mine.filter(function (m) { return m !== c; }); }
      else {
        /* a tile next to an empty slot or another tile that is out stays put, so lifted tiles never pile up */
        if (crowded(c)) { c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); return; }
        if (!c.classList.contains('loose')) { c.classList.add('loose'); c.style.setProperty('--k', 0); void c.offsetWidth; }
        place(c); c._s = 1;
        /* at most two tiles lifted by hand: the oldest settles back */
        mine.push(c); if (mine.length > 2) { mine.shift()._s = 0; }
      }
      paint();
    });

    /* the pointer nudges the loose tiles away, gently (mouse only) */
    if (hero) hero.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse' || !motionOK.matches) return;
      var b = box.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width - .5, y = (ev.clientY - b.top) / b.height - .5;
      /* the floor is turned 45deg, so turn the pointer with it */
      var fx = (x + y) * .7071, fy = (y - x) * .7071;
      picked.forEach(function (c) { c.style.setProperty('--px', (-fx * 14) + 'px'); c.style.setProperty('--py', (-fy * 14) + 'px'); });
    });
    /* a hint, until someone touches the floor: now and then one laid tile lifts and settles back */
    var touched = false, hints = 0;
    floor.addEventListener('pointerdown', function () { touched = true; });
    function hint() {
      if (touched || hints > 3 || !motionOK.matches || scrollY > 200) return;
      var laid = cells.filter(function (c) { return !c.classList.contains('loose') && !isHole(c) && !crowded(c); });
      var c = laid[Math.floor(r() * laid.length)]; if (!c) return;
      hints++; c.classList.add('loose'); c.style.setProperty('--k', 0); void c.offsetWidth; place(c); c._s = 1; c._t = 1; paint();
      setTimeout(function () { if (!touched) { c._s = 0; paint(); } }, 1400);
      setTimeout(hint, 5200);
    }
    setTimeout(hint, 2600);
    paint(); onScroll();
  });
})();
/* STEWRD: every other tile on the public pages answers too. A tap or click turns it a quarter, as if being set by hand;
   under the mouse it rises a little. On the method floor a tapped part lifts out of the floor. */
(function () {
  var motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)');
  [].slice.call(document.querySelectorAll('svg.tile')).forEach(function (t) {
    if (t.closest('.floor, .lifted, .method-stage, .strip, a, button, .top, .app')) return;
    t.classList.add('turnable'); t._turn = 0;
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('svg.turnable');
    if (t) { t._turn += 90; t.style.setProperty('--turn', t._turn + 'deg'); return; }
    var part = e.target.closest && e.target.closest('.method .part');
    if (part && motionOK.matches) part.classList.toggle('tapped');
  });
})();
