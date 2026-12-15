/* Android preview only; never loaded by the hosted web version. */
(() => {
  'use strict';
  const message = 'Android önizlemesi cihazda çalışır. Bulut hizmetleri bu sürümde kapalı.';
  const originalFetch = globalThis.fetch.bind(globalThis);
  const unavailable = () => new Response(
    JSON.stringify({ error: message, code: 'OFFLINE_ONLY' }),
    { status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }
  );
  Object.defineProperty(globalThis, 'BILVION_PLATFORM', {
    value: Object.freeze({ platform: 'android-preview', cloudEnabled: false, modelDownloadsEnabled: false }),
    writable: false,
    configurable: false
  });
  globalThis.fetch = async (input, options) => {
    const raw = typeof input === 'string' || input instanceof URL ? input : input.url;
    const url = new URL(raw, location.href);
    const method = (options?.method ?? input?.method ?? 'GET').toUpperCase();
    // Only packaged resources and in-memory user-selected file blobs are allowed.
    let path;
    try { path = decodeURIComponent(url.pathname); } catch { return unavailable(); }
    const isLocal = url.origin === location.origin && url.protocol === location.protocol;
    const isBlob = url.protocol === 'blob:' && url.origin === location.origin;
    const isData = url.protocol === 'data:';
    if (!['GET', 'HEAD'].includes(method) ||
        (!isLocal && !isBlob && !isData) ||
        (isLocal && /^\/(?:api(?:\/|$)|_capacitor_(?:http|file|content)_)/i.test(path))) {
      return unavailable();
    }
    return originalFetch(input, options);
  };
})();
