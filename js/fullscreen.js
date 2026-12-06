(function () {
  var button = document.querySelector('.fullscreen-toggle');
  var status = document.querySelector('.fullscreen-status');
  var page = document.documentElement;

  function updateButton() {
    var isFullscreen = Boolean(document.fullscreenElement);
    var label = isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
    button.setAttribute('aria-label', label);
    button.title = label;
    status.textContent = '';
  }

  button.addEventListener('click', function () {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(function (error) {
        status.textContent = 'Could not exit fullscreen: ' + error.message;
      });
      return;
    }

    if (!document.fullscreenEnabled || !page.requestFullscreen) {
      status.textContent = 'Fullscreen is unavailable here. Press F11 to hide Chrome’s toolbar.';
      return;
    }

    page.requestFullscreen().catch(function (error) {
      status.textContent = 'Could not enter fullscreen: ' + error.message;
    });
  });

  document.addEventListener('fullscreenchange', updateButton);
  updateButton();
})();
