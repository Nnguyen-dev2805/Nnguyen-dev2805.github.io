// Move the actual initials from a centered wordmark into the two-line title.
// Native animations leave the layout and scroll-driven transforms intact.
const seenKey = "portfolio:initials:v1";
const ease = "cubic-bezier(.65,0,.35,1)";

// Smootherstep gives each axis zero speed and acceleration at the endpoints.
function remaining(ms, start, duration) {
  const t = Math.min(1, Math.max(0, (ms - start) / duration));
  return 1 - t * t * t * (10 + t * (-15 + 6 * t));
}

export function enterHero(home) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (
    motion.matches ||
    window.scrollY > 0 ||
    (location.hash && location.hash !== "#home")
  )
    return;

  const replay = new URLSearchParams(location.search).get("intro") === "1";
  try {
    if (!replay && sessionStorage.getItem(seenKey)) return;
  } catch {
    // Storage may be unavailable in private browsing.
  }

  const controller = new AbortController();
  const { signal } = controller;
  const animations = [];
  const find = (selector) => home.querySelector(selector);
  const title = find("h1");
  const stage = find(".stage");
  const small = home.clientWidth <= 760;
  const openingWidth = innerWidth;

  home.dataset.intro = "pending";
  function finish() {
    if (signal.aborted) return;
    controller.abort();
    clearTimeout(timeout);
    for (const animation of animations) animation.cancel();
    delete home.dataset.intro;
  }

  function animate(el, frames, delay, duration, easing = ease) {
    const animation = el.animate(frames, {
      duration,
      delay,
      easing,
      fill: "backwards",
    });
    animations.push(animation);
    return animation;
  }
  function reveal(selector, delay, offset = 13) {
    return animate(
      find(selector),
      [
        { opacity: 0, translate: "0 " + offset + "px" },
        { opacity: 1, translate: "0 0" },
      ],
      delay,
      420,
    );
  }

  function start() {
    if (signal.aborted || home.dataset.intro !== "pending") return;
    clearTimeout(timeout);
    if (scrollY > 0 || (location.hash && location.hash !== "#home"))
      return finish();
    try {
      const initials = [...title.querySelectorAll("[data-initial]")];
      const boxes = initials.map((el) => el.getBoundingClientRect());
      const width = boxes.reduce((sum, box) => sum + box.width, 0);
      const scale = Math.min(1.53, (home.clientWidth * 0.67) / width);
      const centerY = Math.min(innerHeight, home.clientHeight) / 2;
      let cursor = (home.clientWidth - width * scale) / 2;
      for (const [index, el] of initials.entries()) {
        const { x, y, width, height } = boxes[index];
        const dx = cursor + (width * scale) / 2 - (x + width / 2);
        const dy = centerY - (y + height / 2);
        cursor += width * scale;
        // Stagger horizontal movement while separating both baselines together.
        const frames = Array.from({ length: 61 }, (_, i) => {
          const ms = i * 16;
          const xOffset =
            dx *
            remaining(ms, index === 0 ? 150 : 320, index === 0 ? 630 : 640);
          const yOffset = dy * remaining(ms, 180, 520);
          const zoom = 1 + (scale - 1) * remaining(ms, 200, 750);
          return {
            transform: `translate(${xOffset}px,${yOffset}px) scale(${zoom})`,
          };
        });
        animate(el, frames, 0, 960, "linear");
      }
      title.querySelectorAll("[data-letter]").forEach((el) => {
        const dx = small ? -12 : -22;
        animate(
          el,
          [
            {
              opacity: 0,
              clipPath: "inset(-22% -16% -30% 100%)",
              transform: "translateX(" + dx + "px)",
            },
            {
              opacity: 1,
              clipPath: "inset(-22% -16% -30% -12%)",
              transform: "none",
            },
          ],
          620 + Number(el.dataset.letter) * 35,
          420,
        );
      });

      // Anchor the bounce at the clasp's suspension point so the top of
      // the ribbon never drops below the viewport edge.
      const distance = stage.clientHeight * (small ? 1.12 : 1.02);
      const drop = Array.from({ length: 61 }, (_, i) => {
        const t = i / 60;
        const lift =
          i === 60
            ? 0
            : Math.exp(-7.5 * t) * (Math.cos(10 * t) + 0.75 * Math.sin(10 * t));
        const y = -distance * Math.max(0, lift);
        const bounce = 1 - Math.min(0, lift) * 0.68;
        return {
          opacity: Math.min(1, i / 2),
          transformOrigin: small ? "52.5% top" : "73.3% top",
          transform: `translateY(${y}px) rotate(${lift * 9}deg) scale(${bounce})`,
        };
      });
      animate(stage, drop, 510, 1030, "linear");
      animate(
        find(".wave"),
        [
          { opacity: 0, transform: "scale(.83) rotate(-17deg)" },
          { opacity: 1, transform: "none" },
        ],
        540,
        900,
      );
      reveal("header", 570, -12);
      reveal(".role", 570);
      reveal(".copy p", 770);
      reveal(".actions", 830);
      reveal(".edge", 910);
      const last = reveal(".hint", 1120);
      home.dataset.intro = "playing";
      last.onfinish = finish;
      try {
        sessionStorage.setItem(seenKey, "1");
      } catch {
        /* playback still works */
      }
    } catch (error) {
      finish();
      console.warn("Skipping opening animation", error);
    }
  }
  // Wait briefly for the actual title metrics, never for WebGL or the network.
  const timeout = setTimeout(start, 240);
  document.fonts
    .load('615 100px "Inter Variable"', title.textContent.replace(/\s/g, ""))
    .then(start, start);
  for (const event of [
    "wheel",
    "touchstart",
    "pointerdown",
    "keydown",
    "hashchange",
    "pagehide",
  ]) {
    window.addEventListener(event, finish, {
      signal,
      passive: true,
      capture: true,
    });
  }
  window.addEventListener(
    "scroll",
    () => {
      if (scrollY > 0) finish();
    },
    { signal, passive: true },
  );
  window.addEventListener(
    "resize",
    () => {
      if (innerWidth !== openingWidth) finish();
    },
    { signal },
  );
  motion.addEventListener("change", finish, { signal });
  return finish;
}
