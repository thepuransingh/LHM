/*
 * LHM landing page — store links and smart link (Step 12c). See docs/MARKETING.md.
 * Upload as public_html/app/smart-link.js. The only script on the site.
 *
 * Change a store link HERE only (a Jest test keeps the no-script fallback in index.html in step):
 *   APP_STORE_URL   the App Store page.
 *   PLAY_URL        the Google Play page; "#" = not live yet (button greyed, "Coming soon").
 *   TESTFLIGHT_URL  the public TestFlight invite; "" = hide the "Early access" line.
 *
 * Smart link: /app/?go=1 or /app/go/ sends iPhone/iPad to APP_STORE_URL and Android to PLAY_URL
 * (when set). Everyone else stays on the page. utm_* parameters are passed on to the store.
 */
(function () {
  'use strict';

  var APP_STORE_URL = 'https://apps.apple.com/app/id6842094799';
  var PLAY_URL = '#';
  var TESTFLIGHT_URL = '';

  var isSet = function (url) {
    return !!url && url !== '#';
  };

  /** Copies utm_* parameters from the current address onto the store link. */
  var withUtm = function (target) {
    var params = new URLSearchParams(window.location.search);
    var out = new URL(target);
    params.forEach(function (value, key) {
      if (key.indexOf('utm_') === 0) out.searchParams.set(key, value);
    });
    return out.toString();
  };

  var platform = function () {
    var ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
    // iPadOS 13+ asks for the desktop site and reports itself as a Mac with a touch screen.
    if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return 'ios';
    return 'other';
  };

  var params = new URLSearchParams(window.location.search);
  var wantsGo = params.get('go') === '1' || /\/app\/go\/?$/.test(window.location.pathname);

  if (wantsGo) {
    var os = platform();
    var target = os === 'ios' ? APP_STORE_URL : os === 'android' && isSet(PLAY_URL) ? PLAY_URL : null;
    if (target) {
      window.location.replace(withUtm(target));
      return;
    }
    // Staying here: /app/go/ shows nothing of its own, so go to the landing page (UTMs kept).
    if (/\/app\/go\/?$/.test(window.location.pathname)) {
      params.delete('go');
      var q = params.toString();
      window.location.replace('/app/' + (q ? '?' + q : '') + window.location.hash);
      return;
    }
    // Drop go=1 from the address bar so a reload or a shared copy doesn't redirect.
    params.delete('go');
    var rest = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (rest ? '?' + rest : '') + window.location.hash);
  }

  var ready = function () {
    var appStore = document.getElementById('store-app-store');
    if (appStore) appStore.setAttribute('href', withUtm(APP_STORE_URL));

    var play = document.getElementById('store-play');
    if (play) {
      if (isSet(PLAY_URL)) {
        play.setAttribute('href', withUtm(PLAY_URL));
        play.removeAttribute('aria-disabled');
        play.classList.remove('soon');
        var note = play.querySelector('.soon-note');
        if (note) note.remove();
      }
    }

    var beta = document.getElementById('testflight');
    var betaLink = document.getElementById('testflight-link');
    if (beta && betaLink && TESTFLIGHT_URL) {
      betaLink.setAttribute('href', TESTFLIGHT_URL);
      beta.hidden = false;
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
