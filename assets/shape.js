/* STEWRD: floor shapes for the opening screens. The page's floor no longer fills the screen: it is laid in one
   part and breaks up into scattered tiles towards the words, leaving dark open ground behind them.
   Three shapes are being tried: 1 "lifting" (laid from one side, breaking up towards the words),
   2 "laid patch" (a small laid square round one point, a few tiles drifting off its edge),
   3 "runner" (a band of floor, like a hall runner, breaking up at its end). Yilun picked 2 (13 Dec): pages set it with <html data-shape="2">. */
(function () {
  var pick = document.documentElement.getAttribute('data-shape');
  if (!pick || pick === '0') return;

  function noise(r, c, k) { var x = Math.sin(r * 127.1 + c * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function shape() {
    var wide = matchMedia('(min-width: 861px)').matches;
    document.querySelectorAll('.hero > .hero-floor, .p-hero-in > .p-floor').forEach(function (holder) {
      var floor = holder.querySelector('.floor'); if (!floor) return;
      var box = holder.parentElement.getBoundingClientRect();
      var fr = holder.getBoundingClientRect();
      var cx = fr.left + fr.width / 2 - box.left, cy = fr.top + fr.height / 2 - box.top;
      var all = Array.prototype.slice.call(floor.children);
      var n = parseInt(getComputedStyle(floor).getPropertyValue('--n'), 10) || Math.round(Math.sqrt(all.length));
      var pitch = holder.offsetWidth / n, k = Math.SQRT1_2;
      function pos(i) { var r = Math.floor(i / n), c = i % n, x0 = (c - (n - 1) / 2) * pitch, y0 = (r - (n - 1) / 2) * pitch;
        return { r: r, c: c, x: cx + (x0 - y0) * k, y: cy + (x0 + y0) * k }; }
      var W = box.width, H = Math.min(box.height, innerHeight * 1.05);

      /* the anchor: the landing's empty slot, otherwise the clear stage beside (laptop) or below (phone) the words */
      var slot = all.findIndex(function (c) { return c.classList.contains(wide ? 'gap-l' : 'gap-s'); });
      var anchor;
      if (slot >= 0) anchor = slot; else {
        var tx = wide ? W * .69 : W * .5, ty = wide ? H * .54 : H * .84, best = 1e9;
        all.forEach(function (c, i) { var p = pos(i), d = (p.x - tx) * (p.x - tx) + (p.y - ty) * (p.y - ty); if (d < best) { best = d; anchor = i; } });
      }
      var A = pos(anchor);
      /* the words: heading plus glass panel, in the same frame */
      var wr = null;
      holder.parentElement.querySelectorAll('h1, .hero-read, .p-hero-copy .sub, .p-hero-copy .hero-read, .p-hero-copy .p-read, .p-hero-copy p, .p-hero-copy .btns').forEach(function (el) {
        var r = el.getBoundingClientRect(); if (!r.width) return;
        var q = { l: r.left - box.left, t: r.top - box.top, r: r.right - box.left, b: r.bottom - box.top };
        wr = wr ? { l: Math.min(wr.l, q.l), t: Math.min(wr.t, q.t), r: Math.max(wr.r, q.r), b: Math.max(wr.b, q.b) } : q;
      });
      if (!wr) wr = { l: 0, t: 0, r: W * .5, b: H * .6 };
      var wcx = (wr.l + wr.r) / 2, wcy = (wr.t + wr.b) / 2, wrx = (wr.r - wr.l) / 2 + 30, wry = (wr.b - wr.t) / 2 + 30;
      function inWords(p) { var a = (p.x - wcx) / wrx, b = (p.y - wcy) / wry; return Math.sqrt(a * a + b * b); }
      /* the laid patch sits on the clear stage on a phone, round the empty slot on a laptop */
      var P = A;
      if (pick === '2' && !wide) { var bx = 1e9; all.forEach(function (c, i) { var q = pos(i), d = (q.x - W * .5) * (q.x - W * .5) + (q.y - Math.max(wr.b + pitch * 2.2, H * .74)) * (q.y - Math.max(wr.b + pitch * 2.2, H * .74)); if (d < bx) { bx = d; P = q; } }); }

      all.forEach(function (cell, i) {
        var p = pos(i), s;
        if (pick === '1') {
          /* a clearing: the words sit in dark open ground, the floor is laid round the edges and breaks up towards them */
          s = smooth(wide ? 1.05 : 1.0, wide ? 1.75 : 1.45, inWords(p));
        } else if (pick === '2') {
          /* a worn patch: round-ish, with a ragged edge, never a stepped block */
          var dr = p.r - P.r, dc = p.c - P.c, h = wide ? 4.3 : 3.4;
          var d = Math.max(Math.abs(dr), Math.abs(dc)) * .45 + Math.hypot(dr, dc) * .55 + (noise(p.r, p.c, 6) - .5) * 1.3;
          s = d <= h ? 1 : Math.max(0, 1 - (d - h) / 3.4) * .82;
        } else {
          /* a runner three tiles wide (five on a phone) along one line of the floor, breaking up where it nears the words */
          var off = wide ? Math.abs(p.r - A.r) : Math.abs(p.c - A.c), w = wide ? 1 : 2;
          var across = off <= w ? 1 : off === w + 1 ? .4 : 0;
          var along = wide ? smooth(A.c - 9, A.c - 3, p.c) : 1;
          s = across * along * smooth(.85, 1.35, inWords(p));
        }
        /* nothing on the words, nothing behind the phone's menu bar */
        s *= smooth(.95, 1.12, inWords(p));
        if (!wide) s *= smooth(96, 150, p.y);
        if (slot >= 0 && Math.max(Math.abs(p.r - A.r), Math.abs(p.c - A.c)) <= 2) s = 1;
        if (cell.classList.contains('void')) return;
        var keep = s >= .97 || noise(p.r, p.c, 1) < Math.pow(s, 1.1);
        var tiles = cell.querySelectorAll('.tile');
        cell.classList.remove('gone', 'drift');
        tiles.forEach(function (t) { t.style.transform = ''; });
        if (!keep) { cell.classList.add('gone'); return; }
        if (s >= .97 || cell.classList.contains('loose') || cell.classList.contains('gap-s') || cell.classList.contains('gap-l')) return;
        /* a loose tile: pushed out from the laid part, turned a little, raised */
        var a = 1 - s, dx = p.x - A.x, dy = p.y - A.y;
        if (pick === '1') { dx = wcx - p.x; dy = wcy - p.y; }
        else if (pick === '2') { dx = p.x - P.x; dy = p.y - P.y; }
        var len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        var push = (a * (pick === '2' ? .4 : .55) + noise(p.r, p.c, 2) * .25) * pitch;
        var jx = (noise(p.r, p.c, 3) - .5) * .3 * pitch, jy = (noise(p.r, p.c, 4) - .5) * .3 * pitch;
        var sx = dx * push + jx, sy = dy * push + jy;
        /* screen offset into the floor's turned frame */
        var lx = (sx + sy) * k, ly = (sy - sx) * k;
        var rot = (noise(p.r, p.c, 5) - .5) * (pick === '2' ? 26 : 60) * a;
        cell.classList.add('drift');
        tiles.forEach(function (t) { t.style.transform = 'translate(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + (1.04 - .08 * a).toFixed(3) + ')'; });
      });
    });
  }
  var mq = matchMedia('(min-width: 861px)'), tm;
  function later() { clearTimeout(tm); tm = setTimeout(shape, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', shape); else shape();
  addEventListener('resize', later);
  if (mq.addEventListener) mq.addEventListener('change', shape);
})();
