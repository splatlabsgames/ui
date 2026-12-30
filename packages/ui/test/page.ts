import { JSDOM } from "jsdom";
import type { ReactNode } from "react";

/**
 * A pretend page to draw on. React reads the page as it loads, so this file
 * is imported before it.
 */
const { window } = new JSDOM("<!doctype html><body></body>", {
  url: "https://example.test/",
  pretendToBeVisual: true,
});

/** What the pretend page says about the device. */
export const device = { lessMotion: false };

/** jsdom lays nothing out, so nothing ever changes size. */
class StillObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.assign(window, {
  matchMedia: (query: string) => ({
    matches: query.includes("reduced-motion") && device.lessMotion,
    addEventListener() {},
    removeEventListener() {},
  }),
});
Object.assign(globalThis, {
  window,
  document: window.document,
  localStorage: window.localStorage,
  getComputedStyle: window.getComputedStyle.bind(window),
  MutationObserver: window.MutationObserver,
  ResizeObserver: StillObserver,
  HTMLElement: window.HTMLElement,
  IS_REACT_ACT_ENVIRONMENT: true,
});

const { act } = await import("react");
const { createRoot } = await import("react-dom/client");

/** Draws `node` on an empty page. */
export async function draw(node: ReactNode) {
  const room = window.document.createElement("div");
  window.document.body.replaceChildren(room);
  const root = createRoot(room);
  await act(async () => root.render(node));
  return {
    room,
    again: (next: ReactNode) => act(async () => root.render(next)),
    remove: () => act(async () => root.unmount()),
  };
}

/** The button with these words, or this name. */
export function button(name: string): HTMLButtonElement {
  const found = [...window.document.querySelectorAll("button")].find(
    (one) =>
      one.textContent?.trim() === name ||
      one.getAttribute("aria-label") === name,
  );
  if (!found) throw new Error(`There is no "${name}" button.`);
  return found;
}

export async function press(target: HTMLElement) {
  await act(async () => target.click());
}

export async function key(target: EventTarget, name: string) {
  await act(async () => {
    target.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: name,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
}

/** Types into a box or picks from a list, as React hears it. */
export async function set(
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
