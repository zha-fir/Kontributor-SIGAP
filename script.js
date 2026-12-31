/* SIGAP — tema terang/gelap anti-kedipan, animasi reveal saat scroll, dan penanda navigasi aktif. */
(function () {
  'use strict';

  var STORAGE_KEY = 'sigap-theme';
  var THEME_COLORS = {
    dark: '#080f24',
    light: '#eef4fc'
  };
  var root = document.documentElement;
  var colorSchemeQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = motionQuery ? motionQuery.matches : false;
  var hasObserver = 'IntersectionObserver' in window;
  var animate = hasObserver && !reduceMotion;

  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      // Abaikan bila penyimpanan lokal tidak tersedia (mode privat / kebijakan browser).
    }
  }

  function getPreferredTheme() {
    return readSavedTheme() || (colorSchemeQuery && colorSchemeQuery.matches ? 'light' : 'dark');
  }

  function applyTheme(theme) {
    var next = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_COLORS[next]);
    }
    return next;
  }

  // Terapkan tema sedini mungkin (script berada di <head>) agar tidak terjadi kedipan tema.
  var activeTheme = applyTheme(getPreferredTheme());

  // Kelas hanya dipasang bila animasi aktif, sehingga konten tetap terlihat tanpa JS.
  if (animate) {
    root.classList.add('js');
  }

  function showAll(items) {
    items.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!items.length) {
      return;
    }

    if (!animate) {
      showAll(items);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px'
    });

    items.forEach(function (item) {
      observer.observe(item);
    });

    if (motionQuery) {
      var onChange = function (event) {
        if (event.matches) {
          observer.disconnect();
          root.classList.remove('js');
          showAll(items);
        }
      };
      if (motionQuery.addEventListener) {
        motionQuery.addEventListener('change', onChange);
      } else if (motionQuery.addListener) {
        motionQuery.addListener(onChange);
      }
    }
  }

  function initActiveNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
    var header = document.querySelector('.site-header');
    if (!links.length) {
      return;
    }

    var map = {
      beranda: '#beranda',
      tentang: '#beranda',
      'dosen-pengampu': '#dosen-pengampu',
      'struktur-tim': '#struktur-tim',
      'alur-sistem': '#alur-sistem',
      catatan: '#alur-sistem'
    };

    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
    var ticking = false;

    function update() {
      ticking = false;
      var scrollY = window.pageYOffset;
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 28);
      }
      var marker = scrollY + window.innerHeight * 0.36;
      var current = sections[0];

      sections.forEach(function (section) {
        var top = section.getBoundingClientRect().top + window.pageYOffset;
        if (top <= marker) {
          current = section;
        }
      });

      var activeHref = (current && map[current.id]) || '#beranda';

      links.forEach(function (link) {
        if (link.getAttribute('href') === activeHref) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  function initThemeToggle() {
    var button = document.querySelector('.theme-toggle');
    var label = button ? button.querySelector('.theme-toggle__label') : null;

    function syncButton(theme) {
      if (!button) {
        return;
      }
      var isLight = theme === 'light';
      var actionLabel = isLight ? 'Aktifkan mode gelap' : 'Aktifkan mode terang';
      button.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      button.setAttribute('aria-label', actionLabel);
      button.setAttribute('title', actionLabel);
      if (label) {
        label.textContent = isLight ? 'Gelap' : 'Terang';
      }
    }

    syncButton(applyTheme(activeTheme));

    if (button) {
      button.addEventListener('click', function () {
        activeTheme = applyTheme(activeTheme === 'light' ? 'dark' : 'light');
        saveTheme(activeTheme);
        syncButton(activeTheme);
      });
    }

    if (colorSchemeQuery) {
      var onSchemeChange = function (event) {
        if (!readSavedTheme()) {
          activeTheme = applyTheme(event.matches ? 'light' : 'dark');
          syncButton(activeTheme);
        }
      };
      if (colorSchemeQuery.addEventListener) {
        colorSchemeQuery.addEventListener('change', onSchemeChange);
      } else if (colorSchemeQuery.addListener) {
        colorSchemeQuery.addListener(onSchemeChange);
      }
    }
  }

  function init() {
    try {
      initThemeToggle();
      initReveal();
      initActiveNav();
    } catch (error) {
      root.classList.remove('js');
      showAll(Array.prototype.slice.call(document.querySelectorAll('.reveal')));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
