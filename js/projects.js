/* ============================================================
   Projects — cards with original SVG/CSS visuals (no screenshots
   are invented), plus an accessible case-study modal.
   ============================================================ */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const grid = document.getElementById("project-grid");
  if (!grid || !SK.projects) return;

  /* ---------- six conceptual visuals, each its own identity ---------- */
  const node = (x, y, w, t, cls = "") => `<g><rect class="v-node ${cls}" x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="12"/><text class="v-text" x="${x}" y="${y + 3}" text-anchor="middle">${t}</text></g>`;
  const VIS = {
    // multi-agent orchestration + cloud state
    agents: () => `<svg viewBox="0 0 400 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <path class="v-flow" d="M200 62 L90 112"/><path class="v-flow v-v" d="M200 62 L200 112"/><path class="v-flow" d="M200 62 L310 112"/>
      <path class="v-flow v-r" d="M90 130 L200 168"/><path class="v-flow v-r" d="M200 130 L200 168"/><path class="v-flow v-r" d="M310 130 L200 168"/>
      ${node(200, 50, 120, "ORCHESTRATOR")}${node(90, 120, 96, "AGENT · SLOT")}${node(200, 120, 96, "AGENT · BOOK")}${node(310, 120, 96, "AGENT · TOOLS")}
      <g transform="translate(200 172)"><ellipse class="v-stroke" rx="30" ry="8" cy="-8"/><path class="v-stroke" d="M-30 -8 v14 a30 8 0 0 0 60 0 v-14"/><text class="v-dim" y="22" text-anchor="middle">DYNAMODB · STATE</text></g>
      <rect class="v-stroke" x="14" y="14" width="372" height="172" rx="14" stroke-dasharray="2 6"/><text class="v-dim" x="28" y="32">AWS · BEDROCK AGENTCORE RUNTIME</text></svg>`,
    // forensic evidence fusion (security flavour)
    forensics: () => {
      const lanes = ["VISION", "AUDIO", "LIP-SYNC", "METADATA", "PROVENANCE"];
      const y = (i) => 34 + i * 33;
      return `<svg viewBox="0 0 400 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      ${lanes.map((l, i) => `<text class="v-dim" x="18" y="${y(i) + 3}">${l}</text><path class="v-stroke" d="M96 ${y(i)} H196"/><path class="v-flow ${i % 2 ? "v-v" : ""}" d="M96 ${y(i)} C 170 ${y(i)}, 190 100, 244 100"/>`).join("")}
      <path class="v-wave" d="M98 ${y(1)} q6 -9 12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>
      <rect class="v-node" x="244" y="82" width="62" height="36" rx="8"/><text class="v-text" x="275" y="104" text-anchor="middle">FUSION</text>
      <path class="v-flow v-r" d="M306 100 H338"/>
      <g transform="translate(362 100)"><circle class="v-stroke" r="26"/><path class="v-stroke" d="M-26 0 A26 26 0 0 1 26 0" stroke="var(--rose)"/><line x1="0" y1="0" x2="14" y2="-16" stroke="var(--rose)" stroke-width="1.5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="-50 0 0;40 0 0;-20 0 0;30 0 0" dur="6s" repeatCount="indefinite"/></line><text class="v-dim" y="22" text-anchor="middle">RISK</text></g>
      <rect class="v-pulse" x="96" y="16" width="100" height="1.5" style="animation:scan 4s ease-in-out infinite alternate;transform-box:fill-box;--s:1" /></svg>`;
    },
    // agent loop with governance gate
    runtime: () => `<svg viewBox="0 0 400 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <ellipse class="v-stroke" cx="200" cy="100" rx="130" ry="68"/>
      <g class="v-orbit"><circle class="v-pulse" cx="330" cy="100" r="4"/></g>
      ${node(200, 32, 70, "LLM")}${node(330, 100, 84, "RISK GATE", "")}${node(200, 168, 90, "HUMAN OK")}${node(70, 100, 70, "TOOLS")}
      <path class="v-flow" d="M235 36 Q300 40 316 80"/><path class="v-flow v-r" d="M326 114 Q300 160 250 166"/><path class="v-flow v-v" d="M155 166 Q90 160 76 116"/><path class="v-flow" d="M80 86 Q110 40 165 34"/>
      <text class="v-dim" x="200" y="96" text-anchor="middle">PLAN → CHECK</text><text class="v-dim" x="200" y="110" text-anchor="middle">APPROVE → ACT</text></svg>`,
    // durable cloud workflow
    azure: () => `<svg viewBox="0 0 400 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      ${["INGEST", "KNOWLEDGE", "REASON", "ACTION"].map((t, i) => node(56 + i * 96, 100, 84, t)).join("")}
      ${[0, 1, 2].map((i) => `<path class="v-flow ${i === 1 ? "v-v" : ""}" d="M${100 + i * 96} 100 H${108 + i * 96}"/>`).join("")}
      <path class="v-flow v-r" d="M56 88 C 56 30, 344 30, 344 88"/>
      <text class="v-dim" x="200" y="38" text-anchor="middle">DURABLE ORCHESTRATION</text>
      <rect class="v-stroke" x="30" y="140" width="340" height="34" rx="8" stroke-dasharray="3 5"/><text class="v-dim" x="200" y="161" text-anchor="middle">CONTAINER APPS · BLOB STORAGE</text></svg>`,
    // offline voice
    voice: () => `<svg viewBox="0 0 400 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect class="v-stroke" x="20" y="22" width="360" height="156" rx="16" stroke-dasharray="3 6"/><text class="v-dim" x="34" y="40">LOCAL DEVICE · NOTHING LEAVES</text>
      <path class="v-wave" d="M36 100 q8 -26 16 0 t16 0 t16 0 t16 0"><animate attributeName="d" dur="2.4s" repeatCount="indefinite" values="M36 100 q8 -26 16 0 t16 0 t16 0 t16 0;M36 100 q8 -12 16 0 t16 0 t16 0 t16 0;M36 100 q8 -26 16 0 t16 0 t16 0 t16 0"/></path>
      ${node(190, 100, 84, "LLAMA 3.2")}<path class="v-flow" d="M104 100 H148"/><path class="v-flow v-r" d="M232 100 H276"/>
      <path class="v-wave" stroke="var(--rose)" d="M280 100 q8 -14 16 0 t16 0 t16 0 t16 0"/><text class="v-dim" x="190" y="140" text-anchor="middle">OLLAMA</text></svg>`,
    // detection
    vision: () => `<svg viewBox="0 0 400 200" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <g stroke="var(--line)" stroke-width="1">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50} 0 V200"/>`).join("")}${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${i * 50} H400"/>`).join("")}</g>
      <rect class="v-box" x="52" y="52" width="104" height="96"/><text class="v-dim" x="56" y="46" fill="var(--amber)">OBJECT · 0.9x</text>
      <rect class="v-box" x="214" y="34" width="70" height="60" style="animation-delay:-1s"/><rect class="v-box" x="262" y="106" width="96" height="62" style="animation-delay:-2s"/>
      <rect class="v-scan" x="0" y="14" width="400" height="2" fill="var(--cyan)" opacity=".6"/></svg>`
  };

  /* ---------- cards ---------- */
  const html = SK.projects.map((p) => `
    <button class="p-card reveal" type="button" data-id="${esc(p.id)}" aria-haspopup="dialog" aria-label="Open case study: ${esc(p.title)}">
      <div class="p-viz">${VIS[p.visual] ? VIS[p.visual]() : ""}</div>
      <div class="p-body">
        <div class="p-top mono"><span>${esc(p.num)} · ${esc(p.kicker)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.blurb)}</p>
        <div class="p-open mono"><span>OPEN CASE STUDY</span><span aria-hidden="true">↗</span></div>
      </div>
    </button>`).join("") + ``;
  const defs = `<svg class="v-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    ${[["c", "var(--cyan)"], ["r", "var(--rose)"], ["v", "var(--violet)"]].map(([k, col]) => `<marker id="arw-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1 L9 5 L1 9 z" fill="${col}"/></marker>`).join("")}
  </defs></svg>`;
  grid.innerHTML = defs + html;
  grid.querySelectorAll(".reveal").forEach((el) => SK.observeReveal && SK.observeReveal(el));

  // gentle 3-D tilt on fine pointers
  if (fine && !reduced) {
    grid.addEventListener("pointermove", (e) => {
      const c = e.target.closest(".p-card"); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * 5).toFixed(2) + "deg");
      c.style.setProperty("--rx", ((.5 - (e.clientY - r.top) / r.height) * 4).toFixed(2) + "deg");
    });
    grid.addEventListener("pointerout", (e) => { const c = e.target.closest(".p-card"); if (c) { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); } });
  }

  /* ---------- modal ---------- */
  const modal = document.getElementById("modal"), body = document.getElementById("modal-body");
  const panel = modal.querySelector(".modal-panel");
  let opener = null;

  function open(id, from) {
    const p = SK.projects.find((x) => x.id === id); if (!p) return;
    opener = from;
    body.innerHTML = `
      <p class="m-kicker mono">${esc(p.num)} · ${esc(p.kicker)}</p>
      <h2 id="modal-title">${esc(p.title)}</h2>
      <p class="m-sub">${esc(p.sub)}</p>
      <div class="m-flow" aria-label="Flow">${p.flow.map((f, i) => `${i ? "<i aria-hidden='true'>→</i>" : ""}<span>${esc(f)}</span>`).join("")}</div>
      <div class="m-grid">
        <div><h4>Problem</h4><p>${esc(p.problem)}</p></div>
        <div><h4>Approach</h4><p>${esc(p.approach)}</p></div>
        <div class="m-wide"><h4>Architecture</h4><p>${esc(p.architecture)}</p></div>
        <div class="m-wide"><h4>Technology</h4><ul class="chips">${p.tech.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
        <div><h4>Outcome</h4><p>${esc(p.outcome)}</p></div>
        <div><h4>What it taught me</h4><p>${esc(p.lesson)}</p></div>
      </div>
      ${p.link ? `<div class="m-actions"><a class="btn btn-solid" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer" data-track="github_click:${esc(p.id)}"><span>View on GitHub</span><b aria-hidden="true">↗</b></a></div>` : ""}`;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    panel.scrollTop = 0;
    panel.focus();
    SK.track && SK.track("project_open", id);
  }
  function close() {
    modal.hidden = true; document.body.style.overflow = "";
    if (opener && document.contains(opener)) opener.focus();
  }
  grid.addEventListener("click", (e) => { const c = e.target.closest(".p-card"); if (c) open(c.dataset.id, c); });
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") { close(); return; }
    if (e.key === "Tab") { // focus trap
      const f = [...panel.querySelectorAll("a[href],button:not([disabled])")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
