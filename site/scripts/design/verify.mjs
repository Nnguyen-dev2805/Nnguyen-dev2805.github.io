import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const out = "../preview/";
await mkdir("/tmp/ngfolio", { recursive: true });
try {
  const p = await browser.newPage(),
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle2" });
  await p.waitForSelector(".stage.ready");
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images, (i) => {
        i.loading = "eager";
        return i.decode();
      }),
    );
  });
  const shot = async (name, fullPage = false) => {
    await wait(300);
    await p.screenshot({ path: name + ".png", fullPage });
  };
  for (const [width, height] of [
    [1440, 900],
    [1420, 1220],
    [1920, 1080],
    [1280, 720],
    [1024, 768],
    [900, 680],
    [768, 1024],
    [844, 390],
    [320, 568],
    [375, 667],
    [430, 932],
    [390, 844],
  ]) {
    await p.setViewport({ width, height });
    await wait(150);
    const state = await p.evaluate(() => {
      const rect = (s) => document.querySelector(s).getBoundingClientRect();
      const talk = rect(".talk"),
        pass = rect(".pass");
      return [
        document.documentElement.scrollWidth <= innerWidth,
        pass.right <= innerWidth,
        pass.top > 0,
        talk.width === 0 || pass.top > talk.bottom || pass.right < talk.left,
      ];
    });
    console.log(width, state);
    assert.ok(state.slice(0, 3).every(Boolean));
    await shot("/tmp/ngfolio/screen" + width);
    if (width === 1440 || width === 390) {
      await shot(out + (width === 1440 ? "home" : "mobile"));
      assert.equal(
        await p.$("#playground,#expertise,nav a[href='#playground']"),
        null,
      );
      assert.equal((await p.$$(".piece")).length, 4);
      await shot(out + (width === 1440 ? "desktop-full" : "mobile-full"), true);
      await p.click(".sound");
      await p.waitForSelector(".volume input", { visible: true });
      await p.focus(".volume input");
      await p.keyboard.press("ArrowRight");
      assert.equal(
        await p.$eval(".volume output", (el) => el.textContent),
        width === 1440 ? "49%" : "50%",
      );
      await p.click(".sound");
      await p.waitForSelector(".volume", { hidden: true });
      await p.click(".pass");
      await wait(300);
      assert.equal(
        await p.$eval(".pass", (el) => el.getAttribute("aria-pressed")),
        "true",
      );
      if (width === 1440) await shot("/tmp/ngfolio/back");
      await p.keyboard.press("Enter");
      await wait(150);
      assert.equal(
        await p.$eval(".pass", (el) => el.getAttribute("aria-pressed")),
        "false",
      );
      if (width === 390) await p.click(".burger");
      await p.click('nav a[href="#projects"]');
      await wait(200);
      for (let i = 1; i <= 4; i++) {
        const piece = ".piece:nth-child(" + i + ")";
        const run = piece + " .run";
        // Resizing preserves the solved board. Reset only the puzzle by
        // reloading before the second run so both widths test the same path.
        if (i === 4 && (await p.$(piece + " .solved"))) {
          await p.reload({ waitUntil: "networkidle2" });
          await p.waitForSelector(run);
        }
        await p.click(run);
        if (i < 4) {
          await p.waitForSelector(piece + " .s1");
          await p.click(run);
          await p.waitForSelector(piece + " .s2");
          await p.click(run);
          await p.waitForSelector(piece + " .s0");
        } else {
          await p.waitForFunction(() =>
            document
              .querySelector(".piece .stat")
              .textContent.includes("2 / 2"),
          );
        }
        await p.click(piece + " .project");
        await p.waitForSelector("dialog[open]");
        await p.click(".steps button:last-child");
        assert.equal(
          await p.$eval(".steps button:last-child", (el) =>
            el.getAttribute("aria-pressed"),
          ),
          "true",
        );
        assert(
          await p.$eval("dialog", (el) => el.clientWidth >= el.scrollWidth),
        );
        if (i === 1) await shot("/tmp/ngfolio/dialog" + width);
        await p.click("dialog .links .more");
        if (i !== 3)
          assert.equal(
            await p.$eval("dialog .steps button:first-child", (el) =>
              el.getAttribute("aria-pressed"),
            ),
            "true",
          );
        await p.keyboard.press("Escape");
        await p.waitForFunction(
          () =>
            !document.querySelector("dialog[open]") &&
            !location.hash.startsWith("#case/"),
        );
        await p.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
      }
      for (const record of await p.$$(".record")) {
        await record.click();
        await p.waitForSelector("dialog[open]");
        await p.evaluate(async () =>
          Promise.all(
            Array.from(document.querySelectorAll("dialog img"), (i) =>
              i.decode(),
            ),
          ),
        );
        await p.click(".close");
      }
      await p.click(".strip button:last-child");
      await p.click(".up");
      await wait(150);
      assert.equal(await p.evaluate(() => scrollY), 0);
    }
  }
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await browser.close();
}
