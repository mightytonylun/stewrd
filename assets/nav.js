/* STEWRD: on phones the site menu folds into a drop-down inside the floating glass bar. */
(function () {
  var top = document.querySelector('.top'), btn = document.querySelector('.nav-btn'), nav = top && top.querySelector('nav');
  if (!top || !btn || !nav) return;
  function set(open) {
    top.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close' : 'Menu');
  }
  btn.addEventListener('click', function () { set(!top.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!top.contains(e.target)) set(false); });
  window.matchMedia('(min-width: 861px)').addEventListener('change', function () { set(false); });
})();
/* STEWRD: the glass bar steps aside while you read down, and comes back as soon as you scroll up. */
(function () {
  var top = document.querySelector('.top'); if (!top) return;
  var last = scrollY, ticking = false;
  function upd() {
    ticking = false;
    var y = Math.max(0, scrollY), d = y - last;
    top.classList.toggle('at-top', y < 24);
    if (y < 40 || d < -6) top.classList.remove('tuck');
    else if (d > 6 && !top.classList.contains('open')) top.classList.add('tuck');
    var t = top.classList.contains('tuck'); if (document.body.classList.contains('bar-tucked') !== t) document.body.classList.toggle('bar-tucked', t);
    if (Math.abs(d) > 6 || y < 40) last = y;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  top.addEventListener('focusin', function () { top.classList.remove('tuck'); document.body.classList.remove('bar-tucked'); });
  upd();
})();

