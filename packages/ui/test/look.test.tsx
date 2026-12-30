import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { device, draw } from "./page";
import { act } from "react";

import { motionIsReduced, useStill } from "../src";

const html = document.documentElement;

test("things keep still in Calm and High contrast, or when the device asks", () => {
  assert.equal(motionIsReduced(), false);
  for (const [look, still] of [
    ["standard", false],
    ["calm", true],
    ["contrast", true],
  ] as const) {
    html.dataset.splatLook = look;
    assert.equal(motionIsReduced(), still, look);
  }
  delete html.dataset.splatLook;
  device.lessMotion = true;
  assert.equal(motionIsReduced(), true);
  device.lessMotion = false;
});

test("a component hears the look change", async () => {
  const Says = () => <p>{useStill() ? "still" : "moving"}</p>;
  const { room } = await draw(<Says />);
  assert.equal(room.textContent, "moving");
  await act(async () => {
    html.dataset.splatLook = "calm";
  });
  assert.equal(room.textContent, "still");
  delete html.dataset.splatLook;
});

const styles = readFileSync(
  new URL("../src/styles.css", import.meta.url),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");

test("every class and variable starts with splat-, so none can clash", () => {
  const rules = styles.replace(/url\("[^"]*"\)/g, "");
  for (const [name] of rules.matchAll(/\.[a-z][\w-]*(?=[^;{}]*\{)/gi))
    assert.match(name, /^\.splat-/);
  for (const [name] of rules.matchAll(/--[\w-]+/g))
    assert.match(name, /^--splat-/);
});

test("the device's High contrast colors are the chosen ones", () => {
  const colors = (selector: string) => {
    const at = styles.indexOf(`${selector} {`);
    assert.notEqual(at, -1, selector);
    return styles
      .slice(styles.indexOf("{", at) + 1, styles.indexOf("}", at))
      .split(";")
      .map((line) => line.trim());
  };
  assert.deepEqual(
    colors(":where(:root:not([data-splat-look]))"),
    colors(':where([data-splat-look="contrast"])'),
  );
});

test("every class the components use has a style", () => {
  for (const file of [
    "frame",
    "drawer",
    "choices",
    "browser",
    "tabs",
    "tree",
  ]) {
    const code = readFileSync(
      new URL(`../src/${file}.tsx`, import.meta.url),
      "utf8",
    );
    for (const [name] of code.matchAll(/(?<!-)splat-[a-z-]+[a-z]/g))
      assert.ok(styles.includes(`.${name}`), name);
  }
});
