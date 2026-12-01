"use client";

import { MotionConfig } from "framer-motion";

/**
 * Respeita `prefers-reduced-motion`: o Motion remove animações de transform/layout
 * e mantém apenas opacidade e cor para quem pediu menos movimento.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
