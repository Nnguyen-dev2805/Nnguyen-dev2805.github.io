import { Orbit } from "./Orbit";
import React, { useEffect, useRef, useState } from "react";
import { cardPrint } from "./print";
import { cue } from "./audio";
export function Badge({ github }) {
  const host = useRef(),
    button = useRef(),
    [fallback, setFallback] = useState(false),
    [rear, setRear] = useState(false);
  useEffect(() => {
    let disposed = false,
      remove;
    const photo = new Image();
    photo.src = "/id.webp";
    Promise.all([
      photo.decode(),
      document.fonts.load('650 81px "Inter Variable"', "NhấtNguyên"),
      document.fonts.load('500 34px "JetBrains Mono Variable"', "AI"),
      import("./pass"),
    ])
      .then(([, , , pass]) => {
        if (disposed) return;
        const front = cardPrint(photo),
          back = cardPrint(null, true);
        remove = pass.mountPass(
          host.current,
          button.current,
          front,
          back,
          setRear,
        );
      })
      .catch(() => {
        if (!disposed) setFallback(true);
      });
    return () => {
      disposed = true;
      remove?.();
    };
  }, []);
  return (
    <div ref={host} className={"stage" + (fallback ? " flat" : "")}>
      <button
        type="button"
        className="pass"
        aria-label={
          rear
            ? "ichibo and GitHub QR code. Flip back to portrait"
            : "Flip my ID card to meet ichibo and see my GitHub QR code"
        }
        aria-pressed={rear}
        ref={button}
        onClick={() => {
          if (fallback) {
            setRear(!rear);
            cue("flip");
          }
        }}
      >
        <img
          aria-hidden="true"
          alt=""
          draggable="false"
          className="poster"
          src="/front.webp"
        />
        {fallback && rear && (
          <>
            <img
              alt=""
              draggable="false"
              className="flat-rear"
              src="/back.webp"
            />
            <span className="pass-orbit">
              <Orbit live />
            </span>
          </>
        )}
      </button>
      {!fallback && (
        <span className="pass-orbit">
          <Orbit live />
        </span>
      )}
      <span className="hint">
        {!rear && (
          <svg aria-hidden viewBox="0 0 90 53" fill="none">
            <path
              d="M3 47Q47 55 44 29C42 10 25 23 38 31Q56 42 82 5M65 9L83 4L81 20"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {rear ? (
          <a href={github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        ) : (
          <span aria-hidden>
            {fallback ? (
              "Flip me"
            ) : (
              <>
                <span className="mouse-tip">Drag or flip</span>
                <span className="touch-tip">Tap to flip</span>
              </>
            )}
          </span>
        )}
      </span>
    </div>
  );
}
