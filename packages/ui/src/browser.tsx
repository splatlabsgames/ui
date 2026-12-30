"use client";

import type { ReactNode } from "react";
import {
  faArrowLeft,
  faArrowRight,
  faLock,
  faRotateRight,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

/** What a button in the bar does. Null shows it, with nowhere to go. */
type Press = (() => void) | null;

function BarButton({
  name,
  icon,
  onPress,
}: {
  name: string;
  icon: IconDefinition;
  onPress: Press | undefined;
}) {
  if (onPress === undefined) return null;
  return (
    <button
      type="button"
      className="splat-browser-button"
      aria-label={name}
      title={name}
      // Not `disabled`: that would drop the focus of whoever just pressed it.
      aria-disabled={onPress === null ? true : undefined}
      onClick={() => onPress?.()}
    >
      <FontAwesomeIcon icon={icon} aria-hidden="true" />
    </button>
  );
}

/**
 * A pretend browser: a bar with an address, and a page under it. It looks
 * like no real browser, and goes nowhere.
 */
export function PretendBrowser({
  site,
  path = "",
  title,
  onBack,
  onForward,
  onReload,
  children,
}: {
  /** The site's address, with no "https://". */
  site: string;
  /** What comes after the site's name, from its "/". */
  path?: string;
  /** The page's title. With this, there is a tab that shows it. */
  title?: string;
  /** With this, there is a Back button. Null: there is no page to go back to. */
  onBack?: Press;
  /** With this, there is a Forward button. Null is as for Back. */
  onForward?: Press;
  /** With this, there is a button that loads the page again. */
  onReload?: () => void;
  /** The page. */
  children: ReactNode;
}) {
  return (
    <div className="splat-browser" role="group" aria-label="Pretend browser">
      {title === undefined ? null : (
        <div className="splat-browser-top">
          <div className="splat-browser-tab">
            <span className="splat-hidden">Page title: </span>
            {title}
          </div>
        </div>
      )}
      <div className="splat-browser-bar">
        <BarButton name="Back" icon={faArrowLeft} onPress={onBack} />
        <BarButton name="Forward" icon={faArrowRight} onPress={onForward} />
        <BarButton
          name="Load the page again"
          icon={faRotateRight}
          onPress={onReload}
        />
        <div className="splat-browser-address">
          <FontAwesomeIcon icon={faLock} aria-hidden="true" />
          <span className="splat-hidden">Address: </span>
          <span className="splat-browser-words">
            https://<strong>{site}</strong>
            {path}
          </span>
        </div>
      </div>
      <div className="splat-browser-page">{children}</div>
    </div>
  );
}
