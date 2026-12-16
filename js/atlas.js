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
const endpoint = new URL(form.action);
endpoint.pathname = "/ajax" + endpoint.pathname;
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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  send.disabled = true;
  send.textContent = "Sending…";
  feedback("pending", "Sending your message…");
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
      signal: controller.signal,
    });
    if (response.status >= 500) {
      feedback(
        "error",
        "The mail service returned an error. Check before resending to avoid duplicates.",
      );
      return;
    }
    if (response.status === 429) {
      feedback("error", "Too many requests. Please wait before trying again.");
      return;
    }
    const receipt = await response.json();
    if (
      !response.ok ||
      ![true, "true"].includes(receipt.success) ||
      /activat|verify your email/i.test(receipt.message || "")
    ) {
      feedback(
        "error",
        "FormSubmit didn’t accept this message. You can send it with your email app.",
      );
      return;
    }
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
    feedback(
      "error",
      "No confirmation received. Check before resending to avoid duplicates.",
    );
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
