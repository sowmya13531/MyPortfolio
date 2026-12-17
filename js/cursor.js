/* ============================================================
   Cursor — glowing dot, lagging ring, particle trail, context
   states, click bursts, magnetic buttons.
   Only runs for fine pointers (mouse/trackpad) and never when
   the user prefers reduced motion. Native cursor is untouched
   everywhere else (touch, keyboard, reduced motion, JS failure).
   The RAF loop sleeps when nothing is moving.
   ============================================================ */
(() => {
  "use strict";
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;

  // Touch devices and reduced-motion users keep the native cursor, with no custom effects at all.
  if (!fine || reduced) return;

  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const label = ring && ring.querySelector("span");
  const cv = document.getElementById("cursor-trail");
  if (!dot || !ring || !cv) return;

  const ctx = cv.getContext("2d");
  let w = 0, h = 0;
  const size = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; };
  size(); addEventListener("resize", size);

  const m = { x: -100, y: -100, rx: -100, ry: -100 };
  const parts = [];
  let running = false, lastMove = 0, seen = false, drewLast = false;
  const MAX = 46;

  function spawn(x, y, n, speed, life, hue) {
    for (let i = 0; i < n && parts.length < MAX; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * (.3 + Math.random());
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: life * (.6 + Math.random() * .6), max: life, hue });
    }
  }

  function loop() {
    // ring eases toward the dot; the dot follows the pointer exactly
    m.rx += (m.x - m.rx) * .16; m.ry += (m.y - m.ry) * .16;
    dot.style.transform = `translate3d(${m.x}px,${m.y}px,0)`;
    ring.style.transform = `translate3d(${m.rx}px,${m.ry}px,0)`;

    // particle trail (canvas is only cleared/drawn while particles exist)
    if (parts.length || drewLast) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy *= .93; p.l -= 1;
        if (p.l <= 0) { parts.splice(i, 1); continue; }
        const k = p.l / p.max;
        ctx.fillStyle = `hsla(${p.hue},90%,70%,${(k * .8).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 * k + .4, 0, 6.283); ctx.fill();
      }
      drewLast = parts.length > 0;
    }
    const settled = Math.abs(m.x - m.rx) < .1 && Math.abs(m.y - m.ry) < .1;
    if (settled && !parts.length && performance.now() - lastMove > 400) { running = false; return; }
    requestAnimationFrame(loop);
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(loop); } };

  addEventListener("pointermove", (e) => {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (!seen) { seen = true; m.rx = e.clientX; m.ry = e.clientY; body.classList.add("has-cursor"); }
    m.x = e.clientX; m.y = e.clientY; lastMove = performance.now();
    if (Math.random() < .55) spawn(m.x, m.y, 1, .5, 26, 190 + Math.random() * 90);
    wake();
  }, { passive: true });

  document.addEventListener("mouseleave", () => body.classList.add("cursor-hidden"));
  document.addEventListener("mouseenter", () => body.classList.remove("cursor-hidden"));

  // context-sensitive states (event delegation, no per-element listeners)
  const set = (cls) => {
    for (const c of ["cursor-link", "cursor-crystal", "cursor-text"]) body.classList.toggle(c, c === cls);
    if (label) label.textContent = cls === "cursor-crystal" ? "ENTER" : "";
  };
  document.addEventListener("pointerover", (e) => {
    const t = e.target && e.target.closest ? e.target : e.target && e.target.parentElement;
    if (!t || !t.closest) return;
    if (t.closest("[data-cursor='crystal']")) {
      set("cursor-crystal");
      if (label) label.textContent = t.closest("#return-btn") ? "BACK" : "ENTER";
    } else if (t.closest("input,textarea")) set("cursor-text");
    else if (t.closest("a,button,summary,[data-magnetic],.c-node,.p-card,[role=tab]")) set("cursor-link");
    else set("");
  }, { passive: true });

  addEventListener("pointerdown", () => body.classList.add("cursor-down"));
  addEventListener("pointerup", () => body.classList.remove("cursor-down"));

  // small energy burst when activating interactive elements (stronger on the crystal)
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("a,button,.c-node,[role=tab],.p-card");
    if (!t) return;
    const crystal = t.closest("[data-cursor='crystal']");
    spawn(e.clientX, e.clientY, crystal ? 18 : 9, crystal ? 4 : 2.6, crystal ? 40 : 30, crystal ? 320 : 190);
    wake();
  });

  // magnetic buttons — gently pulled toward the pointer inside a small radius.
  // The element list is cached and styles are written only when an element enters/leaves its field.
  const pull = .28;
  const els = [...document.querySelectorAll("[data-magnetic]")].map((el) => ({ el, on: false }));
  let last = null, pending = false;
  document.addEventListener("pointermove", (e) => {
    last = e;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      for (const mg of els) {
        const r = mg.el.getBoundingClientRect();
        const dx = last.clientX - (r.left + r.width / 2), dy = last.clientY - (r.top + r.height / 2);
        const near = Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40;
        if (near) { mg.el.style.transform = `translate(${(dx * pull).toFixed(1)}px,${(dy * pull).toFixed(1)}px)`; mg.on = true; }
        else if (mg.on) { mg.el.style.transform = ""; mg.on = false; }
      }
    });
  }, { passive: true });
})();
