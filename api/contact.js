// Vercel Node function. Only these fixed fields are sent to the portfolio inbox.
const recipient = "harsh.24ml@gmail.com";
const origins = new Set(["https://www.harshsahu.me", "https://harshsahu.me"]);

// Best-effort per-instance throttling, in addition to the provider's filtering.
const limits = new Map();
function limited(ip) {
  const now = Date.now();
  for (const [key, value] of limits) if (value.until <= now) limits.delete(key);
  const bucket = limits.get(ip) || { until: now + 60000, count: 0 };
  if (limits.size >= 2000 || bucket.count >= 3) return true;
  bucket.count++;
  limits.set(ip, bucket);
  return false;
}

module.exports = async function contact(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status, code) =>
    res.status(status).json({ accepted: false, code });
  const key = process.env.RESEND_API_KEY?.trim();
  if (req.method === "GET") {
    return res.status(200).json({ provider: key ? "resend" : "formsubmit" });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return fail(405);
  }
  if (!key) return fail(503, "missing_key");
  if (!origins.has(req.headers.origin)) return fail(403, "origin");
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    return fail(415);
  if (Number(req.headers["content-length"]) > 8192) return fail(413);
  const {
    name: sender,
    email: reply,
    message,
    _honey: website,
    requestId,
  } = req.body || {};
  if (
    website ||
    typeof requestId !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(requestId) ||
    ![sender, reply, message].every((v) => typeof v === "string" && v.trim()) ||
    sender.length > 80 ||
    reply.length > 150 ||
    message.length > 1000 ||
    /[\r\n\0]/.test(sender + reply) ||
    !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(reply)
  )
    return fail(400);
  const ip =
    req.headers["x-vercel-forwarded-for"] ||
    req.headers["x-real-ip"] ||
    req.socket?.remoteAddress;
  if (limited(ip)) return fail(429);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
        "Idempotency-Key": "portfolio-" + requestId,
      },
      body: JSON.stringify({
        from:
          process.env.RESEND_FROM?.trim() ||
          "Harsh Sahu Portfolio <contact@harshsahu.me>",
        to: [recipient],
        reply_to: reply.trim(),
        subject: "New portfolio message · harshsahu.me",
        text: [sender.trim(), reply.trim(), "", message.trim()].join("\n"),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      // Never log or forward raw provider messages, which can include addresses.
      const detail = await response.json().catch(() => null);
      const name = detail?.name || "";
      const reason = detail?.message || "";
      let code = "provider_" + response.status;
      if (/domain.*not verified|verify (your|a) domain/i.test(reason))
        code = "unverified_domain";
      else if (/only send testing emails/i.test(reason))
        code = "test_recipient";
      else if (/api_key|api key/i.test(name + " " + reason))
        code = "key_rejected";
      else if (/quota/i.test(name)) code = "quota";
      else if (/from.*field|sender/i.test(reason)) code = "sender";
      else if (name === "validation_error") code = "validation";
      console.warn("Contact provider", response.status, code);
      return fail(response.status === 429 ? 429 : 502, code);
    }
    const data = await response.json();
    if (typeof data.id !== "string" || !data.id) return fail(502);
    return res.status(200).json({ accepted: true });
  } catch (error) {
    return error.name === "TimeoutError"
      ? fail(504, "timeout")
      : fail(502, "network");
  }
};
