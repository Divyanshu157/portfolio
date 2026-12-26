(() => {
  const island = document.querySelector("#island");
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      buildIsland();
    },
    { rootMargin: "500px" },
  );
  observer.observe(document.querySelector("#game"));
  function buildIsland() {
    const cubes = [];
    function cube(x, y, z, color) {
      cubes.push({ x, y, z, color });
    }
    // Draw the farthest blocks first in an isometric projection.
    for (let x = -4; x <= 4; x++) {
      for (let y = -4; y <= 4; y++) {
        const radius = x * x + y * y;
        if (radius > 21) continue;
        const height = x + y < -2 ? 1 : 0;
        for (let z = -3 + Math.floor(radius / 9); z < height; z++) {
          cube(x, y, z, (x + y + z) % 2 ? "#a86a46" : "#915338");
        }
        const stream = x === 2 || (x === 1 && y > 0);
        cube(
          x,
          y,
          height,
          stream ? "#57cafa" : radius % 3 ? "#9cc957" : "#bad769",
        );
      }
    }
    for (const [x, y, base] of [
      [-2, -2, 2],
      [-3, 1, 1],
      [3, -1, 1],
    ]) {
      for (let h = 0; h < 3; h++) cube(x, y, base + h, "#a56a42");
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          cube(x + dx, y + dy, base + 3, "#49ae79");
          if (!dx || !dy) cube(x + dx, y + dy, base + 4, "#83d36c");
        }
      }
      cube(x, y, base + 5, "#bae982");
    }
    cubes.sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z));
    // Paint the static blocks once instead of mounting four SVG nodes per cube.
    const canvas = island.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const body = new Path2D("M0-7 14 0V15L0 22-14 15V0Z");
    const left = new Path2D("M-14 0 0 7V22L-14 15Z");
    const right = new Path2D("M14 0 0 7V22L14 15Z");
    for (const {x,y,z,color} of cubes) {
      ctx.setTransform(2, 0, 0, 2, 220 + (x-y)*28, 290 + (x+y)*14 - z*30);
      ctx.fillStyle = color;
      ctx.fill(body);
      ctx.fillStyle = "#29133640";
      ctx.fill(left);
      ctx.fillStyle = "#21143085";
      ctx.fill(right);
    }
    island.hidden = false;
  }
  island.onclick = () => {
    const night = island.getAttribute("aria-pressed") !== "true";
    island.setAttribute("aria-pressed", String(night));
    island.querySelector("span").textContent = night
      ? "Sunrise ☀"
      : "Nightfall ☾";
  };
})();
