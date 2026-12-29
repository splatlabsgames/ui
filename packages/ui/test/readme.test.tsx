import { button, draw, key, press } from "./page";

import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import type { ComponentType } from "react";

import * as parts from "../src";
import { blocksIn } from "./readme";

test("the README's components do what it says", async () => {
  const blocks = await blocksIn("README.md");
  assert.equal(blocks.length, 4);
  const [Counter, Shapes, Lamp, Star] = blocks.map(
    (block) => block.default,
  ) as [ComponentType, ComponentType, ComponentType, ComponentType];

  await draw(<Counter />);
  const progress = () =>
    document.querySelector(".splat-frame-progress")!.textContent;
  await press(button("Add one"));
  assert.equal(progress(), "1 of 10");
  await key(document.querySelector(".splat-frame")!, "ArrowUp");
  assert.equal(progress(), "2 of 10");

  await draw(<Shapes />);
  const tile = (name: string) =>
    document.querySelector<HTMLElement>(`[title="${name}"]`)!;
  await press(tile("Square"));
  assert.equal(tile("Square").getAttribute("aria-pressed"), "true");
  assert.equal(tile("Circle").getAttribute("aria-pressed"), "false");

  await draw(<Lamp />);
  assert.equal(button("Save").disabled, true);
  await press(document.querySelector<HTMLElement>("[role='switch']")!);
  await press(button("Save"));
  assert.equal(
    document.querySelector("[role='status']")!.textContent,
    "Saved!",
  );
  assert.equal(
    document.querySelectorAll(".splat-checklist-item[data-done]").length,
    1,
  );

  await draw(<Star />);
  assert.equal(document.querySelector("span")!.className, "star twinkle");
});

test("the README names every part, and nothing that isn't here", () => {
  const readme = fs.readFileSync("README.md", "utf8");
  const missing = Object.keys(parts).filter(
    // These two are said in other words.
    (name) =>
      !["SPLAT_LOOKS", "VIEW_GAP"].includes(name) && !readme.includes(name),
  );
  assert.deepEqual(missing, []);
  const table = readme.split("## The parts")[1]!.split("Every prop")[0]!;
  for (const [, name] of table.matchAll(/`([A-Z]\w+)`/g))
    assert.ok(name! in parts, `${name} is in the README only`);
});
