"use client";

// The small parts a widget's stage is built from: a button, a switch, a list
// to pick from, a box to type in, a checklist, and two kinds of words. They
// take the widget's colors and its font, in every look.

import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

import { onOff } from "./toy";

/**
 * A button on the stage. `main` is the one thing to press next, and `danger`
 * is for what can't be undone. With `pressed` it is on or off.
 */
export function Button({
  look = "plain",
  pressed,
  icon,
  className,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  look?: "plain" | "main" | "danger";
  pressed?: boolean;
  icon?: IconDefinition;
  /** A submit button sends the form it is in. */
  type?: "button" | "submit";
}) {
  return (
    <button
      type="button"
      {...rest}
      className={className ? `splat-push ${className}` : "splat-push"}
      data-look={look === "plain" ? undefined : look}
      aria-pressed={pressed}
    >
      {icon ? <FontAwesomeIcon icon={icon} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

/** A switch that is on or off, and says which. */
export function Switch({
  label,
  on,
  disabled,
  onTurn,
}: {
  /** What a screen reader says the switch is for. */
  label: string;
  on: boolean;
  disabled?: boolean;
  onTurn: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      className="splat-switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onTurn(!on)}
    >
      <span className="splat-switch-track" aria-hidden="true">
        <span className="splat-switch-knob" />
      </span>
      {onOff(on)}
    </button>
  );
}

/** One thing picked from a short list. */
export function PickList({
  label,
  value,
  from,
  small,
  disabled,
  onPick,
}: {
  /** What a screen reader says the list is for. */
  label: string;
  value: string | number;
  from: readonly (string | number)[];
  /** Fits in a line of words. */
  small?: boolean;
  disabled?: boolean;
  onPick: (value: string) => void;
}) {
  return (
    <select
      className="splat-pick"
      aria-label={label}
      data-small={small ? "" : undefined}
      value={value}
      disabled={disabled}
      onChange={(event) => onPick(event.target.value)}
    >
      {from.map((each) => (
        <option key={each} value={each}>
          {each}
        </option>
      ))}
    </select>
  );
}

/** A box to type a few words in. Nothing is checked or filled in for you. */
export function TextBox({
  label,
  value,
  letters,
  most,
  hint,
  small,
  disabled,
  takesTyping,
  onType,
  onEnter,
}: {
  /** What a screen reader says the box is for. */
  label: string;
  value: string;
  /** About how many letters wide. Without it, the box fills its row. */
  letters?: number;
  /** The most letters it takes. */
  most?: number;
  /** Pale words in the box while it is empty. */
  hint?: string;
  /** Fits in a line of words. */
  small?: boolean;
  disabled?: boolean;
  /** The typing goes here as soon as the box is on the page. */
  takesTyping?: boolean;
  onType: (value: string) => void;
  /** What the Enter key does in the box. */
  onEnter?: () => void;
}) {
  const boxRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (takesTyping) boxRef.current?.focus();
  }, [takesTyping]);
  return (
    <input
      ref={boxRef}
      className="splat-text-box"
      aria-label={label}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      data-small={small ? "" : undefined}
      data-wide={letters === undefined ? "" : undefined}
      size={letters}
      maxLength={most}
      placeholder={hint}
      value={value}
      disabled={disabled}
      onChange={(event) => onType(event.target.value)}
      onKeyDown={
        onEnter &&
        ((event) => {
          if (event.key === "Enter") onEnter();
        })
      }
    />
  );
}

/** Things to do, each with a box that is checked when it is done. */
export function Checklist({
  label,
  items,
}: {
  /** What a screen reader says the list is. */
  label: string;
  items: readonly { words: string; done: boolean }[];
}) {
  return (
    // Not an <ol>: a page may style every list in its text.
    <div className="splat-checklist" role="list" aria-label={label}>
      {items.map((item, at) => (
        <div
          key={at}
          className="splat-checklist-item"
          role="listitem"
          data-done={item.done ? "" : undefined}
        >
          <span className="splat-checklist-mark" aria-hidden="true">
            {item.done ? <FontAwesomeIcon icon={faCheck} /> : null}
          </span>
          <span>
            {item.words}
            {item.done ? <span className="splat-hidden"> (done)</span> : null}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * What just happened, in a line that a screen reader reads out when it
 * changes. It keeps its height while empty, so nothing under it jumps.
 */
export function Says({
  good,
  children,
}: {
  /** Green for true, red for false. Leave it out for plain words. */
  good?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className="splat-says"
      role="status"
      data-good={good === true ? "" : undefined}
      data-bad={good === false ? "" : undefined}
    >
      {children}
    </div>
  );
}

/** A few words that explain something, in a pale box. */
export function Note({
  title,
  children,
}: {
  /** Bold words at the start, such as "Why?". */
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="splat-note">
      {title ? <strong>{title} </strong> : null}
      {children}
    </div>
  );
}
