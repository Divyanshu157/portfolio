(() => {
  const canvas = document.getElementById("network");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let dots = [];
  let pointer = null;
  let frame, lastTime, linkDistance, width, height, resumeTimer;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.25);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const spacing = width < 700 ? 84 : 110;
    const count = Math.min(100, Math.ceil(width * height / (spacing * spacing)));
    linkDistance = spacing * 1.45;
    dots = Array.from({ length: count }, (_, i) => ({
      homeX: Math.random() * width,
      homeY: Math.random() * height,
      phase: Math.random() * Math.PI * 2,
      speed: 0.22 + Math.random() * 0.3,
      radius: 1 + Math.random() * 1.25,
      color: i % 3 === 0 ? "#ff9878" : "#ffc374",
      dx: 0, dy: 0,
    }));
    draw(0, 0);
  }

  function draw(time, elapsed) {
    ctx.clearRect(0, 0, width, height);
    const reach = linkDistance * 0.95;
    for (const dot of dots) {
      // Measure repulsion from the drifting anchor so a stationary cursor
      // leaves a stable opening instead of making nearby dots oscillate.
      const angle = time * dot.speed + dot.phase;
      const x = dot.homeX + 24 * Math.cos(angle);
      const y = dot.homeY + 20 * Math.sin(angle * 1.3);
      const vx = pointer ? x - pointer.x : 0;
      const vy = pointer ? y - pointer.y : 0;
      const distance = pointer ? Math.hypot(vx, vy) : Infinity;
      const force = Math.max(0, reach - distance) * 0.76 / Math.max(0.1, distance);
      const ease = 1 - Math.exp(-elapsed * (force ? 12 : 4));
      dot.dx += (vx * force - dot.dx) * ease;
      dot.dy += (vy * force - dot.dy) * ease;
      dot.x = x + dot.dx;
      dot.y = y + dot.dy;
    }

    ctx.strokeStyle = "#ffbd79";
    ctx.lineWidth = 0.85;
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j];
        const squared = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
        if (squared >= linkDistance ** 2) continue;
        ctx.globalAlpha = 0.23 * (1 - Math.sqrt(squared) / linkDistance);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    for (const dot of dots) {
      ctx.globalAlpha = 0.52;
      ctx.fillStyle = dot.color;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function animate(now) {
    if (now - lastTime >= (pointer ? 32 : 65)) {
      draw(now / 1000, Math.min((now - lastTime) / 1000, 0.1));
      lastTime = now;
    }
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    pointer = null;
    if (document.hidden || reducedMotion.matches || resumeTimer || !width) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(animate);
  }

  window.addEventListener("pointermove", (event) => {
    if (!reducedMotion.matches && event.isPrimary) {
      pointer = { x: event.clientX, y: event.clientY };
    }
  }, { passive: true });
  window.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse") pointer = null;
  });
  window.addEventListener("pointercancel", () => { pointer = null; });
  document.documentElement.addEventListener("pointerleave", () => { pointer = null; });
  window.addEventListener("blur", () => { pointer = null; });
  document.addEventListener("visibilitychange", syncMotion);
  // Keep the last frame during scrolling so the canvas doesn't compete with it.
  window.addEventListener("scroll", () => {
    if (!resumeTimer) cancelAnimationFrame(frame);
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      resumeTimer = undefined;
      syncMotion();
    }, 160);
  }, { passive: true });
  reducedMotion.addEventListener("change", syncMotion);
  new ResizeObserver(() => {
    resize();
    syncMotion();
  }).observe(canvas);
})();
