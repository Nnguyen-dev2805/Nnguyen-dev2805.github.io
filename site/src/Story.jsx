import React, { useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  YoutubeLogo,
  DownloadSimple,
  ArrowLeft,
} from "@phosphor-icons/react";
import { gh, work } from "./projects";
export const youtube = "https://www.youtube.com/@NNguyen2805";
const photos = [
  ["mirror.webp", "With my camera"],
  ["shore.webp", "By the sea"],
  ["market.webp", "At the market"],
  ["gallery.webp", "At the gallery"],
];
export function Album() {
  const [index, set] = useState(0),
    drag = useRef(null),
    last = useRef(0);
  function next(n) {
    set((i) => (i + n + photos.length) % photos.length);
  }
  function end(e) {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current;
    drag.current = null;
    e.currentTarget.style.removeProperty("--shift");
    if (Math.abs(dx) > 30 && e.type === "pointerup") {
      next(dx > 0 ? -1 : 1);
      last.current = Date.now();
    }
  }
  return (
    <div className="album">
      <button
        className="stack"
        aria-label="Next personal photo"
        onClick={(e) => {
          if (!e.detail || Date.now() - last.current > 300) next(1);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current !== null)
            e.currentTarget.style.setProperty(
              "--shift",
              Math.max(-130, Math.min(130, e.clientX - drag.current)),
            );
        }}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {photos.map(([file, alt], i) => (
          <img
            key={file}
            draggable="false"
            loading="lazy"
            decoding="async"
            src={"/" + file}
            alt={alt}
            aria-hidden={index !== i}
            style={{
              "--layer": (i - index + 4) % 4,
              objectPosition: i === 3 ? "38% center" : "center",
            }}
          />
        ))}
      </button>
      <div className="strip">
        <button aria-label="Previous photo" onClick={() => next(-1)}>
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          <b>0{index + 1} / 04</b> {photos[index][1]}
        </span>
        <button aria-label="Next photo" onClick={() => next(1)}>
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
const history = [
  ["Oct 2026", "Groq adapter", 0, "f2138d8"],
  ["Sep 2026", "Vision diagnostics & evaluation", 1, "6d1975d"],
  ["Jul 2026", "Grouping translated labels", 2, "df76e1d"],
  ["May 2025", "Sliding puzzle search", 3, "92947cc"],
];
export function Activity() {
  return (
    <div className="wrap split activity">
      <div>
        <h3>On GitHub</h3>
        {history.map(([date, label, id, sha]) => (
          <a
            key={sha}
            href={gh + "/" + work[id].repo + "/commit/" + sha}
            target="_blank"
            rel="noreferrer"
          >
            <small>{date}</small>
            {label}
            <ArrowUpRight />
          </a>
        ))}
      </div>
      <div>
        <h3>On YouTube</h3>
        {[
          ["8-Puzzle · Search algorithms", "sj3jgI3YAgc"],
          ["World Education Data", "_5jgEoz8XUA"],
        ].map(([label, id]) => (
          <a
            key={id}
            href={"https://www.youtube.com/watch?v=" + id}
            target="_blank"
            rel="noreferrer"
          >
            <YoutubeLogo weight="fill" />
            {label}
            <ArrowUpRight />
          </a>
        ))}
        <a className="more" href={youtube} target="_blank" rel="noreferrer">
          @NNguyen2805 <ArrowUpRight />
        </a>
      </div>
    </div>
  );
}
export function CV() {
  return (
    <a className="pill cv" href="/Truong-Nhat-Nguyen-CV.pdf" download>
      Download CV <DownloadSimple />
    </a>
  );
}
