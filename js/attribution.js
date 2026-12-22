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

  function saveVisit(visit) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(visit));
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
    return Object.assign({}, currentVisit, {
      fbc: resolveFbc(),
      fbp: readCookie('_fbp')
    });
  }

  function decorateAppLink(event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.hostname !== APP_HOST) return;
    var url = new URL(link.href);
    var params = attributionParams();
    Object.keys(params).forEach(function (name) {
      if (params[name]) url.searchParams.set(name, params[name]);
    });
    link.href = url.toString();
  }

  var arrivingVisit = visitFromUrl();
  if (Object.keys(arrivingVisit).length) {
    currentVisit = arrivingVisit;
    saveVisit(currentVisit);
  } else {
    currentVisit = loadVisit();
  }

  document.addEventListener('pointerdown', decorateAppLink, true);
  document.addEventListener('click', decorateAppLink, true);
})();
