import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";

const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewport({ width: 1280, height: 820 });
  await page.goto(process.env.URL || "http://127.0.0.1:5173/#home", {
    waitUntil: "networkidle0",
  });
  await page.waitForSelector(".stage.ready");
  await page.waitForSelector("#home[data-intro]", { hidden: true });
  const graphic = ".pass-orbit";
  const flip = async (rear) => {
    await page.click(".pass");
    await page.waitForSelector(
      graphic,
      rear ? { visible: true } : { hidden: true },
    );
    await wait(900);
  };
  await flip(true);
  const x = async (px) => {
    await page.mouse.move(px, 400);
    await wait(250);
    return page.$eval(
      ".pass-orbit .orbit-look",
      (el) => new DOMMatrix(getComputedStyle(el).transform).m41,
    );
  };
  assert.ok((await x(80)) < -5);
  assert.ok((await x(1230)) > 5);
  const stats = await page.$eval(graphic, (el) => {
    const sample = (selector, times) => {
      const e = el.querySelector(selector);
      const [a] = e.getAnimations();
      a.pause();
      return times.map((time) => {
        a.currentTime = time;
        return new DOMMatrix(getComputedStyle(e).transform);
      });
    };
    return [
      sample(".orbit-eyes", [0, 1080]).map((m) => m.m22),
      sample(".orbit-ring", [0, 2800]).map((m) => m.m12),
    ];
  });
  assert.ok(stats[0][0] > 0.99 && stats[0][1] < 0.2);
  assert.ok(stats[1][0] < 0 && stats[1][1] > 0);
  await page.mouse.move(940, 405);
  await page.mouse.down();
  await page.mouse.move(840, 474, { steps: 10 });
  await wait(300);
  const offset = await page.evaluate(() => {
    const mid = (s) => {
      const b = document.querySelector(s).getBoundingClientRect();
      return b.left + b.width / 2;
    };
    return Math.abs(mid(".pass") - mid(".pass-orbit"));
  });
  assert.ok(offset < 10, "Orbit should stay attached while dragging");
  await page.mouse.up();
  await wait(1000);
  await flip(false);
  await flip(true);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  assert.equal(
    await page.$eval(
      graphic,
      (el) => el.getAnimations({ subtree: true }).length,
    ),
    0,
  );
  assert.deepEqual(errors, []);
  console.log("Orbit passed", stats, offset);
} finally {
  await browser.close();
}
