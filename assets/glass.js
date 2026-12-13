/* STEWRD: floating glass reads what is behind it. Over a light ground the pane turns clear and light
   (.lite, dark text); over a dark band it keeps its smoky tint (cream text). */
(function () {
  var panes = [].slice.call(document.querySelectorAll('.glass'));
  if (!panes.length || !document.elementsFromPoint) return;
  function lum(c) {
    var m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    var v = m[1].split(',').map(parseFloat); if (v.length > 3 && v[3] < 0.5) return null;
    return (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255;
  }
  function groundAt(x, y, pane) {
    var els = document.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (pane.contains(el) || el.closest('.glass')) continue;
      if (el.tagName === 'IMG' || el.tagName === 'svg' || el.closest('svg')) continue;
      for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
        var l = lum(getComputedStyle(n).backgroundColor); if (l !== null) return l;
      }
    }
    return lum(getComputedStyle(document.body).backgroundColor);
  }
  var queued = false;
  function check() {
    queued = false;
    panes.forEach(function (p) {
      var r = p.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      var ys = [r.top + r.height / 2], xs = [r.left + 8, r.left + r.width / 2, r.right - 8], light = 0, n = 0;
      xs.forEach(function (x) { var l = groundAt(x, ys[0], p); if (l !== null) { n++; if (l > 0.55) light++; } });
      p.classList.toggle('lite', n > 0 && light * 2 > n);
    });
  }
  /* at most about eight checks a second, and one after scrolling stops: hit-testing every frame made scrolling heavy */
  var last = 0, timer = 0;
  function q() {
    if (queued) return; queued = true;
    var wait = Math.max(0, 120 - (performance.now() - last));
    clearTimeout(timer);
    timer = setTimeout(function () { requestAnimationFrame(function () { last = performance.now(); check(); }); }, wait);
  }
  addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
  /* react only to changes that can move a pane or what is behind it, not to every class a tile or step toggles */
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (ms[i].attributeName === 'hidden' || t === document.body || t.classList.contains('glass') || t.classList.contains('top')) { q(); return; } }
  }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['hidden', 'class'] });
  check(); setTimeout(check, 300);
})();
