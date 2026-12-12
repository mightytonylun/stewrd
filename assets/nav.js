/* STEWRD: on phones the site menu folds into a drop-down inside the floating glass bar. */
(function () {
  var top = document.querySelector('.top'), btn = document.querySelector('.nav-btn'), nav = top && top.querySelector('nav');
  if (!top || !btn || !nav) return;
  function set(open) {
    top.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('.nav-btn-t').textContent = open ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', function () { set(!top.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!top.contains(e.target)) set(false); });
  window.matchMedia('(min-width: 861px)').addEventListener('change', function () { set(false); });
})();
