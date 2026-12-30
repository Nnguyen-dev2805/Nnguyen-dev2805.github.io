import puppeteer from "puppeteer-core";
import { mkdir } from "node:fs/promises";
const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await mkdir("/tmp/ngfolio", { recursive: true });
try {
  const p = await browser.newPage();
  await p.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto("http://127.0.0.1:5173", { waitUntil: "networkidle2" });
  await p.waitForSelector(".ready");
  await p.addStyleTag({
    content:
      "header,.intro,.edge,.hint{visibility:hidden!important}#home{min-height:0!important}",
  });
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await p.setViewport({ width, height, deviceScaleFactor: 1.5 });
    await wait(380);
    for (let state of ["front", "rear"]) {
      await p.screenshot({
        path: "/tmp/ngfolio/" + width + state + ".png",
        clip: { x: 0, y: 0, width, height: width === 390 ? 380 : 900 },
      });
      await p.click(".pass");
      await wait(350);
    }
  }
} finally {
  await browser.close();
}
