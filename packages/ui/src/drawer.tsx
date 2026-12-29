"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faChevronDown,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

import { motionIsReduced } from "./look";

/** Whether this browser kept the drawer shut. */
function keptShut(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    // A browser that keeps nothing starts with the drawer open.
    return false;
  }
}

function keepShut(key: string, shut: boolean) {
  try {
    window.localStorage.setItem(key, shut ? "1" : "0");
  } catch {
    // Private windows and blocked storage just forget the choice.
  }
}

const SLIDE_MS = 260;
const SLIDE_EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/**
 * Slides a drawer open or shut when it is pressed: `presses` goes up by one.
 * A drawer that opens for another reason, such as one this browser kept, is
 * there at once.
 */
function useSlide(open: boolean, presses: number) {
  const sectionRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const last = useRef({ open, presses });
  const slide = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const was = last.current;
    last.current = { open, presses };
    const section = sectionRef.current;
    const body = bodyRef.current;
    if (!section || !body || was.open === open) return;
    // Mid-slide, the next slide starts from where this one got to.
    const running = slide.current;
    const current = section.offsetHeight;
    slide.current = null;
    running?.cancel();
    if (
      was.presses === presses ||
      section.offsetParent === null ||
      typeof section.animate !== "function" ||
      motionIsReduced()
    )
      return;
    // React has already hidden a shutting drawer's body: show it again
    // until the slide is over.
    body.hidden = false;
    const full = section.offsetHeight;
    const shut = full - body.offsetHeight;
    const animation = section.animate(
      [
        { height: `${running ? current : open ? shut : full}px` },
        { height: `${open ? full : shut}px` },
      ],
      { duration: SLIDE_MS, easing: SLIDE_EASING, fill: "forwards" },
    );
    slide.current = animation;
    animation.onfinish = () => {
      if (slide.current !== animation) return;
      slide.current = null;
      if (!open) body.hidden = true;
      animation.cancel();
      // Shutting the drawer above can leave this one's header out of view.
      if (open)
        section.firstElementChild?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
    };
  }, [open, presses]);

  useEffect(() => () => slide.current?.cancel(), []);

  return { sectionRef, bodyRef };
}

/**
 * A drawer: a full-width header that opens and shuts it, over its body. The
 * body stays on the page while shut, so a half-typed box in it isn't lost.
 */
export function Drawer({
  title,
  icon,
  storageKey,
  actions,
  className,
  bodyClassName,
  children,
}: {
  title: string;
  icon: IconDefinition;
  /**
   * The name this browser remembers under whether the drawer is shut. Without
   * one, it is open on every visit.
   */
  storageKey?: string;
  /** Buttons in the header, such as Clear. */
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  const bodyId = useId();
  const [shut, setShut] = useState(false);
  const [presses, setPresses] = useState(0);
  const { sectionRef, bodyRef } = useSlide(!shut, presses);

  useEffect(() => {
    if (storageKey === undefined) return;
    // Read once the page is here, so the server and the browser draw the
    // same thing first.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShut(keptShut(storageKey));
  }, [storageKey]);

  const toggle = () => {
    if (storageKey !== undefined) keepShut(storageKey, !shut);
    setPresses((count) => count + 1);
    setShut(!shut);
  };

  return (
    <section
      ref={sectionRef}
      className={`splat-drawer ${className ?? ""}`}
      data-shut={shut ? "" : undefined}
    >
      <header className="splat-drawer-header">
        <button
          className="splat-drawer-toggle"
          type="button"
          aria-expanded={!shut}
          aria-controls={bodyId}
          onClick={toggle}
        >
          <span className="splat-drawer-name">
            <span className="splat-drawer-icon" aria-hidden="true">
              <FontAwesomeIcon icon={icon} />
            </span>
            <h2 className="splat-drawer-title">{title}</h2>
          </span>
          <span className="splat-drawer-chevron" aria-hidden="true">
            <FontAwesomeIcon icon={faChevronDown} />
          </span>
        </button>
        {actions ? <div className="splat-drawer-actions">{actions}</div> : null}
      </header>
      <div
        id={bodyId}
        className={`splat-drawer-body ${bodyClassName ?? ""}`}
        hidden={shut}
        ref={bodyRef}
      >
        {children}
      </div>
    </section>
  );
}

/** A drawer of Tiles: one column of them, or two where there is room. */
export function TileDrawer({
  label,
  children,
  ...drawer
}: Omit<Parameters<typeof Drawer>[0], "bodyClassName"> & {
  /** What a screen reader says the tiles are. The title, unless given. */
  label?: string;
}) {
  return (
    <Drawer {...drawer}>
      <div className="splat-tiles">
        <div
          className="splat-tiles-grid"
          role="group"
          aria-label={label ?? drawer.title}
        >
          {children}
        </div>
      </div>
    </Drawer>
  );
}

/** One thing to pick: a row with its picture and name. */
export function Tile({
  label,
  pressed,
  className,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  label: string;
  /** It is the one picked: a blue row with a check. */
  pressed?: boolean;
  /** The picture. */
  children: ReactNode;
}) {
  return (
    <button
      {...rest}
      type="button"
      className={`splat-tile ${className ?? ""}`}
      aria-pressed={pressed}
      title={rest.title ?? label}
    >
      <span className="splat-tile-picture">{children}</span>
      <span className="splat-tile-label">{label}</span>
      <span className="splat-tile-mark" aria-hidden="true">
        {pressed ? <FontAwesomeIcon icon={faCheck} /> : null}
      </span>
    </button>
  );
}
