import { mini } from "./mini";
import QRCode from "qrcode";
const ink = "#17181a",
  avocado = "#b9e769",
  white = "#fafaf8";
const sans = '"Inter Variable", Arial',
  mono = '"JetBrains Mono Variable", monospace';
function paper(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d", { willReadFrequently: true });
}
function text(ctx, title, x, y, font, color = white, space = 0) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.letterSpacing = space + "px";
  ctx.fillText(title, x, y);
  ctx.letterSpacing = "0px";
}
function grain(c, level) {
  const { width: w, height: h } = c.canvas,
    image = c.getImageData(0, 0, w, h);
  for (let i = 0; i < image.data.length; i += 4) {
    let s = level * (Math.random() - 0.5);
    for (let j = 0; j < 3; j++) image.data[i + j] += s;
  }
  c.putImageData(image, 0, 0);
}
function printMini(c, x, y, size, color, eyes) {
  c.save();
  c.translate(x, y);
  c.scale(size / 220, size / 220);
  c.translate(-100, -110);
  if (color === white) {
    c.save();
    c.translate(54, 31);
    c.fillStyle = white;
    c.fill(new Path2D(mini.spark));
    c.restore();
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  c.fillStyle = color;
  c.translate(100, 120);
  c.rotate((mini.tilt * Math.PI) / 180);
  c.translate(-100, -120);
  const body = new Path2D(mini.body),
    ring = new Path2D(mini.ring);
  c.strokeStyle = color;
  c.lineWidth = 19;
  c.stroke(body);
  c.stroke(ring);
  c.translate(100, 137);
  c.beginPath();
  c.arc(0, 0, 49, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  c.fillStyle = eyes;
  for (const dx of mini.eyes) {
    c.beginPath();
    c.roundRect(dx - 8, -17, 16, 34, 8);
    c.fill();
  }
  c.restore();
}
function seal(c, x, y) {
  c.save();
  c.translate(x, y);
  const g = c.createConicGradient(-1, 0, 0);
  [
    "#c8ced8",
    "#fce7c9",
    "#f9f6ff",
    "#9aabc3",
    "#bdfbff",
    "#e8c9f7",
    "#f0eed9",
    "#a4a0b8",
    "#ffffff",
    "#abdef1",
    "#c8ced8",
  ].forEach((k, i) => g.addColorStop(i / 10, k));
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 69, 0, 2 * Math.PI);
  c.fill();
  c.strokeStyle = "#39393980";
  c.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    c.beginPath();
    c.ellipse(0, 0, 31, 61, (i * Math.PI) / 24, 0, Math.PI * 2);
    c.stroke();
  }
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 49, 0, 2 * Math.PI);
  c.fill();
  c.globalAlpha = 0.68;
  printMini(c, 0, -4, 80, ink, white);
  c.restore();
}
export function cardPrint(img, back = false) {
  const c = paper(960, 1376);
  const g = c.createLinearGradient(0, 0, 850, 1376);
  g.addColorStop(0, "#323335");
  g.addColorStop(0.35, ink);
  g.addColorStop(1, "#101113");
  c.fillStyle = g;
  c.fillRect(0, 0, 960, 1376);
  if (back) {
    const wordmark = "700 78px " + sans;
    text(c, "ichibo", 50, 108, wordmark, white, -4);
    c.letterSpacing = "-4px";
    const dotX = 50 + c.measureText("ichibo").width + 12;
    c.letterSpacing = "0px";
    c.beginPath();
    c.arc(dotX, 100, 9, 0, 2 * Math.PI);
    c.fillStyle = "#ff6028";
    c.fill();
  } else {
    printMini(c, 99, 77, 108, white, ink);
  }
  text(c, "ID — 2805", 666, 98, "500 34px " + mono, white, 2);
  c.fillStyle = avocado;
  c.fillRect(882, 74, 22, 22);
  if (!back) {
    c.save();
    c.beginPath();
    c.roundRect(42, 159, 876, 820, 18);
    c.clip();
    const studio = c.createLinearGradient(42, 159, 910, 910);
    studio.addColorStop(0, "#f3f1ea");
    studio.addColorStop(0.6, "#c6c7c6");
    studio.addColorStop(1, "#989895");
    c.fillStyle = studio;
    c.fillRect(42, 159, 876, 820);
    c.drawImage(img, 77, 200, 810, (810 * img.height) / img.width);
    c.restore();
    for (let [x, y, sx, sy] of [
      [78, 198, 1, 1],
      [882, 198, -1, 1],
      [78, 940, 1, -1],
      [882, 940, -1, -1],
    ]) {
      c.fillStyle = white;
      c.fillRect(x, y, 48 * sx, 5 * sy);
      c.fillRect(x, y, 5 * sx, 48 * sy);
    }

    text(c, "Trương Nhất Nguyên", 44, 1093, "650 81px " + sans, white, -4);
    text(c, "AI / LLM ENGINEER", 49, 1161, "500 39px " + mono, "#dfdfdf", 2);
    c.fillStyle = "#777";
    c.fillRect(47, 1203, 864, 2);
    c.fillStyle = white;
    for (let x = 50, i = 2; x < 507; i++) {
      let w = [4, 7, 2, 3, 10, 3, 2, 5, 3, 2, 7, 3, 9][i % 13];
      c.fillRect(x, 1248, w, 76);
      x += w + [6, 3, 4, 3, 9, 2, 5][i % 7];
    }
    text(c, "VN", 658, 1301, "500 38px " + mono);
    seal(c, 838, 1280);
  } else {
    c.fillStyle = "#555658";
    c.fillRect(52, 958, 856, 2);
    const qr = QRCode.create("https://github.com/Nnguyen-dev2805", {
      errorCorrectionLevel: "M",
    }).modules;
    const unit = 9,
      border = 4,
      size = (qr.size + border * 2) * unit;
    c.fillStyle = white;
    c.fillRect(908 - size, 1318 - size, size, size);
    c.fillStyle = "#101010";
    for (let y = 0; y < qr.size; y++)
      for (let x = 0; x < qr.size; x++)
        if (qr.get(y, x))
          c.fillRect(
            908 - size + (x + border) * unit,
            1318 - size + (y + border) * unit,
            unit,
            unit,
          );
    text(c, "Nhất Nguyên", 49, 1116, "680 80px " + sans, white, -5);
    text(c, "AI / LLM ENGINEER", 54, 1180, "550 31px " + mono, white, 2);
    text(c, "GitHub ↗", 54, 1296, "600 40px " + sans, avocado);
  }
  grain(c, 16);
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.roundRect(371, 61, 218, 45, 23);
  c.fill();
  return c.canvas;
}
export function ribbonPrint() {
  const c = paper(240, 2400);
  c.fillStyle = avocado;
  c.fillRect(0, 0, 240, 2400);
  // The stitched return is printed once, directly above the swivel.
  c.save();
  c.translate(120, 2400);
  c.rotate(-Math.PI / 2);
  for (let x = 230; x < 2400; x += 1140) {
    text(c, "AI / LLM", x, 36, "790 99px " + sans, ink, -4);
    c.save();
    c.translate(x + 486, 0);
    c.scale(1.8, 1.8);
    c.fillStyle = ink;
    c.fill(new Path2D(mini.spark));
    c.restore();
    text(c, "NHẤT NGUYÊN", x + 572, 26, "760 68px " + sans, ink, -2);
  }
  c.restore();
  const g = c.createLinearGradient(0, 0, 240, 0);
  [
    "#0b160d95",
    "#fff9",
    "#10181031",
    "#fff0",
    "#16201222",
    "#fff5",
    "#0d170daa",
  ].forEach((v, i) =>
    g.addColorStop([0, 0.025, 0.07, 0.32, 0.93, 0.966, 1][i], v),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, 240, 2400);
  // Diagonal twill with reinforced selvages and inset running stitches.
  const tile = paper(24, 24);
  for (let y = 0; y < 24; y += 6) {
    for (let x = 0; x < 24; x += 6) {
      const raised = (x + y) % 24 < 12;
      tile.fillStyle = raised ? "#fffff441" : "#10190930";
      tile.fillRect(x, y, 5, 3);
      tile.fillStyle = raised ? "#15190526" : "#ffffed1c";
      tile.fillRect(x, y + 3, 5, 2);
    }
  }
  c.fillStyle = c.createPattern(tile.canvas, "repeat");
  c.fillRect(0, 0, 240, 2400);
  for (const x of [8, 226]) {
    c.fillStyle = "#25341ba8";
    c.fillRect(x, 0, 6, 2400);
  }
  c.lineWidth = 3;
  c.setLineDash([13, 7]);
  c.strokeStyle = "#35491c9c";
  c.strokeRect(24, -10, 192, 2375);
  c.beginPath();
  c.moveTo(24, 2224);
  c.lineTo(216, 2365);
  c.moveTo(216, 2224);
  c.lineTo(24, 2365);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = ink;
  c.fillRect(0, 2203, 240, 18);
  c.fillStyle = "#ff6028";
  c.fillRect(25, 2203, 61, 18);
  const fold = c.createLinearGradient(0, 2280, 0, 2359);
  fold.addColorStop(0, "#15240300");
  fold.addColorStop(0.48, "#ffffff45");
  fold.addColorStop(1, "#101606af");
  c.fillStyle = fold;
  c.fillRect(0, 2280, 240, 120);
  grain(c, 19);
  return c.canvas;
}
export function polishedSteel() {
  const c = paper(512, 512);
  const g = c.createLinearGradient(12, 25, 505, 478);
  [
    ["#111", 0],
    ["#888", 0.13],
    ["#fff", 0.14],
    ["#fff", 0.25],
    ["#343538", 0.28],
    ["#747579", 0.34],
    ["#fafafa", 0.36],
    ["#fff", 0.43],
    ["#171719", 0.44],
    ["#0e0e11", 0.51],
    ["#c3c5ca", 0.54],
    ["#fefeff", 0.66],
    ["#58595c", 0.68],
    ["#171717", 0.73],
    ["#fff", 0.79],
    ["#888", 1],
  ].forEach(([k, x]) => g.addColorStop(x, k));
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  return c.canvas;
}
