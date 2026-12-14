(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Lightweight Bootstrap-compatible collapse for the navbar toggler.
  document.querySelectorAll('[data-toggle="collapse"]').forEach(function (button) {
    var selector = button.getAttribute('data-target') || button.getAttribute('href');
    var target = selector ? document.querySelector(selector) : null;
    if (!target) return;

    var busy = false;
    button.addEventListener('click', function (event) {
      event.preventDefault();
      if (busy) return;
      var isOpen = target.classList.contains('show');

      if (reducedMotion) {
        target.classList.toggle('show', !isOpen);
        button.setAttribute('aria-expanded', String(!isOpen));
        button.classList.toggle('collapsed', isOpen);
        return;
      }

      busy = true;
      var finish = function () {
        target.classList.remove('collapsing');
        target.classList.add('collapse');
        target.style.height = '';
        if (!isOpen) target.classList.add('show');
        busy = false;
      };

      if (isOpen) {
        target.style.height = target.getBoundingClientRect().height + 'px';
        void target.offsetHeight;
        target.classList.add('collapsing');
        target.classList.remove('collapse', 'show');
        target.style.height = '0px';
        button.setAttribute('aria-expanded', 'false');
        button.classList.add('collapsed');
      } else {
        target.classList.remove('collapse');
        target.classList.add('collapsing');
        target.style.height = '0px';
        void target.offsetHeight;
        target.style.height = target.scrollHeight + 'px';
        button.setAttribute('aria-expanded', 'true');
        button.classList.remove('collapsed');
      }

      var done = false;
      var onEnd = function () {
        if (done) return;
        done = true;
        target.removeEventListener('transitionend', onEnd);
        finish();
      };
      target.addEventListener('transitionend', onEnd);
      window.setTimeout(onEnd, 400);
    });
  });

  // Lightweight ScrollSpy for year navigation (#navbar-year).
  if (document.body.getAttribute('data-spy') === 'scroll') {
    var targetSelector = document.body.getAttribute('data-target');
    var nav = targetSelector ? document.querySelector(targetSelector) : null;
    if (nav) {
      var offset = parseInt(document.body.getAttribute('data-offset'), 10) || 100;
      var ticking = false;

      var updateSpy = function () {
        ticking = false;
        var links = Array.prototype.slice.call(nav.querySelectorAll('a.nav-link[href^="#"]'))
          .filter(function (link) { return !link.hidden; });
        if (!links.length) return;

        var items = [];
        links.forEach(function (link) {
          var id = link.getAttribute('href').slice(1);
          var el = id ? document.getElementById(id) : null;
          if (el) items.push({ link: link, top: el.getBoundingClientRect().top });
        });
        if (!items.length) return;

        var activeLink = items[0].link;
        var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        if (atBottom) {
          activeLink = items[items.length - 1].link;
        } else {
          for (var i = 0; i < items.length; i++) {
            if (items[i].top <= offset + 10) activeLink = items[i].link;
          }
        }

        links.forEach(function (link) {
          link.classList.toggle('active', link === activeLink);
        });
      };

      var scheduleSpy = function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateSpy);
      };

      window.addEventListener('scroll', scheduleSpy, { passive: true });
      window.addEventListener('resize', scheduleSpy, { passive: true });
      var postList = document.querySelector('.blog-post-list');
      if (postList && typeof MutationObserver === 'function') {
        new MutationObserver(scheduleSpy).observe(postList, { childList: true });
      }
      updateSpy();
    }
  }
}());
