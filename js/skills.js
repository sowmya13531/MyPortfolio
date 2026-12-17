/* ============================================================
   Technical landscape (domain tabs + grouped chips) + observability cards.
   Pick a domain on the left; its groups appear on the right.
   No proficiency bars, no scores, no counts — just what each area holds.
   ============================================================ */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tabs = document.getElementById("land-tabs");
  const panel = document.getElementById("land-panel");

  if (tabs && panel && SK.skills) {
    tabs.innerHTML = SK.skills.map((d, i) => `<button class="land-tab${d.key ? " key" : ""}" role="tab" type="button" id="lt-${d.id}" data-i="${i}" aria-selected="false" aria-controls="land-panel" tabindex="-1"><span class="lt-n mono">${String(i + 1).padStart(2, "0")}</span><span class="lt-name">${esc(d.name)}</span></button>`).join("");
    const btns = [...tabs.querySelectorAll(".land-tab")];

    const show = (i, user) => {
      const d = SK.skills[i];
      btns.forEach((b, n) => { const on = n === i; b.classList.toggle("active", on); b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      panel.setAttribute("aria-labelledby", "lt-" + d.id);
      let k = 0;
      panel.innerHTML = `<header class="lp-head"><h3>${esc(d.name)}</h3><p>${esc(d.blurb)}</p></header>` + d.groups.map((g) => `
        <div class="lp-group"><p class="lp-label mono">${esc(g.label)}</p>
        <ul class="lp-chips">${g.items.map((t) => `<li style="--k:${k++}">${esc(t)}</li>`).join("")}</ul></div>`).join("");
      if (user) SK.track && SK.track("skill_domain", d.id, true);
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => show(i, true));
      b.addEventListener("keydown", (e) => {
        const horiz = matchMedia("(max-width:900px)").matches;
        const next = horiz ? "ArrowRight" : "ArrowDown", prev = horiz ? "ArrowLeft" : "ArrowUp";
        let to = null;
        if (e.key === next) to = (i + 1) % btns.length; else if (e.key === prev) to = (i + btns.length - 1) % btns.length;
        else if (e.key === "Home") to = 0; else if (e.key === "End") to = btns.length - 1;
        if (to !== null) { e.preventDefault(); btns[to].focus(); show(to, true); }
      });
    });
    show(0, false);
  }

  /* ---------- observability cards ---------- */
  const obs = document.getElementById("obs-grid");
  if (obs && SK.observability) {
    const lines = [
      `<svg viewBox="0 0 240 64" aria-hidden="true"><path class="obs-line" d="M0 50 L30 44 L60 48 L90 30 L120 36 L150 18 L180 26 L210 10 L240 14"/></svg>`,
      `<svg viewBox="0 0 240 64" aria-hidden="true"><path class="obs-line b" d="M0 40 C20 10, 40 10, 60 36 S100 62, 120 30 S160 6, 180 34 S220 56, 240 22"/></svg>`,
      `<svg viewBox="0 0 240 64" aria-hidden="true"><path class="obs-line c" d="M0 56 H40 V40 H80 V48 H110 V20 H150 V32 H190 V8 H240"/></svg>`
    ];
    obs.innerHTML = SK.observability.map((o, i) => `
      <article class="obs-card reveal"><p class="mono">${esc(o.tag)}</p><h3>${esc(o.name)}</h3><p>${esc(o.text)}</p>${lines[i % 3]}</article>`).join("");
    obs.querySelectorAll(".reveal").forEach((c) => {
      SK.observeReveal && SK.observeReveal(c);
      new IntersectionObserver(([e], io) => { if (e.isIntersecting) { c.classList.add("in"); io.disconnect(); } }, { threshold: .3 }).observe(c);
    });
  }
})();
