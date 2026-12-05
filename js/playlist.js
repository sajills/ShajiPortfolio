    (function () {
      var all = [], cdPlayers = Array.prototype.slice.call(document.querySelectorAll('.cd-box')).map(function (box) {
        return {
          box: box,
          song: box.dataset.song,
          startAt: Number(box.dataset.start),
          endAt: Number(box.dataset.end),
          button: box.querySelector('.cd-play'),
          audio: null,
          mode: false,
          pendingSeek: null
        };
      });
      function syncCD(player) {
        var playing = player.mode && player.audio && !player.audio.paused;
        player.box.classList.toggle('playing', !!playing);
        player.button.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      }
      function resetCDModes(except) {
        cdPlayers.forEach(function (player) {
          if (player === except) return;
          player.mode = false;
          if (player.pendingSeek && player.audio) {
            player.audio.removeEventListener('loadedmetadata', player.pendingSeek);
            player.pendingSeek = null;
          }
          syncCD(player);
        });
      }
      (function () {
        var list = document.querySelector('.playlist');
        Array.prototype.slice.call(list.querySelectorAll('.song'))
          .sort(function (a, b) { return a.querySelector('.s-title').textContent.trim().localeCompare(b.querySelector('.s-title').textContent.trim(), undefined, { sensitivity: 'base' }); })
          .forEach(function (el) { list.appendChild(el); });
      })();
      function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
      document.querySelectorAll('.song').forEach(function (song) {
        var btn = song.querySelector('.s-play'), fill = song.querySelector('.fill') || document.createElement('div'),
            curEl = song.querySelector('.cur') || {}, durEl = song.querySelector('.dur') || {},
            bar = song.querySelector('.s-bar') || document.createElement('div'), audio = new Audio(), ready = false,
            cdPlayer = cdPlayers.filter(function (player) { return player.song === song.dataset.src; })[0] || null;
        if (cdPlayer) cdPlayer.audio = audio;
        audio.preload = 'none';
        all.push(audio);
        function load() {
          if (ready) return;
          audio.src = 'songs/' + song.dataset.src + '.mp3';
          ready = true;
          audio.addEventListener('error', function fb() {
            audio.removeEventListener('error', fb);
            fetch('songs/' + song.dataset.src + '.mp3').then(function (r) { return r.blob(); }).then(function (b) {
              if (cdPlayer && cdPlayer.mode) {
                var seekFallback = function () {
                  audio.removeEventListener('loadedmetadata', seekFallback);
                  cdPlayer.pendingSeek = null;
                  if (cdPlayer.mode) audio.currentTime = cdPlayer.startAt;
                };
                cdPlayer.pendingSeek = seekFallback;
                audio.addEventListener('loadedmetadata', seekFallback);
              }
              audio.src = URL.createObjectURL(b); var p = audio.play(); if (p && p.catch) p.catch(function () {});
            }).catch(function () {});
          });
        }
        function toggle() {
          resetCDModes(null);
          if (audio.paused) {
            all.forEach(function (a) { if (a !== audio) a.pause(); });
            load();
            var pr = audio.play(); if (pr && pr.catch) pr.catch(function () {});
          } else audio.pause();
        }
        btn.addEventListener('click', function (e) { e.stopPropagation(); if (!document.querySelector('.float-layer')) toggle(); });
        song.addEventListener('click', function () { if (!document.querySelector('.float-layer')) toggle(); });
        if (cdPlayer) {
          cdPlayer.button.addEventListener('click', function (e) {
            e.stopPropagation();
            if (!audio.paused && cdPlayer.mode) {
              audio.pause();
              return;
            }
            var wasCDMode = cdPlayer.mode;
            resetCDModes(cdPlayer);
            all.forEach(function (a) { if (a !== audio) a.pause(); });
            cdPlayer.mode = true;
            load();
            if (!wasCDMode || audio.currentTime < cdPlayer.startAt || audio.currentTime >= cdPlayer.endAt) {
              if (audio.readyState >= 1) {
                audio.currentTime = cdPlayer.startAt;
              } else if (!cdPlayer.pendingSeek) {
                cdPlayer.pendingSeek = function () {
                  audio.removeEventListener('loadedmetadata', cdPlayer.pendingSeek);
                  cdPlayer.pendingSeek = null;
                  if (cdPlayer.mode) audio.currentTime = cdPlayer.startAt;
                };
                audio.addEventListener('loadedmetadata', cdPlayer.pendingSeek);
              }
            }
            if (audio.paused) {
              var result = audio.play();
              if (result && result.catch) result.catch(function (error) { console.error('Unable to play the CD excerpt.', error); });
            }
            syncCD(cdPlayer);
          });
        }
        bar.addEventListener('click', function (e) {
          load();
          var r = bar.getBoundingClientRect(), k = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          if (audio.duration) audio.currentTime = k * audio.duration;
          else audio.addEventListener('loadedmetadata', function f() { audio.removeEventListener('loadedmetadata', f); audio.currentTime = k * audio.duration; });
        });
        audio.addEventListener('play', function () { document.querySelectorAll('.song.active').forEach(function (el) { el.classList.remove('active'); }); song.classList.add('active'); song.classList.add('playing'); btn.setAttribute('aria-label', 'Pause'); if (cdPlayer) syncCD(cdPlayer); });
        audio.addEventListener('pause', function () { song.classList.remove('playing'); btn.setAttribute('aria-label', 'Play'); if (cdPlayer) syncCD(cdPlayer); });
        audio.addEventListener('ended', function () { song.classList.remove('playing'); fill.style.width = '0%'; curEl.textContent = '0:00'; audio.currentTime = cdPlayer && cdPlayer.mode ? cdPlayer.startAt : 0; if (cdPlayer) syncCD(cdPlayer); });
        audio.addEventListener('loadedmetadata', function () { durEl.textContent = fmt(audio.duration); });
        audio.addEventListener('timeupdate', function () {
          if (cdPlayer && cdPlayer.mode && audio.currentTime >= cdPlayer.endAt) {
            audio.pause();
            audio.currentTime = cdPlayer.startAt;
            syncCD(cdPlayer);
          }
          if (audio.duration) fill.style.width = (audio.currentTime / audio.duration * 100) + '%';
          curEl.textContent = fmt(audio.currentTime);
        });
        if (cdPlayer) {
          audio.addEventListener('error', function () {
            if (cdPlayer.pendingSeek) {
              audio.removeEventListener('loadedmetadata', cdPlayer.pendingSeek);
              cdPlayer.pendingSeek = null;
            }
            console.error('Unable to load the CD excerpt.', audio.error);
          });
        }
      });
    })();
