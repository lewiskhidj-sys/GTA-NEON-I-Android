// Capacitor-only bridge. In a normal browser this file is inert.
(function () {
  function install() {
    var C = window.Capacitor;
    var App = C && C.Plugins && C.Plugins.App;
    if (!App || !App.addListener) return;
    App.addListener('backButton', function () {
      var settings = document.getElementById('settings-screen');
      var about = document.getElementById('about-screen');
      var pause = document.getElementById('pause-screen');
      var map = document.getElementById('map-screen');
      if (settings && settings.classList.contains('on')) { document.getElementById('settings-close')?.click(); return; }
      if (about && about.classList.contains('on')) { document.getElementById('about-close')?.click(); return; }
      if (map && map.style.display !== 'none') { document.getElementById('map-close')?.click(); return; }
      if (window.GAME && GAME.started) {
        if (GAME.paused) { GAME.togglePause(); }
        else { GAME.togglePause(); }
        return;
      }
      // At the home screen, allow Android's normal app-level back behavior.
      if (App.exitApp) App.exitApp();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  setTimeout(install, 800);
})();
