import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  faArrowRotateLeft,
  faMinus,
  faPlus,
  faShapes,
  faVolumeHigh,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  Drawer,
  FrameButton,
  FrameProgress,
  PictureChoice,
  PictureChoices,
  SPLAT_LOOKS,
  Tile,
  TileDrawer,
  WidgetFrame,
  type SplatLook,
} from "@splatlabsgames/ui";
import "@splatlabsgames/ui/styles.css";
import "./page.css";

const LOOKS: Record<SplatLook, { name: string; about: string }> = {
  standard: { name: "Standard", about: "The colors as they come." },
  calm: {
    name: "Calm",
    about: "The same colors, and nothing moves by itself.",
  },
  contrast: {
    name: "High contrast",
    about: "Stronger colors and edges, and nothing moves by itself.",
  },
};

const COLORS = [
  "ink",
  "ink-soft",
  "ink-quiet",
  "paper",
  "tint",
  "tint-strong",
  "edge",
  "edge-soft",
  "edge-strong",
  "brand",
  "brand-light",
  "brand-strong",
  "brand-deep",
  "brand-edge",
  "brand-soft",
  "accent",
  "accent-soft",
  "good",
  "good-soft",
  "stage",
  "drawer",
  "row",
  "picked",
  "picked-edge",
];

/** A small widget: a frame, with a number on its stage. */
function Counter({ look }: { look: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(3);
  const [sound, setSound] = useState(true);
  return (
    <WidgetFrame
      rootRef={rootRef}
      title="Counter"
      kind="Example"
      label={`Counter, ${look}. The up and down arrow keys change the number.`}
      logo={<strong>your logo</strong>}
      stageRatio={16 / 9}
      tools={
        <FrameButton
          icon={faVolumeHigh}
          pressed={sound}
          onClick={() => setSound(!sound)}
        >
          Sound
        </FrameButton>
      }
      bar={
        <>
          <FrameProgress>{count} of 10</FrameProgress>
          <FrameButton icon={faMinus} onClick={() => setCount(count - 1)}>
            Take one
          </FrameButton>
          <FrameButton icon={faPlus} onClick={() => setCount(count + 1)}>
            Add one
          </FrameButton>
          <FrameButton icon={faArrowRotateLeft} onClick={() => setCount(0)}>
            Start again
          </FrameButton>
        </>
      }
      onKeyDown={(event) => {
        const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];
        if (!by) return;
        event.preventDefault();
        setCount(count + by);
      }}
    >
      <output className="count">{count}</output>
    </WidgetFrame>
  );
}

const SHAPES = [
  { id: "circle", name: "Circle", icon: "●" },
  { id: "square", name: "Square", icon: "■" },
  { id: "triangle", name: "Triangle", icon: "▲" },
];

function Shapes() {
  const [shape, setShape] = useState("circle");
  return (
    <TileDrawer title="Tiles in a drawer" icon={faShapes}>
      {SHAPES.map(({ id, name, icon }) => (
        <Tile
          key={id}
          label={name}
          pressed={shape === id}
          onClick={() => setShape(id)}
        >
          <span aria-hidden="true">{icon}</span>
        </Tile>
      ))}
    </TileDrawer>
  );
}

function Choices() {
  const [pet, setPet] = useState("cat");
  return (
    <Drawer title="Picture choices" icon={faWandMagicSparkles}>
      <PictureChoices label="Your pet">
        <PictureChoice
          label="Cat"
          help="Sleeps all day."
          picture="🐱"
          selected={pet === "cat"}
          onSelect={() => setPet("cat")}
        />
        <PictureChoice
          label="Dog"
          help="Wants to play."
          picture="🐶"
          selected={pet === "dog"}
          onSelect={() => setPet("dog")}
        />
        <PictureChoice
          label="Dragon"
          help="Can't be picked yet."
          picture={<FontAwesomeIcon icon={faWandMagicSparkles} />}
          selected={false}
          disabled
          onSelect={() => setPet("dragon")}
        />
      </PictureChoices>
    </Drawer>
  );
}

function Look({ look }: { look: SplatLook }) {
  const { name, about } = LOOKS[look];
  return (
    // On <html> this sets the whole page's look. Here it is one section's.
    <section className="look" data-splat-look={look} aria-label={name}>
      <h2>{name}</h2>
      <p>{about}</p>
      <Counter look={name} />
      <div className="shelf">
        <Shapes />
        <Choices />
      </div>
      <ul className="swatches">
        {COLORS.map((color) => (
          <li key={color}>
            <span style={{ background: `var(--splat-${color})` }} />
            {color}
          </li>
        ))}
      </ul>
    </section>
  );
}

createRoot(document.getElementById("page")!).render(
  <main>
    <h1>Every part, in every look</h1>
    <p>
      The parts of <code>@splatlabsgames/ui</code>. This page is{" "}
      <code>example/main.tsx</code>.
    </p>
    {SPLAT_LOOKS.map((look) => (
      <Look key={look} look={look} />
    ))}
  </main>,
);
