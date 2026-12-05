    (function () {
      var timer = null, layer = null, source = null, x = 0, y = 0;
      function cancel() { clearTimeout(timer); }
      function close() {
        if (!layer) return;
        layer.remove(); layer = null;
        source.style.visibility = '';
      }
      function open(chip) {
        var r = chip.getBoundingClientRect(), cs = getComputedStyle(chip), text = chip.textContent.trim();
        source = chip;
        layer = document.createElement('div');
        layer.className = 'float-layer';
        var c, scale, top, left;
        if (chip.classList.contains('thread') || chip.classList.contains('song')) {
          c = chip.cloneNode(true);
          c.classList.add('float-chip');
          top = Math.max(16, Math.min(r.top, window.innerHeight - r.height - 30));
          left = 12; scale = chip.classList.contains('song') ? 1.06 : 1.03;
          c.style.left = left + 'px'; c.style.top = top + 'px';
          c.style.width = (window.innerWidth - 24) + 'px'; c.style.transformOrigin = 'center center';
        } else {
          c = document.createElement('div');
          c.className = 'float-chip'; c.textContent = text;
          ['font', 'padding', 'borderRadius', 'textAlign', 'lineHeight'].forEach(function (k) { c.style[k] = cs[k]; });
          top = Math.max(16, Math.min(r.top, window.innerHeight - r.height - 30));
          scale = Math.min(1.14, (window.innerWidth - 16) / r.width);
          left = Math.max(8, Math.min(r.left, window.innerWidth - 8 - r.width * scale));
          c.style.left = left + 'px'; c.style.transformOrigin = 'left center'; c.style.top = top + 'px'; c.style.width = Math.ceil(r.width) + 'px';
        }
        layer.addEventListener('pointerdown', function (e) {
          e.stopPropagation();
          e.preventDefault(); close();
        });
        layer.appendChild(c);
        document.body.appendChild(layer);
        chip.style.visibility = 'hidden';
        requestAnimationFrame(function () { c.style.transform = 'translateY(-4px) scale(' + scale + ')'; });
        if (navigator.vibrate) navigator.vibrate(15);
      }
      document.addEventListener('pointerdown', function (e) {
        cancel();
        var chip = e.target.closest('.sc .chip, .thread, .playlist .song');
        if (!chip) return;
        x = e.clientX; y = e.clientY;
        timer = setTimeout(function () {
          document.dispatchEvent(new Event('pointercancel'));
          open(chip);
        }, 400);
      });
      document.addEventListener('pointermove', function (e) {
        if (Math.hypot(e.clientX - x, e.clientY - y) > 8) cancel();
      });
      document.addEventListener('pointerup', cancel);
      document.addEventListener('pointercancel', cancel);
      document.addEventListener('touchmove', function (e) { if (layer) e.preventDefault(); }, { passive: false });
      window.addEventListener('resize', close);
      document.addEventListener('contextmenu', function (e) {
        if (e.target.closest('.sc .chip, .thread, .playlist .song, .float-layer')) e.preventDefault();
      });
    })();
