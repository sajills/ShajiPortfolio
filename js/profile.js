(function () {
  var home = document.querySelector('.home');
  var avatar = home && home.querySelector('.avatar');
  var floating = document.querySelector('.profile-float');
  if (!home || !avatar || !floating) return;

  var visible = false;

  function isInViewport(rect) {
    return rect.right > 0 && rect.left < window.innerWidth &&
      rect.bottom > 0 && rect.top < window.innerHeight;
  }

  function avatarIsVisible() {
    var avatarRect = avatar.getBoundingClientRect();
    var homeRect = home.getBoundingClientRect();
    var top = Math.max(0, homeRect.top);
    var bottom = Math.min(window.innerHeight, homeRect.bottom);
    return avatarRect.bottom > top && avatarRect.top < bottom &&
      avatarRect.right > Math.max(0, homeRect.left) &&
      avatarRect.left < Math.min(window.innerWidth, homeRect.right);
  }

  function update() {
    var shouldShow = isInViewport(home.getBoundingClientRect()) && !avatarIsVisible();
    if (shouldShow === visible) return;
    visible = shouldShow;
    floating.classList.toggle('is-visible', visible);
    floating.setAttribute('aria-hidden', visible ? 'false' : 'true');
  }

  home.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  document.addEventListener('transitionend', function (event) {
    if (event.target === home) update();
  });
  update();
})();
