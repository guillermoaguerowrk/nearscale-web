/* Nearscale · aviso de cookies y Google Analytics (dic-2026)
   - Nada de Google se carga hasta que la persona pulsa «Aceptar» (LSSI art. 22.2, guía de cookies de la AEPD).
   - «Rechazar» está al mismo nivel y con el mismo peso que «Aceptar».
   - La elección se guarda 12 meses en este navegador (localStorage «ns-cookies»); después se vuelve a preguntar.
   - Cualquier botón o enlace con [data-cookies] vuelve a abrir el aviso para cambiar la elección. */
(function () {
  'use strict';
  var GA_ID = 'G-CJRYD5DZ0X'; // ID de medición de Google Analytics 4 (lo pone Guille)
  var KEY = 'ns-cookies';
  var DOCE_MESES = 365 * 24 * 60 * 60 * 1000;
  var H = document.documentElement;
  var activo = /^G-[A-Z0-9]{4,}$/.test(GA_ID) && GA_ID !== 'G-XXXXXXXXXX';

  function leer() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && typeof v.analitica === 'boolean' && Date.now() - v.fecha < DOCE_MESES) return v;
    } catch (e) {}
    return null;
  }
  function guardar(analitica) {
    try { localStorage.setItem(KEY, JSON.stringify({ analitica: analitica, fecha: Date.now(), v: 1 })); } catch (e) {}
  }

  var cargado = false;
  function cargarAnalytics() {
    if (cargado || !activo) return;
    cargado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }

  // Eventos de contacto: solo se envían si la persona aceptó (cargado = true); si no, no se hace nada.
  // Nombres en GA4: clic_whatsapp, clic_correo, clic_telefono, envio_formulario_diagnostico.
  function evento(nombre, el) {
    if (!cargado || typeof window.gtag !== 'function') return;
    window.gtag('event', nombre, { pagina: location.pathname, texto_enlace: ((el && el.textContent) || '').trim().slice(0, 60) });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(h)) evento('clic_whatsapp', a);
    else if (/^mailto:/i.test(h)) evento('clic_correo', a);
    else if (/^tel:/i.test(h)) evento('clic_telefono', a);
  }, true);
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.matches && f.matches('form[data-diagnostico], #form-diagnostico')) evento('envio_formulario_diagnostico', f);
  }, true);

  // Si retira el consentimiento: borrar las cookies _ga de este dominio y recargar para que no quede nada activo
  function borrarCookiesGA() {
    var dom = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) {
        ['', '; domain=' + dom, '; domain=.' + dom].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  var caja = null, ultimoFoco = null;
  function crearAviso() {
    caja = document.createElement('div');
    caja.className = 'ck';
    caja.id = 'aviso-cookies';
    caja.setAttribute('role', 'dialog');
    caja.setAttribute('aria-modal', 'false');
    caja.setAttribute('aria-labelledby', 'ck-titulo');
    caja.setAttribute('aria-describedby', 'ck-texto');
    caja.innerHTML =
      '<div class="ck-in">' +
        '<p class="ck-titulo" id="ck-titulo">Cookies</p>' +
        '<p class="ck-texto" id="ck-texto">Con tu permiso, usamos Google Analytics para contar las visitas y saber qué páginas sirven. ' +
        'Si rechazas, no se activa nada y la web funciona igual. Puedes cambiarlo cuando quieras. ' +
        '<a href="/cookies/">Política de cookies</a></p>' +
        '<div class="ck-botones">' +
          '<button type="button" class="ck-btn" data-ck="no">Rechazar</button>' +
          '<button type="button" class="ck-btn" data-ck="si">Aceptar</button>' +
        '</div>' +
      '</div>';
    caja.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ck]');
      if (b) decidir(b.getAttribute('data-ck') === 'si');
    });
    caja.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
    document.body.appendChild(caja);
  }
  function abrir() {
    if (!activo) return;
    if (!caja) crearAviso();
    ultimoFoco = document.activeElement;
    caja.hidden = false;
    H.classList.add('ck-abierto');
    requestAnimationFrame(function () { caja.classList.add('ck-ver'); });
  }
  function cerrar() {
    if (!caja) return;
    caja.classList.remove('ck-ver');
    H.classList.remove('ck-abierto');
    caja.hidden = true;
    if (ultimoFoco && ultimoFoco.focus && ultimoFoco !== document.body) ultimoFoco.focus();
  }
  function decidir(si) {
    var antes = leer();
    guardar(si);
    cerrar();
    if (si) cargarAnalytics();
    else if (cargado || (antes && antes.analitica)) { borrarCookiesGA(); location.reload(); }
  }

  function iniciar() {
    // Enlaces «Configurar cookies» del pie y de la política
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cookies]');
      if (!a) return;
      e.preventDefault();
      abrir();
      var b = caja && caja.querySelector('[data-ck="no"]');
      if (b) b.focus();
    });
    if (!activo) return;
    var v = leer();
    if (!v) abrir();
    else if (v.analitica) cargarAnalytics();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
