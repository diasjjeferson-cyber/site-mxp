/* ============================================================
   MXP Assessoria — Landing interactions
   (scroll-position based — robusto em qualquer ambiente)
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('anim');

  /* ---- nav scroll state ---- */
  var nav = document.getElementById('nav');
  function onNav() {
    if (window.scrollY > 20) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }

  /* ---- mobile burger ---- */
  var burger = document.getElementById('burger');
  if (burger) burger.addEventListener('click', function () {
    document.getElementById('contato').scrollIntoView();
  });

  /* ---- language toggle (visual only) ---- */
  var langBtns = document.querySelectorAll('.lang button');
  langBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      langBtns.forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
    });
  });

  /* ---- reveal + count-up via position check ---- */
  var revs = [].slice.call(document.querySelectorAll('.reveal'));
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));

  function inView(el, ratio) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.height === 0) return false;
    return r.top < vh * (1 - (ratio || 0.12)) && r.bottom > 0;
  }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var dur = reduce ? 0 : 1500, start = null, done = false;
    function fmt(v) { return v >= 1000 ? v.toLocaleString('pt-BR') : v; }
    function finish() { if (!done) { done = true; el.textContent = fmt(target); } }
    if (!dur) { finish(); return; }
    function step(ts) {
      if (done) return;
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = fmt(Math.floor(easeOut(p) * target));
      if (p < 1) requestAnimationFrame(step); else finish();
    }
    requestAnimationFrame(step);
    setTimeout(finish, dur + 250);
  }
  function check() {
    for (var i = revs.length - 1; i >= 0; i--) {
      if (inView(revs[i], 0.12)) {
        (function (el) {
          el.classList.add('in');
          setTimeout(function () { el.classList.add('shown'); }, reduce ? 0 : 1400);
        })(revs[i]);
        revs.splice(i, 1);
      }
    }
    for (var j = counters.length - 1; j >= 0; j--) {
      if (inView(counters[j], 0.4)) { countUp(counters[j]); counters.splice(j, 1); }
    }
  }

  /* ---- hero parallax ---- */
  var heroImg = document.getElementById('heroImg');
  function parallax() {
    if (heroImg && !reduce) {
      var y = window.scrollY;
      if (y < window.innerHeight) heroImg.style.transform = 'translateY(' + (y * 0.16) + 'px) scale(1.04)';
    }
  }

  function onScroll() { onNav(); check(); parallax(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', check, { passive: true });
  onNav(); check();
  [120, 350, 700, 1200].forEach(function (t) { setTimeout(check, t); });
  window.addEventListener('load', check);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(check);

  /* ---- form submit (envia para o WhatsApp) ---- */
  var WPP = '5551999406189';
  var form = document.getElementById('leadForm');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nome = form.querySelector('[name=nome]').value.trim();
    var email = form.querySelector('[name=email]').value.trim();
    var fone = form.querySelector('[name=fone]').value.trim();
    if (!nome || !email || !fone) {
      [['nome', nome], ['email', email], ['fone', fone]].forEach(function (f) {
        form.querySelector('[name=' + f[0] + ']').style.borderColor = f[1] ? '' : '#ff5555';
      });
      return;
    }
    var obj = form.querySelector('[name=obj]').value;
    var msg = form.querySelector('[name=msg]').value.trim();
    var txt = 'Ol\u00e1 MXP! Quero come\u00e7ar a treinar.'
      + '\n\nNome: ' + nome
      + '\nWhatsApp: ' + fone
      + '\nE-mail: ' + email
      + '\nObjetivo: ' + obj
      + (msg ? '\n\nSobre mim: ' + msg : '');
    window.open('https://wa.me/' + WPP + '?text=' + encodeURIComponent(txt), '_blank');
    document.getElementById('formInner').style.display = 'none';
    document.getElementById('formOk').classList.add('show');
  });

  /* ---- slideshow da capa (4 slides: 3 fotos + 1 vídeo) com bolinhas ---- */
  var heroSlides = document.querySelectorAll('#heroSlides .hero-slide');
  var heroDots = document.getElementById('heroDots');
  if (heroSlides.length > 1) {
    var hi = 0, timer = null, DUR = 5000;

    // cria as bolinhas de navegação
    var dots = [];
    if (heroDots) {
      heroSlides.forEach(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Slide ' + (i + 1));
        b.addEventListener('click', function () { go(i); restart(); });
        heroDots.appendChild(b);
        dots.push(b);
      });
    }

    function show(i) {
      heroSlides[hi].classList.remove('is-active');
      if (dots[hi]) dots[hi].classList.remove('is-on');
      hi = i;
      var slide = heroSlides[hi];
      slide.classList.add('is-active');
      if (dots[hi]) dots[hi].classList.add('is-on');
      // toca o vídeo quando o slide dele entra; pausa os demais
      heroSlides.forEach(function (s) {
        var v = s.querySelector && s.querySelector('video');
        if (!v) return;
        if (s === slide) { v.currentTime = 0; v.play().catch(function () {}); }
        else { v.pause(); }
      });
    }
    function go(i) { show((i + heroSlides.length) % heroSlides.length); }
    function next() { go(hi + 1); }
    function restart() { if (timer) clearInterval(timer); timer = setInterval(next, DUR); }

    show(0);
    restart();
  } else if (heroSlides.length === 1) {
    heroSlides[0].classList.add('is-active');
  }
})();
