/* Privacy-conscious analytics client.
   - No cookies, no localStorage, no IDs generated or stored in the browser.
   - Sends only: event name, small detail string, path, referrer ORIGIN, viewport width and the
     browser's time-zone NAME (e.g. "Asia/Kolkata") — used for a coarse country/region view.
     No IP-geolocation service, no third party. Visits are grouped with a daily-rotating one-way
     hash on the server; raw IPs are never stored.
   - Honors Do Not Track and Global Privacy Control. */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const cfg = SK.config || {};
  const dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  const enabled = cfg.ANALYTICS !== false && !dnt && location.protocol.startsWith("http");
  const sent = new Set();
  let count = 0;
  const MAX_EVENTS = 60; // hard cap per page load

  function refOrigin() {
    try { return document.referrer ? new URL(document.referrer).origin : ""; } catch { return ""; }
  }

  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined; } catch { return undefined; } }

  function send(type, detail, once) {
    if (!enabled || count >= MAX_EVENTS) return;
    const key = type + ":" + (detail || "");
    if (once) { if (sent.has(key)) return; sent.add(key); }
    count++;
    const body = JSON.stringify({
      t: type,
      d: detail ? String(detail).slice(0, 40) : undefined,
      p: location.pathname.slice(0, 120),
      r: type === "pageview" ? refOrigin() : undefined,
      w: window.innerWidth,
      z: tz()
    });
    const url = (cfg.API_BASE || "") + "/api/track";
    try {
      // text/plain keeps this a "simple" request (no CORS preflight if API is cross-origin)
      if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "text/plain;charset=UTF-8" }))) return;
      fetch(url, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain;charset=UTF-8" } }).catch(() => {});
    } catch { /* analytics must never break the page */ }
  }

  SK.track = (type, detail, once) => send(type, detail, once);

  // declarative click tracking: data-track="event" or "event:detail"
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-track]");
    if (!el) return;
    const [type, detail] = el.dataset.track.split(":");
    send(type, detail || undefined);
  });

  send("pageview");
})();
