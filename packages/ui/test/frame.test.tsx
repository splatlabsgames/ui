import assert from "node:assert/strict";
import test from "node:test";

import { button, draw, key, press } from "./page";
import { createRef } from "react";

import { FrameButton, FrameProgress, WidgetFrame } from "../src";

function frame(more: Partial<Parameters<typeof WidgetFrame>[0]> = {}) {
  return (
    <WidgetFrame
      rootRef={createRef<HTMLDivElement>()}
      title="Marble run"
      label="Marble run, a toy"
      stageRatio={2}
      {...more}
    >
      <p>The stage</p>
    </WidgetFrame>
  );
}

const box = () => document.querySelector<HTMLElement>(".splat-frame")!;

test("a frame has its name, its stage and what is in its bars", async () => {
  const pressed: string[] = [];
  await draw(
    frame({
      kind: "Toy",
      logo: <a href="/">Logo</a>,
      tools: (
        <FrameButton onClick={() => pressed.push("save")}>Save</FrameButton>
      ),
      bar: (
        <>
          <FrameProgress>Level 2</FrameProgress>
          <FrameButton pressed onClick={() => pressed.push("sound")}>
            Sound
          </FrameButton>
        </>
      ),
      helper: <p>The helper</p>,
    }),
  );
  assert.equal(box().getAttribute("role"), "application");
  assert.equal(box().getAttribute("aria-label"), "Marble run, a toy");
  assert.equal(box().tabIndex, 0);
  for (const words of ["Marble run", "Toy", "Logo", "Level 2", "The stage"])
    assert.ok(box().textContent?.includes(words), words);
  assert.equal(button("Sound").getAttribute("aria-pressed"), "true");
  assert.equal(button("Save").hasAttribute("aria-pressed"), false);
  await press(button("Save"));
  await press(button("Sound"));
  assert.deepEqual(pressed, ["save", "sound"]);
});

test("a frame with no bar, logo or kind leaves no empty boxes", async () => {
  await draw(frame());
  for (const name of ["bar", "logo", "kind"])
    assert.equal(document.querySelector(`.splat-frame-${name}`), null, name);
});

test("Expand fills the window and keeps the focus; Escape goes back", async () => {
  await draw(frame());
  await press(button("Expand"));
  assert.equal(box().dataset.fullScreen, "true");
  assert.equal(document.activeElement, box());
  assert.equal(document.documentElement.style.overflow, "hidden");
  await key(box(), "Escape");
  assert.equal(box().dataset.fullScreen, undefined);
  assert.equal(document.documentElement.style.overflow, "");
  assert.ok(button("Expand"));
});

test("on a narrow frame, a button puts the menu it is in away", async () => {
  await draw(frame({ tools: <FrameButton>Save</FrameButton> }));
  const more = button("More");
  await press(more);
  assert.equal(more.getAttribute("aria-expanded"), "true");
  await press(button("Save"));
  assert.equal(more.getAttribute("aria-expanded"), "false");
  await press(more);
  await key(document.body, "Escape");
  assert.equal(more.getAttribute("aria-expanded"), "false");
});

test("the frame takes the keys, and your own names and data", async () => {
  const keys: string[] = [];
  await draw(
    frame({
      className: "mine",
      id: "run",
      onKeyDown: (event) => keys.push(event.key),
    }),
  );
  assert.ok(box().classList.contains("mine"));
  assert.equal(box().id, "run");
  await key(box(), "a");
  assert.deepEqual(keys, ["a"]);
});
