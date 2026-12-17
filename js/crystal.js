/* ============================================================
   About portal — the signature interaction.

   State machine on #about[data-state]:
     crystal  → first dimension (floating iridescent crystal)
     entering → click sequence: facet light, refraction, energy
                burst, expansion, flash                (~2.3 s)
     other    → second dimension (story chapters)
     leaving  → collapse flash, crystal re-forms          (~1.4 s)

   The crystal is rendered by hand on a 2-D canvas: a 25-face
   gem (table + 16 crown facets + 8 pavilion facets) with a
   painter's-algorithm sort, per-facet iridescent shading,
   translucent back faces, an inner counter-rotating shard and
   an orbiting particle halo. Repeatable without a page refresh.
   ============================================================ */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = () => innerWidth < 760;
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeIO = (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  const portal = document.getElementById("about");
  const cv = document.getElementById("portal-bg");
  const btn = document.getElementById("crystal-btn");
  const other = document.getElementById("other-side");
  const back = document.getElementById("return-btn");
  if (!portal || !cv || !btn) return;
  const ctx = cv.getContext("2d");

  /* ---------- geometry ---------- */
  const V = []; // vertices
  const addV = (x, y, z) => (V.push([x, y, z]), V.length - 1);
  const T = [], G = [];
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; T.push(addV(Math.cos(a) * .52, -.62, Math.sin(a) * .52)); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) * TAU / 8; G.push(addV(Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0)); }
  const APEX = addV(0, 1.55, 0);
  const F = []; // faces: vertex index lists
  F.push(T.slice());                                              // table
  for (let i = 0; i < 8; i++) {
    F.push([T[i], T[(i + 1) % 8], G[i]]);                         // crown wedge
    F.push([G[(i + 7) % 8], G[i], T[i]]);                         // crown kite
    F.push([G[i], G[(i + 1) % 8], APEX]);                         // pavilion
  }
  // inner shard (small bipyramid)
  const IV = [[0, -.55, 0], [.34, 0, 0], [0, 0, .34], [-.34, 0, 0], [0, 0, -.34], [0, .75, 0]];
  const IF = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]];

  /* ---------- state ---------- */
  let W = 0, H = 0, dpr = 1;
  let state = "crystal", visible = false, raf = 0;
  let seqStart = 0, assembleStart = -1e9;
  let yaw = 0, spin = 1, tilt = 0;
  const mouse = { x: 0, y: 0, cx: 0, cy: 0 };
  let halo = [], burst = [], bgStars = [], streaks = [];
  let center = { x: 0, y: 0, r: 120 };

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, small() ? 1 : 1.5);
    const r = portal.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const n = small() ? 60 : 130;
    bgStars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: rand(.3, 1.2), tw: rand(0, TAU), z: rand(.2, 1) }));
    streaks = Array.from({ length: small() ? 26 : 60 }, () => ({ x: Math.random() * W, y: Math.random() * H, l: rand(20, 90), v: rand(.25, .9), a: rand(.12, .45), h: Math.random() }));
    halo = Array.from({ length: small() ? 26 : 64 }, () => ({
      a: rand(0, TAU), r: rand(1.25, 2.25), y: rand(-.9, .9), s: rand(.15, .5) * (Math.random() < .5 ? -1 : 1), tw: rand(0, TAU), c: Math.random()
    }));
    measure();
  }
  function measure() {
    if (state !== "crystal" && state !== "entering") return;
    const pr = portal.getBoundingClientRect(), br = btn.getBoundingClientRect();
    if (!br.width) return;
    center = { x: br.left - pr.left + br.width / 2, y: br.top - pr.top + br.height / 2, r: br.width * .27 };
  }

  addEventListener("pointermove", (e) => {
    const pr = portal.getBoundingClientRect();
    mouse.x = clamp(((e.clientX - pr.left) - center.x) / (W * .5), -1, 1);
    mouse.y = clamp(((e.clientY - pr.top) - center.y) / (H * .5), -1, 1);
  }, { passive: true });

  /* ---------- crystal draw ---------- */
  function rotate(v, cyaw, syaw, cp, sp) {
    const x = v[0] * cyaw + v[2] * syaw, z0 = -v[0] * syaw + v[2] * cyaw;
    return [x, v[1] * cp - z0 * sp, v[1] * sp + z0 * cp];
  }
  function drawCrystal(t, k) {
    // k: { scale, alpha, wave (0..1 or -1), refract (px), glow }
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const pitch = .42 + mouse.cy * .35 + tilt, cp = Math.cos(pitch), sp = Math.sin(pitch);
    const R = center.r * k.scale, cx = center.x, cy = center.y - R * .08;
    const cam = 4.2;
    const P = V.map((v) => {
      const r = rotate(v, cyaw, syaw, cp, sp);
      const f = cam / (cam + r[2] * .55);
      return { x: cx + r[0] * R * f, y: cy + r[1] * R * f, z: r[2], r };
    });

    // internal light + ambient glow (one gradient each, cheap)
    ctx.globalCompositeOperation = "lighter";
    const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 2.3);
    const pulse = .5 + .5 * Math.sin(t * .0014);
    gl.addColorStop(0, `rgba(150,170,255,${(.30 + pulse * .12) * k.alpha * k.glow})`);
    gl.addColorStop(.35, `rgba(120,90,230,${.13 * k.alpha * k.glow})`);
    gl.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gl; ctx.fillRect(cx - R * 2.4, cy - R * 2.4, R * 4.8, R * 4.8);

    // build + sort faces far → near
    const faces = F.map((idx, fi) => {
      let nx = 0, ny = 0, nz = 0, zc = 0;
      for (const i of idx) { nz += P[i].r[2]; ny += P[i].r[1]; nx += P[i].r[0]; }
      const n = idx.length; nx /= n; ny /= n; nz /= n;
      // true normal from three points of the face
      const a = P[idx[0]].r, b = P[idx[1]].r, c = P[idx[2]].r;
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let Nx = uy * vz - uz * vy, Ny = uz * vx - ux * vz, Nz = ux * vy - uy * vx;
      const L = Math.hypot(Nx, Ny, Nz) || 1; Nx /= L; Ny /= L; Nz /= L;
      // orient outward (away from centre)
      if (Nx * nx + Ny * ny + Nz * nz < 0) { Nx = -Nx; Ny = -Ny; Nz = -Nz; }
      return { idx, fi, N: [Nx, Ny, Nz], z: nz, front: Nz < 0.02 };
    }).sort((p, q) => q.z - p.z);

    const L1 = [-.45, -.7, -.55]; // key light
    for (const pass of [0, 1, 2]) {
      // pass 0: normal. passes 1/2: chromatic refraction ghosts (only while refracting)
      if (pass && k.refract < .5) break;
      const off = pass === 0 ? 0 : (pass === 1 ? -k.refract : k.refract);
      for (const f of faces) {
        const front = f.front;
        const dl = Math.max(0, -(f.N[0] * L1[0] + f.N[1] * L1[1] + f.N[2] * L1[2]));
        // iridescence: hue drifts with normal + time; each facet differs
        let hue = 200 + 120 * (.5 + .5 * Math.sin(f.N[0] * 2.4 + f.N[1] * 1.7 + t * .0004 + f.fi * .55)) + (pass === 1 ? -40 : pass === 2 ? 60 : 0);
        // travelling facet light during activation
        let wave = 0;
        if (k.wave >= 0) wave = Math.exp(-Math.pow(((f.fi / F.length) - k.wave + 1.5) % 1 - .5 + .0, 2) * 40) ;
        const alphaBase = front ? .10 + dl * .30 : .035;
        const a = (pass ? alphaBase * .6 : alphaBase + wave * .55) * k.alpha;
        const light = 55 + dl * 25 + wave * 30;
        ctx.fillStyle = `hsla(${hue % 360},85%,${Math.min(95, light)}%,${a.toFixed(3)})`;
        ctx.beginPath();
        f.idx.forEach((i, n) => { const x = P[i].x + off, y = P[i].y; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.closePath(); ctx.fill();
        if (pass === 0) {
          ctx.strokeStyle = front ? `rgba(235,245,255,${(.28 + wave * .6) * k.alpha})` : `rgba(180,200,255,${.08 * k.alpha})`;
          ctx.lineWidth = front ? 1 : .6; ctx.stroke();
          // specular glint on bright front facets
          if (front && dl > .72) {
            ctx.fillStyle = `rgba(255,255,255,${((dl - .72) * 1.1 * k.alpha).toFixed(3)})`; ctx.fill();
          }
        }
      }
    }

    // inner shard, counter-rotating
    const c2 = Math.cos(-yaw * 1.8), s2 = Math.sin(-yaw * 1.8);
    const IP = IV.map((v) => { const r = rotate(v, c2, s2, cp, sp); return { x: cx + r[0] * R, y: cy + r[1] * R + R * .15 }; });
    ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,190,235,${.5 * k.alpha})`;
    ctx.beginPath();
    for (const f of IF) { ctx.moveTo(IP[f[0]].x, IP[f[0]].y); ctx.lineTo(IP[f[1]].x, IP[f[1]].y); ctx.lineTo(IP[f[2]].x, IP[f[2]].y); ctx.closePath(); }
    ctx.stroke();
    const ig = ctx.createRadialGradient(cx, cy + R * .12, 0, cx, cy + R * .12, R * .45);
    ig.addColorStop(0, `rgba(255,255,255,${(.55 + pulse * .2) * k.alpha})`); ig.addColorStop(1, "rgba(255,200,240,0)");
    ctx.fillStyle = ig; ctx.fillRect(cx - R * .5, cy - R * .4, R, R);

    // orbiting halo particles
    const s = t / 1000;
    for (const p of halo) {
      const a = p.a + s * p.s * (spin);
      const r = p.r * R * k.halo;
      const x = cx + Math.cos(a) * r, z = Math.sin(a);
      const y = cy + p.y * R * .85 * k.halo + z * r * .22;
      const al = (.25 + .6 * (.5 + .5 * Math.sin(s * 2 + p.tw))) * (.55 + z * .25) * k.alpha;
      ctx.fillStyle = p.c < .6 ? `rgba(200,225,255,${al})` : p.c < .85 ? `rgba(143,233,255,${al})` : `rgba(255,159,216,${al})`;
      ctx.beginPath(); ctx.arc(x, y, 1.2 + p.c * 1.4, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- backgrounds ---------- */
  function bgCool(t) {
    const s = t / 1000;
    for (const st of bgStars) {
      const a = (.3 + .6 * (.5 + .5 * Math.sin(s * 1.2 + st.tw))) * st.z;
      ctx.fillStyle = `rgba(215,230,255,${a})`;
      ctx.fillRect(st.x + mouse.x * 8 * st.z, st.y + mouse.y * 6 * st.z, st.r, st.r);
    }
  }
  function bgWarm(t, dt) {
    // second dimension: slow horizontal light streaks in violet/rose
    ctx.globalCompositeOperation = "lighter";
    for (const s of streaks) {
      s.x += s.v * (dt / 16); if (s.x - s.l > W) { s.x = -s.l; s.y = Math.random() * H; }
      const g = ctx.createLinearGradient(s.x - s.l, s.y, s.x, s.y);
      const col = s.h < .5 ? "255,159,216" : s.h < .8 ? "169,148,255" : "143,233,255";
      g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${s.a})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s.x - s.l, s.y); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- energy burst particles (activation / re-form) ---------- */
  function spawnBurst(n, inward) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), sp = rand(2.5, 9) * (small() ? .7 : 1);
      const d = inward ? rand(W * .25, W * .6) : 0;
      burst.push({ x: center.x + (inward ? Math.cos(a) * d : 0), y: center.y + (inward ? Math.sin(a) * d : 0), a, sp, life: rand(40, 90), max: 90, inward, h: Math.random() });
    }
  }
  function drawBurst() {
    ctx.globalCompositeOperation = "lighter";
    for (let i = burst.length - 1; i >= 0; i--) {
      const b = burst[i];
      if (b.inward) {
        const dx = center.x - b.x, dy = center.y - b.y; b.x += dx * .07; b.y += dy * .07;
        if (Math.hypot(dx, dy) < 8) b.life = 0;
      } else { b.x += Math.cos(b.a) * b.sp; b.y += Math.sin(b.a) * b.sp; b.sp *= .985; }
      b.life--;
      if (b.life <= 0) { burst.splice(i, 1); continue; }
      const al = clamp(b.life / 40);
      ctx.fillStyle = b.h < .5 ? `rgba(143,233,255,${al})` : b.h < .8 ? `rgba(200,170,255,${al})` : `rgba(255,170,220,${al})`;
      ctx.beginPath(); ctx.arc(b.x, b.y, 1.4 + b.h * 1.8, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- main loop ---------- */
  let last = 0;
  function frame(t) {
    raf = 0;
    if (!visible && !reduced) return;
    const dt = Math.min(t - last || 16, 50); last = t;
    mouse.cx += (mouse.x - mouse.cx) * .06; mouse.cy += (mouse.y - mouse.cy) * .06;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (state === "other" || state === "leaving") {
      bgWarm(t, dt);
      if (state === "leaving") drawLeaving(t);
    } else {
      bgCool(t);
      let k = { scale: 1, alpha: 1, wave: -1, refract: 0, glow: 1, halo: 1 };
      yaw += dt * .00045 * spin + mouse.cx * .004;
      if (state === "crystal") {
        // re-forming after return: scale up + particles converge
        const u = (t - assembleStart) / 1300;
        if (u < 1) { k.scale = .15 + .85 * ease(u); k.alpha = ease(u * 1.4); k.halo = .4 + .6 * ease(u); }
        const bob = reduced ? 0 : Math.sin(t * .0011) * 6;
        ctx.save(); ctx.translate(0, bob);
        drawCrystal(t, k); ctx.restore();
      } else if (state === "entering") {
        const p = (t - seqStart) / 2300; // 0..1
        // 0–.25 react (wave + spin-up + pulse) | .15–.6 refract | .5–.9 expand
        k.wave = p < .6 ? (p / .3) % 1 : -1;
        spin = 1 + 14 * ease(p / .6);
        tilt = Math.sin(p * 18) * .05 * (1 - p);
        k.refract = Math.max(0, Math.sin(clamp((p - .1) / .55) * Math.PI)) * 9 * center.r / 120;
        k.glow = 1 + 1.6 * ease(p / .5);
        const grow = easeIO((p - .45) / .45);
        k.scale = (1 + .08 * Math.sin(p * 30) * (1 - p)) * (1 + grow * Math.max(W, H) / center.r * .85);
        k.halo = 1 + 2.5 * ease(p / .5);
        k.alpha = 1 - clamp((p - .8) / .2) * .6;
        drawCrystal(t, k);
        drawBurst();
      }
      if (state === "crystal") drawBurst();
    }
    if (state !== "other") spin += (1 - spin) * (state === "entering" ? 0 : .04);
    if (!reduced) raf = requestAnimationFrame(frame);
  }
  function drawLeaving(t) {
    // faint collapsing ring while we cross back
    const u = clamp((t - seqStart) / 1400);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(143,233,255,${(1 - u) * .5})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, (1 - ease(u)) * Math.max(W, H) * .6, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    drawBurst();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { threshold: 0 }).observe(portal);
  addEventListener("resize", () => { resize(); if (reduced) { kick(); } });

  /* ---------- state transitions ---------- */
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };
  const setState = (s) => { state = s; portal.dataset.state = s; };

  function enter() {
    if (state !== "crystal") return;
    SK.track && SK.track("crystal_enter", null, false);
    measure();
    if (reduced) { goOther(); return; }
    setState("entering");
    seqStart = performance.now();
    spawnBurst(small() ? 40 : 90, false);
    later(() => spawnBurst(small() ? 30 : 70, false), 500);
    later(() => portal.classList.add("flashing"), 1500);
    later(goOther, 2150);
    later(() => portal.classList.remove("flashing"), 2900);
    kick();
  }

  function goOther() {
    setState("other");
    spin = 1; tilt = 0; burst.length = 0;
    other.setAttribute("aria-hidden", "false");
    buildChapters();
    selectChapter(0, true);
    // keep the portal in view, then focus the new content for keyboard / screen reader users
    const top = portal.getBoundingClientRect().top + scrollY - (innerWidth < 760 ? 0 : 0);
    if (Math.abs(portal.getBoundingClientRect().top) > 4) scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    const q = other.querySelector(".other-quote");
    if (q) { q.setAttribute("tabindex", "-1"); q.focus({ preventScroll: true }); }
    kick();
  }

  function leave() {
    if (state !== "other") return;
    SK.track && SK.track("crystal_return", null, false);
    if (reduced) { finishLeave(); return; }
    setState("leaving");
    seqStart = performance.now();
    portal.classList.add("flashing");
    later(finishLeave, 800);
    later(() => portal.classList.remove("flashing"), 1500);
    kick();
  }
  function finishLeave() {
    other.setAttribute("aria-hidden", "true");
    setState("crystal");
    resize();
    assembleStart = performance.now();
    burst.length = 0;
    if (!reduced) spawnBurst(small() ? 40 : 90, true);
    scrollTo({ top: portal.getBoundingClientRect().top + scrollY, behavior: reduced ? "auto" : "smooth" });
    btn.focus({ preventScroll: true });
    kick();
  }

  btn.addEventListener("click", enter);
  back && back.addEventListener("click", leave);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state === "other" && !document.querySelector("#modal:not([hidden])")) { /* intentionally no-op: Escape should not yank the user out of reading */ } });

  /* ---------- chapters (constellation navigation) ---------- */
  const navEl = document.getElementById("chapter-nav");
  const panel = document.getElementById("chapter-panel");
  const prog = document.getElementById("cn-progress");
  let built = false, current = 0;
  const POS = [30, 140, 250, 380];

  function buildChapters() {
    if (built || !SK.chapters) return;
    built = true;
    SK.chapters.forEach((c, i) => {
      const li = document.createElement("li");
      li.style.top = (POS[i] / 420 * 100) + "%";
      li.innerHTML = `<button type="button" role="tab" id="tab-${c.id}" aria-controls="chapter-panel" aria-selected="false" tabindex="-1" data-cursor="x"><span class="cn-star" aria-hidden="true"></span><span class="cn-label">${c.index} · ${c.label}</span></button>`;
      const b = li.firstElementChild;
      b.addEventListener("click", () => { selectChapter(i); SK.track && SK.track("about_chapter", c.id, true); });
      b.addEventListener("keydown", (e) => {
        const n = SK.chapters.length; let to = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") to = (i + 1) % n;
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") to = (i + n - 1) % n;
        else if (e.key === "Home") to = 0; else if (e.key === "End") to = n - 1;
        if (to !== null) { e.preventDefault(); selectChapter(to); navEl.children[to].firstElementChild.focus(); }
      });
      navEl.appendChild(li);
    });
    if (prog) prog.style.strokeDasharray = 350;
  }
  function selectChapter(i, silent) {
    const c = SK.chapters[i]; if (!c) return;
    current = i;
    [...navEl.children].forEach((li, n) => {
      const b = li.firstElementChild;
      b.setAttribute("aria-selected", n === i ? "true" : "false");
      b.tabIndex = n === i ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", "tab-" + c.id);
    panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
    const esc = (v) => String(v).replace(/[&<>"']/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[x]));
    const lists = (c.lists || []).map((l) => `<div class="ch-list${l.label ? "" : " plain"}">${l.label ? `<p class="ch-list-h mono">${esc(l.label)}</p>` : ""}<ul>${l.items.map(([h, d]) => `<li><b>${esc(h)}</b>${d ? `<span> — ${esc(d)}</span>` : ""}</li>`).join("")}</ul></div>`).join("");
    const closing = c.closing ? `<div class="ch-close"><p class="ch-list-h mono">${esc(c.closing.label)}</p><p class="serif">${esc(c.closing.text)}</p></div>` : "";
    panel.innerHTML = `<p class="ch-index mono">CHAPTER ${esc(c.index)} — ${esc(c.label.toUpperCase())}</p><h3>${esc(c.title)}</h3>${c.body.map((t) => `<p>${esc(t)}</p>`).join("")}${lists}${closing}`;
    if (prog) prog.style.setProperty("--off", String(350 - (i / (SK.chapters.length - 1)) * 350));
  }

  resize();
  // first static frame (also the only frame when reduced motion is on)
  requestAnimationFrame((t) => { last = t; kick(); });
  SK.portal = { enter, leave, get state() { return state; } };
})();
