"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faCompress,
  faExpand,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

import { useExpand, useLogoPlace, useToolsMenu } from "./chrome";
import { VIEW_GAP, heightInView, scrollPanel } from "./view";

/**
 * However little of the page shows, the stage is never shorter: the page
 * scrolls a little, and the widget stays big enough to use.
 */
const MIN_STAGE_HEIGHT = 270;
/** On a wide page the frame is at most this much of its room. */
const MOST_OF_ROOM = 2 / 3;
/** A room narrower than this (a phone, a tablet upright) is all the frame's. */
const WIDE_ROOM = 720;

/** Puts the title bar's menu away, when a button in it is pressed. */
const CloseMenu = createContext<() => void>(() => {});

/**
 * A button for the frame's title bar, or for the bar under its stage. With
 * `pressed` it is on or off, like a Sound button.
 */
export function FrameButton({
  icon,
  pressed,
  className,
  onClick,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  icon?: IconDefinition;
  pressed?: boolean;
}) {
  const closeMenu = useContext(CloseMenu);
  return (
    <button
      {...rest}
      type="button"
      className={`splat-button ${className ?? ""}`}
      aria-pressed={pressed}
      onClick={(event) => {
        closeMenu();
        onClick?.(event);
      }}
    >
      {icon ? <FontAwesomeIcon icon={icon} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

/** Words at the start of the bar under the stage: how far a game has got. */
export function FrameProgress({ children }: { children: ReactNode }) {
  return <span className="splat-frame-progress">{children}</span>;
}

function pixels(value: string) {
  return Number.parseFloat(value) || 0;
}

export type WidgetFrameProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "title" | "children"
> & {
  /** The frame's own box: it holds the focus and takes the keys. */
  rootRef: RefObject<HTMLDivElement | null>;
  /** The widget's name, in the title bar. */
  title: string;
  /** What kind of thing it is, in a chip beside its name. */
  kind?: string;
  /** What a screen reader says the frame is. */
  label: string;
  /** Your logo, in the middle of the title bar where it fits: a link, say. */
  logo?: ReactNode;
  /** Buttons in the title bar before Expand: FrameButtons. */
  tools?: ReactNode;
  /** Buttons in the title bar after Expand. */
  moreTools?: ReactNode;
  /** The bar under the stage: a FrameProgress, then FrameButtons. */
  bar?: ReactNode;
  /** Under the bar: a keyboard or paint tools, say. */
  helper?: ReactNode;
  /** The stage's width over its height, to fit the frame in view. */
  stageRatio: number;
  /** Narrower than this, the bars get cramped. In pixels. */
  minWidth?: number;
  /** How much of a wide page's room the frame may take: 2/3, unless given. */
  roomShare?: number;
  /** Changes when what is round the stage changes size. */
  layoutKey?: string;
  /** The stage: the widget itself, and anything over it. */
  children: ReactNode;
};

/**
 * A widget's box: a title bar with Expand, a stage, and a bar under it. It is
 * sized to the part of the page in view, takes the keys (`onKeyDown`), and
 * puts its buttons in a menu on a narrow screen.
 */
export function WidgetFrame({
  rootRef,
  title,
  kind,
  label,
  logo,
  tools,
  moreTools,
  bar,
  helper,
  stageRatio,
  minWidth = 0,
  roomShare = MOST_OF_ROOM,
  layoutKey,
  className,
  style,
  children,
  ...rest
}: WidgetFrameProps) {
  const { fullScreen, expanded, canExpand, toggle } = useExpand(false);
  const {
    open: toolsOpen,
    setOpen: setToolsOpen,
    ref: toolsRef,
  } = useToolsMenu();
  const { setBar, setLogo, setLeft, setRight, logoStyle } = useLogoPlace();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  /** The frame's width on the page, or the column's when expanded. */
  const [width, setWidth] = useState<number | null>(null);

  // The whole frame fits in the part of the page in view, with VIEW_GAP
  // clear above and below (expanded: in the window). What is round the stage
  // keeps its height as the frame narrows (near enough), so the stage's
  // height sets the width.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const header = headerRef.current;
    const body = bodyRef.current;
    const column = columnRef.current;
    const stage = stageRef.current;
    const room = root?.parentElement;
    if (!root || !header || !body || !column || !stage || !room) return;
    const panel = fullScreen ? null : scrollPanel(root);
    const measure = () => {
      const box = getComputedStyle(root);
      const inside = getComputedStyle(body);
      const edge = getComputedStyle(stage);
      const frameWide =
        pixels(box.borderLeftWidth) +
        pixels(box.borderRightWidth) +
        pixels(inside.paddingLeft) +
        pixels(inside.paddingRight);
      const frameTall =
        pixels(box.borderTopWidth) +
        pixels(box.borderBottomWidth) +
        pixels(inside.paddingTop) +
        pixels(inside.paddingBottom);
      const stageWide =
        pixels(edge.borderLeftWidth) + pixels(edge.borderRightWidth);
      const stageTall =
        pixels(edge.borderTopWidth) + pixels(edge.borderBottomWidth);
      const around =
        header.offsetHeight +
        frameTall +
        (column.offsetHeight - stage.offsetHeight) +
        stageTall;
      const inView = fullScreen
        ? window.innerHeight
        : heightInView(root) - VIEW_GAP * 2;
      const stageRoom = Math.max(MIN_STAGE_HEIGHT, inView - around);
      const byHeight = stageRoom * stageRatio + stageWide;
      if (fullScreen) {
        setWidth(Math.round(Math.min(window.innerWidth - frameWide, byHeight)));
        return;
      }
      const roomWide = room.clientWidth;
      const most = roomWide >= WIDE_ROOM ? roomWide * roomShare : roomWide;
      setWidth(
        Math.round(
          Math.min(
            roomWide,
            Math.max(minWidth, Math.min(most, byHeight + frameWide)),
          ),
        ),
      );
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(room);
    if (panel) watch.observe(panel);
    window.addEventListener("resize", measure);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [rootRef, fullScreen, stageRatio, minWidth, roomShare, layoutKey]);

  // Expand and Collapse move the frame, so it takes the keys again; not on
  // the page's load.
  const wasFull = useRef(fullScreen);
  useEffect(() => {
    if (wasFull.current !== fullScreen) rootRef.current?.focus();
    wasFull.current = fullScreen;
  }, [rootRef, fullScreen]);

  return (
    <div
      tabIndex={0}
      role="application"
      {...rest}
      ref={rootRef}
      className={`splat-frame ${className ?? ""}`}
      style={fullScreen || width === null ? style : { ...style, width }}
      data-full-screen={fullScreen ? "true" : undefined}
      aria-label={label}
    >
      <div
        className="splat-frame-header"
        ref={(node) => {
          headerRef.current = node;
          setBar(node);
        }}
      >
        {logo ? (
          <div className="splat-frame-logo" ref={setLogo} style={logoStyle}>
            {logo}
          </div>
        ) : null}
        <div className="splat-frame-names" ref={setLeft}>
          <span className="splat-frame-title">{title}</span>
          {kind ? <span className="splat-frame-kind">{kind}</span> : null}
        </div>
        <div
          className="splat-frame-tools"
          ref={(node) => {
            toolsRef.current = node;
            // The logo keeps clear of all of this: the buttons, or on a
            // narrow frame the menu button that stands for them.
            setRight(node);
          }}
        >
          {/* On a narrow frame the buttons are in this menu. */}
          <button
            aria-expanded={toolsOpen}
            aria-label="More"
            className="splat-button splat-frame-more"
            onClick={() => setToolsOpen((open) => !open)}
            title="More"
            type="button"
          >
            <FontAwesomeIcon icon={faBars} aria-hidden="true" />
          </button>
          <div
            className="splat-frame-menu"
            data-open={toolsOpen ? "true" : undefined}
          >
            <CloseMenu.Provider value={() => setToolsOpen(false)}>
              {tools}
              {canExpand ? (
                <FrameButton
                  icon={expanded ? faCompress : faExpand}
                  onClick={toggle}
                >
                  {expanded ? "Collapse" : "Expand"}
                </FrameButton>
              ) : null}
              {moreTools}
            </CloseMenu.Provider>
          </div>
        </div>
      </div>
      <div className="splat-frame-body" ref={bodyRef}>
        <div
          className="splat-frame-column"
          ref={columnRef}
          style={fullScreen && width !== null ? { width } : undefined}
        >
          <div className="splat-frame-stage" ref={stageRef}>
            {children}
          </div>
          {bar ? <div className="splat-frame-bar">{bar}</div> : null}
          {helper}
        </div>
      </div>
    </div>
  );
}
