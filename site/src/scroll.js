import Lenis from "lenis";
import { useEffect } from "react";

let wheel;
export function seek(top, immediate = false) {
  if (wheel)
    wheel.scrollTo(top, {
      immediate,
      duration: 0.55,
      lerp: undefined,
      easing: (t) => 1 - (1 - t) ** 3,
    });
  else window.scrollTo({ top, behavior: immediate ? "instant" : "smooth" });
}

export function usePageScroll(modal) {
  useEffect(() => {
    const desktop = matchMedia(
      "(pointer:fine) and (min-width: 901px) and (prefers-reduced-motion:no-preference)",
    );
    function configure() {
      wheel?.destroy();
      wheel = undefined;
      if (desktop.matches && !modal) {
        wheel = new Lenis({
          autoRaf: true,
          lerp: 0.135,
          smoothWheel: true,
          prevent: (node) => node.tagName === "DIALOG",
        });
      }
    }
    const cancel = () => wheel?.reset();
    configure();
    desktop.addEventListener("change", configure);
    window.addEventListener("pointerdown", cancel, true);
    window.addEventListener("keydown", cancel, true);
    return () => {
      desktop.removeEventListener("change", configure);
      window.removeEventListener("pointerdown", cancel, true);
      window.removeEventListener("keydown", cancel, true);
      wheel?.destroy();
      wheel = undefined;
    };
  }, [modal]);
}
