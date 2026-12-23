import { Heart, Share, SkipForward } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ValueAnimationTransition, Variants } from "motion/react";
import gridFill from "@/assets/symbols/square.grid.2x2.fill.svg?raw";
import grid from "@/assets/symbols/square.grid.2x2.svg?raw";
import homeFill from "@/assets/tabs/home-fill.svg?raw";
import homeOutline from "@/assets/tabs/home-outline.svg?raw";
import stackFill from "@/assets/tabs/library-stack-fill.svg?raw";
import stackOutline from "@/assets/tabs/library-stack-outline.svg?raw";
import loops from "@/assets/tabs/loops.svg?raw";
import type { TAppTab } from "@/components/app-list/interface";
import type { IDemoTab } from "@/components/demos/interface";
import type { IEaseTransition } from "@/constants/interface";
import type { TGlassVariant } from "@liquid-glass/core";

const DEMOS_TOOLBAR_ICONS: Array<LucideIcon> = [Heart, Share, SkipForward];

const DEMOS_LENS_VARIANTS: Array<TGlassVariant> = ["regular", "clear", "loupe"];

const DEMOS_MORPH_PART: IEaseTransition = {
  duration: 0.36,
  ease: [0.55, 0, 0.5, 1],
};

const DEMOS_MORPH_RETURN: IEaseTransition = {
  duration: 0.34,
  ease: [0.4, 0, 0.5, 1],
};

const DEMOS_MORPH_SWELL: ValueAnimationTransition<number> = {
  duration: 0.54,
  times: [0, 0.24, 0.68, 1],
  ease: [[0.3, 0.3, 0.6, 1], "easeInOut", "easeInOut"],
};

const DEMOS_MORPH_DEFOCUS: ValueAnimationTransition<number> = {
  duration: 0.42,
  times: [0, 0.44, 1],
  ease: [
    [0.3, 0.3, 0.6, 1],
    [0.37, 0, 0.63, 1],
  ],
};

const DEMOS_MORPH_APART = 40;
const DEMOS_MORPH_GOOEY = 52;

const DEMOS_MORPH_STRETCH: ValueAnimationTransition<number> = {
  duration: 0.45,
  times: [0, 0.12, 0.5, 1],
  ease: ["easeOut", "linear", "easeInOut"],
};

const DEMOS_MORPH_SINK: IEaseTransition = {
  duration: 0.15,
  ease: [0.2, 0.1, 0.7, 0.7],
};

const DEMOS_MORPH_PENCIL_GLASS: Variants = {
  alone: { x: 0, transition: DEMOS_MORPH_RETURN },
  paired: { x: -60, transition: DEMOS_MORPH_PART },
};

const DEMOS_MORPH_ERASER_GLASS: Variants = {
  hidden: { x: 0, scale: 0, transition: DEMOS_MORPH_SINK },
  shown: {
    x: 60,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 20 },
  },
};

const DEMOS_MORPH_ERASER_SYMBOL: Variants = {
  hidden: {
    opacity: 0,
    filter: "blur(9px)",
    transition: {
      ...DEMOS_MORPH_SINK,
      opacity: { duration: DEMOS_MORPH_SINK.duration, ease: [0.8, 0, 1, 1] },
    },
  },
  shown: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.24, ease: [0.3, 0.3, 0.6, 1] },
  },
};

const DEMOS_TABS: Array<IDemoTab> = [
  { value: "home", label: "Home", icon: homeOutline, selectedIcon: homeFill },
  { value: "browse", label: "Browse", icon: grid, selectedIcon: gridFill },
  { value: "loops", label: "Loops", icon: loops, selectedIcon: loops },
  {
    value: "library",
    label: "Library",
    icon: stackOutline,
    selectedIcon: stackFill,
  },
];

const DEMOS_TAB_SIZES: Record<TAppTab, string> = {
  home: "text-[26px]",
  browse: "text-[22px]",
  loops: "text-[26px]",
  library: "text-[26px]",
};

const DEMOS_MENU_SORTS: Array<string> = ["Title", "Date Added", "Last Played"];

export {
  DEMOS_LENS_VARIANTS,
  DEMOS_MENU_SORTS,
  DEMOS_MORPH_APART,
  DEMOS_MORPH_DEFOCUS,
  DEMOS_MORPH_ERASER_GLASS,
  DEMOS_MORPH_ERASER_SYMBOL,
  DEMOS_MORPH_GOOEY,
  DEMOS_MORPH_PART,
  DEMOS_MORPH_PENCIL_GLASS,
  DEMOS_MORPH_RETURN,
  DEMOS_MORPH_SINK,
  DEMOS_MORPH_STRETCH,
  DEMOS_MORPH_SWELL,
  DEMOS_TAB_SIZES,
  DEMOS_TABS,
  DEMOS_TOOLBAR_ICONS,
};
