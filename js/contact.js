/* ============================================================
   Contact form — real submission to the self-hosted server (/api/contact),
   which stores it in the private inbox (optionally forwarding by SMTP).
   - client validation + server validation (never trust the client)
   - honeypot + minimum-fill-time bot checks
   - duplicate-submit protection (disabled button, in-flight lock,
     idempotency key)
   - graceful failure: a prefilled mailto: link is always offered
   ============================================================ */
(() => {
  "use strict";
  window.SK = window.SK || {};
  const form = document.getElementById("contact-form");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const btn = $("send-btn"), status = $("form-status"), fallback = $("form-fallback"), success = $("success");
  const channel = $("channel");
  const API = (SK.config && SK.config.API_BASE) || "";
  const EMAIL = (SK.config && SK.config.EMAIL) || "sowmyadevx@gmail.com";
  const loadedAt = Date.now();
  let inflight = false, idem = newKey();

  function newKey() {
    try { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map((b) => b.toString(16).padStart(2, "0")).join(""); }
    catch { return String(Date.now()) + Math.random().toString(16).slice(2); }
  }

  const rules = {
    name: (v) => (v.trim().length < 2 ? "Please enter your name." : v.length > 100 ? "That name is too long." : ""),
    email: (v) => (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "Please enter a valid email address." : v.length > 200 ? "That email is too long." : ""),
    subject: (v) => (v.trim().length < 3 ? "Please add a short subject." : v.length > 150 ? "Subject is too long (150 max)." : ""),
    message: (v) => (v.trim().length < 10 ? "Please write at least a sentence (10 characters)." : v.length > 4000 ? "Message is too long (4000 max)." : "")
  };

  function setErr(name, msg) {
    const f = form.elements[name], e = $("err-" + name);
    e.textContent = msg; f.closest(".field").classList.toggle("invalid", !!msg);
    f.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) f.setAttribute("aria-describedby", "err-" + name); else f.removeAttribute("aria-describedby");
  }
  function validate(showAll) {
    let first = null;
    for (const k in rules) {
      const msg = rules[k](form.elements[k].value);
      if (showAll || form.elements[k].dataset.touched) setErr(k, msg);
      if (msg && !first) first = form.elements[k];
    }
    return first;
  }
  Object.keys(rules).forEach((k) => {
    const f = form.elements[k];
    f.addEventListener("blur", () => { f.dataset.touched = "1"; setErr(k, rules[k](f.value)); });
    f.addEventListener("input", () => { if (f.dataset.touched) setErr(k, rules[k](f.value)); });
  });
  form.elements.message.addEventListener("input", (e) => { $("msg-count").textContent = `${e.target.value.length} / 4000`; });

  function say(msg, bad) { status.textContent = msg; status.classList.toggle("bad", !!bad); }

  function mailto() {
    const v = (n) => form.elements[n].value.trim();
    const body = `${v("message")}\n\n— ${v("name")} (${v("email")})`.slice(0, 1800);
    const a = $("mailto-fallback");
    a.href = `mailto:${EMAIL}?subject=${encodeURIComponent(v("subject") || "Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (inflight) return; // duplicate-submit guard
    fallback.hidden = true; say("");
    const bad = validate(true);
    if (bad) { bad.focus(); say("Please fix the highlighted fields.", true); return; }

    inflight = true; btn.disabled = true; btn.classList.add("loading");
    btn.querySelector(".send-label").textContent = "Sending…"; say("Opening channel…");
    SK.track && SK.track("contact_submit", null, false);

    const payload = {
      name: form.elements.name.value.trim(), email: form.elements.email.value.trim(),
      subject: form.elements.subject.value.trim(), message: form.elements.message.value.trim(),
      website: form.elements.website.value,        // honeypot
      elapsed: Date.now() - loadedAt,              // bot heuristic
      idem
    };
    try {
      const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch(API + "/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal });
      clearTimeout(to);
      let data = {}; try { data = await res.json(); } catch {}
      if (res.ok && data.ok) { showSuccess(); return; }
      if (res.status === 400 && data.errors) {
        Object.entries(data.errors).forEach(([k, m]) => form.elements[k] && setErr(k, m));
        say("Please fix the highlighted fields.", true);
      } else if (res.status === 429) {
        say("You have sent several messages recently. Please try again later, or email me directly.", true); mailto(); fallback.hidden = false;
      } else {
        throw new Error("server " + res.status);
      }
    } catch (err) {
      say("I could not deliver that just now.", true); mailto(); fallback.hidden = false;
    } finally {
      inflight = false; btn.disabled = false; btn.classList.remove("loading");
      btn.querySelector(".send-label").textContent = "Send message";
    }
  });

  function showSuccess() {
    SK.track && SK.track("contact_success", null, false);
    form.hidden = true; success.hidden = false;
    const h = success.querySelector("h3"); h.setAttribute("tabindex", "-1"); h.focus();
    form.reset(); $("msg-count").textContent = "0 / 4000"; say("");
    Object.keys(rules).forEach((k) => { delete form.elements[k].dataset.touched; setErr(k, ""); });
    idem = newKey();
  }
  $("send-another").addEventListener("click", () => { success.hidden = true; form.hidden = false; form.elements.name.focus(); });
})();
