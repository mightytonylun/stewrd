/* STEWRD research and roadmap: reveal once, a chapter bar or stage rail that follows the reader, copy citation, picture lightbox. */
(function () {
  /* reveal once */
  var seen = document.querySelectorAll('[data-reveal], .strip');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10%' });
    seen.forEach(function (el) { io.observe(el); });
  } else { seen.forEach(function (el) { el.classList.add('is-seen'); }); }

  /* follow the reader: mark the link for the section in view */
  function follow(links, onChange) {
    var targets = [];
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) targets.push([a, t]); });
    if (!targets.length) return;
    function update() {
      var line = window.innerHeight * 0.35, cur = -1;
      targets.forEach(function (p, i) { if (p[1].getBoundingClientRect().top <= line) cur = i; });
      targets.forEach(function (p, i) {
        if (i === cur) p[0].setAttribute('aria-current', 'true'); else p[0].removeAttribute('aria-current');
        p[0].classList.toggle('is-past', i <= cur);
      });
      if (onChange) onChange(cur, targets);
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  var bar = document.querySelector('.chapters');
  if (bar) {
    var hero = document.querySelector('.p-hero');
    var barLinks = bar.querySelectorAll('a');
    follow(barLinks, function (cur) {
      var show = hero ? hero.getBoundingClientRect().bottom < 120 : true;
      bar.classList.toggle('on', show);
      if (cur >= 0) {
        var a = barLinks[cur], box = a.parentNode;
        var x = a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2;
        if (Math.abs(box.scrollLeft - x) > 40) box.scrollLeft = x;
      }
    });
  }
  var rail = document.querySelector('.g-rail');
  if (rail) {
    var railLinks = rail.querySelectorAll('a');
    follow(railLinks, function (cur) {
      if (cur < 0) return;
      var box = rail.querySelector('ol');
      if (box.scrollWidth > box.clientWidth) {
        var a = railLinks[cur], x = a.parentNode.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2;
        if (Math.abs(box.scrollLeft - x) > 40) box.scrollLeft = x;
      }
    });
  }

  /* copy citation */
  var b = document.getElementById('cite-copy');
  if (b) b.addEventListener('click', function () {
    var t = document.getElementById('cite-text').textContent;
    var label = b.textContent;
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = label; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {});
  });

  /* lightbox for roadmap pictures */
  var lb = document.getElementById('lightbox');
  if (lb) {
    var img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap'), close = lb.querySelector('.lb-close'), opener = null;
    function shut() { lb.hidden = true; img.removeAttribute('src'); if (opener) opener.focus(); }
    document.querySelectorAll('.st-shots a').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault(); opener = a;
        var i = a.querySelector('img'); img.src = a.getAttribute('href'); img.alt = i.alt;
        var fc = a.parentNode.querySelector('figcaption'); cap.textContent = fc ? fc.textContent : '';
        lb.hidden = false; close.focus();
      });
    });
    close.addEventListener('click', shut);
    lb.addEventListener('click', function (ev) { if (ev.target === lb) shut(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !lb.hidden) shut(); });
  }
})();
