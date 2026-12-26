const nav = document.querySelector("nav");
const menu = document.querySelector("#toggle");
const scout = nav.querySelector(".scout");
const links = Array.from(nav.querySelectorAll("a"));
const sections = links.map(link => document.querySelector(link.hash));
const compact = matchMedia("(max-width: 960px)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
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

function highlightSection() {
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 120) active = i;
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
  }
  moveCat();
}
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
compact.addEventListener("change", closeMenu);
highlightSection();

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

const gallery = document.querySelector("#projects");
const projectCards = gallery.children;
const workRange = document.querySelector("#work-range");
function projectPosition() {
  const stride = projectCards[1].offsetLeft - projectCards[0].offsetLeft;
  const last = Math.round((gallery.scrollWidth - gallery.clientWidth) / stride);
  return { stride, last, index: Math.round(gallery.scrollLeft / stride) };
}
function updateProjectRange() {
  const { index, last } = projectPosition();
  const total = projectCards.length;
  const end = index + total - last;
  workRange.textContent = (end === index + 1 ? end : (index + 1) + "–" + end) + " / " + total;
}
function shiftProject(step) {
  const { stride, last, index } = projectPosition();
  const next = (index + step + last + 1) % (last + 1);
  gallery.scrollTo({ left: next * stride, behavior: reduced.matches ? "instant" : "smooth" });
}
document.querySelector("#prev-work").onclick = () => shiftProject(-1);
document.querySelector("#next-work").onclick = () => shiftProject(1);
gallery.addEventListener("scroll", updateProjectRange, { passive: true });
new ResizeObserver(updateProjectRange).observe(gallery);
updateProjectRange();
