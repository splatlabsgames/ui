"use client";

import { useSyncExternalStore } from "react";

/**
 * The look: "standard", "calm" (nothing moves by itself) or "contrast" (calm,
 * with stronger colors). A site that lets its visitors choose puts the choice
 * on `<html>` as `data-splat-look`. Without it, the device's own settings
 * decide.
 */
export const SPLAT_LOOKS = ["standard", "calm", "contrast"] as const;
export type SplatLook = (typeof SPLAT_LOOKS)[number];

const LOOK_ATTRIBUTE = "data-splat-look";
const LESS_MOTION = "(prefers-reduced-motion: reduce)";

function lessMotion(): MediaQueryList | null {
  return typeof window === "undefined" || !window.matchMedia
    ? null
    : window.matchMedia(LESS_MOTION);
}

/**
 * Whether things should keep still: the look is Calm or High contrast, or the
 * device asks for less motion. Ask it before moving something from code.
 */
export function motionIsReduced(): boolean {
  if (typeof document === "undefined") return false;
  const look = document.documentElement.getAttribute(LOOK_ATTRIBUTE);
  return (
    look === "calm" || look === "contrast" || Boolean(lessMotion()?.matches)
  );
}

/**
 * Calls `onChange` when the look or the device's motion setting changes.
 * Returns the function that stops it.
 */
export function watchLook(onChange: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [LOOK_ATTRIBUTE],
  });
  const device = lessMotion();
  device?.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    device?.removeEventListener("change", onChange);
  };
}

/** `motionIsReduced`, for a component: it draws again when that changes. */
export function useStill(): boolean {
  return useSyncExternalStore(watchLook, motionIsReduced, () => false);
}
