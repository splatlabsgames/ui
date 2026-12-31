# Changelog

All notable changes to `@splatlabsgames/ui` are listed here. While the version
starts with `0.`, any release may change the API.

## Unreleased

## 0.1.4 (2026-12-31)

- `PretendBrowser`: with `onExpand` there is a button after the address that
  makes the browser bigger, or smaller again when it is `expanded`. `https` as
  false leaves `https://` out of the address.
- A long address in a `PretendBrowser` is cut short in its folders first, so
  its end can still be read.
- `Tabs`: a tab that `stays` can't be closed.

## 0.1.3 (2026-12-30)

- `PretendBrowser`: a pretend browser with an address, over a page you draw.
  It was in the web toys. New here: a Forward button, a tab that shows the
  page's title, and Back and Forward buttons that stay in the bar when there is
  nowhere to go.
- `Tabs`: a row of tabs that can be closed, such as open files.
- `Tree`: folders and files that open and shut, with a name that can be typed
  in place.

## 0.1.2 (2026-12-29)

- `useToy`, with `ToyProps`, `ToyFrame` and `onOff`: what a small widget with
  something to try shares. It was in the electronics kit.
- Small parts for a widget's stage: `Button`, `Switch`, `PickList`, `TextBox`,
  `Checklist`, `Says` and `Note`. The web toys are built from them.
- Two new colors that words can be written in: `--splat-good-ink` and
  `--splat-bad`.

## 0.1.1 (2026-12-29)

The first release made from GitHub. The code is the same as 0.1.0's.

## 0.1.0 (2026-12-28)

The parts that the Splat Labs widgets share.

- `WidgetFrame`, with `FrameButton` and `FrameProgress`: a widget's box, with a
  title bar, Expand, a menu on a narrow screen, and a bar under the stage.
- `Drawer`, `TileDrawer` and `Tile`: drawers of things to pick.
- `PictureChoices` and `PictureChoice`: big choices with pictures.
- Colors in three looks: Standard, Calm and High contrast. They follow the
  visitor's device, or the look you choose.
- `motionIsReduced`, `watchLook` and `useStill`, for things that move.
