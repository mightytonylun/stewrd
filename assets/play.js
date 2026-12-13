/* STEWRD: play with the two materials, on the public pages only.
   The lens (Research heading floor), the glass bead (Tools and 404 heading floors), glass that catches the glaze
   under it, and strip tiles that turn over to show what they stand for. Nothing here carries data. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var NAMES = { d: 'diamond', s: 'star', r: 'quarter circles', q: 'quatrefoil', b: 'frame' };
  var GLAZE = { k: ['gold', 'Landing', '#C9A24A'], c: ['blue', 'Tools', '#6E8FBF'], p: ['plum', 'Research', '#8A5269'], a: ['celadon', 'Roadmap', '#86B898'] };
  function idOf(el) { var u = el && el.querySelector && el.querySelector('use'); var h = u && (u.getAttribute('href') || u.getAttribute('xlink:href')); return h ? h.replace('#t-', '') : ''; }
  function nameOf(id) { var g = GLAZE[id[0]]; return g ? (g[0].charAt(0).toUpperCase() + g[0].slice(1) + ' ' + (NAMES[id[1]] || '')) : ''; }
  function tileAt(x, y, skip) {
    var els = document.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (skip && (skip === e || skip.contains(e))) continue;
      if (e.closest('.glass, .gp-lens, .gp-bead, .hero-read')) continue;
      var c = e.closest('.cell, .part, .lifted-in, .place-tile, .rcard, .c-tile, .h-tile'); if (c) { var id = idOf(c); if (id) return id; }
    }
    return '';
  }

  /* a drop of glass over a floor: a live copy of the floor, enlarged, inside a round lit edge */
  function glassOver(floor, opt) {
    var host = floor.parentNode; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var R = opt.size / 2, Z = opt.zoom, el = document.createElement('div');
    el.className = 'gp-' + opt.kind; el.setAttribute('aria-hidden', 'true'); el.style.width = el.style.height = opt.size + 'px';
    var inner = document.createElement('div'); inner.className = 'gp-in'; el.appendChild(inner);
    if (opt.label) { var lab = document.createElement('span'); lab.className = 'gp-label'; el.appendChild(lab); }
    host.appendChild(el);
    var copy = null;
    function snap() {
      inner.innerHTML = ''; copy = floor.cloneNode(true); copy.classList.add('gp-copy'); copy.removeAttribute('data-loose');
      var cs = getComputedStyle(floor);
      copy.style.cssText = 'position:absolute;margin:0;left:' + floor.offsetLeft + 'px;top:' + floor.offsetTop + 'px;width:' + floor.offsetWidth + 'px;height:' + floor.offsetHeight + 'px;rotate:' + cs.rotate + ';scale:' + cs.scale + ';translate:' + cs.translate + ';transform:' + cs.transform + ';transform-origin:' + cs.transformOrigin + ';';
      [].forEach.call(floor.querySelectorAll('.cell'), function (c, i) { var t = copy.querySelectorAll('.cell')[i]; if (t) t.style.cssText = c.style.cssText; });
      inner.appendChild(copy);
    }
    var pos = { x: 0, y: 0 };
    function place(x, y) {
      pos.x = x; pos.y = y;
      el.style.transform = 'translate(' + (x - R) + 'px,' + (y - R) + 'px)';
      inner.style.transform = 'translate(' + (R - x * Z) + 'px,' + (R - y * Z) + 'px) scale(' + Z + ')';
      if (lab) { var b = el.getBoundingClientRect(), id = tileAt(b.left + R, b.top + R, el); lab.textContent = id ? nameOf(id) + ' · ' + GLAZE[id[0]][1] : ''; lab.hidden = !id; }
    }
    function box() { var fb = floor.getBoundingClientRect(), hb = host.getBoundingClientRect(); return { l: fb.left - hb.left, t: fb.top - hb.top, w: fb.width, h: fb.height }; }
    var resnap = 0; function later() { clearTimeout(resnap); resnap = setTimeout(function () { snap(); place(pos.x, pos.y); }, 260); }
    floor.addEventListener('click', later); addEventListener('resize', later);
    addEventListener('scroll', function () { if (floor.getBoundingClientRect().bottom > 0 && scrollY < innerHeight * 1.2) later(); }, { passive: true });
    snap();
    return { el: el, place: place, box: box, pos: pos, snap: snap };
  }

  /* 1. the lens: drag it over the floor; until touched it drifts slowly */
  [].forEach.call(document.querySelectorAll('[data-play="lens"]'), function (floor) {
    var small = innerWidth < 640, g = glassOver(floor, { kind: 'lens', size: small ? 112 : 150, zoom: 1.85, label: true });
    var touched = false, b = g.box(); g.place(b.l + b.w * .62, b.t + b.h * .42);
    var drag = false, dx = 0, dy = 0;
    g.el.addEventListener('pointerdown', function (e) { touched = drag = true; g.el.setPointerCapture(e.pointerId); dx = e.clientX - g.pos.x; dy = e.clientY - g.pos.y; g.el.classList.add('held'); e.preventDefault(); });
    g.el.addEventListener('pointermove', function (e) { if (!drag) return; var b = g.box(); g.place(Math.max(b.l, Math.min(b.l + b.w, e.clientX - dx)), Math.max(b.t, Math.min(b.t + b.h, e.clientY - dy))); });
    function up() { drag = false; g.el.classList.remove('held'); } g.el.addEventListener('pointerup', up); g.el.addEventListener('pointercancel', up);
    if (reduce.matches) return;
    var t0 = performance.now();
    (function drift(t) {
      if (touched) return;
      if (floor.getBoundingClientRect().bottom > 0 && floor.getBoundingClientRect().top < innerHeight) { var b = g.box(), a = (t - t0) / 3400; g.place(b.l + b.w * (.5 + .26 * Math.cos(a)), b.t + b.h * (.5 + .24 * Math.sin(a * 1.3))); }
      requestAnimationFrame(drift);
    })(t0);
  });

  /* 6. the bead: tap the floor and it rolls there, enlarging what it passes over */
  [].forEach.call(document.querySelectorAll('[data-play="bead"]'), function (floor) {
    var g = glassOver(floor, { kind: 'bead', size: innerWidth < 640 ? 66 : 86, zoom: 1.8 });
    var b = g.box(), to = { x: b.l + b.w * .3, y: b.t + b.h * .3 }, at = { x: to.x, y: to.y }; g.place(at.x, at.y);
    var host = floor.parentNode;
    floor.addEventListener('pointerdown', function (e) { var hb = host.getBoundingClientRect(); to = { x: e.clientX - hb.left, y: e.clientY - hb.top }; });
    var still = 0;
    (function roll() {
      var vis = floor.getBoundingClientRect().bottom > 0 && floor.getBoundingClientRect().top < innerHeight;
      if (vis) {
        var k = reduce.matches ? 1 : .07, nx = at.x + (to.x - at.x) * k, ny = at.y + (to.y - at.y) * k;
        if (Math.abs(nx - at.x) + Math.abs(ny - at.y) > .05) { at.x = nx; at.y = ny; g.place(at.x, at.y); still = 0; }
        else if (!reduce.matches && ++still > 200) { var b = g.box(); to = { x: b.l + b.w * (.2 + .6 * Math.random()), y: b.t + b.h * (.2 + .6 * Math.random()) }; still = 0; }
      }
      requestAnimationFrame(roll);
    })();
  });

  /* 2. glass catches the glaze: a floating pane picks up a faint tint from the tile under it */
  var panes = [].slice.call(document.querySelectorAll('.hero-read, .method .step, .top-in.glass'));
  if (panes.length) {
    var busy = false;
    function look() {
      if (document.documentElement.classList.contains('is-scrolling')) return;
      panes.forEach(function (p) {
        var r = p.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || getComputedStyle(p).visibility === 'hidden') return;
        var pts = [[.5, .5], [.25, .7], [.75, .7], [.5, .95]], hit = '';
        for (var i = 0; i < pts.length && !hit; i++) hit = tileAt(r.left + r.width * pts[i][0], r.top + r.height * pts[i][1], p);
        var col = hit && GLAZE[hit[0]] ? GLAZE[hit[0]][2] : '';
        if (col !== p._gp) { p._gp = col; p.style.setProperty('--gp-tint', col || 'transparent'); p.classList.toggle('gp-tinted', !!col); }
      });
    }
    setInterval(look, 450); addEventListener('load', look);
  }

  /* 3. turn it over: a strip tile flips to show its unglazed back, stamped with what it stands for */
  [].forEach.call(document.querySelectorAll('.strip .cell:not(.laid)'), function (c) {
    var id = idOf(c); if (!id || !GLAZE[id[0]]) return;
    c.classList.add('gp-flip');
    var back = document.createElement('span'); back.className = 'gp-back'; back.innerHTML = GLAZE[id[0]][1] + '<i>' + nameOf(id) + '</i>'; c.appendChild(back);
    c.addEventListener('click', function () { c.classList.toggle('over'); });
  });
  var strips = document.querySelectorAll('.strip');
  /* one tile turns by itself the first time a strip comes into view, so it reads as something to touch */
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); var f = e.target.querySelectorAll('.gp-flip'); var c = f[Math.min(2, f.length - 1)]; if (!c) return; setTimeout(function () { c.classList.add('over'); setTimeout(function () { c.classList.remove('over'); }, 1500); }, 600); }); }, { threshold: .9 });
    [].forEach.call(strips, function (s) { io.observe(s); });
  }
})();
