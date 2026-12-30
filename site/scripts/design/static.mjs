import puppeteer from "puppeteer-core";
import sharp from "sharp";
const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  await p.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await p.setViewport({ width: 1280, height: 1060, deviceScaleFactor: 2 });
  await p.goto("http://127.0.0.1:5173", { waitUntil: "networkidle2" });
  await p.addStyleTag({
    content:
      "html,body,#home{background:transparent!important}#home{height:1060px!important;max-height:none;border:none}#home:before,.wave,header,.intro,.edge,.hint,.poster{visibility:hidden!important}.stage canvas{filter:none}",
  });
  await p.waitForSelector(".stage.ready");
  const rear = await p.evaluate(async () => {
    const { cardPrint } = await import("/src/print.js");
    return cardPrint(null, true).toDataURL().split(",")[1];
  });
  // Only the front poster includes the projected strap and hardware.
  await new Promise((r) => setTimeout(r, 420));
  const png = await p.screenshot({
    omitBackground: true,
    clip: { x: 688, y: 0, width: 500, height: 844 },
  });
  await sharp(png).webp({ quality: 90 }).toFile("public/front.webp");
  // The fallback overlays the live SVG on the flat rear print.
  await sharp(Buffer.from(rear, "base64"))
    .webp({ quality: 88 })
    .toFile("public/back.webp");
} finally {
  await browser.close();
}
