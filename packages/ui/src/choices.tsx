"use client";

import type { CSSProperties, ReactNode } from "react";

/** A group of PictureChoices, side by side. */
export function PictureChoices({
  children,
  label,
  columns = 2,
}: {
  children: ReactNode;
  /** What a screen reader says the group is. */
  label?: string;
  /** "auto" fits as many as there is room for. */
  columns?: number | "auto";
}) {
  return (
    <div
      className="splat-choices"
      role={label ? "group" : undefined}
      aria-label={label}
      data-columns={columns === "auto" ? "auto" : undefined}
      style={
        columns === "auto"
          ? undefined
          : ({ "--splat-choice-columns": columns } as CSSProperties)
      }
    >
      {children}
    </div>
  );
}

/** A big choice with a picture and a name. */
export function PictureChoice({
  label,
  picture,
  help,
  selected,
  disabled,
  onSelect,
}: {
  label: string;
  picture?: ReactNode;
  /** A few words on what it does. */
  help?: string;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className="splat-choice"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
    >
      {picture ? (
        <span aria-hidden="true" className="splat-choice-picture">
          {picture}
        </span>
      ) : null}
      <strong>{label}</strong>
      {help ? <span className="splat-choice-help">{help}</span> : null}
    </button>
  );
}
