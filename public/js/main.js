// Base de la landing: iconos, idioma (ES/EN), aparición al hacer scroll y carrusel.
(function () {
  var doc = document, root = doc.documentElement;
  root.classList.remove('no-js');

  doc.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = (window.TRUST_ICONS || {})[el.dataset.icon] || ''; });

  /* ---------- Idioma (ES por defecto; EN en atributos data-en) ---------- */
  var lang = 'es';
  try {
    var qs = new URLSearchParams(location.search).get('lang');
    var saved = localStorage.getItem('trust-lang');
    lang = qs === 'en' || qs === 'es' ? qs : (saved === 'en' ? 'en' : 'es');
  } catch (e) {}

  function applyLang() {
    root.lang = lang;
    doc.querySelectorAll('[data-en]').forEach(function (el) {
      if (!el.hasAttribute('data-es')) el.setAttribute('data-es', el.innerHTML);
      el.innerHTML = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-es');
    });
    doc.querySelectorAll('[data-en-placeholder]').forEach(function (el) {
      if (!el.hasAttribute('data-es-placeholder')) el.setAttribute('data-es-placeholder', el.placeholder);
      el.placeholder = lang === 'en' ? el.getAttribute('data-en-placeholder') : el.getAttribute('data-es-placeholder');
    });
    doc.querySelectorAll('[data-en-aria]').forEach(function (el) {
      if (!el.hasAttribute('data-es-aria')) el.setAttribute('data-es-aria', el.getAttribute('aria-label') || '');
      el.setAttribute('aria-label', lang === 'en' ? el.getAttribute('data-en-aria') : el.getAttribute('data-es-aria'));
    });
    var waText = lang === 'en' ? 'Hello! I would like to get an insurance quote.' : 'Hola, quisiera cotizar un seguro.';
    doc.querySelectorAll('a[data-wa]').forEach(function (a) { a.href = a.href.split('?text=')[0] + '?text=' + encodeURIComponent(waText); });
    doc.querySelectorAll('.lang-switch [data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    try { localStorage.setItem('trust-lang', lang); } catch (e) {}
  }
  function T(es, en) { return lang === 'en' ? en : es; }
  doc.querySelectorAll('.lang-switch [data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { if (lang !== b.dataset.lang) { lang = b.dataset.lang; applyLang(); } });
  });
  var yr = doc.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();
  applyLang();

  /* ---------- Revelado + contadores ---------- */
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var end = parseFloat(el.dataset.count), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + end + suf; return; }
    var t0 = null, dur = 1600;
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  var els = doc.querySelectorAll('.reveal, [data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: .15 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); if (el.dataset.count) el.textContent = (el.dataset.prefix || '') + el.dataset.count + (el.dataset.suffix || ''); });
  }

  /* ---------- Carrusel ---------- */
  doc.querySelectorAll('[data-carousel]').forEach(function (wrap) {
    var track = wrap.querySelector('.carousel');
    wrap.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () {
        var card = track.querySelector('.quote');
        track.scrollBy({ left: (card ? card.offsetWidth + 20 : 400) * Number(b.dataset.dir), behavior: 'smooth' });
      });
    });
  });
})();
