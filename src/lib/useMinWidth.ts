"use client";

import { useEffect, useState } from "react";

/** true quando a viewport tem pelo menos `px` de largura. Assume desktop no SSR. */
export function useMinWidth(px: number) {
  const [matches, setMatches] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${px}px)`);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [px]);
  return matches;
}
