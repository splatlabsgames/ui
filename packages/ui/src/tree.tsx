"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faChevronRight,
  faFile,
  faFolder,
  faFolderOpen,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

export type TreeItem = {
  /** What it is known by. No two in the tree are the same. */
  id: string;
  name: string;
  /** A picture for a file. A folder has its own. */
  icon?: IconDefinition;
  /** What is in it, which makes it a folder. An empty folder has `[]`. */
  items?: readonly TreeItem[];
};

/** A row that can be seen: it is in no shut folder. */
type Row = {
  item: TreeItem;
  /** The folder it is in, or null at the top. */
  parent: string | null;
  level: number;
  /** Its place in its folder, from 1, and how many are there. */
  place: number;
  of: number;
};

function rowsIn(
  items: readonly TreeItem[],
  open: ReadonlySet<string>,
  parent: string | null = null,
  level = 1,
): Row[] {
  return items.flatMap((item, at) => [
    { item, parent, level, place: at + 1, of: items.length },
    ...(item.items && open.has(item.id)
      ? rowsIn(item.items, open, item.id, level + 1)
      : []),
  ]);
}

/** A name being typed, in the place of the name. */
function NameBox({
  name,
  problem,
  onName,
  onStop,
}: {
  name: string;
  problem?: string;
  onName: (name: string) => void;
  onStop: () => void;
}) {
  const boxRef = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState(name);
  const problemId = useId();

  useLayoutEffect(() => {
    const box = boxRef.current!;
    const dot = box.value.lastIndexOf(".");
    box.focus();
    // All but the ending, which is seldom what changes.
    box.setSelectionRange(0, dot > 0 ? dot : box.value.length);
  }, []);

  const finish = () => {
    if (typed === name) onStop();
    else onName(typed);
  };

  return (
    <span className="splat-tree-naming">
      <input
        ref={boxRef}
        className="splat-text-box"
        aria-label={name ? `New name for ${name}` : "Name"}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? problemId : undefined}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        data-small=""
        data-wide=""
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={finish}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== "Escape") return;
          // An Enter that ends a word in Japanese, say, isn't for us.
          if (event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (event.key === "Enter") finish();
          else onStop();
        }}
      />
      <span className="splat-tree-problem" id={problemId} role="alert">
        {problem}
      </span>
    </span>
  );
}

/**
 * Folders and files. A press picks one, and opens or shuts a folder. The up
 * and down arrow keys, Home and End move along it, right and left open and
 * shut a folder, and Enter does what a press does.
 */
export function Tree({
  label,
  items,
  open,
  picked,
  naming,
  onTurn,
  onPick,
  onName,
  onStopNaming,
}: {
  /** What a screen reader says the tree is, such as "Files". */
  label: string;
  items: readonly TreeItem[];
  /** The ids of the folders that are open. */
  open: ReadonlySet<string>;
  /** The id of the one that is picked. */
  picked: string | null;
  /**
   * The one whose name is being typed, and what is wrong with the last name
   * that was tried. For something new, add an item with no name yet.
   */
  naming?: { id: string; problem?: string } | null;
  /** A folder was opened or shut. */
  onTurn: (id: string, open: boolean) => void;
  onPick: (id: string) => void;
  /** A new name was typed. Stop the naming, or say what is wrong with it. */
  onName?: (id: string, name: string) => void;
  /** Escape was pressed, or the name wasn't changed. */
  onStopNaming?: () => void;
}) {
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const [last, setLast] = useState<string | null>(null);
  const rows = rowsIn(items, open);
  const seen = (id: string | null) => rows.some((row) => row.item.id === id);
  // The one row that the Tab key comes to.
  const stop = seen(last) ? last : seen(picked) ? picked : rows[0]?.item.id;

  // When a name is done, its box goes and the focus with it. The row gets it
  // back, unless something else has it by now.
  const named = useRef(false);
  const isNaming = Boolean(naming);
  useLayoutEffect(() => {
    if (named.current && !isNaming && document.activeElement === document.body)
      nodes.current.get(stop ?? "")?.focus();
    named.current = isNaming;
  }, [isNaming, stop]);

  const press = ({ id, items: inside }: TreeItem) => {
    onPick(id);
    if (inside) onTurn(id, !open.has(id));
  };

  const onKeyDown = (event: KeyboardEvent, at: number) => {
    // A key in the name's box is for the box.
    if (event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const { item, parent } = rows[at]!;
    const go = (to: string | null | undefined) =>
      nodes.current.get(to ?? "")?.focus();
    const isOpen = open.has(item.id);
    const act = {
      ArrowUp: () => go(rows[at - 1]?.item.id),
      ArrowDown: () => go(rows[at + 1]?.item.id),
      Home: () => go(rows[0]?.item.id),
      End: () => go(rows.at(-1)?.item.id),
      ArrowRight: () => {
        if (!item.items) return;
        if (isOpen) go(item.items[0]?.id);
        else onTurn(item.id, true);
      },
      ArrowLeft: () => {
        if (item.items && isOpen) onTurn(item.id, false);
        else go(parent);
      },
      Enter: () => press(item),
      " ": () => press(item),
    }[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  };

  return (
    <div className="splat-tree" role="tree" aria-label={label}>
      {rows.map(({ item, level, place, of }, at) => {
        const { id, name, items: inside } = item;
        const isOpen = inside ? open.has(id) : undefined;
        const typing = naming?.id === id;
        return (
          <div
            key={id}
            ref={(node) => {
              if (node) nodes.current.set(id, node);
              else nodes.current.delete(id);
            }}
            role="treeitem"
            className="splat-tree-row"
            style={{ "--splat-tree-level": level } as CSSProperties}
            // While its name is typed, the row has no words of its own.
            aria-label={typing ? name || "New" : undefined}
            aria-level={level}
            aria-posinset={place}
            aria-setsize={of}
            aria-expanded={isOpen}
            aria-selected={id === picked}
            tabIndex={id === stop ? 0 : -1}
            onFocus={() => setLast(id)}
            onClick={typing ? undefined : () => press(item)}
            onKeyDown={(event) => onKeyDown(event, at)}
          >
            <span className="splat-tree-turn" aria-hidden="true">
              {inside ? (
                <FontAwesomeIcon
                  icon={isOpen ? faChevronDown : faChevronRight}
                />
              ) : null}
            </span>
            <span
              className="splat-tree-icon"
              data-folder={inside ? "" : undefined}
              aria-hidden="true"
            >
              <FontAwesomeIcon
                icon={
                  inside
                    ? isOpen
                      ? faFolderOpen
                      : faFolder
                    : (item.icon ?? faFile)
                }
              />
            </span>
            {typing ? (
              <NameBox
                name={name}
                problem={naming?.problem}
                onName={(next) => onName?.(id, next)}
                onStop={() => onStopNaming?.()}
              />
            ) : (
              <span className="splat-tree-name">{name}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
