import React, { useEffect, useRef, useState } from "react";
import { createAudio, cue } from "./audio";

export function Sound() {
  const [enabled, set] = useState(false),
    [level, volume] = useState(48),
    [error, fail] = useState(false);
  const player = useRef(),
    meter = useRef();
  useEffect(
    () => () => {
      player.current?.close();
      player.current = null;
    },
    [],
  );
  useEffect(() => {
    if (!enabled) return;
    function click(e) {
      const control = e.target.closest("a,button");
      if (!control || control.closest(".mixer,.pass")) return;
      cue(
        control.matches(".project,.record,.case-link")
          ? "open"
          : control.matches(".close")
            ? "close"
            : "tick",
      );
    }
    function escape(e) {
      if (e.key === "Escape" && document.querySelector("dialog[open]"))
        cue("close");
    }
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", escape);
    };
  }, [enabled]);
  function pulse() {
    if (
      !meter.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    for (const [i, el] of Array.from(meter.current.children).entries()) {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [{ transform: "scaleY(1.35)" }, { transform: "scaleY(.45)" }],
        { duration: 260 + i * 23, easing: "ease-out" },
      );
    }
  }
  async function toggle() {
    if (player.current) {
      player.current.close();
      player.current = null;
      set(false);
      return;
    }
    fail(false);
    try {
      const audio = createAudio(level / 100, pulse);
      player.current = audio;
      await audio.resume();
      if (player.current !== audio) return;
      set(true);
      cue("enable");
    } catch {
      player.current?.close();
      player.current = null;
      fail(true);
    }
  }
  return (
    <div className="mixer">
      <button
        className="sound"
        aria-label="Sound effects"
        aria-pressed={enabled}
        onClick={toggle}
      >
        <span aria-hidden ref={meter}>
          {[7, 14, 21, 11, 18, 13, 6].map((n) => (
            <i key={n} style={{ height: n }} />
          ))}
        </span>
        {error ? "Audio unavailable" : enabled ? "Sound on" : "Sound off"}
      </button>
      {enabled && (
        <div className="volume">
          <label>
            Volume{" "}
            <input
              type="range"
              min="1"
              max="100"
              value={level}
              aria-valuetext={level + "%"}
              onChange={(e) => {
                const n = +e.target.value;
                volume(n);
                player.current?.volume(n / 100);
                cue("tick");
              }}
            />
            <output>{level}%</output>
          </label>
        </div>
      )}
    </div>
  );
}
