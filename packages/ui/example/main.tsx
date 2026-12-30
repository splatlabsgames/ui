import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  faArrowRotateLeft,
  faFolder,
  faImage,
  faMinus,
  faPlus,
  faShapes,
  faSliders,
  faVolumeHigh,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  Button,
  Checklist,
  Drawer,
  FrameButton,
  FrameProgress,
  Note,
  PickList,
  PictureChoice,
  PictureChoices,
  PretendBrowser,
  SPLAT_LOOKS,
  Says,
  Switch,
  Tabs,
  TextBox,
  Tile,
  TileDrawer,
  Tree,
  WidgetFrame,
  type SplatLook,
  type TreeItem,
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

function SmallParts() {
  const [on, setOn] = useState(false);
  const [color, setColor] = useState("white");
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<boolean | undefined>(undefined);
  return (
    <Drawer title="Small parts" icon={faSliders}>
      <div className="small-parts">
        <Note title="A lamp of your own.">Do all three things, then save.</Note>
        <div className="row">
          <Switch label="The lamp" on={on} onTurn={setOn} />
          <PickList
            label="Its color"
            value={color}
            from={["white", "red", "blue"]}
            onPick={setColor}
          />
        </div>
        <TextBox
          label="Its name"
          hint="Its name"
          value={name}
          most={20}
          onType={setName}
        />
        <Checklist
          label="What to do"
          items={[
            { words: "Switch the lamp on", done: on },
            { words: "Make it blue", done: color === "blue" },
            { words: "Give it a name", done: name !== "" },
          ]}
        />
        <div className="row">
          <Button
            look="main"
            onClick={() => setSaved(on && color === "blue" && name !== "")}
          >
            Save
          </Button>
          <Button pressed={on} onClick={() => setOn(!on)}>
            Lamp
          </Button>
          <Button look="danger" onClick={() => setSaved(undefined)}>
            Forget
          </Button>
        </div>
        <Says good={saved}>
          {saved === undefined
            ? ""
            : saved
              ? "Saved!"
              : "Not yet. Do all three things first."}
        </Says>
      </div>
    </Drawer>
  );
}

const PLACES = ["chapter-1", "pictures"];

/** Files in two folders, tabs for the open ones, and a browser. */
function Files() {
  const [files, setFiles] = useState([
    { id: "home", name: "index.html", place: "chapter-1" },
    { id: "look", name: "style.css", place: "chapter-1" },
    { id: "cat", name: "cat.png", place: "pictures" },
  ]);
  const [folders, setFolders] = useState(new Set(["chapter-1"]));
  const [picked, setPicked] = useState("home");
  const [naming, setNaming] = useState<{ id: string; problem?: string }>();
  const [tabs, setTabs] = useState(["home", "look"]);
  // The addresses that were opened, and which one is showing.
  const [visits, setVisits] = useState({ all: ["home"], at: 0 });
  const file = (id: string) => files.find((each) => each.id === id);
  const shown = visits.all[visits.at]!;
  const go = (by: number) => () => setVisits({ ...visits, at: visits.at + by });

  const pick = (id: string) => {
    setPicked(id);
    if (!file(id)) return;
    if (!tabs.includes(id)) setTabs([...tabs, id]);
    if (id !== shown)
      setVisits({
        all: [...visits.all.slice(0, visits.at + 1), id],
        at: visits.at + 1,
      });
  };

  return (
    <Drawer title="Files, tabs and a browser" icon={faFolder}>
      <div className="small-parts">
        <Tree
          label="Files"
          items={PLACES.map((place): TreeItem => ({
            id: place,
            name: place,
            items: files
              .filter((each) => each.place === place)
              .map(({ id, name }) => ({
                id,
                name,
                icon: name.endsWith(".png") ? faImage : undefined,
              })),
          }))}
          open={folders}
          picked={picked}
          naming={naming}
          onTurn={(id, open) =>
            setFolders((was) => {
              const now = new Set(was);
              if (open) now.add(id);
              else now.delete(id);
              return now;
            })
          }
          onPick={pick}
          onName={(id, name) => {
            if (!/^[a-z0-9-]+\.[a-z]+$/.test(name)) {
              setNaming({ id, problem: "Try a name such as my-page.html" });
              return;
            }
            setFiles(
              files.map((each) => (each.id === id ? { ...each, name } : each)),
            );
            setNaming(undefined);
          }}
          onStopNaming={() => setNaming(undefined)}
        />
        <div className="row">
          <Button
            disabled={!file(picked)}
            onClick={() => setNaming({ id: picked })}
          >
            Rename
          </Button>
        </div>
        <Tabs
          label="Open files"
          tabs={tabs.map((id) => ({
            id,
            name: file(id)!.name,
            dot: id === "look" ? "not saved yet" : undefined,
          }))}
          open={picked}
          onOpen={pick}
          onClose={(id) => {
            const left = tabs.filter((each) => each !== id);
            setTabs(left);
            if (id === picked && left[0]) pick(left[0]);
          }}
        />
        <PretendBrowser
          site="my-site.example"
          path={`/${file(shown)!.place}/${file(shown)!.name}`}
          title="My first page"
          onBack={visits.at > 0 ? go(-1) : null}
          onForward={visits.at < visits.all.length - 1 ? go(1) : null}
          onReload={() => setVisits({ all: [shown], at: 0 })}
        >
          <p className="page">This is {file(shown)!.name}.</p>
        </PretendBrowser>
      </div>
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
        <SmallParts />
        <Files />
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
