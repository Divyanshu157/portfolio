// Coordinates are fractions of the visible sky, independent of the SVG crop.
function createDuel() {
  const game = {
    cuts: 0,
    lives: 3,
    goal: 8,
    time: 0,
    round: 0,
    player: { x: 0.32, y: 0.28 },
    rival: { x: 0.69, y: 0.34 },
    base: { x: 0.5, y: 0.97 },
    otherBase: { x: 0.94, y: 0.91 },
    target: { x: 0.32, y: 0.28 },
    vx: 0,
    vy: 0,
    cross: null,
    danger: 0,
    tug: 0,
    cooldown: 0,
    falling: null,
    over: false,
  };
  function aim(x, y) {
    game.target.x = Math.max(0.1, Math.min(0.9, x));
    game.target.y = Math.max(0.16, Math.min(0.72, y));
  }
  function pull() {
    if (game.over || game.falling || game.cooldown > 0) return;
    game.tug = 0.38;
    game.cooldown = 0.68;
    game.vy += 0.14;
  }
  // Solve for the intersection on both finite strings, not their extensions.
  function intersection() {
    const { base: a, otherBase: b, player, rival } = game;
    const ux = player.x - a.x,
      uy = player.y - a.y;
    const vx = rival.x - b.x,
      vy = rival.y - b.y;
    const det = ux * vy - uy * vx;
    if (Math.abs(det) < 1e-6) return null;
    const t = ((b.x - a.x) * vy - (b.y - a.y) * vx) / det;
    const s = ((b.x - a.x) * uy - (b.y - a.y) * ux) / det;
    if (t < 0 || t > 1 || s < 0 || s > 1) return null;
    return { x: a.x + t * ux, y: a.y + t * uy };
  }
  function update(dt) {
    if (game.over) return;
    const { player, rival, target } = game;
    game.time += dt;
    if (game.falling) {
      const fall = game.falling;
      fall.age += dt;
      const kite = fall.won ? rival : player;
      kite.x += Math.sin(8 * fall.age) * dt * 0.14;
      kite.y += dt * (0.15 + fall.age * 1.55);
      if (fall.age < 1.25) return;
      game.over = game.cuts === game.goal || game.lives === 0;
      if (game.over) return;
      game.falling = null;
      game.round++;
      game.time = game.vx = game.vy = game.cooldown = game.tug = 0;
      player.x = game.round % 2 ? 0.68 : 0.32;
      player.y = 0.28;
      // Keep the latest steering input, including moves during the fall.
    }

    const time = game.time;
    const phase = time * (0.85 + game.cuts * 0.09) + game.round;
    const side = game.round % 2 ? -1 : 1;
    game.otherBase.x = 0.5 + side * 0.44;
    // Periodically sweep under the player instead of waiting on one side.
    const attack = Math.max(0, Math.sin((time - 4) * 0.75)) ** 2;
    const patrol = 0.5 + side * (0.14 + 0.105 * Math.sin(phase));
    const intercept = Math.max(.11, Math.min(.89, player.x - side * .18));
    rival.x = patrol + (intercept - patrol) * attack;
    rival.y = 0.32 + 0.095 * Math.cos(phase * 1.4) + .18 * attack;
    // Spring steering, damping and gusts let the kite bank and drift.
    game.vx +=
      ((target.x - player.x) * 68 - game.vx * 13 + 1.1 * Math.sin(time * 2.3)) *
      dt;
    game.vy +=
      ((target.y - player.y) * 68 - game.vy * 13 + 0.65 * Math.cos(time * 3)) *
      dt;
    player.x += game.vx * dt;
    player.y += game.vy * dt;
    game.cross = intersection();
    game.cooldown = Math.max(0, game.cooldown - dt);
    game.tug = Math.max(0, game.tug - dt);
    if (!game.cross) {
      game.danger = 0;
      return;
    }
    game.danger += dt / (2.6 - game.cuts * 0.17);
    if (game.tug > 0 || game.danger >= 1) {
      const won = game.tug > 0;
      if (won) game.cuts++;
      else game.lives--;
      game.falling = { won, age: 0 };
      game.cross = null;
      game.danger = 0;
    }
  }
  return Object.assign(game, { aim, pull, update });
}

if (typeof module !== "undefined") module.exports = createDuel;
else {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    mountDuel();
  }, { rootMargin: "600px" });
  observer.observe(document.querySelector("#game"));
}

