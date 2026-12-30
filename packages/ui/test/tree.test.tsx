import assert from "node:assert/strict";
import test from "node:test";
import { act, useState } from "react";

import { button, draw, key, press, set } from "./page";

import { Tree, type TreeItem } from "../src";

/** What the tree told the page. */
let told: string[] = [];

/** A small site. A file's id is its path, so a new name is a new id. */
function Site() {
  const [names, setNames] = useState(["index.html", "style.css"]);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set(["html/"]));
  const [picked, setPicked] = useState<string | null>(null);
  const [naming, setNaming] = useState<{ id: string; problem?: string }>();
  const items: TreeItem[] = [
    {
      id: "html/",
      name: "html",
      items: names.map((name) => ({ id: `html/${name}`, name })),
    },
    { id: "empty/", name: "empty", items: [] },
    { id: "about.html", name: "about.html" },
  ];
  return (
    <>
      <Tree
        label="Files"
        items={items}
        open={open}
        picked={picked}
        naming={naming}
        onTurn={(id, turned) => {
          told.push(`${turned ? "open" : "shut"} ${id}`);
          setOpen(
            new Set(
              turned ? [...open, id] : [...open].filter((each) => each !== id),
            ),
          );
        }}
        onPick={(id) => {
          told.push(`pick ${id}`);
          setPicked(id);
        }}
        onName={(id, name) => {
          told.push(`name ${id} ${name}`);
          if (name.includes(" ")) {
            setNaming({ id, problem: "No spaces." });
            return;
          }
          setNames(names.map((each) => (id === `html/${each}` ? name : each)));
          setPicked(`html/${name}`);
          setNaming(undefined);
        }}
        onStopNaming={() => {
          told.push("stop");
          setNaming(undefined);
        }}
      />
      <button onClick={() => setNaming({ id: "html/index.html" })}>
        Rename
      </button>
    </>
  );
}

const rows = () =>
  [...document.querySelectorAll<HTMLElement>("[role='treeitem']")].map(
    (row) => row.textContent,
  );
const row = (name: string) =>
  [...document.querySelectorAll<HTMLElement>("[role='treeitem']")].find(
    (one) => one.textContent === name,
  )!;
const box = () => document.querySelector<HTMLInputElement>("input")!;
const focused = () => document.activeElement as HTMLElement;

async function open() {
  await draw(<Site />);
  told = [];
}

test("each row says where it is, and only what is in open folders shows", async () => {
  await open();
  assert.deepEqual(rows(), [
    "html",
    "index.html",
    "style.css",
    "empty",
    "about.html",
  ]);
  const says = (name: string) =>
    ["level", "posinset", "setsize", "expanded", "selected"].map((what) =>
      row(name).getAttribute(`aria-${what}`),
    );
  assert.deepEqual(says("html"), ["1", "1", "3", "true", "false"]);
  assert.deepEqual(says("style.css"), ["2", "2", "2", null, "false"]);
  assert.deepEqual(says("empty"), ["1", "2", "3", "false", "false"]);
});

test("a press picks a row, and opens or shuts a folder", async () => {
  await open();
  await press(row("style.css"));
  assert.equal(row("style.css").getAttribute("aria-selected"), "true");
  await press(row("html"));
  assert.deepEqual(rows(), ["html", "empty", "about.html"]);
  assert.deepEqual(told, ["pick html/style.css", "pick html/", "shut html/"]);
});

test("the keys move along it, and open and shut folders", async () => {
  await open();
  assert.equal(row("html").tabIndex, 0);
  await act(async () => row("html").focus());
  for (const [name, at] of [
    ["ArrowUp", "html"],
    ["ArrowRight", "index.html"],
    ["ArrowRight", "index.html"],
    ["ArrowDown", "style.css"],
    ["ArrowLeft", "html"],
    ["End", "about.html"],
    ["ArrowDown", "about.html"],
    ["ArrowLeft", "about.html"],
    ["ArrowUp", "empty"],
    ["Home", "html"],
  ] as const) {
    await key(focused(), name);
    assert.equal(focused().textContent, at, name);
    // The Tab key comes back to where the keys left off.
    assert.equal(focused().tabIndex, 0);
    assert.equal(document.querySelectorAll("[tabindex='0']").length, 1);
  }
  // Moving along it picks nothing.
  assert.deepEqual(told, []);
  await key(focused(), "ArrowLeft");
  await key(focused(), "ArrowRight");
  await key(focused(), "Enter");
  await key(focused(), " ");
  assert.deepEqual(told, [
    "shut html/",
    "open html/",
    "pick html/",
    "shut html/",
    "pick html/",
    "open html/",
  ]);
});

test("a name is typed in place, and can be refused", async () => {
  await open();
  await press(button("Rename"));
  assert.equal(focused(), box());
  assert.equal(box().getAttribute("aria-label"), "New name for index.html");
  // All but its ending is picked out, ready to be typed over.
  assert.deepEqual([box().selectionStart, box().selectionEnd], [0, 5]);
  // The box has the keys: these don't move along the tree.
  await key(box(), "Home");
  assert.equal(focused(), box());
  await set(box(), "my page.html");
  await key(box(), "Enter");
  assert.equal(
    document.querySelector("[role='alert']")!.textContent,
    "No spaces.",
  );
  assert.equal(box().getAttribute("aria-invalid"), "true");
  await set(box(), "home.html");
  await key(box(), "Enter");
  assert.equal(box(), null);
  assert.deepEqual(told, [
    "name html/index.html my page.html",
    "name html/index.html home.html",
  ]);
  // The row has the focus, under its new name.
  assert.equal(focused(), row("home.html"));
});

test("Escape, or the same name, changes nothing", async () => {
  await open();
  await press(button("Rename"));
  await set(box(), "other.html");
  // An Escape used here must not also shut an expanded widget round the tree.
  let used = false;
  window.addEventListener(
    "keydown",
    (event) => (used = event.defaultPrevented),
    { once: true },
  );
  await key(box(), "Escape");
  assert.equal(used, true);
  assert.deepEqual(told, ["stop"]);
  assert.ok(row("index.html"));
  await press(button("Rename"));
  await key(box(), "Enter");
  assert.deepEqual(told, ["stop", "stop"]);
});

test("a press somewhere else finishes the name, and keeps the focus there", async () => {
  await open();
  await press(button("Rename"));
  await set(box(), "home.html");
  await act(async () => button("Rename").focus());
  assert.deepEqual(told, ["name html/index.html home.html"]);
  assert.equal(focused(), button("Rename"));
});
