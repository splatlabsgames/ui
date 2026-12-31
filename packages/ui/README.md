# @splatlabsgames/ui

The React parts that the [Splat Labs](https://splatlabs.games) widgets share: a
box with a title bar, drawers of things to pick, big picture choices, and
colors in three looks. Use them to build a widget of your own that sits well
on any page.

![A widget called Counter: a blue box with a title bar, a stage showing the number 3, and a bar of buttons under it. Below it are a drawer of shapes and a drawer of picture choices](https://raw.githubusercontent.com/splatlabsgames/ui/main/packages/ui/images/parts.png)

> **Early days.** While the version starts with `0.`, any release may change
> the API.

## Install

```sh
npm install @splatlabsgames/ui
```

It needs React 19 or newer. Load the stylesheet once, wherever your app loads
its CSS:

```ts
import "@splatlabsgames/ui/styles.css";
```

## Quick start

Each `tsx` block in this README is a whole file. The tests run them all.

```tsx
import { useRef, useState } from "react";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FrameButton, FrameProgress, WidgetFrame } from "@splatlabsgames/ui";

export default function Counter() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  return (
    <WidgetFrame
      rootRef={rootRef}
      title="Counter"
      label="Counter. Press the up arrow key to add one."
      stageRatio={16 / 9}
      bar={
        <>
          <FrameProgress>{count} of 10</FrameProgress>
          <FrameButton icon={faPlus} onClick={() => setCount(count + 1)}>
            Add one
          </FrameButton>
        </>
      }
      onKeyDown={(event) => {
        if (event.key === "ArrowUp") setCount(count + 1);
      }}
    >
      <div style={{ aspectRatio: "16 / 9", color: "white" }}>{count}</div>
    </WidgetFrame>
  );
}
```

The frame fits itself to the part of the page in view, so the stage and its
buttons can be seen together. The stage is yours: a canvas, an SVG, anything.
Give it the same shape as `stageRatio`.

Icons are from [Font Awesome](https://fontawesome.com/icons)'s free set. To
import them yourself, as above, add
`npm install @fortawesome/free-solid-svg-icons`.

## The parts

| Part                              | What it is                                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WidgetFrame`                     | A widget's box: a title bar with Expand, a stage, and a bar under it. On a narrow screen the title bar's buttons go in a menu. It takes the keys.             |
| `FrameButton`                     | A button for the title bar (`tools`) or the bar under the stage (`bar`). With `pressed` it is on or off.                                                      |
| `FrameProgress`                   | Words at the start of the bar, such as "3 of 10".                                                                                                             |
| `Drawer`                          | A header that opens and shuts what is under it. With a `storageKey`, the browser remembers.                                                                   |
| `TileDrawer`, `Tile`              | A drawer of rows to pick from, each with a picture and a name.                                                                                                |
| `PictureChoices`, `PictureChoice` | Big choices, with a picture, a name and a few words.                                                                                                          |
| `Button`                          | A button on the stage. `look="main"` is the one to press next, and `look="danger"` is for what can't be undone. With `pressed` it is on or off.               |
| `Switch`                          | A switch that is on or off, and says which.                                                                                                                   |
| `PickList`                        | One thing picked from a short list.                                                                                                                           |
| `TextBox`                         | A box to type a few words in.                                                                                                                                 |
| `Checklist`                       | Things to do, each with a box that is checked when it is done.                                                                                                |
| `Says`                            | What just happened, in a line that a screen reader reads out when it changes. Green with `good`, red with `good={false}`.                                     |
| `Note`                            | A few words that explain something, in a pale box.                                                                                                            |
| `PretendBrowser`                  | A pretend browser: an address, over a page you draw. It can have Back, Forward, a button to load the page again, one to make it bigger, and the page's title. |
| `Tabs`                            | A row of tabs, one of them open, that can each have a close button and a dot. One that `stays` can't be closed. The arrow keys move along it.                 |
| `Tree`                            | Folders and files that open and shut. The arrow keys move along it, and a name can be typed in place.                                                         |

Every prop is described in the TypeScript types, so your editor shows it.

```tsx
import { useState } from "react";
import { faShapes } from "@fortawesome/free-solid-svg-icons";
import { Tile, TileDrawer } from "@splatlabsgames/ui";

export default function Shapes() {
  const [shape, setShape] = useState("Circle");
  return (
    <TileDrawer title="Shapes" icon={faShapes} storageKey="my-app:shapes">
      {["Circle", "Square"].map((name) => (
        <Tile
          key={name}
          label={name}
          pressed={shape === name}
          onClick={() => setShape(name)}
        >
          <span aria-hidden="true">{name === "Circle" ? "●" : "■"}</span>
        </Tile>
      ))}
    </TileDrawer>
  );
}
```

The small parts go on the stage, or anywhere else:

```tsx
import { useState } from "react";
import {
  Button,
  Checklist,
  Note,
  PickList,
  Says,
  Switch,
  TextBox,
} from "@splatlabsgames/ui";

export default function Lamp() {
  const [on, setOn] = useState(false);
  const [color, setColor] = useState("white");
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Note title="A lamp of your own.">Do all three things.</Note>
      <Switch label="The lamp" on={on} onTurn={setOn} />
      <PickList
        label="Its color"
        value={color}
        from={["white", "red", "blue"]}
        onPick={setColor}
      />
      <TextBox label="Its name" value={name} most={20} onType={setName} />
      <Checklist
        label="What to do"
        items={[
          { words: "Switch the lamp on", done: on },
          { words: "Make it blue", done: color === "blue" },
          { words: "Give it a name", done: name !== "" },
        ]}
      />
      <Button look="main" disabled={!on} onClick={() => setSaved(true)}>
        Save
      </Button>
      <Says good={saved ? true : undefined}>{saved ? "Saved!" : ""}</Says>
    </div>
  );
}
```

`Tree`, `Tabs` and `PretendBrowser` only show what you give them. What is open,
picked or named is yours to keep:

```tsx
import { useState } from "react";
import { Button, PretendBrowser, Tabs, Tree } from "@splatlabsgames/ui";

export default function Site() {
  const [names, setNames] = useState<Record<string, string>>({
    home: "index.html",
    pets: "pets.html",
  });
  const [folders, setFolders] = useState(new Set(["site"]));
  const [picked, setPicked] = useState("home");
  const [naming, setNaming] = useState<{ id: string; problem?: string }>();
  const pages = Object.entries(names).map(([id, name]) => ({ id, name }));
  const page = names[picked] === undefined ? "home" : picked;
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Tree
        label="Files"
        items={[{ id: "site", name: "my-site", items: pages }]}
        open={folders}
        picked={picked}
        naming={naming}
        onTurn={(id, open) => setFolders(new Set(open ? [id] : []))}
        onPick={setPicked}
        onName={(id, name) => {
          if (!name.endsWith(".html")) {
            setNaming({ id, problem: "End the name with .html" });
            return;
          }
          setNames({ ...names, [id]: name });
          setNaming(undefined);
        }}
        onStopNaming={() => setNaming(undefined)}
      />
      <Button onClick={() => setNaming({ id: page })}>Rename</Button>
      <Tabs label="Open files" tabs={pages} open={page} onOpen={setPicked} />
      <PretendBrowser site="my-site.example" path={`/${names[page]}`}>
        This is {names[page]}.
      </PretendBrowser>
    </div>
  );
}
```

To see them all, get [the code](https://github.com/splatlabsgames/ui), run
`pnpm install`, then `pnpm example`.

## Your colors and fonts

Every class and variable starts with `splat-`, so the parts don't change your
page. They use your page's font. To change a color or the font, set its
variable in your own stylesheet. These are the ones that are blue, so set them
together. Here they are in purple:

```css
:root:not([data-splat-look="contrast"]) {
  --splat-font: "Nunito", sans-serif;

  /* The title bar, the box round it, and its buttons. */
  --splat-brand: #7a3fd1;
  --splat-brand-light: #9a63ea;
  --splat-brand-strong: #6a32bd;
  --splat-brand-deep: #5b28a6;
  --splat-brand-edge: #431b80;
  --splat-brand-soft: #d9c2ff;

  /* Drawers, and what is picked from them. */
  --splat-drawer: #7a3fd1;
  --splat-picked: #f1e8ff;
  --splat-picked-edge: #7a3fd1;
}
```

`:not(…)` leaves the High contrast look its own, stronger colors.

The rest are listed at the top of
[`styles.css`](https://github.com/splatlabsgames/ui/blob/main/packages/ui/src/styles.css).

## Three looks

| Look       | What changes                           |
| ---------- | -------------------------------------- |
| `standard` | The colors as they come                |
| `calm`     | Nothing moves by itself                |
| `contrast` | Nothing moves, and colors are stronger |

You don't have to do anything: the parts follow the visitor's device when it
asks for less motion or more contrast. If your site lets people choose, put
their choice on the page:

```html
<html data-splat-look="contrast"></html>
```

When you move something from code, ask first. `useStill` draws your component
again when the answer changes. Outside a component, use `motionIsReduced()`
and `watchLook()`.

```tsx
import { useStill } from "@splatlabsgames/ui";

export default function Star() {
  const still = useStill();
  return <span className={still ? "star" : "star twinkle"}>★</span>;
}
```

## Good to know

- **Server rendering works.** The parts are client components, and carry their
  own `"use client"` line.
- **A frame of your own** can use what `WidgetFrame` is made with: `useExpand`,
  `useToolsMenu`, `useLogoPlace`, `heightInView` and `scrollPanel`.
- **A toy of your own**, a small widget with something to try and perhaps a
  goal, can use `useToy`. It tells your page the first time the toy is used
  and when its goal is reached, and says when its room is as narrow as a
  phone. `ToyProps` and `ToyFrame` are what such a toy takes from its page, and
  `onOff` names a switch's state.
- **The icons are Font Awesome's,** which adds a `<style>` of its own to the
  page. If your site doesn't allow that,
  [load its stylesheet yourself](https://docs.fontawesome.com/web/dig-deeper/security#content-security-policy).
- **It stays small.** Something goes in here once two widgets use it, or when it
  is a plain control that any widget could use.

The [electronics kit](https://www.npmjs.com/package/@splatlabsgames/electronics-kit)
is built with these parts.

MIT, by Splat Labs Games.
