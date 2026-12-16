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
  const fail = (status) => res.status(status).json({ accepted: false });
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(405);
  }
  if (!origins.has(req.headers.origin)) return fail(403);
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    return fail(415);
  if (Number(req.headers["content-length"]) > 8192) return fail(413);
  const { sender, reply, message, website } = req.body || {};
  if (
    website ||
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
    const response = await fetch("https://formsubmit.co/ajax/" + recipient, {
      method: "POST",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Referer: req.headers.origin + "/",
        Origin: req.headers.origin,
      },
      body: JSON.stringify({
        name: sender.trim(),
        email: reply,
        message: message.trim(),
        _subject: "New portfolio message · harshsahu.me",
        _url: req.headers.origin + "/#contact",
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) return fail(response.status === 429 ? 429 : 502);
    const data = await response.json();
    if (/activat|confirm your email/i.test(data.message || "")) {
      return res
        .status(503)
        .json({ accepted: false, activationRequired: true });
    }
    if (data.success !== true && data.success !== "true") return fail(502);
    return res.status(200).json({ accepted: true });
  } catch {
    return fail(502);
  }
};
