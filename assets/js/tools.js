(() => {
  const $ = (selector) => document.querySelector(selector);
  const root = document.documentElement;
  function theme(light) {
    root.dataset.theme = light ? "light" : "dark";
    $("#theme").textContent = light ? "☾" : "☀";
    $("#theme").setAttribute("aria-pressed", light);
    try {
      localStorage.setItem("portfolio-theme", root.dataset.theme);
    } catch {}
  }
  try {
    theme(localStorage.getItem("portfolio-theme") === "light");
  } catch {}
  $("#theme").onclick = () => theme(root.dataset.theme !== "light");
  const palette = $("#palette"),
    input = $("#query"),
    output = $("#answer");
  const targets = {
    impact: "impact",
    about: "about",
    now: "now",
    experience: "path",
    awards: "highlights",
    projects: "work",
    architecture: "architecture",
    skills: "skills",
    github: "community",
    credentials: "proof",
    articles: "notes",
    playground: "game",
    contact: "contact",
  };
  const commands = [
    ...Object.keys(targets),
    "resume",
    "theme",
    "developer",
    "help",
  ];
  function portfolioFacts() {
    const elements = document.querySelectorAll(
      "#projects article, .timeline article, .client-work article, #highlights .award-panel, #about p, .now, .contributions > div, #badges h3, .skill-group, .contact-email, #coding",
    );
    return [...elements].map((el) => {
      const fields = [...el.querySelectorAll("h3,p,li,small")];
      const content = fields.length
        ? fields.map((n) => n.textContent.trim()).join(" ")
        : el.textContent;
      return content.replace(/\s+/g, " ").trim();
    });
  }
  let turn = 0;
  async function ask(text) {
    const current = ++turn;
    const words = text.toLowerCase().match(/[a-z0-9+#.]+/g) || [];
    const terms = [
      ...new Set(
        words.filter(
          (w) =>
            w.length > 2 &&
            !/^(the|for|you|what|did|and|are|does|your|with|how|has|his|can|tell|about|divyanshu|work|where|who|built|build|which)$/.test(
              w,
            ),
        ),
      ),
    ];
    const related = {
      education: "college",
      experience: "programmers.io",
      employer: "programmers.io",
      studied: "college",
      university: "college",
      location: "jaipur",
      email: "gmail.com",
      certifications: "fundamentals",
    };
    for (const word of words)
      if (Object.hasOwn(related, word)) terms.push(related[word]);
    const matches = portfolioFacts()
      .map((line) => ({
        line,
        score: terms.filter((t) => line.toLowerCase().includes(t)).length,
      }))
      .filter((m) => m.score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    if (!matches.length) {
      output.textContent =
        "I couldn’t find that in the portfolio. Try Azure, MeetMate, education or the contact command.";
      return;
    }
    output.textContent = "Portfolio match · " + matches[0].line;
    // Only use a model already available on the visitor's device.
    if (!window.LanguageModel) return;
    let session;
    try {
      if (
        (await window.LanguageModel.availability()) !== "available" ||
        current !== turn
      )
        return;
      session = await window.LanguageModel.create();
      const answer = await session.prompt(
        "Answer in two sentences using only these portfolio excerpts. Say when facts are missing.\n" +
          matches.map((m) => m.line).join("\n") +
          "\nQuestion: " +
          text,
      );
      if (current === turn) output.textContent = "On-device AI · " + answer;
    } catch {
      /* The matching excerpt remains available. */
    } finally {
      session?.destroy();
    }
  }
  function run(command) {
    turn++;
    const name = command.trim().toLowerCase().replace(/^\//, "");
    if (Object.hasOwn(targets, name)) {
      palette.close();
      const section = document.getElementById(targets[name]);
      location.hash = section.id;
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    } else if (name === "resume") location.href = "./cv.html";
    else if (name === "theme") $("#theme").click();
    else if (name === "developer") {
      const enabled = root.classList.toggle("developer");
      output.textContent = enabled
        ? "Developer mode on. Section IDs and rendering details are visible."
        : "Developer mode off.";
    } else if (!name || name === "help") {
      output.textContent =
        "Choose a destination, type a command, or ask a question. Answers use local portfolio text and on-device AI when available.";
    } else ask(command);
  }
  function options() {
    const list = $("#choices");
    list.replaceChildren();
    for (const command of commands.filter((c) =>
      c.includes(input.value.toLowerCase().trim()),
    )) {
      const button = document.createElement("button");
      button.textContent = command;
      button.onclick = () => run(command);
      list.append(button);
    }
  }
  input.oninput = options;
  input.onkeydown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      $("#choices button")?.focus();
    }
  };
  $("#choices").onkeydown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next =
        e.key === "ArrowDown"
          ? e.target.nextElementSibling
          : e.target.previousElementSibling;
      (next || input).focus();
    }
  };
  $("#terminal").onsubmit = (e) => {
    e.preventDefault();
    run(input.value);
  };
  $("#commands").onclick = () => {
    input.value = "";
    options();
    run("help");
    palette.showModal();
    input.focus();
  };
  palette.onclose = () => turn++;
  document.addEventListener("keydown", (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === "k" &&
      !$("#study").open
    ) {
      e.preventDefault();
      if (palette.open) palette.close();
      else $("#commands").click();
    }
  });
  const hints = {
    work: "CSS scroll snap · 5 s autoplay",
    game: "SVG · requestAnimationFrame",
    community: "GitHub REST · public events",
    architecture: "DOM · shared diagram",
    skills: "Data attributes · client-side filters",
  };
  document
    .querySelectorAll("section")
    .forEach((s) => (s.dataset.render = hints[s.id] || "Static HTML"));

  async function activity() {
    const api = "https://api.github.com/users/Divyanshu157/";
    async function get(path) {
      const result = await fetch(api + path, {
        signal: AbortSignal.timeout(8000),
      });
      if (!result.ok) throw Error("Unavailable");
      return result.json();
    }
    const status = $("#events");
    const waiting = setTimeout(() => {
      status.textContent = "Loading recent GitHub activity…";
    }, 350);
    get("events/public?per_page=100").then(events => {
      clearTimeout(waiting);
      if (!events.length) {
        status.textContent = "No recent public events to display.";
        return;
      }
      const dates = Array(28).fill(0);
      const today = Math.floor(Date.now() / 86400000);
      for (const event of events) {
        const i =
          27 - today + Math.floor(Date.parse(event.created_at) / 86400000);
        if (i >= 0 && i < 28) dates[i]++;
      }
      $("#events").textContent =
        dates.reduce((a, b) => a + b, 0) +
        " public events in 28 days · sampled from the latest " +
        events.length +
        " GitHub events";
      dates.forEach((count, i) => {
        const cell = document.createElement("span");
        cell.title =
          new Date((today - 27 + i) * 86400000).toISOString().slice(0, 10) +
          " · " +
          count +
          " events";
        cell.style.opacity = count ? Math.min(1, 0.35 + count * 0.13) : 0.12;
        $("#heat").append(cell);
      });
    }).catch(() => {
      clearTimeout(waiting);
      status.textContent = "Recent activity is unavailable. Visit GitHub to see my work.";
    });
    get("repos?sort=pushed&per_page=6").then(repos => {
      for (const repo of repos) {
        const link = document.createElement("a");
        link.href =
          "https://github.com/Divyanshu157/" + encodeURIComponent(repo.name);
        link.textContent = repo.name + " ↗";
        $("#repositories").append(link);
      }
    }).catch(() => {
      $("#repositories").textContent = "Repository list unavailable.";
    });
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      activity();
    }
  }, { rootMargin: "360px" });
  observer.observe($("#activity"));
})();
