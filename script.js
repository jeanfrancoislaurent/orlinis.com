(function () {
  var COOKIE_NAME = 'orlinis-theme';
  var root = document.documentElement;
  var menuButton = document.getElementById('menu-button');
  var menuPanel = document.getElementById('menu-panel');
  var pills = document.querySelectorAll('[data-theme-choice]');

  function currentTheme() {
    var t = root.getAttribute('data-theme');
    return t === 'dark' || t === 'light' || t === 'auto' ? t : 'auto';
  }

  function apply(theme, save) {
    root.setAttribute('data-theme', theme);
    if (save) {
      try {
        document.cookie = COOKIE_NAME + '=' + theme + '; max-age=31536000; path=/; SameSite=Lax';
      } catch (err) {}
    }
    pills.forEach(function (p) {
      p.setAttribute(
        'aria-pressed',
        p.getAttribute('data-theme-choice') === theme ? 'true' : 'false'
      );
    });
  }

  /* Menu: button toggles to Close, panel opens below the header. */
  function setMenu(open) {
    if (!menuButton || !menuPanel) return;
    menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuButton.textContent = open ? 'Close' : 'Menu';
    menuPanel.hidden = !open;
  }

  if (menuButton && menuPanel) {
    menuButton.addEventListener('click', function () {
      setMenu(menuPanel.hidden);
    });
    document.addEventListener('click', function (e) {
      if (!menuPanel.hidden && !menuPanel.contains(e.target) && e.target !== menuButton) {
        setMenu(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* Theme pills in the menu: Auto follows the device. */
  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      var next = p.getAttribute('data-theme-choice');
      // Fade the whole screen as one uniform wash, then let the
      // normal per-element transitions take over again.
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.add('theme-switching');
        window.setTimeout(function () {
          root.classList.remove('theme-switching');
        }, 350);
      }
      apply(next, true);
    });
  });

  /* Sync the pills with the theme already set before paint. */
  apply(currentTheme(), false);
})();
