import assert from "node:assert/strict";
import test from "node:test";
import { useState } from "react";

import { button, draw, key, press } from "./page";

import { Tabs } from "../src";

const START = ["a.html", "b.css", "c.js"];

/** Three open files, as a page would keep them. */
function Files({ stubborn }: { stubborn?: boolean }) {
  const [names, setNames] = useState(START);
  const [open, setOpen] = useState<string | null>("b.css");
  return (
    <>
      <Tabs
        label="Open files"
        tabs={names.map((name) => ({
          id: name,
          name,
          dot: name === "c.js" ? "not saved yet" : undefined,
        }))}
        open={open}
        panel="words"
        onOpen={setOpen}
        onClose={(id) => {
          if (stubborn) return;
          const left = names.filter((name) => name !== id);
          setNames(left);
          if (id === open) setOpen(left[0] ?? null);
        }}
      />
      <p id="words">{open}</p>
    </>
  );
}

const tabs = () =>
  [...document.querySelectorAll<HTMLElement>("[role='tab']")].map(
    (tab) => tab.textContent,
  );
const shown = () => document.querySelector("#words")!.textContent;
const focused = () => document.activeElement as HTMLElement;

test("one tab is open, and the list says which tabs are its own", async () => {
  await draw(<Files />);
  assert.deepEqual(tabs(), ["a.html", "b.css", "c.js (not saved yet)"]);
  const list = document.querySelector("[role='tablist']")!;
  assert.equal(list.getAttribute("aria-label"), "Open files");
  const owned = list.getAttribute("aria-owns")!.split(" ");
  assert.deepEqual(
    owned.map((id) => document.getElementById(id)!.getAttribute("role")),
    ["tab", "tab", "tab"],
  );
  assert.equal(button("b.css").getAttribute("aria-selected"), "true");
  assert.equal(button("b.css").getAttribute("aria-controls"), "words");
  assert.equal(button("a.html").getAttribute("aria-selected"), "false");
  // The Tab key comes to the open one and its close button, and no others.
  assert.deepEqual(
    [...document.querySelectorAll("button")]
      .filter((one) => one.tabIndex === 0)
      .map((one) => one.getAttribute("aria-label") ?? one.textContent),
    ["b.css", "Close b.css"],
  );
  await press(button("a.html"));
  assert.equal(shown(), "a.html");
});

test("the arrow keys, Home and End open the next tab, and go round", async () => {
  await draw(<Files />);
  button("b.css").focus();
  for (const [name, opens] of [
    ["ArrowRight", "c.js"],
    ["ArrowRight", "a.html"],
    ["ArrowLeft", "c.js"],
    ["Home", "a.html"],
    ["End", "c.js"],
  ] as const) {
    await key(focused(), name);
    assert.equal(shown(), opens, name);
    assert.match(focused().textContent!, new RegExp(`^${opens}`), name);
  }
});

test("a closed tab hands the focus to the open one", async () => {
  await draw(<Files />);
  button("Close b.css").focus();
  await press(button("Close b.css"));
  assert.deepEqual(tabs(), ["a.html", "c.js (not saved yet)"]);
  assert.equal(focused(), button("a.html"));
  await key(focused(), "Delete");
  assert.equal(shown(), "c.js");
  assert.match(focused().textContent!, /^c\.js/);
  await key(focused(), "Delete");
  assert.deepEqual(tabs(), []);
  assert.equal(focused().className, "splat-tabs");
});

test("a page may keep a tab open, and tabs may have no close button", async () => {
  await draw(<Files stubborn />);
  await press(button("Close b.css"));
  assert.equal(tabs().length, 3);
  await draw(
    <Tabs
      label="Steps"
      tabs={[{ id: "one", name: "One" }]}
      open={null}
      onOpen={() => {}}
    />,
  );
  assert.equal(document.querySelectorAll("button").length, 1);
  assert.equal(button("One").tabIndex, 0);
  button("One").focus();
  await key(focused(), "Delete");
  assert.equal(document.querySelectorAll("button").length, 1);
});

test("a tab that stays has no close button, and Delete leaves it", async () => {
  const closed: string[] = [];
  await draw(
    <Tabs
      label="Open files"
      tabs={[
        { id: "notes", name: "notes.md", stays: true },
        { id: "a", name: "a.html" },
      ]}
      open="notes"
      onOpen={() => {}}
      onClose={(id) => closed.push(id)}
    />,
  );
  assert.deepEqual(
    [...document.querySelectorAll("button")].map(
      (one) => one.getAttribute("aria-label") ?? one.textContent,
    ),
    ["notes.md", "a.html", "Close a.html"],
  );
  button("notes.md").focus();
  await key(focused(), "Delete");
  assert.deepEqual(closed, []);
});
