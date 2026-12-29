"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { WidgetFrameProps } from "./frame";

/** What a page can add to the frame round a toy. */
export type ToyFrame = Partial<
  Pick<
    WidgetFrameProps,
    "id" | "className" | "style" | "kind" | "logo" | "tools" | "moreTools"
  >
> & { [mark: `data-${string}`]: string | undefined };

/** What every toy takes from the page it is on. */
export type ToyProps = {
  /** Its name, in the title bar. Each toy has one of its own. */
  title?: string;
  /** For the frame round it: your logo, your buttons, a class name. */
  frame?: ToyFrame;
  /** Called once, the first time it is used. */
  onUse?: () => void;
  /**
   * Called when its goal is reached, and again if it is reached again after
   * Start again. Free play has no goal.
   */
  onPass?: () => void;
};

/** A switch's state, in a word. */
export function onOff(on: boolean) {
  return on ? "On" : "Off";
}

/** A room narrower than this stacks the toy: a phone held upright. */
const NARROW_ROOM = 600;

/**
 * What every toy shares: its frame's box, whether its room is a phone's, and
 * what it tells the page.
 */
export function useToy({
  frame,
  hasGoal,
  done,
  onUse,
  onPass,
}: Pick<ToyProps, "frame" | "onUse" | "onPass"> & {
  /** Whether there is something to reach. Free play has not. */
  hasGoal: boolean;
  /** The goal is reached. */
  done: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const usedRef = useRef(false);
  // The page's newest callbacks, so that a new one starts nothing again.
  const tellRef = useRef({ onUse, onPass });
  useLayoutEffect(() => {
    tellRef.current = { onUse, onPass };
  }, [onUse, onPass]);

  useEffect(() => {
    const room = rootRef.current?.parentElement;
    if (!room) return;
    const measure = () => setNarrow(room.clientWidth < NARROW_ROOM);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(room);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (done && hasGoal) tellRef.current.onPass?.();
  }, [done, hasGoal]);

  /** The toy was used. */
  const used = useCallback(() => {
    if (usedRef.current) return;
    usedRef.current = true;
    tellRef.current.onUse?.();
  }, []);

  return {
    rootRef,
    narrow,
    used,
    /**
     * For the frame. `data-goal` says whether the goal is reached, for the
     * page's own styles and scripts; free play has none.
     */
    frame: {
      ...frame,
      rootRef,
      "data-goal": hasGoal ? (done ? "done" : "open") : undefined,
    },
  };
}
