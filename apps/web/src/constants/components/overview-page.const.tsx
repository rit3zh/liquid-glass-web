import type { ReactNode } from "react";
import { DocLink } from "@/components/prose/doc-link";

const OVERVIEW_PAGE_COLUMNS: Array<string> = ["Component", "What it is"];

const OVERVIEW_PAGE_ROWS: Array<Array<ReactNode>> = [
  [
    <DocLink key="/docs/glass-view" href="/docs/glass-view">
      GlassView
    </DocLink>,
    "A piece of glass in any shape: a button, a card, a toolbar",
  ],
  [
    <DocLink key="/docs/glass-container" href="/docs/glass-container">
      GlassContainer
    </DocLink>,
    "Draws its glass views together, so they merge",
  ],
  [
    <DocLink key="/docs/glass-lens" href="/docs/glass-lens">
      GlassLens
    </DocLink>,
    "A standalone lens with tunable optics, including a loupe",
  ],
  [
    <DocLink key="/docs/motion" href="/docs/motion">
      MotionGlassView
    </DocLink>,
    "Glass that Motion can animate, drag and spring",
  ],
];

const OVERVIEW_PAGE_CONTROL_COLUMNS: Array<string> = [
  "Control",
  "Behaves like",
];

const OVERVIEW_PAGE_CONTROL_ROWS: Array<Array<ReactNode>> = [
  [
    <DocLink key="/docs/tab-bar" href="/docs/tab-bar">
      TabBar
    </DocLink>,
    "The iOS tab bar: the selection lifts off as a lens",
  ],
  [
    <DocLink key="/docs/segmented-control" href="/docs/segmented-control">
      SegmentedControl
    </DocLink>,
    "A segmented picker with a sliding glass thumb",
  ],
  [
    <DocLink key="/docs/slider" href="/docs/slider">
      Slider
    </DocLink>,
    "A slider whose thumb swells into a lens",
  ],
  [
    <DocLink key="/docs/switch" href="/docs/switch">
      Switch
    </DocLink>,
    "A toggle that turns to glass as it crosses",
  ],
  [
    <DocLink key="/docs/menu" href="/docs/menu">
      Menu
    </DocLink>,
    "A menu that morphs out of its button",
  ],
];

const OVERVIEW_PAGE_QUICK_LOOK_CODE = `import { GlassBackdrop, GlassView } from '@liquid-glass/react';

export function Cover() {
  return (
    <GlassBackdrop className="grid h-80 place-items-center bg-[url(/lake.jpg)] bg-cover">
      <GlassView className="px-6 py-3 font-semibold text-white">
        Lake Amber
      </GlassView>
    </GlassBackdrop>
  );
}`;

export {
  OVERVIEW_PAGE_COLUMNS,
  OVERVIEW_PAGE_CONTROL_COLUMNS,
  OVERVIEW_PAGE_CONTROL_ROWS,
  OVERVIEW_PAGE_QUICK_LOOK_CODE,
  OVERVIEW_PAGE_ROWS,
};
