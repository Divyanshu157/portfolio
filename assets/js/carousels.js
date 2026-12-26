function setupCarousel(id, delay, label) {
  const track = document.getElementById(id);
  const controls = track.closest("section").querySelector(".carousel-controls");
  const [previous, toggle, nextButton] = controls.querySelectorAll("button");
  const range = controls.querySelector("span");
  const cards = Array.from(track.children);
  if (cards.length < 2) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;
  let inView = false;
  let hovering = false;
  let dragging = false;
  let direction = 1;
  let timer;

  function position() {
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    const last = Math.round((track.scrollWidth - track.clientWidth) / stride);
    const index = Math.max(0, Math.min(last, Math.round(track.scrollLeft / stride)));
    return { index, last, stride };
  }

  function updateRange() {
    const { index, last } = position();
    if (controls.hidden !== (last === 0)) {
      controls.hidden = last === 0;
      schedule();
    }
    const end = index + cards.length - last;
    const first = index + 1;
    const label = (first === end ? first : first + "–" + end) + " / " + cards.length;
    if (range.textContent !== label) range.textContent = label;
  }

  function schedule() {
    clearInterval(timer);
    if (controls.hidden || paused || hovering || !inView || dragging || document.hidden || track.matches(":focus-within")) return;
    timer = setInterval(() => advance(), delay);
  }

  function advance(manualDirection) {
    const { index, last, stride } = position();
    if (index === last) direction = -1;
    if (index === 0) direction = 1;
    const next = (index + (manualDirection || direction) + last + 1) % (last + 1);
    track.scrollTo({ left: next * stride, behavior: motion.matches ? "instant" : "smooth" });
    if (manualDirection) schedule();
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? "▶" : "Ⅱ";
    toggle.setAttribute("aria-label", paused ? "Play " + label : "Pause " + label);
    schedule();
  }

  previous.onclick = () => advance(-1);
  nextButton.onclick = () => advance(1);
  toggle.onclick = () => setPaused(!paused);
  motion.addEventListener("change", () => setPaused(motion.matches));
  track.addEventListener("scroll", updateRange, { passive: true });
  track.addEventListener("focusin", schedule);
  track.addEventListener("focusout", () => requestAnimationFrame(schedule));
  track.addEventListener("pointerenter", event => {
    hovering = event.pointerType === "mouse";
    schedule();
  });
  track.addEventListener("pointerleave", () => {
    hovering = false;
    schedule();
  });
  track.addEventListener("touchstart", () => {
    dragging = true;
    schedule();
  }, { passive: true });
  for (const event of ["touchend", "touchcancel"]) {
    track.addEventListener(event, () => {
      dragging = false;
      schedule();
    });
  }
  document.addEventListener("visibilitychange", schedule);
  new ResizeObserver(updateRange).observe(track);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }).observe(track);
  setPaused(paused);
  updateRange();
}

setupCarousel("projects", 5000, "project slideshow");
setupCarousel("badges", 3000, "certificate slideshow");
