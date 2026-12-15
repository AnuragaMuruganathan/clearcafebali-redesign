"use client";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

export const EASE: [number, number, number, number] = [0.22, 0.8, 0.24, 1];

/** Framer Motion drops movement for visitors who ask for reduced motion. */
export function MotionSettings({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease: EASE }}>
      {children}
    </MotionConfig>
  );
}
