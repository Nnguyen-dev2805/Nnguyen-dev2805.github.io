import puppeteer from "puppeteer-core";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await puppeteer.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 620],
  ]) {
    await p.setViewport({ width, height });
    await p.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    await p.goto("http://127.0.0.1:5173/studies.html", {
      waitUntil: "networkidle2",
    });
    for (const n of [1, 2, 3]) {
      await p.click("nav button:nth-child(" + n + ")");
      await new Promise((res) => setTimeout(res, 250));
      const screen = await p.screenshot({ fullPage: true });
      await sharp(screen)
        .resize(Math.min(880, width))
        .png()
        .toFile("/tmp/demo-" + width + "-" + n + ".png");
      if (width === 1440)
        await sharp(screen)
          .webp({ quality: 90 })
          .toFile("../research/effect-" + n + ".webp");
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      );
      if (n === 2) {
        await p.click(".panel button:nth-child(2)");
        assert.equal(
          await p.$eval(".costs [aria-pressed=true]", (el) =>
            el.textContent.includes("250.000"),
          ),
          true,
        );
      } else {
        await p.focus("input");
        await p.keyboard.press("End");
        assert.equal(await p.$eval("input", (el) => el.value), "100");
        if (n === 3)
          assert.equal(
            await p.$eval(".verdict", (el) => el.textContent),
            "Đã chọn",
          );
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await browser.close();
}
