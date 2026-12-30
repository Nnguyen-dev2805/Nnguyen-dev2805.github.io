// Capture only the site's Web Audio output and mux it with the hero demo.
import puppeteer from "puppeteer-core";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const browser = await puppeteer.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const path = "/tmp/ngfolio";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await mkdir(path, { recursive: true });
  await mkdir("../preview", { recursive: true });
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.setViewport({ width: 1360, height: 820 });
  await p.evaluateOnNewDocument(() => {
    const create = AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor = function () {
      const limiter = create.call(this);
      const stream = this.createMediaStreamDestination();
      limiter.connect(stream);
      const recorder = new MediaRecorder(stream.stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      const start = performance.now();
      recorder.start();
      window.finishAudio = () =>
        new Promise((resolve) => {
          recorder.onstop = () => {
            const file = new FileReader();
            file.onload = () =>
              resolve({ start, data: file.result.split(",")[1] });
            file.readAsDataURL(new Blob(chunks));
          };
          recorder.stop();
        });
      return limiter;
    };
  });
  await p.goto("http://127.0.0.1:5173", { waitUntil: "networkidle2" });
  await p.waitForSelector(".stage.ready");
  await wait(1300);
  assert.equal(await p.evaluate(() => typeof window.finishAudio), "undefined");
  const video = await p.screencast({ path: path + "/hero.webm", fps: 30 });
  const origin = await p.evaluate(() => performance.now());
  await wait(850);
  await p.click(".sound");
  await p.waitForSelector(".volume input");
  await wait(750);
  await p.mouse.move(999, 427, { steps: 12 });
  await p.mouse.down();
  await p.mouse.move(810, 492, { steps: 17 });
  await wait(220);
  const left = await p.$eval(".pass", (el) => el.getBoundingClientRect().left);
  await p.mouse.up();
  await p.mouse.move(770, 650);
  await wait(1550);
  assert.ok(
    (await p.$eval(".pass", (el) => el.getBoundingClientRect().left)) >
      left + 65,
  );
  await p.click(".pass");
  await p.waitForSelector(".hint a");
  await p.mouse.move(810, 635);
  await wait(1850);
  await p.click(".pass");
  await p.mouse.move(500, 590);
  await wait(1300);
  await p.mouse.move(1000, 430, { steps: 8 });
  await p.mouse.down();
  await p.mouse.move(1100, 455, { steps: 12 });
  await p.mouse.up();
  await p.mouse.move(690, 675);
  await wait(1800);
  const { start, data } = await p.evaluate(() => window.finishAudio());
  await p.click(".sound");
  await p.waitForSelector(".volume", { hidden: true });
  await wait(450);
  await video.stop();
  await writeFile(path + "/effects.webm", Buffer.from(data, "base64"));
  assert.deepEqual(errors, []);
  const at = Math.round(start - origin);
  console.log("Audio offset", at, "ms");
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    path + "/hero.webm",
    "-i",
    path + "/effects.webm",
    "-map",
    "0:v",
    "-map",
    "1:a",
    "-af",
    "adelay=" + at + ":all=1",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "17",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    "../preview/hero.mp4",
  ]);
  console.log("Motion and audio passed");
} finally {
  await browser.close();
}