function mountDuel() {
  const header = document.querySelector("#game header");
  const find = (selector) => header.querySelector(selector);
  const svg = find("svg");
  const fly = find("#fly"),
    pull = find("#pull");
  const reward = document.querySelector("#duel-reward");
  const projects = document.querySelectorAll("#projects h3");
  for (let i = 1; i < 95; i++) {
    find("#sky").insertAdjacentHTML(
      "beforeend",
      `<circle fill="#fff3ca" opacity=".65" cx="${(i * 317) % 1440}" cy="${(i * i * 71) % 367}" r="${((i % 3) + 0.6) / 2}"/>`,
    );
  }
  for (let i = -5; i <= 5; i++) {
    find("#palace").insertAdjacentHTML(
      "beforeend",
      `<use href="#tower" x="${1060 + i * 91}" y="${406 + Math.abs(i) * 43}"/>`,
    );
  }

  let game = createDuel(),
    playing = false,
    frame,
    last;
  let w, h, scale;
  const keys = new Set();
  const pos = (p) => [720 + (p.x - 0.5) * w, 700 + (p.y - 1) * h];
  function layout() {
    const k = Math.max(svg.clientWidth / 1440, svg.clientHeight / 700);
    w = svg.clientWidth / k;
    h = svg.clientHeight / k;
    scale = Math.min(w / 820, h / 660, 1);
    find("#city").setAttribute(
      "transform",
      w < 760
        ? "translate(820 528) scale(.57) translate(-1060 -325)"
        : "translate(" + (w * 0.22 - 340) + " 0)",
    );
    render();
  }
  function setLabel(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }
  function render() {
    const { player, rival, cross, falling, cuts, lives, goal, time } = game;
    function drawKite(id, line, p, anchor, tilt, severed) {
      const [x, y] = pos(p);
      const angle = severed ? tilt + falling.age * 280 : tilt;
      find(id).setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      );
      find(line).setAttribute(
        "d",
        severed
          ? `M${x} ${y}q${35 * Math.sin(time * 10)} 40 -5 78`
          : `M${x} ${y}L${pos(anchor)}`,
      );
    }
    drawKite(
      "#rival",
      "#rival-line",
      rival,
      game.otherBase,
      15 * Math.sin(time * 2) - 10,
      falling?.won,
    );
    drawKite(
      "#kite",
      "#thread",
      player,
      game.base,
      Math.max(-42, Math.min(42, game.vx * 32 + 8 * Math.cos(time * 2))),
      falling && !falling.won,
    );
    find("#thread").setAttribute("stroke", game.tug > 0 ? "#fff" : "#ffdd76");
    find("#crossing").setAttribute("visibility", cross ? "visible" : "hidden");
    if (cross) {
      find("#crossing").setAttribute(
        "transform",
        `translate(${pos(cross)}) scale(${Math.max(0.75, scale)})`,
      );
      find("#danger").setAttribute(
        "stroke-dasharray",
        `${game.danger * 100} 100`,
      );
    }
    setLabel(find("#score"), `${cuts}/${goal} cuts · ${lives} ♥`);
    let message = "Gold is yours · Cut the teal kite";
    if (playing)
      message =
        game.otherBase.x > 0.5
          ? "Fly right to cross strings →"
          : "← Fly left to cross strings";
    if (cross) message = "Pull now! Click, tap or press Space";
    if (falling)
      message = falling.won
        ? "Kite cut! · " + projects[cuts - 1].textContent
        : "Your string snapped!";
    if (game.over)
      message = lives
        ? "You won the Jaipur kite duel!"
        : "Out of kites · Try again";
    setLabel(find("#duel-status"), message);
    pull.classList.toggle("ready", !!cross);
    setLabel(pull, game.cooldown > 0 && !falling ? "Reel" : "Pull");
  }

  function stop() {
    playing = false;
    keys.clear();
    cancelAnimationFrame(frame);
    header.classList.remove("play");
    pull.hidden = true;
    fly.textContent = game.over ? "Play again" : "Play duel";
    reward.hidden = game.cuts !== game.goal;
    if (!reward.hidden) {
      document.querySelector("#island").classList.add("champion");
      reward.textContent = "Gold kite unlocked on the island! See all eight projects ↑";
    }
    if (!game.over) game = createDuel();
    render();
  }
  function tick(now) {
    const elapsed = Math.min((now - last) / 1000, 0.08);
    last = now;
    const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
    if (keys.size)
      game.aim(
        game.target.x + axis("ArrowRight", "ArrowLeft") * elapsed * 0.64,
        game.target.y + axis("ArrowDown", "ArrowUp") * elapsed * 0.64,
      );
    // Keep the spring stable even on slower devices.
    const steps = Math.ceil(elapsed * 120);
    for (let i = 0; i < steps; i++) game.update(elapsed / steps);
    render();
    if (game.over) {
      stop();
      fly.focus({ preventScroll: true });
    } else frame = requestAnimationFrame(tick);
  }
  fly.onclick = () => {
    if (playing) return stop();
    game = createDuel();
    playing = true;
    header.classList.add("play");
    pull.hidden = false;
    reward.hidden = true;
    fly.textContent = "Exit";
    header.focus({ preventScroll: true });
    header.scrollIntoView({ block: "center", behavior: "instant" });
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  pull.onclick = () => {
    game.pull();
    header.focus({ preventScroll: true });
  };
  function steer(event) {
    if (!playing || !event.isPrimary) return;
    const rect = svg.getBoundingClientRect();
    game.aim(
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height,
    );
  }
  svg.onpointermove = steer;
  svg.onpointerdown = (event) => {
    if (!playing || !event.isPrimary || event.button !== 0) return;
    svg.setPointerCapture(event.pointerId);
    header.focus({ preventScroll: true });
    steer(event);
    if (event.pointerType !== "touch") game.pull();
  };
  svg.onpointerup = (event) => {
    if (playing && event.isPrimary && event.pointerType === "touch")
      game.pull();
  };
  header.onkeydown = (event) => {
    if (!playing) return;
    if (event.key === "Escape") {
      stop();
      fly.focus({ preventScroll: true });
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      keys.add(event.key);
    } else if (event.code === "Space" && event.target === header) {
      event.preventDefault();
      if (!event.repeat) game.pull();
    }
  };
  header.onkeyup = (event) => keys.delete(event.key);
  header.onfocusout = () => keys.clear();
  window.addEventListener("blur", () => keys.clear());
  new ResizeObserver(layout).observe(svg);
  layout();
}
