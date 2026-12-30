import puppeteer from "puppeteer-core";
import sharp from "sharp";
const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  p.on("pageerror", (e) => console.log("ERROR", e.message));
  p.on("console", (m) => {
    if (m.type() !== "debug") console.log(m.text().slice(0, 220));
  });
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle2" });
  await p.waitForSelector(".ready, .flat", { timeout: 5500 });
  for (const [w, h] of [
    [1440, 900],
    [1280, 720],
    [390, 844],
    [768, 1024],
  ]) {
    await p.setViewport({ width: w, height: h });
    await new Promise((r) => setTimeout(r, 440));
    const b = await p.screenshot({ fullPage: process.argv.includes("long") });
    await sharp(b)
      .resize(Math.min(w, 1100))
      .toFile("/tmp/ngfolio/" + w + ".png");
  }
} finally {
  await browser.close();
}
