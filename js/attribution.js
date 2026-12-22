(function () {
  'use strict';
  var APP_HOST = 'w2rconnect.app';
  var STORAGE_KEY = 'w2r_attribution';
  var CAMPAIGN_PARAMS = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'utm_id',
    'fbclid'
  ];
  var CONSENT_PARAMS = ['fbclid', 'fbc', 'fbp'];
  var currentVisit = null;

  function readCookie(name) {
    var prefix = name + '=';
    var found = document.cookie.split('; ').find(function (item) {
      return item.indexOf(prefix) === 0;
    });
    return found ? found.slice(prefix.length) : '';
  }

  function loadVisit() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function keepConsented(params) {
    var allowed = Object.assign({}, params);
    if (!window.w2rConsent.isGranted()) {
      CONSENT_PARAMS.forEach(function (name) {
        delete allowed[name];
      });
    }
    return allowed;
  }

  function saveVisit() {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(keepConsented(currentVisit))
      );
    } catch {
      return;
    }
  }

  function visitFromUrl() {
    var query = new URLSearchParams(location.search);
    var visit = {};
    CAMPAIGN_PARAMS.forEach(function (name) {
      var value = query.get(name);
      if (value) visit[name] = value;
    });
    if (visit.fbclid) visit.fbc = 'fb.1.' + Date.now() + '.' + visit.fbclid;
    return visit;
  }

  function resolveFbc() {
    var cookie = readCookie('_fbc');
    var fbclid = currentVisit.fbclid;
    var cookieIsCurrent = !fbclid || cookie.endsWith('.' + fbclid);
    return cookie && cookieIsCurrent ? cookie : currentVisit.fbc;
  }

  function attributionParams() {
    return keepConsented(
      Object.assign({}, currentVisit, {
        fbc: resolveFbc(),
        fbp: readCookie('_fbp')
      })
    );
  }

  function decorateAppLink(event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.hostname !== APP_HOST) return;
    var url = new URL(link.href);
    var params = attributionParams();
    CONSENT_PARAMS.forEach(function (name) {
      url.searchParams.delete(name);
    });
    Object.keys(params).forEach(function (name) {
      if (params[name]) url.searchParams.set(name, params[name]);
    });
    link.href = url.toString();
  }

  var arrivingVisit = visitFromUrl();
  if (Object.keys(arrivingVisit).length) {
    currentVisit = arrivingVisit;
    saveVisit();
  } else {
    currentVisit = loadVisit();
  }

  document.addEventListener('w2r:consent-change', saveVisit);
  document.addEventListener('pointerdown', decorateAppLink, true);
  document.addEventListener('click', decorateAppLink, true);
})();
