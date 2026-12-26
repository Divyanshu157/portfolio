const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const server = spawn(process.execPath, ["scripts/serve.cjs"], {
  env: { ...process.env, PORT: "8189" },
});
let browser;
(async () => {
  await once(server.stdout, "data");
  browser = await chromium.launch(
    process.platform === "win32" ? { channel: "chrome" } : {},
  );
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.route("https://api.github.com/**", (route) =>
    route.fulfill({
      json: route.request().url().includes("events")
        ? [{ created_at: new Date().toISOString() }]
        : [{ name: "portfolio" }],
    }),
  );
  await page.goto("http://127.0.0.1:8189/");
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("#projects button").count(), 8);
  assert.equal(await page.locator("#system option").count(), 8);
  assert.deepEqual(
    await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .filter((a) => !document.getElementById(a.hash.slice(1)))
        .map((a) => a.hash),
    ),
    [],
  );
  for (const width of [320, 390, 768, 961, 1280, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    const overflow = await page.evaluate(() =>
      [document.documentElement, document.querySelector("nav")].map(
        (e) => e.scrollWidth - e.clientWidth,
      ),
    );
    console.log("Overflow", width, overflow);
    if (overflow.some((v) => v > 1)) errors.push("Overflow " + width);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  const layouts = await page.evaluate(() => {
    const style = selector => getComputedStyle(document.querySelector(selector));
    return [style("#impact").display, style(".client-work").display,
      style(".award-panel svg").width, style("#notes details").paddingTop];
  });
  assert.deepEqual(layouts, ["grid", "grid", "76px", "22px"]);
  assert(await page.locator("#workflow-controls").isVisible());
  assert(await page.locator("#workflow-summary").isHidden());
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  for (const mode of ["dark", "light"]) {
    if (mode === "light") await page.click("#theme");
    const results = await page.evaluate(async () =>
      (
        await axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
          },
        })
      ).violations.map((v) => [
        v.id,
        v.nodes.map((n) => n.target.join(",")).slice(0, 12),
        v.nodes[0].failureSummary,
      ]),
    );
    console.log(mode, JSON.stringify(results));
    if (results.length) errors.push(mode + " accessibility");
  }
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 820 });
    await page.keyboard.press("Control+k");
    await page.fill("#query", "What did you build with Azure?");
    await page.press("#query", "Enter");
    await page.waitForFunction(() =>
      document.querySelector("#answer").textContent.includes("Azure"),
    );
    await page.keyboard.press("Escape");
    await page.click("#commands");
    await page.click("#choices button:text-is('developer')");
    assert(await page.locator("html.developer").count());
    await page.click("#choices button:text-is('developer')");
    await page.click("#choices button:text-is('projects')");
    assert(page.url().endsWith("#work"));
    await page.locator("#projects button").first().click();
    await page.click("#flow button:last-child");
    assert.match(await page.innerText("#stage"), /résumé/);
    await page.keyboard.press("Escape");
    await page.selectOption("#system", { index: 3 });
    await page.click("#inspect");
    assert.equal(await page.innerText("#study-title"), "MeetMate");
    await page.click("#study form button");
    await page.locator("#activity").scrollIntoViewIfNeeded();
    await page.waitForSelector("#heat span");
    assert.equal(await page.locator("#heat span").count(), 28);
    await page.locator("#game").scrollIntoViewIfNeeded();
    await page.click("#island");
    assert(await page.locator("#blocks").evaluate(canvas =>
      canvas.getContext("2d").getImageData(220,290,1,1).data[3] > 0));
    await page.click("#fly");
    assert.equal(await page.innerText("#fly"), "Exit");
    await page.keyboard.press("Escape");
    assert.equal(await page.innerText("#fly"), "Play duel");
    await page.click("#theme");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 320, height: 750 });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  const frames = await page.evaluate(() => {
    const fields = [...document.querySelectorAll(".fields strong")];
    return [2000, 6000, 10000].map(time => {
      fields.forEach(el => {
        const animation = el.getAnimations()[0];
        animation.pause();
        animation.currentTime = time;
      });
      return [document.querySelector(".role span").getBoundingClientRect().x,
        ...fields.filter(el => el.clientWidth > 0 && el.clientWidth >= el.scrollWidth).map(el => el.textContent)];
    });
  });
  assert.deepEqual(frames, ["Software Engineering", "AI Engineering", "Pharma Consultancy"].map(label => [frames[0][0], label]));
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  // Test a first visit with smooth scrolling before any lower section is visible.
  for (const width of [390, 1440]) {
    await page.setViewportSize({width, height: 850});
    await page.goto("http://127.0.0.1:8189/?first=" + width);
    await page.evaluate(() => document.fonts.ready);
    if (width < 960) await page.click("#toggle");
    await page.click("#links a[href='#proof']");
    await page.waitForFunction(() => {
      const proof = document.getElementById("proof");
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      return Math.abs(proof.getBoundingClientRect().top - inset) <= 2 &&
        document.querySelector("nav .active").hash === "#proof";
    });
  }
  await page.setViewportSize({width:320,height:750});
  await page.click("#toggle");
  await page.click("#links a[href='#skills']");
  await page.locator(".skill-filters button").nth(1).click();
  assert((await page.locator(".toolkit li[hidden]").count()) > 0);
  let delayed;
  await page.route("https://api.github.com/**/events/**", route => { delayed = route; });
  await page.goto("http://127.0.0.1:8189/?slow#community");
  await page.locator("#activity").scrollIntoViewIfNeeded();
  await page.locator("#events").filter({hasText:"Loading recent"}).waitFor();
  await page.locator("#repositories a").first().waitFor();
  await delayed.abort();
  await page.locator("#events").filter({hasText:"unavailable"}).waitFor();
  await page.route("**/studies.js", route => route.abort());
  await page.goto("http://127.0.0.1:8189/?missing-script");
  assert(await page.locator("#workflow-controls").isHidden());
  assert(await page.locator("#diagram").isHidden());
  assert.match(await page.innerText("#workflow-summary"), /npm run preview/);
  await page.goto("http://127.0.0.1:8189/cv.html");
  assert.equal(await page.innerText("h1"), "Divyanshu Sharma");
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
})()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    server.kill();
  });
