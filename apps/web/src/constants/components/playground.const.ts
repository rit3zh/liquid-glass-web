import type {
  TargetAndTransition,
  ValueAnimationTransition,
  Variants,
} from "motion/react";
import airplane from "@/assets/symbols/playground/airplane.svg?raw";
import cellular from "@/assets/symbols/playground/antenna.radiowaves.left.and.right.svg?raw";
import calendar from "@/assets/symbols/playground/calendar.svg?raw";
import chevronLeft from "@/assets/symbols/playground/chevron.left.medium.svg?raw";
import chevronRight from "@/assets/symbols/playground/chevron.right.medium.svg?raw";
import clock from "@/assets/symbols/playground/clock.svg?raw";
import heart from "@/assets/symbols/playground/heart.svg?raw";
import drive from "@/assets/symbols/playground/internaldrive.svg?raw";
import list from "@/assets/symbols/playground/list.bullet.svg?raw";
import pencil from "@/assets/symbols/playground/pencil.svg?raw";
import hotspot from "@/assets/symbols/playground/personalhotspot.svg?raw";
import textFormat from "@/assets/symbols/playground/textformat.svg?raw";
import trash from "@/assets/symbols/playground/trash.svg?raw";
import wifi from "@/assets/symbols/playground/wifi.svg?raw";
import gridFill from "@/assets/symbols/square.grid.2x2.fill.svg?raw";
import grid from "@/assets/symbols/square.grid.2x2.svg?raw";
import homeFill from "@/assets/tabs/home-fill.svg?raw";
import homeOutline from "@/assets/tabs/home-outline.svg?raw";
import stackFill from "@/assets/tabs/library-stack-fill.svg?raw";
import stackOutline from "@/assets/tabs/library-stack-outline.svg?raw";
import loops from "@/assets/tabs/loops.svg?raw";
import type {
  IPhotoArrow,
  IPlaygroundTab,
  IRadio,
  ITool,
  IViewLayout,
  IViewOptions,
  IViewSort,
} from "@/components/playground/interface";
import type { ISpringTransition } from "@/constants/interface";

const PLAYGROUND_BLUE = "#0A84FF";
const PLAYGROUND_BUTTON_GAP = 18;

const PLAYGROUND_ACCORDION_FOLD: ISpringTransition = {
  type: "spring",
  stiffness: 380,
  damping: 36,
  mass: 0.8,
};

const PLAYGROUND_FILL_CLASS = "bg-black/5 dark:bg-white/10";

const PLAYGROUND_ACTIVE_RADIOS: ReadonlySet<string> = new Set<string>([
  "Wi-Fi",
  "Cellular",
]);

const PLAYGROUND_RADIOS: Array<IRadio> = [
  { label: "Airplane Mode", svg: airplane, on: "#FF9500" },
  { label: "Wi-Fi", svg: wifi, on: PLAYGROUND_BLUE },
  { label: "Cellular", svg: cellular, on: "#34C759" },
  { label: "Personal Hotspot", svg: hotspot, on: "#34C759" },
];

const PLAYGROUND_PHOTO_VIEWS: Array<string> = [
  "-41% -34%",
  "-3% -37%",
  "0% -67%",
];

const PLAYGROUND_LOUPE_SIZE = 96;
const PLAYGROUND_LOUPE_INSET = 4;

const PLAYGROUND_PHOTO_ARROWS: Array<IPhotoArrow> = [
  { label: "Previous", svg: chevronLeft, by: -1, side: "left-3" },
  { label: "Next", svg: chevronRight, by: 1, side: "right-3" },
];

const PLAYGROUND_ACCORDION_QUESTIONS: Array<
  readonly [question: string, answer: string]
> = [
  [
    "What does the glass bend?",
    "Whatever is behind it on the page, text and pictures alike.",
  ],
  ["And without WebGL2?", "It falls back to the browser’s own backdrop blur."],
  [
    "Reduce Transparency?",
    "The glass turns nearly solid, so text on it stays easy to read.",
  ],
];

const PLAYGROUND_VIEW_LAYOUTS: Array<IViewLayout> = [
  { id: "grid", title: "Grid", svg: grid },
  { id: "list", title: "List", svg: list },
];

