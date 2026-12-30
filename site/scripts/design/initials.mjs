import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = "http://127.0.0.1:5173/";
const dir = "/tmp/ngfolio";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await mkdir(dir, { recursive: true });
await mkdir("../preview", { recursive: true });
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (msg) => {
    if (msg.text().includes("Skipping opening")) errors.push(msg.text());
  });
  await p.evaluateOnNewDocument(() => {
    window.openings = [];
    const observer = new MutationObserver(() => {
      const home = document.querySelector("#home[data-intro=playing]");
      if (!home) return;
      const initials = Array.from(home.querySelectorAll("[data-initial]"));
      const rects = initials.map((el) => el.getBoundingClientRect());
      window.openings.push({
        text: initials.map((el) => el.textContent).join(""),
        center: (rects[0].left + rects[2].right) / 2,
        baseline: rects[0].top - rects[1].top,
      });
    });
    observer.observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-intro"],
    });
  });
  const go = async (hash) => {
    await p.goto(url + hash, { waitUntil: "domcontentloaded" });
    await p.waitForSelector("#home");
  };
  const complete = async () =>
    await p.waitForSelector("#home:not([data-intro])");
  const count = () => p.evaluate(() => window.openings.length);
  await p.setViewport({ width: 1280, height: 800 });
  await go("");
  await complete();
  assert.equal(await count(), 1);
  await p.reload({ waitUntil: "domcontentloaded" });
  await complete();
  assert.equal(await count(), 0);
  await go("?intro=1#projects");
  await complete();
  assert.equal(await count(), 0);
  await go("?intro=1#case/InvoiceReferee");
  await p.waitForSelector("dialog[open]");
  assert.equal(await count(), 0);
  await go("?intro=1&test=skip");
  await p.waitForSelector("[data-intro=playing]");
  await p.mouse.wheel({ deltaY: 140 });
  await complete();
  assert.equal(
    await p.$eval("h1 b", (el) => getComputedStyle(el).transform),
    "none",
  );
  console.log("First visit, reload, anchors, case and scroll skip passed");
  await p.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await go("?intro=1&test=reduce");
  await complete();
  assert.equal(await count(), 0);
  await p.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "no-preference" },
  ]);
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
  ]) {
    await p.setViewport({ width, height });
    const file = dir + "/entry-" + width + ".webm";
    const recording = await p.screencast({ path: file, fps: 30 });
    await go("?intro=1&width=" + width);
    await complete();
    const [first] = await p.evaluate(() => window.openings);
    console.log(width, first);
    assert.equal(first.text, "NN.");
    assert.ok(
      Math.abs(first.center - width / 2) < 2 && Math.abs(first.baseline) < 2,
    );
    await p.waitForSelector(".stage.ready");
    await wait(950);
    await recording.stop();
    exportOpening(file, width);
    await p.click(".pass");
    await p.waitForSelector(".hint a");
    await p.keyboard.press("Enter");
    await p.waitForSelector(".pass[aria-pressed=false]");
  }
  assert.deepEqual(errors, []);
  console.log("Intro and pass controls passed");
} finally {
  await browser.close();
}
// Drop frames from the previous navigation. The initial wordmark is the
// first scene with ink across the middle and a clear upper third.
function exportOpening(file, width) {
  const pixels = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      file,
      "-vf",
      "scale=80:80,format=gray",
      "-f",
      "rawvideo",
      "-",
    ],
    { maxBuffer: 8000000 },
  );
  let offset = 0;
  for (; offset < pixels.length; offset += 6400) {
    const top = pixels.subarray(offset, offset + 80 * 26);
    const center = pixels.subarray(offset + 80 * 35, offset + 80 * 45);
    if (!top.some((v) => v < 175) && center.some((v) => v < 90)) break;
  }
  assert.ok(offset < pixels.length, "Initials missing from recording");
  const out =
    "../preview/intro-" + (width > 760 ? "desktop" : "mobile") + ".mp4";
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    file,
    "-ss",
    String(offset / 6400 / 30),
    "-an",
    "-pix_fmt",
    "yuv420p",
    "-c:v",
    "libx264",
    "-crf",
    "15",
    "-movflags",
    "+faststart",
    out,
  ]);
}
