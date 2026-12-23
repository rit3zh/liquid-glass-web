import type { Transition } from "motion/react";
import book from "@/assets/symbols/rail/book.fill.svg?raw";
import drop from "@/assets/symbols/rail/drop.fill.svg?raw";
import handTap from "@/assets/symbols/rail/hand.tap.fill.svg?raw";
import paperplane from "@/assets/symbols/rail/paperplane.fill.svg?raw";
import {
  measureSymbol,
  pill,
  splitSymbol,
  sway,
} from "@/components/docs-rail/utils/rail-glyph.util";
import type { IRailGlyphPart } from "@/constants/interface";

const RAIL_GLYPH_REST: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 26,
};

const RAIL_GLYPH_FLIP: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 24,
};

const [PLANE = ""] = splitSymbol(paperplane);
const [RING = "", HAND = ""] = splitSymbol(handTap);
const [DROP = ""] = splitSymbol(drop);
const [LEFT_PAGE = "", RIGHT_PAGE = ""] = splitSymbol(book);
const DROP_HEIGHT = measureSymbol(drop).height;

const RAIL_GLYPH_PLANE: Array<IRailGlyphPart> = [
  {
    d: PLANE,
    style: { originX: 0.2, originY: 0.2 },
    variants: {
      rest: { rotate: 0, scale: 1, transition: RAIL_GLYPH_REST },
      hover: {
        rotate: [null, -360, 0],
        scale: [null, 0.78, 1],
        transition: {
          duration: 0.95,
          ease: [0.5, 0, 0.2, 1],
          rotate: { duration: 0.95, ease: [0.5, 0, 0.2, 1], times: [0, 1, 1] },
        },
      },
    },
  },
];

const RAIL_GLYPH_TAP: Array<IRailGlyphPart> = [
  {
    d: RING,
    style: { originX: 0.5, originY: 0.592 },
    variants: {
      rest: { scale: 1, opacity: 1, transition: RAIL_GLYPH_REST },
      hover: {
        scale: [null, 0.78, 1.35, 0.5, 1],
        opacity: [null, 1, 0, 0, 1],
        transition: {
          duration: 0.95,
          ease: "easeInOut",
          times: [0, 0.24, 0.58, 0.6, 1],
        },
      },
    },
  },
  {
    d: HAND,
    style: { originX: 0.15, originY: 0.03 },
    variants: {
      rest: { scale: 1, rotate: 0, transition: RAIL_GLYPH_REST },
      hover: {
        scale: [null, 0.86, 1.03, 1],
        rotate: [null, -5, 1, 0],
        transition: {
          duration: 0.8,
          ease: "easeInOut",
          times: [0, 0.28, 0.68, 1],
        },
      },
    },
  },
];

const RAIL_GLYPH_DROP: Array<IRailGlyphPart> = [
  {
    d: DROP,
    variants: {
      rest: {
        d: sway(DROP, DROP_HEIGHT, 0, 1),
        transition: RAIL_GLYPH_REST,
      },
      hover: {
        d: [
          null,
          sway(DROP, DROP_HEIGHT, 26, 0.9),
          sway(DROP, DROP_HEIGHT, -18, 1.05),
          sway(DROP, DROP_HEIGHT, 9, 0.97),
          sway(DROP, DROP_HEIGHT, 0, 1),
        ],
        transition: {
          duration: 1.2,
          ease: "easeInOut",
          times: [0, 0.22, 0.5, 0.75, 1],
        },
      },
    },
  },
];

const TOP_OFF = pill(0, 0, 93.09, 44.54) + pill(7.64, 7.39, 77.77, 29.76);
const TOP_ON = pill(0, 0, 93.09, 40.1) + pill(45, 7.41, 41.02, 25.24);
const BOTTOM_ON = pill(0, 52.06, 93.09, 40.1) + pill(45, 59.47, 41.02, 25.24);
const BOTTOM_OFF =
  pill(0, 47.62, 93.09, 44.54) + pill(7.64, 55.01, 77.77, 29.76);
const TOP_KNOB_OFF = pill(11.08, 10.66, 38.11, 23.17);
const TOP_KNOB_ON = pill(5, 8.47, 38.11, 23.17);
const BOTTOM_KNOB_ON = pill(5, 60.53, 38.11, 23.17);
const BOTTOM_KNOB_OFF = pill(11.08, 58.28, 38.11, 23.17);

const RAIL_GLYPH_SWITCHES: Array<IRailGlyphPart> = [
  [TOP_OFF, TOP_ON],
  [TOP_KNOB_OFF, TOP_KNOB_ON],
  [BOTTOM_ON, BOTTOM_OFF],
  [BOTTOM_KNOB_ON, BOTTOM_KNOB_OFF],
].map(([rest = "", hover = ""]) => ({
  d: rest,
  variants: {
    rest: { d: rest, transition: RAIL_GLYPH_FLIP },
    hover: { d: hover, transition: RAIL_GLYPH_FLIP },
  },
}));

const RAIL_GLYPH_BOOK: Array<IRailGlyphPart> = [
  { d: LEFT_PAGE, side: 1 },
  { d: RIGHT_PAGE, side: -1 },
].map(({ d, side }) => ({
  d,
  style: { originX: side === 1 ? 1 : 0, originY: 1 },
  variants: {
    rest: { scaleX: 1, skewY: 0, transition: RAIL_GLYPH_REST },
    hover: {
      scaleX: [null, 0.62, 1.04, 1],
      skewY: [null, side * 16, side * -3, 0],
      transition: {
        duration: 0.95,
        ease: "easeInOut",
        times: [0, 0.34, 0.74, 1],
      },
    },
  },
}));

export {
  RAIL_GLYPH_BOOK,
  RAIL_GLYPH_DROP,
  RAIL_GLYPH_PLANE,
  RAIL_GLYPH_SWITCHES,
  RAIL_GLYPH_TAP,
};
