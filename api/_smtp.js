// Tiny SMTP client (implicit TLS, AUTH PLAIN) using only node:tls — optional email forwarding
// through YOUR OWN mailbox (e.g. a Gmail App Password). No third-party service, no dependency.
const tls = require("node:tls");

// Display name for the From header. The address stays the authenticated mailbox (required by mail providers);
// only the human-readable name varies. Control chars, quotes, backslashes and <> are removed (no header injection).
function displayName(name) {
  const n = String(name || "").replace(/[\u0000-\u001f\u007f"\\<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  if (!n) return "";
  return /^[\x20-\x7e]+$/.test(n) ? `"${n}"` : `=?UTF-8?B?${Buffer.from(n, "utf8").toString("base64")}?=`; // RFC 2047 for non-ASCII
}

function sendMail({ host, port = 465, user, pass, from, fromName, to, replyTo, subject, text }) {
  return new Promise((resolve, reject) => {
    const sock = tls.connect({ host, port: Number(port), servername: host }, () => {});
    let buf = "", step = 0, done = false;
    const fail = (e) => { if (!done) { done = true; sock.destroy(); reject(e instanceof Error ? e : new Error(String(e))); } };
    sock.setTimeout(12000, () => fail("smtp timeout"));
    sock.on("error", fail);
    const b64 = (s) => Buffer.from(s, "utf8").toString("base64");
    const safe = (s) => String(s).replace(/[\r\n]+/g, " ");
    const mime = [
      `From: ${displayName(fromName) ? displayName(fromName) + " " : ""}<${safe(from).replace(/[<>]/g, "")}>`, `To: ${safe(to)}`, `Reply-To: ${safe(replyTo)}`, `Subject: =?UTF-8?B?${b64(safe(subject))}?=`,
      "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(text).replace(/(.{76})/g, "$1\r\n"),
    ].join("\r\n").replace(/^\./gm, "..");
    const script = [
      [220, null], [250, "EHLO portfolio.local"], [235, "AUTH PLAIN " + b64(`\0${user}\0${pass}`)],
      [250, `MAIL FROM:<${safe(from).replace(/[<>]/g, "")}>`], [250, `RCPT TO:<${safe(to).replace(/[<>]/g, "")}>`], [354, "DATA"], [250, mime + "\r\n."], [221, "QUIT"],
    ];
    sock.on("data", (d) => {
      buf += d.toString("utf8");
      const lines = buf.split("\r\n"); if (!/^\d{3} /.test(lines[lines.length - 2] || "")) return; // wait for the final line of a (multi-line) reply
      const code = parseInt(lines[lines.length - 2].slice(0, 3), 10); buf = "";
      if (code !== script[step][0]) return fail(`smtp unexpected ${code} at step ${step}`);
      step++;
      if (step >= script.length) { done = true; sock.end(); return resolve(true); }
      sock.write(script[step][1] + "\r\n");
    });
  });
}

module.exports = { sendMail };
