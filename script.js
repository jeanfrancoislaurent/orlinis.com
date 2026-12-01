(function () {
  var COOKIE_NAME = 'orlinis-theme';
  var toggle = document.getElementById('theme-toggle');
  var root = document.documentElement;

  function label(theme) {
    return theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  }

  function apply(theme, save) {
    root.setAttribute('data-theme', theme);
    if (toggle) {
      toggle.setAttribute('aria-label', label(theme));
      toggle.setAttribute('title', label(theme));
    }
    if (save) {
      try {
        document.cookie = COOKIE_NAME + '=' + theme + '; max-age=31536000; path=/; SameSite=Lax';
      } catch (err) {}
    }
  }

  // Sync the button label with the theme already set before paint.
  apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next, true);
    });
  }
})();
