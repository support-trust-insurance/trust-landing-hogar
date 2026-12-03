// Landings de campaña (Google Ads): atribución y eventos de conversión.
// Se carga después de main.js (idioma, iconos, revelado).
//
// Eventos que se envían a window.dataLayer (para configurarlos en Google Tag Manager):
//   phone_click      clic en cualquier enlace tel:
//   whatsapp_click   clic en cualquier enlace de WhatsApp
//   generate_lead    al cargar /gracias-hogar, una vez por sesión
(function () {
  var doc = document;
  window.dataLayer = window.dataLayer || [];
  function track(event, data) { var o = { event: event }; for (var k in data || {}) o[k] = data[k]; window.dataLayer.push(o); }
  function isEn() { return doc.documentElement.lang === 'en'; }
  function T(es, en) { return isEn() ? en : es; }

  /* ---------- Clics en llamar y WhatsApp ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.indexOf('tel:') === 0) track('phone_click', { link_location: where(a) });
    else if (a.href.indexOf('wa.me') > -1) track('whatsapp_click', { link_location: where(a) });
  });
  function where(el) {
    var s = el.closest('header, .lp-hero, .lp-choose-bar, .lp-final, .mobile-bar, footer, .lp-thanks, section');
    return s ? (s.className.split(' ')[0] || s.tagName.toLowerCase()) : 'page';
  }

  /* ---------- Atribución: UTM y clic de Google (gclid) ---------- */
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  var attr = {};
  try { attr = JSON.parse(sessionStorage.getItem('trust-attr') || '{}'); } catch (e) {}
  var qs = new URLSearchParams(location.search), fresh = false;
  KEYS.forEach(function (k) { if (qs.get(k)) { if (!fresh) { attr = {}; fresh = true; } attr[k] = qs.get(k).slice(0, 200); } });
  try { sessionStorage.setItem('trust-attr', JSON.stringify(attr)); } catch (e) {}

  /* ---------- Formulario (widget de GoHighLevel) ---------- */
  var form = doc.getElementById('cotizar');

  // Botones "Cotizar": llevan al formulario.
  doc.querySelectorAll('.lp-to-form').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!form) return;
      e.preventDefault();
      form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- Brillo que sigue al cursor en la lista de beneficios ---------- */
  doc.querySelectorAll('.lp-choose .who li').forEach(function (li) {
    li.addEventListener('pointermove', function (e) {
      var r = li.getBoundingClientRect();
      li.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      li.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Tarjetas que se abren con el scroll ---------- */
  var whyTrack = doc.getElementById('lp-why-track');
  if (whyTrack) {
    var stage = whyTrack.querySelector('.lp-why'), pin = whyTrack.querySelector('.lp-why-stage'), raf = 0;
    var update = function () {
      raf = 0;
      var r = whyTrack.getBoundingClientRect(), range = r.height - pin.offsetHeight;
      var p = range > 0 ? (92 - r.top) / range : 1;
      p = Math.max(0, Math.min(1, p * 1.1));
      stage.style.setProperty('--p', (1 - Math.pow(1 - p, 2)).toFixed(3));
    };
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Reseñas: el carrusel avanza solo y se detiene al interactuar ---------- */
  var rv = doc.querySelector('.lp-reviews .carousel');
  if (rv && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var rvTimer = null, rvPaused = false, rvVisible = false;
    var rvStep = function () {
      if (rvPaused || !rvVisible || doc.hidden) return;
      var card = rv.querySelector('.quote'), gap = 20;
      var atEnd = rv.scrollLeft + rv.clientWidth >= rv.scrollWidth - 4;
      if (atEnd) rv.scrollTo({ left: 0, behavior: 'smooth' });
      else rv.scrollBy({ left: rv.clientWidth + gap, behavior: 'smooth' });
    };
    var rvStart = function () { if (!rvTimer) rvTimer = setInterval(rvStep, 3500); };
    ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach(function (ev) { rv.parentNode.addEventListener(ev, function () { rvPaused = true; }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { rv.parentNode.addEventListener(ev, function () { rvPaused = false; }); });
    rv.parentNode.addEventListener('touchend', function () { setTimeout(function () { rvPaused = false; }, 4000); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { rvVisible = en[0].isIntersecting; }, { threshold: .3 }).observe(rv);
    } else rvVisible = true;
    rvStart();
  }

  /* ---------- Página de gracias ---------- */
  // GoHighLevel redirige aquí después de enviar el formulario. Cuenta una vez por sesión del navegador.
  if (doc.querySelector('[data-thanks-page]')) {
    var sent = false;
    try { sent = sessionStorage.getItem('trust-lead-sent') === '1'; sessionStorage.setItem('trust-lead-sent', '1'); } catch (e) {}
    if (!sent) track('generate_lead', { form_id: 'cotizar-hogar', insurance_type: 'home' });
  }
})();
