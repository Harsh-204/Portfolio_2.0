const map = document.querySelector("#map");
const reader = document.querySelector("#reader");
const sections = [...reader.querySelectorAll("section")];
const quick = document.querySelector("#quick");
const links = [...document.querySelectorAll("nav a")];
const title = document.title;
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let previousLink;
let animation;

function render(initial = false) {
  const id = location.hash.slice(1);
  const current = sections.find((section) => section.id === id);
  const all = id === "quick";
  const home = !current && !all;
  animation?.cancel();
  document.body.classList.toggle("reading", !home);
  map.hidden = !home;
  reader.hidden = home;
  quick.hidden = !all;
  reader.querySelector('.bar a[href="#quick"]').hidden = all;
  for (const section of sections) section.hidden = !all && section !== current;
  for (const link of links) {
    if (link.hash === location.hash) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
    link.classList.remove("lit");
  }
  const heading = current?.querySelector("h2") || quick;
  const label = current?.querySelector("h2")?.lastChild.textContent.trim();
  document.title = home ? title : (label || "Quick view") + " | Harsh Sahu";
  if (!initial || !home) {
    const target = home
      ? previousLink?.getClientRects().length
        ? previousLink
        : map
      : heading;
    target.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (home && target.getBoundingClientRect().bottom > innerHeight) {
      target.scrollIntoView({ block: "nearest" });
    }
  }
  if (motion.matches && typeof map.animate === "function") {
    const panel = home ? map : current || reader;
    animation = panel.animate(
      [
        { opacity: 0.65, transform: home ? "scale(.985)" : "translateY(9px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: "ease-out" },
    );
  }
}

for (const link of links) {
  const twin = links.find(
    (other) => other !== link && other.hash === link.hash,
  );
  link.addEventListener("click", () => {
    if (!map.hidden) previousLink = link;
  });
  link.addEventListener("pointerenter", () => twin?.classList.add("lit"));
  link.addEventListener("pointerleave", () => twin?.classList.remove("lit"));
}
window.addEventListener("hashchange", () => render());
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !reader.hidden) location.hash = "map";
});
render(true);

const address = document.querySelector("#email").textContent;
const copy = document.querySelector("#copy");
copy.hidden = false;
copy.setAttribute("aria-live", "polite");
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(address);
    copy.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("#email"));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = "Address selected — copy manually";
  }
});

const form = document.querySelector("form");
const message = form.elements.message;
message.addEventListener("input", () => message.setCustomValidity(""));
const send = form.querySelector(".action");
const draft = document.querySelector("#draft");
const result = document.querySelector("#result");
const note = document.querySelector("#note");
let provider = null;
let attempt = null;
form.hidden = false;

// Select the provider before submission. Never fail over after sending data.
async function configureMail() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const info = await fetch(form.action, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!info.ok) return;
    const settings = await info.json();
    if (settings.provider === "resend") {
      provider = "resend";
      note.textContent =
        "Your name, reply address and message go to Harsh via Resend.";
    } else if (settings.provider === "formsubmit") {
      provider = "formsubmit";
      note.textContent =
        "Your message goes to Harsh via FormSubmit, which retains submissions for 30 days.";
    }
  } catch {
    // If configuration is unavailable, use only the same-origin endpoint.
  } finally {
    clearTimeout(timer);
  }
}
const readiness = configureMail();

function feedback(state, text) {
  result.dataset.state = state;
  result.textContent = text;
  draft.hidden = state !== "error";
}
form.addEventListener("input", () => {
  if (!send.disabled) feedback("", "");
});
form.addEventListener("submit", async (event) => {
  if (send.disabled || !message.value.trim() || form.elements._honey.value) {
    event.preventDefault();
    if (!message.value.trim()) {
      message.setCustomValidity("Please enter a message.");
      message.reportValidity();
    }
    return;
  }
  event.preventDefault();
  if (!window.fetch || !window.AbortController) {
    feedback("error", "Please send this message with your email app.");
    return;
  }
  const data = new FormData(form);
  const fields = Object.fromEntries(data);
  const fingerprint = JSON.stringify(fields);
  send.disabled = true;
  send.textContent = "Sending…";
  feedback("pending", "Sending your message…");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7500);
  try {
    await readiness;
    const legacy = provider === "formsubmit";
    if (!attempt || attempt.fingerprint !== fingerprint) {
      attempt = { fingerprint, requestId: crypto.randomUUID() };
    }
    const endpoint = legacy
      ? "https://formsubmit.co/ajax/" + address.trim()
      : form.action;
    if (legacy) data.set("_subject", "New portfolio message · harshsahu.me");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: legacy
        ? { Accept: "application/json" }
        : { "Content-Type": "application/json" },
      body: legacy
        ? data
        : JSON.stringify({ ...fields, requestId: attempt.requestId }),
      signal: controller.signal,
    });
    if (!response.ok && !legacy) {
      const detail = await response.json().catch(() => null);
      console.warn(
        "Contact request",
        response.status,
        detail?.code || "http_error",
      );
    }
    if (response.status === 429) {
      feedback("error", "Please wait a minute before sending again.");
      return;
    }
    if (!response.ok) {
      feedback(
        "error",
        response.status === 400
          ? "Check your name, email and message."
          : "Couldn’t send. Try email instead.",
      );
      return;
    }
    const receipt = await response.json();
    const accepted = legacy
      ? [true, "true"].includes(receipt.success) &&
        !/activat|verify your email/i.test(receipt.message || "")
      : receipt.accepted === true;
    if (!accepted) {
      feedback("error", "The mail service did not accept your message.");
      return;
    }
    attempt = null;
    data.delete("_subject");
    const unchanged = [...data].every(
      ([key, value]) => form.elements.namedItem(key).value === value,
    );
    if (unchanged) form.reset();
    feedback(
      "success",
      unchanged
        ? "Thanks! Your message was accepted for delivery."
        : "Your earlier message was accepted. Your new edits are still here.",
    );
  } catch {
    // Never automatically resend when a response is lost.
    feedback("error", "");
  } finally {
    clearTimeout(timeout);
    send.disabled = false;
    send.textContent = "Send message";
  }
});

draft.addEventListener("click", () => {
  const fields = new FormData(form);
  const body = [
    fields.get("message"),
    "",
    fields.get("name"),
    fields.get("email"),
  ].join("\r\n");
  location.href =
    "mailto:" +
    address.trim() +
    "?subject=Portfolio%20enquiry&body=" +
    encodeURIComponent(body);
});
