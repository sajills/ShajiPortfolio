(function () {
      var screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));
      var buttons = Array.prototype.slice.call(document.querySelectorAll('.dock button'));
      var pill = document.querySelector('.pill');
      var cur = 0, dx = 0, base = 0, startX = null, startY = null, startT = 0, locked = null, w = window.innerWidth;
      function render() {
        screens.forEach(function (el, i) {
          el.style.transform = 'translate3d(calc(' + ((i - cur) * 100) + '% + ' + dx + 'px),0,0)';
        });
        var p = Math.max(0, Math.min(screens.length - 1, cur - dx / w));
        var x0 = buttons[0].offsetLeft, pitch = buttons[1].offsetLeft - x0;
        pill.style.transform = 'translateX(' + (x0 + p * pitch) + 'px)';
      }
      function go(i) {
        cur = Math.max(0, Math.min(screens.length - 1, i)); dx = 0;
        buttons.forEach(function (b, k) { b.classList.toggle('active', k === cur); });
        pill.classList.remove('dragging');
        screens.forEach(function (el) { el.classList.remove('dragging'); });
        render();
      }
      buttons.forEach(function (b, k) { b.addEventListener('click', function () { go(k); }); });
      document.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.dock')) return;
        startX = e.clientX; startY = e.clientY; startT = Date.now(); locked = null; w = window.innerWidth;
        base = screens[cur].getBoundingClientRect().left;
        if (Math.abs(base) > 1) {
          dx = base;
          pill.classList.add('dragging');
          screens.forEach(function (el) { el.classList.add('dragging'); });
          render();
        } else { base = 0; dx = 0; }
      });
      document.addEventListener('pointermove', function (e) {
        if (startX === null) return;
        var mx = e.clientX - startX, my = e.clientY - startY;
        if (locked === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) {
          locked = Math.abs(mx) > Math.abs(my);
          if (locked) { pill.classList.add('dragging'); screens.forEach(function (el) { el.classList.add('dragging'); }); }
        }
        if (!locked) return;
        var total = base + mx;
        var atEdge = (cur === 0 && total > 0) || (cur === screens.length - 1 && total < 0);
        dx = atEdge ? total * 0.25 : total;
        render();
      });
      function end(e) {
        if (startX === null) return;
        var moved = dx - base, fast = Math.abs(moved) / Math.max(1, Date.now() - startT) > 0.5;
        var wasDrag = locked; startX = null; locked = null;
        if (!wasDrag) { if (base !== 0) go(cur); return; }
        if (moved < -w * 0.2 || (fast && moved < -30)) go(cur + 1);
        else if (moved > w * 0.2 || (fast && moved > 30)) go(cur - 1);
        else go(cur);
      }
      document.addEventListener('pointerup', end);
      document.addEventListener('pointercancel', end);
      window.addEventListener('resize', function () { w = window.innerWidth; });
      go(0);
    })();
