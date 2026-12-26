(() => {
  const track = document.querySelector("#badges");
  const cards = Array.from(track.children);
  const toggle = document.querySelector("#autoplay");
  const range = document.querySelector("#certificate-range");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;
  let inView = false;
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
    const end = index + cards.length - last;
    const first = index + 1;
    range.textContent = (first === end ? first : first + "–" + end) + " / " + cards.length;
  }

  function schedule() {
    clearInterval(timer);
    if (paused || !inView || dragging || document.hidden || track.matches(":focus-within")) return;
    timer = setInterval(() => advance(), 3000);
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
    toggle.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    schedule();
  }

  document.querySelector("#proof .carousel-controls").hidden = false;
  document.querySelector("#previous-certificate").onclick = () => advance(-1);
  document.querySelector("#next-certificate").onclick = () => advance(1);
  toggle.onclick = () => setPaused(!paused);
  motion.addEventListener("change", () => setPaused(motion.matches));
  track.addEventListener("scroll", updateRange, { passive: true });
  track.addEventListener("focusin", schedule);
  track.addEventListener("focusout", () => requestAnimationFrame(schedule));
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
})();
