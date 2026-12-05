    (function () {
      function fit() {
        document.querySelectorAll('.occ .chip').forEach(function (c) {
          c.style.width = '';
          var r = document.createRange(); r.selectNodeContents(c);
          var lines = Array.prototype.slice.call(r.getClientRects());
          if (lines.length < 2) return;
          var left = Math.min.apply(null, lines.map(function (l) { return l.left; }));
          var right = Math.max.apply(null, lines.map(function (l) { return l.right; }));
          var s = getComputedStyle(c);
          c.style.width = Math.ceil(right - left + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + 1) + 'px';
        });
      }
      fit();
      window.addEventListener('resize', fit);
      if (document.fonts) document.fonts.ready.then(fit);
    })();
