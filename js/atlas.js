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
const result = document.querySelector("#result");
const submit = form.querySelector("button");
form.addEventListener("submit", (event) => {
  if (submit.disabled || !message.value.trim()) {
    event.preventDefault();
    if (!message.value.trim()) {
      message.setCustomValidity("Please enter a message.");
      message.reportValidity();
    }
    return;
  }
  result.textContent =
    "Check the FormSubmit tab for confirmation. If it didn’t open, allow pop-ups or use the email address above.";
  submit.disabled = true;
  setTimeout(() => {
    submit.disabled = false;
  }, 5000);
});
