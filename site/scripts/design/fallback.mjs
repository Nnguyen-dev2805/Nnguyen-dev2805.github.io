import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage();
  await p.setViewport({ width: 390, height: 844 });
  await p.goto("http://127.0.0.1:5173", { waitUntil: "networkidle2" });
  await p.waitForSelector(".flat");
  await p.screenshot({ path: "/tmp/ngfolio/fallback.png" });
  await p.click(".pass");
  await p.waitForSelector('.flat-rear[src="/back.webp"]');
  assert.equal(
    await p.$eval(".pass", (el) => el.getAttribute("aria-pressed")),
    "true",
  );
  console.log("Fallback passed");
} finally {
  await browser.close();
}
