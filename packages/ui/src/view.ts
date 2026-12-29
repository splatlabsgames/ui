// What part of the page is in view round a widget, and the room left in it.

/** Left clear above a widget, and below it, in the part of the page in view. */
export const VIEW_GAP = 20;

/** The panel that scrolls the widget, or null when the page itself does. */
export function scrollPanel(node: HTMLElement): HTMLElement | null {
  for (
    let at = node.parentElement;
    at && at !== document.body && at !== document.documentElement;
    at = at.parentElement
  ) {
    const flow = getComputedStyle(at).overflowY;
    if (flow === "auto" || flow === "scroll") return at;
  }
  return null;
}

/** How tall the part of the page in view is, where `node` scrolls. */
export function heightInView(node: HTMLElement): number {
  const panel = scrollPanel(node);
  return Math.min(window.innerHeight, panel?.clientHeight ?? Infinity);
}
