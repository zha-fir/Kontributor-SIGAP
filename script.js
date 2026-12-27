/* SIGAP — animasi ringan: reveal saat scroll, chip halus lewat CSS, dan penanda navigasi aktif. */
(function () {
  'use strict';

  var root = document.documentElement;
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = motionQuery ? motionQuery.matches : false;
  var hasObserver = 'IntersectionObserver' in window;
  var animate = hasObserver && !reduceMotion;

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
      var marker = window.pageYOffset + window.innerHeight * 0.36;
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

  function init() {
    try {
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
