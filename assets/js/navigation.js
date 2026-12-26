const nav = document.querySelector("nav");
const menu = document.querySelector("#toggle");
const scout = nav.querySelector(".scout");
const links = Array.from(nav.querySelectorAll("a"));
const sections = links.map(link => document.querySelector(link.hash));
const compact = matchMedia("(max-width: 960px)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const milestones = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    milestones.unobserve(entry.target);
    if (!reduced.matches) {
      entry.target.animate(
        [{ opacity: .35, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
        { duration: 450, easing: "ease-out", delay: entries.indexOf(entry) * 75, fill: "backwards" }
      );
    }
  }
}, { threshold: .12 });
document.querySelectorAll(".timeline li").forEach(item => milestones.observe(item));
let current = 0;
let preview = null;
let lastX;

function moveCat(target = preview || links[current], progress = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) {
  const end = nav.clientWidth - 34;
  const x = compact.matches
    ? 32 + (end - 32) * progress
    : target.getBoundingClientRect().left - nav.getBoundingClientRect().left + target.offsetWidth / 2;
  const next = Math.round(Math.max(32, Math.min(end, x)));
  if (next === lastX) return;
  scout.style.transform = "translateX(" + next + "px)";
  if (!reduced.matches && Math.abs(next - lastX) > 16) {
    scout.firstElementChild.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }],
      { duration: 460, easing: "ease-in-out" }
    );
  }
  lastX = next;
}

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  menu.textContent = "Menu";
}
menu.onclick = () => {
  if (menu.getAttribute("aria-expanded") === "true") return closeMenu();
  menu.setAttribute("aria-expanded", "true");
  menu.textContent = "Close";
};
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
nav.addEventListener("focusout", event => {
  if (!nav.contains(event.relatedTarget)) closeMenu();
});
for (const link of links) {
  function follow() {
    preview = link;
    moveCat();
  }
  function reset() {
    preview = null;
    moveCat();
  }
  link.addEventListener("pointerenter", follow);
  link.addEventListener("pointerleave", reset);
  link.addEventListener("focus", follow);
  link.addEventListener("blur", reset);
}

const hero = document.querySelector(".hero");
new IntersectionObserver(([entry]) => {
  hero.classList.toggle("offscreen", !entry.isIntersecting);
}).observe(hero);

let sectionTops = [];
function measureSections() {
  sectionTops = sections.map(section => section.getBoundingClientRect().top + scrollY);
  highlightSection();
  if (!compact.matches) moveCat();
}
function highlightSection() {
  let active = 0;
  sectionTops.forEach((top, i) => {
    if (top <= scrollY + 120) active = i;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    active = links.length - 1;
  }
  if (active !== current || lastX === undefined) {
    links[current].classList.remove("active");
    links[current].removeAttribute("aria-current");
    current = active;
    links[current].classList.add("active");
    links[current].setAttribute("aria-current", "location");
    moveCat();
  } else if (compact.matches) {
    moveCat();
  }
}
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", measureSections);
const layoutObserver = new ResizeObserver(measureSections);
document.querySelectorAll("main > *, footer").forEach(section => layoutObserver.observe(section));
compact.addEventListener("change", closeMenu);
measureSections();

const climb = document.querySelector(".climb");
new IntersectionObserver(([entry]) => {
  climb.classList.toggle("running", entry.isIntersecting);
}).observe(climb);

const filters = document.querySelector(".skill-filters");
const skillGroups = document.querySelectorAll(".skill-group");
filters.hidden = false;
filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button");
  if (!selected) return;
  const category = selected.dataset.filter;
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button === selected);
  }
  for (const group of skillGroups) {
    for (const item of group.querySelectorAll("li")) {
      item.hidden = category !== "all" && !item.dataset.skills.split(" ").includes(category);
    }
    group.hidden = !group.querySelector("li:not([hidden])");
  }
});

// Take a short walk when the visitor pauses at the top of the page.
let step = 0;
setInterval(() => {
  if (document.hidden || reduced.matches || preview || scrollY > 0 || menu.getAttribute("aria-expanded") === "true") return;
  step = (step + 1) % (2 * (links.length - 1));
  const index = links.length - 1 - Math.abs(links.length - 1 - step);
  moveCat(links[index], index / (links.length - 1));
}, 3200);
