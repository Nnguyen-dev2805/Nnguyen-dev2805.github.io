import React, { useEffect, useRef } from "react";
export function Field() {
  const canvas = useRef();
  useEffect(() => {
    const el = canvas.current,
      c = el.getContext("2d"),
      reduce = matchMedia("(prefers-reduced-motion:reduce)");
    const pass = el.parentElement.querySelector(".pass");
    let driftX = 0,
      driftY = 0,
      reverse = 0;
    let frame = 0,
      W,
      H,
      px = 0.78,
      py = 0.5,
      mx = 0.78,
      my = 0.5,
      shown = false,
      last = 0;
    function paint(ms) {
      frame = 0;
      if (!shown && last) return;
      if (shown && !reduce.matches) frame = requestAnimationFrame(paint);
      if (last && ms - last < 41 && !reduce.matches) return;
      last = ms;
      const t = reduce.matches ? 0 : ms / 1000;
      px = reduce.matches ? 0.78 : px + (mx - px) * 0.09;
      py = reduce.matches ? 0.5 : py + (my - py) * 0.09;
      c.clearRect(0, 0, W, H);
      // A family of closed contours around the badge, like the lines
      // on a security print. A single accent travels along one contour.
      const mobile = W <= 760;
      const cx = W * (mobile ? 0.525 : 0.733),
        cy = H * (mobile ? 0.55 : 0.51);
      if (!reduce.matches && pass && !el.parentElement.dataset.intro) {
        const card = pass.getBoundingClientRect(),
          box = el.getBoundingClientRect();
        driftX +=
          ((card.left + card.width / 2 - box.left - cx) * 0.5 - driftX) * 0.12;
        driftY +=
          ((card.top + card.height / 2 - box.top - cy) * 0.33 - driftY) * 0.12;
        reverse +=
          (Number(pass.getAttribute("aria-pressed") === "true") - reverse) *
          0.11;
      } else driftX = driftY = reverse = 0;
      const base = Math.min(
        W * (mobile ? 0.5 : 0.264),
        H * (mobile ? 0.52 : 0.42),
        440,
      );
      c.save();
      c.translate(cx + driftX, cy + driftY);
      c.scale(base, base);
      c.rotate(
        -0.41 + 0.09 * Math.sin(t * 0.36) + (px - 0.5) * 0.12 + reverse * 0.48,
      );
      const count = mobile ? 24 : 36;
      for (let j = 0; j < count; j++) {
        const m = j / (count - 1);
        const accent = j === Math.floor(count * 0.75);
        const pulse = t * 0.34 + py * 0.65 + m * 0.79;
        c.beginPath();
        for (let n = 0; n <= 240; n++) {
          const a = (Math.PI * 2 * n) / 240;
          const r =
            0.54 +
            m * 0.59 +
            0.14 * Math.cos(3 * a + pulse) +
            0.06 * Math.sin(2 * a - pulse);
          const x = r * Math.cos(a),
            y = r * 0.81 * Math.sin(a);
          if (!n) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.closePath();
        c.strokeStyle = accent ? "#bfc4bc" : "#757671";
        c.globalAlpha = accent ? 0.73 : 0.15 + 0.17 * Math.sin(m * Math.PI);
        c.lineWidth = (accent ? 1.1 : 0.69) / base;
        c.stroke();
        if (accent) {
          const a = t * 0.37 + 2.95;
          const r =
            0.54 +
            m * 0.59 +
            0.14 * Math.cos(3 * a + pulse) +
            0.06 * Math.sin(2 * a - pulse);
          c.beginPath();
          c.arc(
            r * Math.cos(a),
            r * 0.81 * Math.sin(a),
            (mobile ? 3 : 4.5) / base,
            0,
            Math.PI * 2,
          );
          c.fillStyle = "#ff6028";
          c.globalAlpha = 1;
          c.fill();
        }
      }
      c.restore();
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function resize() {
      last = 0;
      W = el.clientWidth;
      H = el.clientHeight;
      const ratio = Math.min(2, devicePixelRatio);
      el.width = W * ratio;
      el.height = H * ratio;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      request();
    }
    function move(e) {
      if (!shown || reduce.matches) return;
      const box = el.getBoundingClientRect();
      mx = e.clientX / innerWidth;
      my = Math.max(0, Math.min(1, (e.clientY - box.top) / H));
    }
    const ro = new ResizeObserver(resize),
      io = new IntersectionObserver(([e]) => {
        shown = e.isIntersecting;
        request();
      });
    ro.observe(el);
    io.observe(el);
    window.addEventListener("pointermove", move);
    reduce.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      reduce.removeEventListener("change", request);
    };
  }, []);
  return <canvas className="wave" ref={canvas} aria-hidden="true" />;
}
