(function () {
  'use strict';
  var STORAGE_KEY = 'w2r_cookie_consent';
  var GTM_ID = 'GTM-P55HQPR2';
  var TRACKING_COOKIE = /^(_ga|_gid|_gcl|_fbp|_fbc)/;
  var choice = readChoice();
  var banner = null;

  function readChoice() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function writeChoice(value) {
    choice = value;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      return;
    }
  }

  function isGranted() {
    return choice === 'granted';
  }

  function loadTagManager() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(script);
  }

  function parentDomains() {
    var labels = location.hostname.split('.');
    return labels.map(function (label, index) {
      return labels.slice(index).join('.');
    });
  }

  function expireTrackingCookies() {
    document.cookie.split('; ').forEach(function (item) {
      var name = item.split('=')[0];
      if (!TRACKING_COOKIE.test(name)) return;
      var expired = name + '=; path=/; max-age=0';
      document.cookie = expired;
      parentDomains().forEach(function (domain) {
        document.cookie = expired + '; domain=.' + domain;
      });
    });
  }

  function notifyChange() {
    document.dispatchEvent(new CustomEvent('w2r:consent-change'));
  }

  function grant() {
    var alreadyGranted = isGranted();
    writeChoice('granted');
    closeBanner();
    if (alreadyGranted) return;
    notifyChange();
    loadTagManager();
  }

  function deny() {
    var wasGranted = isGranted();
    writeChoice('denied');
    closeBanner();
    if (!wasGranted) return;
    notifyChange();
    expireTrackingCookies();
    location.reload();
  }

  function closeBanner() {
    if (!banner) return;
    banner.remove();
    banner = null;
  }

  function createButton(label, className, onClick) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', onClick);
    return button;
  }

  function openBanner() {
    if (banner) return banner;
    banner = document.createElement('div');
    banner.className = 'cookie-banner t-dark';
    banner.tabIndex = -1;
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.setAttribute('data-gsap-ignore', '');
    banner.innerHTML =
      '<p>Com a sua permissão, usamos cookies do Google e da Meta para medir visitas e saber quais anúncios funcionam. ' +
      '<a href="politica-de-privacidade.html#cookies">Saiba mais</a></p>';
    var actions = document.createElement('div');
    actions.className = 'cookie-actions';
    actions.append(
      createButton('Recusar', 'btn btn-ghost', deny),
      createButton('Aceitar', 'btn btn-ghost', grant)
    );
    banner.append(actions);
    document.body.append(banner);
    return banner;
  }

  function addPreferencesLink() {
    var links = document.querySelector('.footer-links');
    if (!links) return;
    links.append(
      createButton('Preferências de cookies', 'footer-cookies', function () {
        openBanner().focus();
      })
    );
  }

  window.w2rConsent = { isGranted: isGranted };

  addPreferencesLink();
  if (isGranted()) loadTagManager();
  else if (!choice) openBanner();
})();
