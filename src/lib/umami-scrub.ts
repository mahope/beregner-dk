/**
 * Inline script that defines window.umamiBeforeSend for the locales without the
 * Danish taxonomy filter (the Swedish site; the Danish site uses
 * umami-before-send.ts). Umami calls it before it sends anything
 * (data-before-send="umamiBeforeSend" on the tracker tag).
 *
 * Umami stores the query string it is given, so tokens in a URL (shared
 * calculations, links with state) would end up in the stats database. The hook
 * cuts the URL to the path plus utm_* and ref, strips the query from referrers
 * (same-site referrers arrive as a relative path), and drops a pageview that
 * repeats the previous URL (Umami also reports history.replaceState, which the
 * calculators use to keep their state in the URL).
 */
export const UMAMI_BEFORE_SEND_SCRIPT = `(function () {
  var last = null;
  window.umamiBeforeSend = function (type, payload) {
    try {
      var u = new URL(payload.url, location.origin), keep = new URLSearchParams();
      u.searchParams.forEach(function (v, k) { if (/^utm_/i.test(k) || k.toLowerCase() === 'ref') keep.set(k, v); });
      var q = keep.toString();
      payload.url = u.pathname + (q ? '?' + q : '');
    } catch (e) { return false; }
    if (payload.referrer) {
      try {
        var r = new URL(payload.referrer, location.origin);
        payload.referrer = r.origin === location.origin ? r.pathname : r.origin + r.pathname;
      } catch (e) { delete payload.referrer; }
    }
    if (!payload.name) { if (payload.url === last) return false; last = payload.url; }
    return payload;
  };
})();`;
