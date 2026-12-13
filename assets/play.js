/* STEWRD: play with the two materials, on the public pages only: glass that catches the glaze under it,
   and strip tiles that turn over to show what they stand for. Nothing here carries data. */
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
      if (e.closest('.glass, .hero-read')) continue;
      var c = e.closest('.cell, .part, .lifted-in, .place-tile, .rcard, .c-tile, .h-tile'); if (c) { var id = idOf(c); if (id) return id; }
    }
    return '';
  }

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
