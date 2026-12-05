    (function () {
      var feed = document.querySelector('.threads');
      var posts = Array.prototype.slice.call(feed.querySelectorAll('.thread'));
      function when(el) {
        var m = el.querySelector('.t-time').textContent.trim().match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
        if (!m) return 0;
        var y = +m[3]; if (y < 100) y += 2000;
        return new Date(y, +m[1] - 1, +m[2]).getTime();
      }
      posts.map(function (el, i) { return { el: el, t: when(el), i: i }; })
        .sort(function (a, b) { return b.t - a.t || a.i - b.i; })
        .forEach(function (o) { feed.appendChild(o.el); });
    })();
    (function () {
      var a = document.querySelector('.avatar');
      document.querySelectorAll('.thread .t-av').forEach(function (t) { if (a) t.src = a.src; });
      function burst(like) {
        for (var i = 0; i < 8; i++) {
          var sp = document.createElement('span'), ang = (i / 8) * Math.PI * 2;
          sp.className = 'spark';
          sp.style.setProperty('--x', Math.cos(ang) * 22 + 'px');
          sp.style.setProperty('--y', Math.sin(ang) * 22 + 'px');
          like.appendChild(sp);
          setTimeout(function (el) { el.remove(); }, 650, sp);
        }
      }
      document.querySelectorAll('.thread .like').forEach(function (like) {
        like.addEventListener('click', function () {
          if (like.classList.toggle('on')) burst(like);
        });
      });
      var lastT = 0, lastX = 0, lastY = 0;
      document.addEventListener('click', function (e) {
        var post = e.target.closest('.thread');
        if (!post || e.target.closest('.t-actions') || post.classList.contains('float-chip')) return;
        var now = Date.now();
        if (now - lastT < 320 && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 40) {
          lastT = 0;
          var like = post.querySelector('.like');
          if (!like.classList.contains('on')) { like.classList.add('on'); burst(like); }
          var big = document.createElement('div');
          big.className = 'big-heart';
          big.style.left = e.clientX + 'px'; big.style.top = e.clientY + 'px';
          big.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9-9.4C2 7.9 4 5 7 5c1.9 0 3.5 1 5 3 1.5-2 3.1-3 5-3 3 0 5 2.9 4 6.1-1.5 4.8-9 9.4-9 9.4Z"/></svg>';
          document.body.appendChild(big);
          setTimeout(function () { big.remove(); }, 800);
        } else { lastT = now; lastX = e.clientX; lastY = e.clientY; }
      });
    })();
