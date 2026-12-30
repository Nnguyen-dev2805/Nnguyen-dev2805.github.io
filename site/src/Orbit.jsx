import React, { useEffect, useRef } from "react";
import "./orbit.css";

const body =
  "M91 43C64 54 68 80 49 112C10 174 55 213 110 213C171 213 208 165 167 108C147 80 153 25 91 43Z";
const ring = "M32 140C-51 247 280 94 175 102";
const star = "M0-16Q2-2 16 0Q2 2 0 16Q-2 2-16 0Q-2-2 0-16";

// Map screen coordinates back into the tilted face's local SVG axes.
function useGaze(live) {
  const face = useRef(null);
  useEffect(() => {
    if (!live) return;
    const el = face.current,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => el.style.removeProperty("--gaze");
    function look(e) {
      if (
        e.pointerType === "touch" ||
        media.matches ||
        !el.getClientRects().length
      )
        return;
      const m = el.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      const length = Math.hypot(p.x, p.y);
      if (!Number.isFinite(length)) return;
      const k = 13 / Math.max(78, length);
      el.style.setProperty("--gaze", `translate(${p.x * k}px,${p.y * k}px)`);
    }
    const controller = new AbortController(),
      options = { signal: controller.signal };
    window.addEventListener("pointermove", look, options);
    window.addEventListener("blur", reset, options);
    document.documentElement.addEventListener("pointerleave", reset, options);
    media.addEventListener("change", reset, options);
    return () => controller.abort();
  }, [live]);
  return face;
}

export function Orbit({ live = false }) {
  const face = useGaze(live);
  return (
    <svg viewBox="0 0 244 246" aria-hidden="true">
      <g transform="translate(13 6)" color="var(--avocado)">
        <g transform="rotate(17 110 120)">
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={body}
              stroke="currentColor"
              strokeWidth={i ? 1.7 : 4.6}
              fill="none"
              transform={`translate(109 146) scale(${1 - i * 0.062}) translate(-109 -146)`}
            />
          ))}
          <path d="M108 34Q108 4 147 5Q144 36 108 34Z" fill="var(--avocado)" />
          <g className="orbit-ring" fill="none">
            <path d={ring} stroke="#191a1c" strokeWidth="12" />
            <path
              d={ring}
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
          <g ref={face} transform="translate(108 145)">
            <circle
              r="48"
              fill="var(--accent)"
              stroke="#191a1c"
              strokeWidth="6"
            />
            <g className="orbit-look">
              <g className="orbit-eyes" fill="#faf9ef">
                <rect x="-19.5" y="-12" width="10" height="24" rx="5" />
                <rect x="9.5" y="-12" width="10" height="24" rx="5" />
              </g>
            </g>
          </g>
        </g>
        <path transform="translate(59 41)" d={star} fill="var(--accent)" />
        <path
          transform="translate(37 80)scale(.5)"
          d={star}
          fill="var(--accent)"
        />
      </g>
    </svg>
  );
}
