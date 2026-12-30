import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "no-preference" },
  ]);
  await page.goto("http://127.0.0.1:5173/#projects", {
    waitUntil: "networkidle2",
  });
  for (const [width, height] of [
    [1440, 900],
    [1060, 625],
    [901, 700],
    [768, 1024],
    [390, 844],
    [375, 667],
    [360, 640],
    [360, 680],
  ]) {
    await page.setViewport({ width, height });
    await page.waitForSelector(".reel");
    for (let i = 0; i < 12; i++) {
      await page.evaluate((frame) => {
        const el = document.querySelector(".reel");
        window.scrollTo({
          top:
            el.offsetTop +
            ((el.offsetHeight - innerHeight) * (frame + 0.45)) / 12,
          behavior: "instant",
        });
      }, i);
      await page.waitForFunction(
        (frame) =>
          document.querySelectorAll(".entry")[Math.floor(frame / 3)].dataset
            .current === "true" &&
          document
            .querySelectorAll(".timeline button")
            [frame % 3].getAttribute("aria-pressed") === "true",
        {},
        i,
      );
      assert.ok(
        await page.evaluate(() => {
          const b = document
            .querySelector(".pin .wrap")
            .getBoundingClientRect();
          return (
            b.top >= 0 &&
            b.bottom <= innerHeight &&
            document.body.scrollWidth <= innerWidth
          );
        }),
        "Overflow at " + width + " frame " + i,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 550));
    const y = await page.evaluate(() => scrollY);
    await page.click('.entry[data-current="true"] .case-link');
    await page.waitForSelector("dialog[open]");
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      () => location.hash === "#projects" && !document.querySelector("dialog"),
    );
    await new Promise((resolve) => setTimeout(resolve, 500));
    assert.equal(await page.evaluate(() => scrollY), y);
    assert.ok(
      await page.evaluate(() => document.activeElement.matches(".case-link")),
      "Restore focus",
    );
    console.log(width, "PASS");
  }
  await page.setViewport({ width: 844, height: 390 });
  await page.waitForSelector(".piece:last-child");
  await page.setViewport({ width: 390, height: 844 });
  await page.waitForSelector('.entry:last-child[data-current="true"]');
  await page.waitForSelector(
    '.timeline button:last-child[aria-pressed="true"]',
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