const PLAYGROUND_VIEW_SORTS: Array<IViewSort> = [
  { id: "name", title: "Name", svg: textFormat, orders: ["A to Z", "Z to A"] },
  {
    id: "date",
    title: "Date Added",
    svg: calendar,
    orders: ["Newest First", "Oldest First"],
  },
  {
    id: "played",
    title: "Last Played",
    svg: clock,
    orders: ["Newest First", "Oldest First"],
  },
  {
    id: "size",
    title: "Size",
    svg: drive,
    orders: ["Largest First", "Smallest First"],
  },
];

const PLAYGROUND_VIEW_DEFAULT: IViewOptions = {
  layout: "grid",
  sort: "name",
  reversed: false,
  favorites: false,
};

const PLAYGROUND_TOOLS: Array<ITool> = [
  { label: "Like", svg: heart },
  { label: "Edit", svg: pencil },
  { label: "Delete", svg: trash },
];

const PLAYGROUND_TOOL_STEP = 64;
const PLAYGROUND_TOOLS_APART = 14;
const PLAYGROUND_TOOLS_GOOEY = 54;

const PLAYGROUND_TOOLS_STRETCH: ValueAnimationTransition<number> = {
  duration: 0.78,
  times: [0, 0.12, 0.5, 1],
  ease: ["easeOut", "linear", "easeInOut"],
};

const PLAYGROUND_TOOLS_SWELL: ValueAnimationTransition<number> = {
  duration: 0.6,
  times: [0, 0.25, 0.65, 1],
  ease: "easeInOut",
};

const PLAYGROUND_TOOL_GLASS: Variants = {
  hidden: {
    x: 0,
    scale: 0.7,
    transition: { type: "spring", duration: 0.6, bounce: 0 },
  },
  shown: (index: number): TargetAndTransition => ({
    x: (index + 1) * PLAYGROUND_TOOL_STEP,
    scale: 1,
    transition: {
      type: "spring",
      duration: 0.66,
      bounce: 0.28,
    },
  }),
};

const PLAYGROUND_TOOL_SYMBOL: Variants = {
  hidden: { opacity: 0, filter: "blur(8px)", transition: { duration: 0.2 } },
  shown: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.28, delay: 0.12 },
  },
};

const PLAYGROUND_TABS: Array<IPlaygroundTab> = [
  {
    value: "home",
    label: "Home",
    icon: homeOutline,
    selected: homeFill,
    size: "text-[26px]",
  },
  {
    value: "browse",
    label: "Browse",
    icon: grid,
    selected: gridFill,
    size: "text-[22px]",
  },
  {
    value: "loops",
    label: "Loops",
    icon: loops,
    selected: loops,
    size: "text-[26px]",
  },
  {
    value: "library",
    label: "Library",
    icon: stackOutline,
    selected: stackFill,
    size: "text-[26px]",
  },
];

export {
  PLAYGROUND_ACCORDION_FOLD,
  PLAYGROUND_ACCORDION_QUESTIONS,
  PLAYGROUND_ACTIVE_RADIOS,
  PLAYGROUND_BLUE,
  PLAYGROUND_BUTTON_GAP,
  PLAYGROUND_FILL_CLASS,
  PLAYGROUND_LOUPE_INSET,
  PLAYGROUND_LOUPE_SIZE,
  PLAYGROUND_PHOTO_ARROWS,
  PLAYGROUND_PHOTO_VIEWS,
  PLAYGROUND_RADIOS,
  PLAYGROUND_TABS,
  PLAYGROUND_TOOL_GLASS,
  PLAYGROUND_TOOL_STEP,
  PLAYGROUND_TOOL_SYMBOL,
  PLAYGROUND_TOOLS,
  PLAYGROUND_TOOLS_APART,
  PLAYGROUND_TOOLS_GOOEY,
  PLAYGROUND_TOOLS_STRETCH,
  PLAYGROUND_TOOLS_SWELL,
  PLAYGROUND_VIEW_DEFAULT,
  PLAYGROUND_VIEW_LAYOUTS,
  PLAYGROUND_VIEW_SORTS,
};
