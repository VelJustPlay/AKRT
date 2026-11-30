const header = document.querySelector(".header");
const nav = document.querySelector(".nav");
const menu = document.querySelector(".menu");
const progress = document.querySelector(".progress span");

const setMenu = (open) => {
  if (!menu || !nav) return;
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
};

if (menu && nav) {
  menu.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenu(!nav.classList.contains("open"));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("open")) return;
    if (nav.contains(event.target) || menu.contains(event.target)) return;
    setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
}

const closeMenuOnDesktop = () => {
  if (window.innerWidth > 760) setMenu(false);
};

const updateHeader = () => {
  const y = window.scrollY;
  if (header) header.classList.toggle("is-scrolled", y > 24);
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
    progress.style.width = pct + "%";
  }
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", () => {
  closeMenuOnDesktop();
  updateHeader();
});

const revealTargets = document.querySelectorAll(
  "[data-reveal], .values article, .car-class, .join-grid article, .benefits article, .partner-card"
);

revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  if (!element.style.getPropertyValue("--d")) {
    element.style.setProperty("--d", Math.min(index * 60, 320) + "ms");
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px" }
);

revealTargets.forEach((element) => observer.observe(element));

/* Click feedback: a soft pulse wherever the user activates something */
const clickLayer = document.createElement("div");
clickLayer.className = "click-layer";
document.body.appendChild(clickLayer);

const PRESSABLE = "a, button, .track-card, .car-class, .car-list li, .values article";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const pulseAt = (x, y) => {
  if (reducedMotion.matches) return;
  const ring = document.createElement("span");
  ring.className = "click-ring";
  ring.style.left = x + "px";
  ring.style.top = y + "px";
  clickLayer.appendChild(ring);
  ring.addEventListener("animationend", () => ring.remove(), { once: true });
};

document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest || !event.target.closest(PRESSABLE)) return;
  pulseAt(event.clientX, event.clientY);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const target = event.target.closest && event.target.closest(PRESSABLE);
  if (!target) return;
  const box = target.getBoundingClientRect();
  pulseAt(box.left + box.width / 2, box.top + box.height / 2);
});
