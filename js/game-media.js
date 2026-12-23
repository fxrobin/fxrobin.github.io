// Pages de jeux : vignettes qui changent la vidéo du lecteur, et carrousel de captures d'écran.
// Sans ce script, les vignettes ouvrent YouTube et les captures défilent horizontalement.
(function () {
  var en = document.documentElement.lang === 'en' || /\/en\/?$/.test(location.pathname);
  var T = en ? { prev: 'Previous screenshot', next: 'Next screenshot', shots: 'Screenshots' }
             : { prev: 'Capture précédente', next: 'Capture suivante', shots: "Captures d'écran" };

  document.querySelectorAll('.videos').forEach(function (box) {
    var player = box.querySelector('.trailer');
    box.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-video]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      box.querySelectorAll('[aria-current]').forEach(function (o) { o.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
      player.title = 'Objet 17 : ' + a.querySelector('.vtitle').textContent;
      player.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.video + '?rel=0&autoplay=1';
      var top = player.getBoundingClientRect().top;
      if (top < 90) window.scrollBy(0, top - 90);
    });
  });

  document.querySelectorAll('.carousel').forEach(function (box) {
    var track = box.querySelector('.shots');
    var total = track.children.length;
    var index = 0;
    var bar = document.createElement('div');
    var count = document.createElement('span');
    var button = function (label, sign, step) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = sign;
      b.setAttribute('aria-label', label);
      b.addEventListener('click', function () { go(index + step); });
      return b;
    };
    var show = function () { count.textContent = (index + 1) + ' / ' + total; };
    var go = function (n) {
      var target = (n + total) % total;
      var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(target - index) > 1;
      index = target;
      show();
      track.scrollTo({ left: index * track.clientWidth, behavior: calm ? 'instant' : 'smooth' });
    };

    bar.className = 'bar';
    count.className = 'count';
    count.setAttribute('aria-live', 'polite');
    bar.append(button(T.prev, '\u2039', -1), count, button(T.next, '\u203a', 1));
    box.append(bar);
    box.classList.add('on');
    track.tabIndex = 0;
    track.setAttribute('role', 'region');
    track.setAttribute('aria-label', T.shots);
    track.addEventListener('keydown', function (e) {
      var step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) { e.preventDefault(); go(index + step); }
    });

    // Le glissement au doigt change aussi l'index, une fois le défilement arrêté.
    var timer;
    track.addEventListener('scroll', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { index = Math.round(track.scrollLeft / track.clientWidth); show(); }, 120);
    });
    new ResizeObserver(function () {
      track.scrollTo({ left: index * track.clientWidth, behavior: 'instant' });
    }).observe(track);
    show();
  });
})();
