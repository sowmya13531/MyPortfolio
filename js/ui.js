/* ============================================================
   UI shell — loader, name reveal, header, nav, progress, reveals,
   timeline, section tracking, privacy dialog.
   ============================================================ */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) document.body.classList.add("reduce-motion");

  /* ---- split the name into characters for the cinematic reveal ---- */
  let idx = 0;
  ["name-first", "name-last"].forEach((id) => {
    const el = document.getElementById(id); if (!el) return;
    const txt = el.textContent; el.textContent = "";
    [...txt].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "name-char"; s.style.setProperty("--i", idx++); s.textContent = ch; el.appendChild(s);
    });
  });

  /* ---- loader: short on purpose (≤ ~1.3 s), never blocks on slow assets ---- */
  const loader = document.getElementById("loader");
  let loaderDone = false;
  const t0 = performance.now();
  function finishLoader() {
    if (loaderDone) return; loaderDone = true;
    document.body.classList.remove("is-loading");
    if (loader) { loader.classList.add("done"); setTimeout(() => loader.remove(), 900); }
  }
  const minWait = reduced ? 0 : 900;
  const ready = () => setTimeout(finishLoader, Math.max(0, minWait - (performance.now() - t0)));
  if (document.readyState === "complete") ready(); else addEventListener("load", ready, { once: true });
  setTimeout(finishLoader, 2200); // hard ceiling

  /* ---- header, progress ---- */
  const header = $("#site-header"), bar = $("#progress");
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      header.classList.toggle("scrolled", y > 24);
      updateTimeline();
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });

  /* ---- side menu (half-page drawer) ---- */
  const toggle = $("#menu-toggle"), menu = $("#mobile-menu"), scrim = $("#menu-scrim"), closeBtn = $("#menu-close");
  let menuTimer = 0;
  function setMenu(open) {
    clearTimeout(menuTimer);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      menu.hidden = false; scrim.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { menu.classList.add("open"); scrim.classList.add("open"); }));
      document.documentElement.classList.add("menu-open");
      setTimeout(() => closeBtn && closeBtn.focus({ preventScroll: true }), 120);
    } else {
      menu.classList.remove("open"); scrim.classList.remove("open");
      document.documentElement.classList.remove("menu-open");
      menuTimer = setTimeout(() => { menu.hidden = true; scrim.hidden = true; }, 520);
    }
  }
  menu.hidden = true; scrim.hidden = true;
  toggle.addEventListener("click", () => setMenu(menu.hidden || !menu.classList.contains("open")));
  closeBtn.addEventListener("click", () => { setMenu(false); toggle.focus(); });
  scrim.addEventListener("click", () => setMenu(false));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); toggle.focus(); } });
  addEventListener("resize", () => { if (innerWidth > 1280) setMenu(false); });

  /* ---- reveal on scroll ---- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el, i) => {
    // light stagger for siblings in grids
    const sib = el.parentElement && el.parentElement.querySelectorAll(":scope > .reveal");
    if (sib && sib.length > 1 && !el.closest(".hero")) el.style.setProperty("--d", ([...sib].indexOf(el) * .08).toFixed(2) + "s");
    revealIO.observe(el);
  });
  SK.observeReveal = (el) => revealIO.observe(el);

  /* ---- section tracking + active nav link ---- */
  const links = new Map($$(".nav-links a").map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const name = e.target.dataset.section;
      if (name) SK.track && SK.track("section_view", name, true);
      links.forEach((a) => a.classList.remove("active"));
      const a = links.get(e.target.id); if (a) a.classList.add("active");
    });
  }, { threshold: .35 });
  $$("[data-section]").forEach((s) => sectionIO.observe(s));

  /* ---- timeline: rail fill + expandable cards ---- */
  const tl = $("#timeline"), fill = $("#tl-fill");
  function updateTimeline() {
    if (!tl || !fill) return;
    const r = tl.getBoundingClientRect();
    const p = (innerHeight * .6 - r.top) / r.height;
    tl.style.setProperty("--fill", Math.max(0, Math.min(1, p)).toFixed(3));
    fill.style.transform = `scaleY(${Math.max(0, Math.min(1, p)).toFixed(3)})`;
  }
  $$(".tl-more").forEach((b) => {
    const extra = b.nextElementSibling;
    b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      extra.hidden = open;
      b.querySelector("span").textContent = open ? "+" : "–";
    });
  });

  onScroll();

  /* ---- back to top ---- */
  const topBtn = $("#to-top");
  if (topBtn) {
    topBtn.hidden = false;
    const reduceM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onScroll = () => topBtn.classList.toggle("show", scrollY > 700);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    topBtn.addEventListener("click", () => { scrollTo({ top: 0, behavior: reduceM ? "auto" : "smooth" }); });
  }
})();
