// Versione WOW: animazioni e interazioni del wireframe
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // comparsa allo scorrimento + avvio animazioni
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; el.classList.add('in'); io.unobserve(el);
      if (el.matches('[data-count]')) count(el);
      if (el.matches('[data-chat]')) chat(el);
    });
  }, { threshold: .25 });
  document.querySelectorAll('.rv,.route,[data-stamp],[data-count],[data-chat]').forEach(function (el) { io.observe(el); });

  function count(el) {
    var to = parseFloat(el.dataset.count), from = parseFloat(el.dataset.from || 0), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
    var t0 = null, dur = reduce ? 0 : 1800;
    function step(t) {
      if (!t0) t0 = t; var p = dur ? Math.min((t - t0) / dur, 1) : 1, k = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (from + (to - from) * k).toFixed(dec).replace('.', ',') + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function chat(box) {
    var items = [].slice.call(box.children), d = 0;
    items.forEach(function (m) {
      if (m.classList.contains('typing')) {
        setTimeout(function () { m.classList.add('show'); }, d); d += 1400;
        setTimeout(function () { m.classList.add('gone'); }, d);
      } else { setTimeout(function () { m.classList.add('show'); }, d); d += 700; }
    });
  }

  // pannelli "Che cosa vuoi ottenere?"
  document.querySelectorAll('.panels').forEach(function (wrap) {
    var ps = wrap.querySelectorAll('.panel');
    ps.forEach(function (p) {
      function open() { ps.forEach(function (x) { x.classList.toggle('open', x === p); }); }
      p.addEventListener('mouseenter', open); p.addEventListener('focus', open);
    });
  });

  // schede formule
  document.querySelectorAll('.tabs').forEach(function (t) {
    t.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        t.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        t.querySelectorAll('[data-pan]').forEach(function (p) { p.classList.toggle('on', p.dataset.pan === b.dataset.tab); });
      });
    });
  });

  // planner: blocchi che si spostano tra i giorni (FLIP)
  document.querySelectorAll('[data-planner]').forEach(function (pl) {
    var slots = pl.querySelectorAll('.slots'), blocks = [].slice.call(pl.querySelectorAll('.pool .blk'));
    function place(animate) {
      var first = blocks.map(function (b) { return b.getBoundingClientRect(); });
      var days = [0, 1, 2, 3, 4, 5].sort(function () { return Math.random() - .5; });
      blocks.forEach(function (b, i) { slots[days[i % 6]].appendChild(b); });
      if (!animate || reduce) return;
      blocks.forEach(function (b, i) {
        var l = b.getBoundingClientRect(), f = first[i];
        if (!f.width) return;
        b.animate([{ transform: 'translate(' + (f.left - l.left) + 'px,' + (f.top - l.top) + 'px)' }, { transform: 'none' }],
          { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)', delay: i * 40, fill: 'backwards' });
      });
    }
    place(false);
    pl.querySelector('[data-shuffle]').addEventListener('click', function () { place(true); });
    var auto = setInterval(function () { if (document.hidden) return; var r = pl.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) place(true); }, 4200);
    pl.addEventListener('pointerenter', function () { clearInterval(auto); });
  });

  // parallasse leggero sulla foto della storia
  var par = document.querySelectorAll('.par .ph');
  if (par.length && !reduce) addEventListener('scroll', function () {
    par.forEach(function (p) { var r = p.parentNode.getBoundingClientRect(); p.style.transform = 'translateY(' + (r.top - innerHeight / 2) * -0.06 + 'px)'; });
  }, { passive: true });

  // pulsante fisso dopo l'hero
  var fab = document.querySelector('[data-fab]'), hero = document.querySelector('.whero');
  if (document.getElementById('modulo')) fab.setAttribute('href', '#modulo'); else fab.setAttribute('href', 'test-livello-inglese.html');
  if (fab && hero) new IntersectionObserver(function (e) { fab.classList.toggle('on', !e[0].isIntersecting); }).observe(hero);

  // modale video: si apre, sfoca il resto, a fine video si chiude con dolcezza
  var m = document.getElementById('vmodal'), bar = m.querySelector('.vbar i'), lab = m.querySelector('.vlabel'), last, timer, anim;
  var DEMO = 7000; // nel sito vero: evento "ended" del video
  function openV(btn) {
    last = btn; lab.textContent = 'VIDEO · ' + btn.dataset.video;
    m.classList.toggle('v', btn.dataset.ratio === '9/16');
    m.hidden = false; document.body.classList.add('vid-open');
    requestAnimationFrame(function () { requestAnimationFrame(function () { m.classList.add('on'); }); });
    m.querySelector('.vclose').focus();
    bar.style.transition = 'none'; bar.style.width = '0';
    requestAnimationFrame(function () { bar.style.transition = 'width ' + DEMO + 'ms linear'; bar.style.width = '100%'; });
    clearTimeout(timer); timer = setTimeout(closeV, DEMO + 300);
  }
  function closeV() {
    if (m.hidden) return; clearTimeout(timer);
    m.classList.add('out'); document.body.classList.remove('vid-open');
    setTimeout(function () { m.classList.remove('on', 'out'); m.hidden = true; if (last) last.focus(); }, 750);
  }
  document.querySelectorAll('[data-video]').forEach(function (b) { b.addEventListener('click', function () { openV(b); }); });
  m.querySelector('.vclose').addEventListener('click', closeV);
  m.addEventListener('click', function (e) { if (e.target === m) closeV(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeV(); });
})();
