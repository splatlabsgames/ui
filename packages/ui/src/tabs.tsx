"use client";

import { useId, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

export type Tab = {
  /** What it is known by. No two are the same. */
  id: string;
  name: string;
  /**
   * With this there is a dot by the name, and a screen reader says these
   * words, such as "not saved yet".
   */
  dot?: string;
  /** It can't be closed: it has no close button. */
  stays?: boolean;
};

/**
 * A row of tabs, one of them open. The arrow keys, Home and End move along
 * it, and Delete closes a tab. What the open tab shows is yours to draw.
 */
export function Tabs({
  label,
  tabs,
  open,
  panel,
  onOpen,
  onClose,
}: {
  /** What a screen reader says the row is, such as "Open files". */
  label: string;
  tabs: readonly Tab[];
  /** The id of the tab that is open. */
  open: string | null;
  /** The `id` of the element that shows what is in the open tab. */
  panel?: string;
  onOpen: (id: string) => void;
  /** With this, each tab has a button that closes it, but one that `stays`. */
  onClose?: (id: string) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const names = useRef(new Map<string, HTMLButtonElement>());
  /** The tab that was asked to close. */
  const closing = useRef<string | null>(null);
  const prefix = useId();
  const nameId = (at: number) => `${prefix}-${at}`;
  // The Tab key comes to one tab of the row, and then to its close button.
  const stop = tabs.some((tab) => tab.id === open) ? open : tabs[0]?.id;

  // A tab that closes takes the focus with it, so the open one gets it.
  useLayoutEffect(() => {
    const gone = closing.current;
    if (gone === null || tabs.some((tab) => tab.id === gone)) return;
    closing.current = null;
    if (document.activeElement !== document.body) return;
    (names.current.get(stop ?? "") ?? rowRef.current)?.focus();
  }, [tabs, stop]);

  const close = (id: string) => {
    closing.current = id;
    onClose?.(id);
  };

  const onKeyDown = (event: KeyboardEvent, at: number) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Delete" && onClose) {
      event.preventDefault();
      if (!tabs[at]!.stays) close(tabs[at]!.id);
      return;
    }
    const last = tabs.length - 1;
    const next = {
      ArrowLeft: at === 0 ? last : at - 1,
      ArrowRight: at === last ? 0 : at + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const { id } = tabs[next]!;
    names.current.get(id)?.focus();
    if (id !== open) onOpen(id);
  };

  return (
    <div className="splat-tabs" ref={rowRef} tabIndex={-1}>
      {/* A list of tabs may hold only tabs, so it doesn't hold the close
          buttons: it says which tabs are its own. */}
      <div
        role="tablist"
        className="splat-hidden"
        aria-label={label}
        aria-owns={tabs.map((_, at) => nameId(at)).join(" ") || undefined}
      />
      {tabs.map((tab, at) => (
        <div
          key={tab.id}
          className="splat-tab"
          data-open={tab.id === open ? "" : undefined}
        >
          <button
            ref={(node) => {
              if (node) names.current.set(tab.id, node);
              else names.current.delete(tab.id);
            }}
            type="button"
            role="tab"
            id={nameId(at)}
            className="splat-tab-name"
            aria-selected={tab.id === open}
            aria-controls={tab.id === open ? panel : undefined}
            tabIndex={tab.id === stop ? 0 : -1}
            onClick={() => onOpen(tab.id)}
            onKeyDown={(event) => onKeyDown(event, at)}
          >
            {tab.name}
            {tab.dot ? (
              <span className="splat-tab-dot">
                <span className="splat-hidden"> ({tab.dot})</span>
              </span>
            ) : null}
          </button>
          {onClose && !tab.stays ? (
            <button
              type="button"
              className="splat-tab-close"
              aria-label={`Close ${tab.name}`}
              title={`Close ${tab.name}`}
              tabIndex={tab.id === stop ? 0 : -1}
              onClick={() => close(tab.id)}
            >
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
