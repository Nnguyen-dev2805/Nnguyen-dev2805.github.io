import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.setViewport({ width: 1360, height: 820 });
  await p.goto("http://127.0.0.1:5173", { waitUntil: "networkidle2" });
  await p.waitForSelector(".stage.ready");
  await wait(1450);
  const v = await p.screencast({ path: "/tmp/ngfolio/tour.webm", fps: 30 });
  await wait(1150);
  await p.mouse.move(994, 424);
  await p.mouse.down();
  await p.mouse.move(812, 475, { steps: 17 });
  await wait(200);
  const left = await p.$eval(".pass", (el) => el.getBoundingClientRect().left);
  await p.mouse.up();
  await p.mouse.move(780, 700);
  await wait(1400);
  assert.ok(
    (await p.$eval(".pass", (el) => el.getBoundingClientRect().left)) >
      left + 60,
  );
  await p.click(".pass");
  await wait(1150);
  await p.click(".pass");
  await wait(1250);
  await p.click(".actions .pill");
  await wait(1400);
  await p.mouse.move(400, 430);
  await wait(450);
  await p.click('.entry[data-current="true"] .case-link');
  await wait(1100);
  await p.click(".steps button:nth-child(2)");
  await wait(870);
  await p.click(".steps button:last-child");
  await wait(1100);
  await p.click(".close");
  await wait(400);
  for (const index of [2, 3, 4]) {
    await p.click(".entry:nth-child(" + index + ") h3 button");
    await wait(1050);
    await p.click(".timeline button:nth-child(2)");
    await wait(850);
    await p.click(".timeline button:last-child");
    await wait(980);
  }
  await p.evaluate(() =>
    document.querySelector("#about").scrollIntoView({ behavior: "smooth" }),
  );
  await wait(1400);
  await p.click(".strip button:last-child");
  await wait(1100);
  await p.evaluate(() =>
    document
      .querySelector("#recognition")
      .scrollIntoView({ behavior: "smooth" }),
  );
  await wait(1400);
  await p.click(".record");
  await wait(1350);
  await p.click(".close");
  await p.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }),
  );
  await wait(1600);
  await p.click(".up");
  await wait(2200);
  await v.stop();
  assert.deepEqual(errors, []);
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    "/tmp/ngfolio/tour.webm",
    "-an",
    "-pix_fmt",
    "yuv420p",
    "-vcodec",
    "libx264",
    "-crf",
    "17",
    "-movflags",
    "+faststart",
    "../preview/portfolio.mp4",
  ]);
  console.log("Drag, flip and tour passed");
} finally {
  await browser.close();
}
