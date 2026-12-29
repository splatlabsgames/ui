import assert from "node:assert/strict";
import test from "node:test";

import { button, draw, press } from "./page";
import { faCubes } from "@fortawesome/free-solid-svg-icons";

import {
  Drawer,
  PictureChoice,
  PictureChoices,
  Tile,
  TileDrawer,
} from "../src";

const body = () => document.querySelector<HTMLElement>(".splat-drawer-body")!;

test("a drawer opens and shuts, and keeps what is typed in it", async () => {
  await draw(
    <Drawer title="Notes" icon={faCubes}>
      <input />
    </Drawer>,
  );
  const toggle = button("Notes");
  assert.equal(toggle.getAttribute("aria-expanded"), "true");
  assert.equal(toggle.getAttribute("aria-controls"), body().id);
  document.querySelector("input")!.value = "half a word";
  await press(toggle);
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  assert.equal(body().hidden, true);
  await press(toggle);
  assert.equal(body().hidden, false);
  assert.equal(document.querySelector("input")!.value, "half a word");
});

test("with a storage key, a drawer stays shut on the next visit", async () => {
  const drawer = (
    <Drawer title="Notes" icon={faCubes} storageKey="toy:notes">
      <p>Words</p>
    </Drawer>
  );
  const first = await draw(drawer);
  await press(button("Notes"));
  assert.equal(localStorage.getItem("toy:notes"), "1");
  await first.remove();
  await draw(drawer);
  assert.equal(body().hidden, true);
  await press(button("Notes"));
  assert.equal(localStorage.getItem("toy:notes"), "0");
});

test("a drawer's own buttons don't open or shut it", async () => {
  let cleared = 0;
  await draw(
    <Drawer
      title="Log"
      icon={faCubes}
      actions={<button onClick={() => (cleared += 1)}>Clear</button>}
    >
      <p>Words</p>
    </Drawer>,
  );
  await press(button("Clear"));
  assert.equal(cleared, 1);
  assert.equal(body().hidden, false);
});

test("tiles are a named group, and the picked one says so", async () => {
  const picked: string[] = [];
  await draw(
    <TileDrawer title="Lights" icon={faCubes}>
      <Tile label="Lamp" pressed onClick={() => picked.push("lamp")}>
        <svg />
      </Tile>
      <Tile label="Star" pressed={false} disabled>
        <svg />
      </Tile>
    </TileDrawer>,
  );
  const group = document.querySelector('[role="group"]')!;
  assert.equal(group.getAttribute("aria-label"), "Lights");
  assert.equal(button("Lamp").getAttribute("aria-pressed"), "true");
  assert.equal(button("Star").getAttribute("aria-pressed"), "false");
  assert.equal(button("Star").disabled, true);
  await press(button("Lamp"));
  assert.deepEqual(picked, ["lamp"]);
});

test("picture choices say which one is picked", async () => {
  let color = "red";
  const choices = () => (
    <PictureChoices label="Color" columns={3}>
      {["red", "blue"].map((name) => (
        <PictureChoice
          key={name}
          label={name}
          selected={color === name}
          onSelect={() => (color = name)}
        />
      ))}
    </PictureChoices>
  );
  const page = await draw(choices());
  await press(button("blue"));
  await page.again(choices());
  assert.equal(button("red").getAttribute("aria-pressed"), "false");
  assert.equal(button("blue").getAttribute("aria-pressed"), "true");
});
