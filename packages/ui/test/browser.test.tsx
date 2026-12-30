import assert from "node:assert/strict";
import test from "node:test";

import { button, draw, press } from "./page";

import { PretendBrowser } from "../src";

test("a pretend browser says its address and its page's title", async () => {
  const { room, again } = await draw(
    <PretendBrowser site="pets.example" path="/cats/">
      Cats
    </PretendBrowser>,
  );
  assert.equal(
    room.querySelector(".splat-browser-address")!.textContent,
    "Address: https://pets.example/cats/",
  );
  assert.equal(room.querySelector(".splat-browser-tab"), null);
  // A button is there only for what the page can do.
  assert.equal(room.querySelector("button"), null);
  await again(
    <PretendBrowser site="pets.example" title="My cats">
      Cats
    </PretendBrowser>,
  );
  assert.equal(
    room.querySelector(".splat-browser-tab")!.textContent,
    "Page title: My cats",
  );
});

test("Back stays in the bar, and does nothing, with nowhere to go", async () => {
  const went: string[] = [];
  await draw(
    <PretendBrowser
      site="pets.example"
      onBack={null}
      onForward={() => went.push("forward")}
      onReload={() => went.push("again")}
    >
      Cats
    </PretendBrowser>,
  );
  assert.equal(button("Back").getAttribute("aria-disabled"), "true");
  assert.equal(button("Forward").hasAttribute("aria-disabled"), false);
  await press(button("Back"));
  await press(button("Forward"));
  await press(button("Load the page again"));
  assert.deepEqual(went, ["forward", "again"]);
});
