"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

/*
 * What a widget needs round its title bar, for one that draws its own: the
 * logo in the middle, the buttons as a menu on a narrow widget, and Expand.
 * WidgetFrame uses all three.
 */

/** Tells when the browser's own full screen starts and ends. */
function subscribeBrowserFull(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

function subscribeNever() {
  return () => {};
}

/** The room kept between the title bar's logo and the buttons beside it. */
const HEADER_LOGO_GAP = 12;

/**
 * Places the title bar's logo: in the bar's middle when it fits there,
 * moved along when it would cover what's on the left or the buttons on the
 * right, and hidden when it doesn't fit between them at all. It's measured
 * again whenever the bar or the buttons change size (Expand to Collapse,
 * say).
 *
 * With `logoFirst` (a widget in another site's frame), the words on the left give way
 * instead: where they and the logo don't both fit whole, `wordsGiveWay` is
 * true and the logo takes their place.
 */
export function useLogoPlace(logoFirst = false) {
  // Callback refs: the buttons can be put back as new elements (Expand,
  // say), and each new one is measured.
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const [logo, setLogo] = useState<HTMLElement | null>(null);
  const [left, setLeft] = useState<HTMLElement | null>(null);
  const [right, setRight] = useState<HTMLElement | null>(null);
  // Null: not measured yet, so the stylesheet centres it.
  const [at, setAt] = useState<{ left: number; fits: boolean } | null>(null);
  const [wordsGiveWay, setWordsGiveWay] = useState(false);
  useLayoutEffect(() => {
    if (!bar || !logo || !left || !right) return;
    const place = () => {
      const box = bar.getBoundingClientRect();
      const width = logo.offsetWidth;
      const start = left.getBoundingClientRect().right - box.left;
      if (logoFirst) {
        // The words' whole width, cut short or put away as they may be now.
        const words = Array.from(left.children);
        const gap = parseFloat(getComputedStyle(left).columnGap) || 0;
        const whole =
          words.reduce((sum, word) => sum + word.scrollWidth, 0) +
          gap * (words.length - 1);
        const edge = parseFloat(getComputedStyle(bar).paddingLeft);
        // The menu's button, where the buttons are a menu.
        const menu = right.previousElementSibling?.getBoundingClientRect();
        const stop =
          (menu?.width ? menu : right.getBoundingClientRect()).left - box.left;
        const from = edge + whole + HEADER_LOGO_GAP;
        const to = stop - HEADER_LOGO_GAP - width;
        const giveWay = to < from;
        setWordsGiveWay(giveWay);
        setAt({
          left: giveWay
            ? edge
            : Math.min(Math.max((box.width - width) / 2, from), to),
          fits: true,
        });
        return;
      }
      const tools = right.getBoundingClientRect();
      // The buttons on the right are a menu, not in the bar: up to the edge.
      const end =
        tools.width > 0 && right.offsetParent
          ? tools.left - box.left
          : box.width;
      const from = start + HEADER_LOGO_GAP;
      const to = end - HEADER_LOGO_GAP - width;
      const placed = Math.min(Math.max((box.width - width) / 2, from), to);
      setAt({ left: placed, fits: placed >= from });
    };
    place();
    const observer = new ResizeObserver(place);
    for (const part of [bar, logo, left, right]) observer.observe(part);
    return () => observer.disconnect();
  }, [bar, logo, left, right, logoFirst]);
  const logoStyle: CSSProperties | undefined = at
    ? {
        left: at.left,
        transform: "translateY(-50%)",
        visibility: at.fits ? undefined : "hidden",
      }
    : undefined;
  return { setBar, setLogo, setLeft, setRight, logoStyle, wordsGiveWay };
}

/**
 * The header's buttons as a menu, on a narrow widget: open or put away. A
 * click outside it, or Escape, puts it away.
 */
export function useToolsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return { open, setOpen, ref };
}

/**
 * Expand: on a page, the box fills the browser window (not the browser's
 * own full screen), Escape leaves it, and the page under it doesn't
 * scroll. `embedded` in another site's frame it is the browser's full
 * screen, when the frame may; where it may not (an iPhone), the page around
 * it can make the frame fill its window (`around`).
 */
export function useExpand(
  embedded: boolean,
  around?: { helped: boolean; filled: boolean; fill: (on: boolean) => void },
) {
  const [fullScreen, setFullScreen] = useState(false);
  const browserFull = useSyncExternalStore(
    subscribeBrowserFull,
    () => document.fullscreenElement !== null,
    () => false,
  );
  const browserFullAllowed = useSyncExternalStore(
    subscribeNever,
    () => document.fullscreenEnabled,
    () => false,
  );
  useEffect(() => {
    if (!fullScreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented)
        setFullScreen(false);
    };
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullScreen]);
  const toggle = () => {
    if (!embedded) setFullScreen((full) => !full);
    else if (around && (around.filled || !browserFullAllowed))
      around.fill(!around.filled);
    else if (document.fullscreenElement)
      void document.exitFullscreen().catch(() => {});
    else void document.documentElement.requestFullscreen().catch(() => {});
  };
  return {
    fullScreen,
    setFullScreen,
    expanded: embedded ? browserFull || around?.filled === true : fullScreen,
    /** A frame that may not fill the screen has no Expand. */
    canExpand: !embedded || browserFullAllowed || around?.helped === true,
    toggle,
  };
}
