import assert from "node:assert/strict";
import test from "node:test";
import { useState } from "react";
import { act } from "react";

import { button, draw, press } from "./page";

import {
  Button,
  Checklist,
  Note,
  PickList,
  Says,
  Switch,
  TextBox,
} from "../src";

const find = <Kind extends HTMLElement>(selector: string) =>
  document.querySelector<Kind>(selector)!;

/** Types into a box or picks from a list, as React hears it. */
async function set(
  target: HTMLInputElement | HTMLSelectElement,
  value: string,
) {
  const proto =
    target instanceof window.HTMLSelectElement
      ? window.HTMLSelectElement.prototype
      : window.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(target, value);
    target.dispatchEvent(
      new window.Event(
        target instanceof window.HTMLSelectElement ? "change" : "input",
        { bubbles: true },
      ),
    );
  });
}

test("a button says its look, and whether it is pressed", async () => {
  let presses = 0;
  await draw(
    <>
      <Button onClick={() => (presses += 1)}>Plain</Button>
      <Button look="danger" pressed={false} className="mine">
        Delete
      </Button>
      <form onSubmit={(event) => event.preventDefault()}>
        <Button look="main" type="submit" disabled>
          Send
        </Button>
      </form>
    </>,
  );
  await press(button("Plain"));
  assert.equal(presses, 1);
  assert.equal(button("Plain").type, "button");
  assert.equal(button("Plain").hasAttribute("aria-pressed"), false);
  assert.equal(button("Plain").hasAttribute("data-look"), false);
  assert.equal(button("Delete").dataset.look, "danger");
  assert.equal(button("Delete").getAttribute("aria-pressed"), "false");
  assert.equal(button("Delete").className, "splat-push mine");
  assert.equal(button("Send").type, "submit");
  assert.equal(button("Send").disabled, true);
});

test("a switch turns on and off, and says which", async () => {
  function Lamp() {
    const [on, setOn] = useState(false);
    return <Switch label="The lamp" on={on} onTurn={setOn} />;
  }
  await draw(<Lamp />);
  const lamp = find("[role='switch']");
  assert.equal(lamp.getAttribute("aria-label"), "The lamp");
  assert.equal(lamp.getAttribute("aria-checked"), "false");
  assert.equal(lamp.textContent, "Off");
  await press(lamp);
  assert.equal(lamp.getAttribute("aria-checked"), "true");
  assert.equal(lamp.textContent, "On");
});

test("a pick list and a text box tell what was picked and typed", async () => {
  function Both() {
    const [color, setColor] = useState<string>("red");
    const [name, setName] = useState("");
    return (
      <>
        <PickList
          label="Color"
          value={color}
          from={["red", "blue", 3]}
          small
          onPick={setColor}
        />
        <TextBox
          label="Name"
          value={name}
          most={5}
          hint="A name"
          onType={setName}
        />
        <TextBox label="Short" value="" letters={4} onType={() => {}} />
        <p>
          {color} {name}
        </p>
      </>
    );
  }
  await draw(<Both />);
  const list = find<HTMLSelectElement>("select");
  assert.equal(list.getAttribute("aria-label"), "Color");
  assert.equal(list.options.length, 3);
  assert.equal(list.hasAttribute("data-small"), true);
  await set(list, "blue");
  const box = find<HTMLInputElement>("input");
  assert.equal(box.getAttribute("aria-label"), "Name");
  assert.equal(box.maxLength, 5);
  assert.equal(box.placeholder, "A name");
  // A box with no width of its own fills its row.
  assert.equal(box.hasAttribute("data-wide"), true);
  assert.equal(
    find<HTMLInputElement>("[aria-label='Short']").hasAttribute("data-wide"),
    false,
  );
  await set(box, "Vix");
  assert.equal(find("p").textContent, "blue Vix");
});

test("a checklist says which things are done", async () => {
  await draw(
    <Checklist
      label="To do"
      items={[
        { words: "Feed the hens", done: true },
        { words: "Shut the gate", done: false },
      ]}
    />,
  );
  const list = find("[role='list']");
  assert.equal(list.getAttribute("aria-label"), "To do");
  const items = [...document.querySelectorAll("[role='listitem']")];
  assert.deepEqual(
    items.map((item) => item.textContent),
    ["Feed the hens (done)", "Shut the gate"],
  );
  assert.equal(items[0]!.hasAttribute("data-done"), true);
  assert.equal(items[1]!.hasAttribute("data-done"), false);
});

test("what just happened is read out, in green or red or neither", async () => {
  await draw(
    <>
      <Says good>Yes!</Says>
      <Says good={false}>Not yet.</Says>
      <Says />
      <Note title="Why?">It keeps robots out.</Note>
    </>,
  );
  const lines = [...document.querySelectorAll<HTMLElement>("[role='status']")];
  assert.equal(lines.length, 3);
  assert.equal(lines[0]!.hasAttribute("data-good"), true);
  assert.equal(lines[1]!.hasAttribute("data-bad"), true);
  assert.equal(lines[2]!.hasAttribute("data-good"), false);
  assert.equal(lines[2]!.hasAttribute("data-bad"), false);
  assert.equal(find(".splat-note").textContent, "Why? It keeps robots out.");
});
