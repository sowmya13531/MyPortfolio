/* ============================================================
   Motion layer — career-evolution timeline, live tenure, count-ups, role morph,
   heading word-reveal, 3D card tilt, technology ticker.
   Pure vanilla JS, rAF-light, honours prefers-reduced-motion, no dependencies.
   ============================================================ */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  /* ---- date helpers (month precision: "YYYY-MM") ---- */
  const ym = (s) => { const [y, m] = s.split("-").map(Number); return y * 12 + (m - 1); };
  const nowYM = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  function long(n) {
    if (n < 1) return "less than a month";
    const y = Math.floor(n / 12), m = n % 12;
    return [y ? plural(y, "year") : "", m ? plural(m, "month") : ""].filter(Boolean).join(" ");
  }
  const monthsSince = (start) => Math.max(0, nowYM() - ym(start));

  /* ---- live tenure + fixed spans ---- */
  $$("[data-tenure]").forEach((el) => {
    const n = monthsSince(el.dataset.tenure);
    el.dataset.n = n;
    el.textContent = el.dataset.unit === "long" ? long(n) : String(n);
  });
  $$("[data-span]").forEach((el) => {
    const [a, b] = el.dataset.span.split("|"); el.textContent = long(ym(b) - ym(a));
  });
  const since = $("#hero-since");
  if (since) { const [y, m] = since.dataset.since.split("-").map(Number); since.textContent = "SINCE " + MONTHS[m - 1] + " " + y; }

  /* ---- count-up on first view ---- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return; countIO.unobserve(e.target);
      const el = e.target, to = Number(el.dataset.n || el.dataset.count);
      if (reduced || !Number.isFinite(to)) { el.textContent = to + (el.dataset.suffix || ""); return; }
      const t0 = performance.now(), dur = 1400;
      (function step(t) {
        const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + (p < 1 ? "" : (el.dataset.suffix || "")); if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$(".signal-row b").forEach((b) => { if (b.dataset.count || b.dataset.tenure) { if (!reduced) b.textContent = "0"; countIO.observe(b); } });

  const evo = $("#evo");
  if (evo) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { evo.classList.add("lit"); io.disconnect(); } }), { threshold: 0.35 });
    io.observe(evo);
  }

  /* ---- hero role morph: AI/ML Intern → Associate AI Engineer (scramble, once) ---- */
  const role = $("#role-morph"), oldRole = $("#role-old");
  function morph() {
    if (!role || reduced) return;
    const from = role.dataset.from, to = role.dataset.to, glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>";
    role.setAttribute("aria-label", to);
    const total = 44; let f = 0;
    oldRole && oldRole.classList.add("show");
    (function tick() {
      const p = f / total, out = [];
      for (let i = 0; i < to.length; i++) {
        const settle = i / to.length * 0.7 + 0.15;
        out.push(p >= settle ? to[i] : (to[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0]));
      }
      role.textContent = p < 0.12 && from ? from : out.join("");
      if (f++ < total) setTimeout(tick, 32); else { role.textContent = to; oldRole && oldRole.classList.add("struck"); }
    })();
  }
  role && role.dataset.from && (role.textContent = role.dataset.from);
  const startMorph = () => setTimeout(morph, 900);
  if (document.body.classList.contains("is-loading")) {
    const mo = new MutationObserver(() => { if (!document.body.classList.contains("is-loading")) { mo.disconnect(); startMorph(); } });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  } else startMorph();
  if (reduced && role) { role.textContent = role.dataset.to; oldRole && oldRole.classList.add("show", "struck"); }

  /* ---- word-by-word heading reveal ---- */
  $$(".section-head h2").forEach((h) => {
    if (reduced) return;
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--wi", i++); s.textContent = w; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(h); h.classList.add("split");
  });
  const hIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("words-in"); hIO.unobserve(e.target); } }), { threshold: 0.4 });
  $$(".section-head h2.split").forEach((h) => hIO.observe(h));

  /* ---- 3D tilt + glare on cards (fine pointers only) ---- */
  if (fine && !reduced) {
    const sel = ".tl-card, .trio-col, .evo-phase, .signal-row li, .project-card, .proj, .obs-card";
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest && e.target.closest(sel); if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg"); el.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
      el.style.setProperty("--gx", ((x + .5) * 100).toFixed(1) + "%"); el.style.setProperty("--gy", ((y + .5) * 100).toFixed(1) + "%");
      el.classList.add("tilting");
    }, { passive: true });
    document.addEventListener("pointerout", (e) => {
      const el = e.target.closest && e.target.closest(sel); if (!el || el.contains(e.relatedTarget)) return;
      el.classList.remove("tilting"); el.style.removeProperty("--rx"); el.style.removeProperty("--ry");
    }, { passive: true });
  }

  /* ---- technology ticker (factual list: from the skills data) ---- */
  const tick = $("#ticker");
  if (tick) {
    const items = ["Agentic AI", "AI Security", "Machine Learning", "Deep Learning", "NLP", "Generative AI", "Full-Stack", "Production-grade", "Enterprise-ready", "Always learning", "Strands Agents SDK", "Amazon Bedrock", "Bedrock AgentCore", "Azure AI", "RAG", "FastAPI", "MCP", "Microsoft Foundry Toolbox", "Guardrails", "Human-in-the-loop", "Dynatrace", "Grafana", "Datadog", "Computer Vision", "Multi-agent systems", "Cloud-native"];
    const html = items.map((t) => "<span>" + t + "</span>").join("<i>◆</i>");
    tick.innerHTML = html + "<i>◆</i>" + html + "<i>◆</i>";
  }

  /* ---- convergence lens: expanding panels ---- */
  const lens = $("#lens");
  if (lens) {
    const panels = $$(".lens-panel", lens);
    const mq = matchMedia("(max-width:900px)");
    const activate = (i) => {
      panels.forEach((p, n) => {
        const on = n === i; p.classList.toggle("is-active", on);
        p.querySelector(".lens-tab").setAttribute("aria-expanded", String(on));
      });
    };
    panels.forEach((p, i) => {
      const t = p.querySelector(".lens-tab");
      t.addEventListener("click", () => activate(i));
      
      t.addEventListener("keydown", (e) => {
        const k = e.key; let to = null;
        if (k === "ArrowRight" || k === "ArrowDown") to = (i + 1) % panels.length;
        else if (k === "ArrowLeft" || k === "ArrowUp") to = (i + panels.length - 1) % panels.length;
        if (to !== null) { e.preventDefault(); panels[to].querySelector(".lens-tab").focus(); activate(to); }
      });
    });
  }

  /* ---- in-view toggles for pursuit words + foundation ledger ---- */
  const pur = $("#pursuit");
  if (pur) $$(".pw", pur).forEach((w, i) => w.style.setProperty("--pi", i));
  const inIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); inIO.unobserve(e.target); } }), { threshold: 0.3 });
  [pur, $("#found")].forEach((el) => el && inIO.observe(el));
})();
