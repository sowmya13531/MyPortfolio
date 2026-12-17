/* ============================================================
   Cosmos — (1) site-wide star/nebula background, (2) hero scene:
   a 3-D particle field plus an interactive AI "core" (nested
   polyhedra + orbiting constellation nodes with travelling signals).
   Pure Canvas 2D with a hand-rolled perspective projection — no
   libraries, no WebGL, nothing to license or pay for.
   ============================================================ */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = () => innerWidth < 760;
  const DPR = () => Math.min(devicePixelRatio || 1, small() ? 1 : 1.5);
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);

  // shared pointer (normalised -1..1) used by hero + keywords
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  SK.pointer = pointer;
  addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  /* ---------------- site-wide background ---------------- */
  (function background() {
    const cv = document.getElementById("cosmos");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    let w = 0, h = 0, dpr = 1, stars = [], nebula = null;
    const COLORS = ["234,241,255", "143,233,255", "169,148,255", "255,255,255"];

    function build() {
      dpr = DPR(); w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      const n = small() ? 70 : 170;
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h * 1.4,
        z: rand(.2, 1), r: rand(.3, 1.25), c: COLORS[(Math.random() * COLORS.length) | 0],
        tw: rand(0, TAU), ts: rand(.4, 1.4)
      }));
      // nebula is painted once into an offscreen canvas at quarter size (cheap, soft)
      const nw = Math.ceil(w / 4), nh = Math.ceil(h / 4);
      nebula = document.createElement("canvas"); nebula.width = nw; nebula.height = nh;
      const n2 = nebula.getContext("2d");
      const blob = (x, y, r, col) => {
        const g = n2.createRadialGradient(x * nw, y * nh, 0, x * nw, y * nh, r * nw);
        g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
        n2.fillStyle = g; n2.fillRect(0, 0, nw, nh);
      };
      blob(.15, .2, .55, "rgba(60,80,200,.20)");
      blob(.85, .35, .5, "rgba(120,70,200,.16)");
      blob(.5, .95, .6, "rgba(30,110,170,.14)");
      blob(.7, .05, .3, "rgba(255,120,200,.06)");
    }

    let scrollY = 0, last = 0, running = true;
    addEventListener("scroll", () => { scrollY = scrollY = window.scrollY; }, { passive: true });

    function frame(t) {
      if (!running) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(nebula, 0, -scrollY * .03 % 40, w, h * 1.05);
      const s = t / 1000;
      for (const st of stars) {
        const y = ((st.y - scrollY * st.z * .35) % (h * 1.4) + h * 1.4) % (h * 1.4) - h * .2;
        const x = st.x + pointer.x * 12 * st.z;
        const a = (.35 + .65 * (.5 + .5 * Math.sin(s * st.ts + st.tw))) * (.35 + st.z * .65);
        ctx.fillStyle = `rgba(${st.c},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, y + pointer.y * 8 * st.z, st.r, 0, TAU); ctx.fill();
      }
      if (!reduced) requestAnimationFrame(frame);
    }
    build();
    let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (reduced) frame(0); }, 150); });
    document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running && !reduced) requestAnimationFrame(frame); });
    frame(0);
  })();

  /* ---------------- hero scene ---------------- */
  (function hero() {
    const cv = document.getElementById("hero-canvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    let w = 0, h = 0, dpr = 1, cx = 0, cy = 0, R = 0;
    let particles = [], verts = [], edges = [], inner = [], innerEdges = [], nodes = [], signals = [];
    let yaw = 0, pitch = .35, visible = true;

    // icosahedron
    const phi = (1 + Math.sqrt(5)) / 2;
    const ico = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]]
      .map(v => { const l = Math.hypot(...v); return v.map(c => c / l); });
    const icoEdges = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
      const d = Math.hypot(ico[i][0] - ico[j][0], ico[i][1] - ico[j][1], ico[i][2] - ico[j][2]);
      if (d < 1.2) icoEdges.push([i, j]);
    }
    const oct = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const octEdges = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]];

    function build() {
      dpr = DPR();
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cx = w / 2; cy = h * .47; R = Math.min(w, h) * (small() ? .3 : .33);
      const pn = small() ? 140 : 360;
      particles = Array.from({ length: pn }, () => newParticle(true));
      const nn = small() ? 16 : 30;
      nodes = Array.from({ length: nn }, (_, i) => {
        // distribute on a few shells (Fibonacci sphere) so the constellation reads as 3-D
        const k = i + .5, a = Math.acos(1 - 2 * k / nn), b = Math.PI * (1 + Math.sqrt(5)) * k;
        const sh = 1.25 + (i % 3) * .28;
        return { p: [Math.sin(a) * Math.cos(b) * sh, Math.cos(a) * sh, Math.sin(a) * Math.sin(b) * sh], tw: rand(0, TAU) };
      });
      signals = Array.from({ length: small() ? 3 : 6 }, () => newSignal());
    }
    function newParticle(init) {
      return { x: rand(-1, 1), y: rand(-1, 1), z: init ? rand(.05, 1) : 1, s: rand(.0015, .006), hue: Math.random() };
    }
    function newSignal() {
      return { e: (Math.random() * icoEdges.length) | 0, t: Math.random(), v: rand(.004, .012) };
    }

    function rot(v, cy_, sy_, cp, sp) {
      const x = v[0] * cy_ + v[2] * sy_;
      let z = -v[0] * sy_ + v[2] * cy_;
      const y = v[1] * cp - z * sp;
      z = v[1] * sp + z * cp;
      return [x, y, z];
    }
    const F = 3.2; // camera distance (in R units)
    function proj(p, scale) { const k = F / (F + p[2]); return [cx + p[0] * scale * k, cy + p[1] * scale * k, k]; }

    let lastT = 0;
    function frame(t) {
      if (!visible && !reduced) { requestAnimationFrame(frame); return; }
      const dt = Math.min((t - lastT) || 16, 50); lastT = t;
      pointer.x += (pointer.tx - pointer.x) * .05; pointer.y += (pointer.ty - pointer.y) * .05;
      yaw += (reduced ? 0 : dt * .00022) + 0;
      const ty_ = yaw + pointer.x * .9, tp_ = .35 + pointer.y * .45;
      const cyw = Math.cos(ty_), syw = Math.sin(ty_), cpt = Math.cos(tp_), spt = Math.sin(tp_);
      const cy2 = Math.cos(-ty_ * 1.6), sy2 = Math.sin(-ty_ * 1.6);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // particle field flying through 3-D space (toward the viewer)
      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        if (!reduced) p.z -= p.s * (dt / 16);
        if (p.z <= .02) Object.assign(p, newParticle(false));
        const k = 1 / p.z;
        const sx = cx + (p.x + pointer.x * .08 * k) * k * w * .22 * (w / h > 1 ? 1 : .9);
        const sy = cy + (p.y + pointer.y * .08 * k) * k * h * .22;
        if (sx < -10 || sx > w + 10 || sy < -10 || sy > h + 10) { if (!reduced) Object.assign(p, newParticle(false)); continue; }
        const a = Math.min(1, (1 - p.z) * 1.4) * .75;
        const col = p.hue < .55 ? "230,240,255" : p.hue < .8 ? "143,233,255" : "169,148,255";
        ctx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
        const r = Math.min(2.2, .35 + (1 - p.z) * 1.9);
        ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
      }

      // core glow (one gradient per frame)
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
      g.addColorStop(0, "rgba(160,200,255,.22)"); g.addColorStop(.35, "rgba(110,120,255,.10)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);

      // projected structures
      const P = ico.map(v => rot(v, cyw, syw, cpt, spt)).map(p => proj(p, R));
      const Pi = oct.map(v => rot(v, cy2, sy2, cpt, spt)).map(p => proj(p, R * .5));
      const N = nodes.map(n => { const q = rot(n.p, cyw, syw, cpt, spt); return { q, s: proj(q, R), tw: n.tw }; });

      ctx.lineWidth = 1;
      // constellation links between nearby nodes
      const maxD = (small() ? 1.05 : .95);
      for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
        const a = N[i].q, b = N[j].q;
        const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (d < maxD) {
          const al = (1 - d / maxD) * .15 * ((a[2] + b[2]) * -.15 + .75);
          ctx.strokeStyle = `rgba(160,190,255,${Math.max(0, al).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(N[i].s[0], N[i].s[1]); ctx.lineTo(N[j].s[0], N[j].s[1]); ctx.stroke();
        }
      }
      // icosahedron wire
      ctx.strokeStyle = "rgba(190,215,255,.30)";
      ctx.beginPath(); for (const [i, j] of icoEdges) { ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); } ctx.stroke();
      // inner octahedron (counter-rotating)
      ctx.strokeStyle = "rgba(169,148,255,.55)";
      ctx.beginPath(); for (const [i, j] of octEdges) { ctx.moveTo(Pi[i][0], Pi[i][1]); ctx.lineTo(Pi[j][0], Pi[j][1]); } ctx.stroke();
      // vertices
      ctx.fillStyle = "rgba(234,241,255,.9)";
      for (const p of P) { ctx.beginPath(); ctx.arc(p[0], p[1], 1.6 * p[2], 0, TAU); ctx.fill(); }
      // nodes
      const s = t / 1000;
      for (const n of N) {
        const a = (.45 + .55 * Math.sin(s * 1.3 + n.tw)) * (.5 + (1 - n.q[2] / 2) * .3);
        ctx.fillStyle = `rgba(143,233,255,${Math.max(.15, a).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(n.s[0], n.s[1], 1.8 * n.s[2], 0, TAU); ctx.fill();
      }
      // travelling signals along edges (reads as "reasoning")
      for (const sg of signals) {
        sg.t += sg.v * (dt / 16);
        if (sg.t >= 1) { sg.t = 0; sg.e = (Math.random() * icoEdges.length) | 0; }
        const [i, j] = icoEdges[sg.e];
        const x = P[i][0] + (P[j][0] - P[i][0]) * sg.t, y = P[i][1] + (P[j][1] - P[i][1]) * sg.t;
        const gl = ctx.createRadialGradient(x, y, 0, x, y, 9);
        gl.addColorStop(0, "rgba(255,255,255,.95)"); gl.addColorStop(.3, "rgba(143,233,255,.5)"); gl.addColorStop(1, "rgba(143,233,255,0)");
        ctx.fillStyle = gl; ctx.fillRect(x - 9, y - 9, 18, 18);
      }
      ctx.globalCompositeOperation = "source-over";

      // keyword parallax (DOM transforms set via CSS vars; cheap)
      if (!reduced) {
        const kws = hero.kws;
        for (let i = 0; i < kws.length; i++) {
          const d = +kws[i].dataset.depth || 1;
          kws[i].style.setProperty("--px", (pointer.x * -22 * d).toFixed(1) + "px");
          kws[i].style.setProperty("--py", (pointer.y * -16 * d).toFixed(1) + "px");
        }
      }
      if (!reduced) requestAnimationFrame(frame);
    }
    hero.kws = [...document.querySelectorAll(".hero-keywords span")];

    build();
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(cv);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; });
    let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (reduced) frame(0); }, 150); });
    requestAnimationFrame(frame);
  })();
})();
