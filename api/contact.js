// Vercel serverless function: POST /api/contact
// Validates the form and forwards it to YOUR mailbox over SMTP (Gmail App Password). No database, no third-party service.
// Secrets live ONLY in Vercel Environment Variables (SMTP_USER, SMTP_PASS, MAIL_TO) — never in the website files.
const { sendMail } = require("./_smtp.js");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (s) => String(s ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim(); // strips CR/LF → no header injection
const hits = new Map(); // best-effort per-instance rate limit (serverless instances are short-lived)

function validate(d) {
  const errors = {};
  const name = clean(d.name), email = clean(d.email), subject = clean(d.subject);
  const message = String(d.message ?? "").replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
  if (name.length < 2 || name.length > 100) errors.name = "Please enter your name (2–100 characters).";
  if (!EMAIL.test(email) || email.length > 200) errors.email = "Please enter a valid email address.";
  if (subject.length < 3 || subject.length > 150) errors.subject = "Please add a subject (3–150 characters).";
  if (message.length < 10 || message.length > 4000) errors.message = "Please write a message (10–4000 characters).";
  return { errors, value: { name, email, subject, message } };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const send = (status, data) => res.status(status).json(data);
  if (req.method !== "POST") return send(405, { ok: false, error: "method" });

  // Only accept submissions from this same website (or origins listed in ALLOWED_ORIGINS).
  const origin = req.headers.origin;
  if (origin) {
    let host = ""; try { host = new URL(origin).host; } catch {}
    const allowed = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (host !== req.headers.host && !allowed.includes(origin)) return send(403, { ok: false, error: "origin" });
  }

  let d = req.body;
  if (typeof d === "string") { try { d = JSON.parse(d); } catch { d = null; } }
  if (!d || typeof d !== "object" || JSON.stringify(d).length > 12 * 1024) return send(400, { ok: false, error: "bad_body" });

  // bots: honeypot filled or form completed implausibly fast → pretend success, send nothing
  if ((typeof d.website === "string" && d.website.trim() !== "") || (Number.isFinite(d.elapsed) && d.elapsed < 1500)) return send(200, { ok: true });

  const { errors, value } = validate(d);
  if (Object.keys(errors).length) return send(400, { ok: false, errors });

  const { SMTP_HOST = "smtp.gmail.com", SMTP_PORT = "465", SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
  if (!SMTP_USER || !SMTP_PASS || !MAIL_TO) return send(502, { ok: false, error: "not_configured" }); // site shows the email fallback

  const now = Date.now();
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x";
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600000);
  if (recent.length >= 3) return send(429, { ok: false, error: "rate_limited" });
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 500) hits.clear();

  try {
    await sendMail({
      host: SMTP_HOST, port: SMTP_PORT, user: SMTP_USER, pass: SMTP_PASS, from: SMTP_USER, to: MAIL_TO,
      fromName: `${value.name} (via Portfolio)`, replyTo: value.email,
      subject: `[Portfolio] ${value.subject}`,
      text: `From: ${value.name} <${value.email}>\nReceived: ${new Date(now).toISOString()}\n\n${value.message}\n`,
    });
  } catch {
    return send(502, { ok: false, error: "relay_failed" }); // site shows the "Send by email instead" link
  }
  return send(200, { ok: true });
};
