import type { Transition, Variants } from "motion/react";
import airdrop from "@/assets/symbols/controls/airdrop.slash.bold.svg?raw";
import airplane from "@/assets/symbols/controls/airplane.svg?raw";
import bluetooth from "@/assets/symbols/controls/bluetooth.slash.bold.svg?raw";
import vpn from "@/assets/symbols/controls/network.connected.to.line.below.fill.semibold.svg?raw";
import hotspot from "@/assets/symbols/controls/personalhotspot.slash.svg?raw";
import wifi from "@/assets/symbols/controls/wifi.slash.bold.svg?raw";
import type { IControlSymbol } from "@/components/control-center/interface";
import {
  bar,
  parseLayers,
  splitContours,
} from "@/components/control-center/utils/control-center.util";

const CONTROL_GLYPH_MASK = {
  x: -100,
  y: -100,
  width: 400,
  height: 400,
  maskUnits: "userSpaceOnUse",
};

const CONTROL_GLYPH_SLASH_WIDTH = 40;
const CONTROL_GLYPH_SLASH_REACH = 12;

const CONTROL_GLYPH_SLASH: Variants = {
  off: {
    pathLength: 1,
    transition: { duration: 0.34, ease: [0.3, 0, 0.1, 1] },
  },
  on: {
    pathLength: 0,
    transition: { duration: 0.26, ease: [0.5, 0, 0.6, 1] },
  },
};

const CONTROL_GLYPH_TRACE: Variants = {
  off: { pathLength: 1, transition: { duration: 0 } },
  on: {
    pathLength: [0, 1],
    transition: { duration: 0.56, delay: 0.16, ease: [0.5, 0, 0.2, 1] },
  },
};

const CONTROL_GLYPH_UNLIT = 0.3;

const CONTROL_GLYPH_UNDERLAY: Variants = {
  off: { opacity: 1, transition: { duration: 0 } },
  on: {
    opacity: [1, CONTROL_GLYPH_UNLIT, CONTROL_GLYPH_UNLIT, 1],
    transition: { duration: 0.9, times: [0, 0.18, 0.8, 1] },
  },
};

const CONTROL_GLYPH_FLIGHT: Transition = {
  duration: 0.72,
  times: [0, 0.44, 0.44, 1],
  ease: [[0.6, 0, 0.9, 0.5], "linear", [0.12, 0.7, 0.2, 1]],
};

const CONTROL_GLYPH_SNAP: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 17,
};

function relight(step: number): Transition {
  const lit = 0.24 + step * 0.09;
  const duration = lit + 0.32;
  return {
    duration,
    times: [0, 0.16 / duration, lit / duration, 1],
    ease: ["easeOut", "linear", [0.34, 1.6, 0.5, 1]],
  };
}

function splitSlashed(svg: string) {
  const { drawn, ...rest } = parseLayers(svg);
  return { ...rest, base: drawn.slice(0, -1), slash: drawn.at(-1) };
}

const AIRPLANE = parseLayers(airplane);
const WIFI = splitSlashed(wifi);
const AIRDROP = splitSlashed(airdrop);
const BLUETOOTH = splitSlashed(bluetooth);
const HOTSPOT = splitSlashed(hotspot);
const VPN = parseLayers(vpn);
const [VPN_LINE = "", VPN_GLOBE = ""] = VPN.drawn;

const CONTROL_GLYPH_AIRPLANE: IControlSymbol = {
  ...AIRPLANE,
  eraser: undefined,
  parts: AIRPLANE.drawn.map((d) => ({
    d,
    variants: {
      off: {
        x: [null, -160, 160, 0],
        rotate: 0,
        transition: CONTROL_GLYPH_FLIGHT,
      },
      on: {
        x: [null, 160, -160, 0],
        rotate: [null, -14, 14, 0],
        transition: CONTROL_GLYPH_FLIGHT,
      },
    },
  })),
};

const CONTROL_GLYPH_WIFI: IControlSymbol = {
  ...WIFI,
  parts: WIFI.base.map((d, index) => ({
    d,
    variants: {
      off: { opacity: 1, y: 0, transition: { duration: 0.2 } },
      on: {
        opacity: [null, CONTROL_GLYPH_UNLIT, CONTROL_GLYPH_UNLIT, 1],
        y: [null, 7, 7, 0],
        transition: relight(index),
      },
    },
  })),
};

const CONTROL_GLYPH_AIRDROP: IControlSymbol = {
  ...AIRDROP,
  parts: AIRDROP.base.map((d, index, rings) => ({
    d,
    style: { originX: 0.5, originY: index === rings.length - 1 ? 0.5 : 0.54 },
    variants: {
      off: { opacity: 1, scale: 1, transition: { duration: 0.2 } },
      on: {
        opacity: [null, CONTROL_GLYPH_UNLIT, CONTROL_GLYPH_UNLIT, 1],
        scale: [null, 0.8, 0.8, 1],
        transition: relight(rings.length - 1 - index),
      },
    },
  })),
};

const CONTROL_GLYPH_CELLULAR: IControlSymbol = {
  width: 134,
  height: 88.4,
  parts: [36, 49.6, 68.2, 88.4].map((height, index) => ({
    d: bar(index * 35.65, height, 88.4),
    style: { originX: 0.5, originY: 1 },
    variants: {
      off: {
        opacity: index === 0 ? 1 : 0.36,
        scaleY: 1,
        transition: { duration: 0.2, delay: (3 - index) * 0.06 },
      },
      on: {
        opacity: 1,
        scaleY: [0.55, 1],
        transition: {
          opacity: { duration: 0.16, delay: index * 0.08 },
          scaleY: { ...CONTROL_GLYPH_SNAP, delay: index * 0.08 },
        },
      },
    },
  })),
};

const CONTROL_GLYPH_BLUETOOTH: IControlSymbol = {
  ...BLUETOOTH,
  parts: BLUETOOTH.base.map((d) => ({ d })),
  trace: {
    d: "M0 77L57 29L30.8 6L30.8 98.5L57 75.5L0 27",
    width: 21,
  },
};

const CONTROL_GLYPH_HOTSPOT: IControlSymbol = {
  ...HOTSPOT,
  parts: HOTSPOT.base.flatMap(splitContours).map((d, index) => ({
    d,
    variants: {
      off: { x: 0, transition: { duration: 0.2 } },
      on: {
        x: [0, index === 0 ? 20 : -20, 0],
        transition: {
          duration: 0.62,
          delay: 0.08,
          times: [0, 0.4, 1],
          ease: ["easeOut", [0.34, 1.7, 0.5, 1]],
        },
      },
    },
  })),
};

const CONTROL_GLYPH_VPN: IControlSymbol = {
  ...VPN,
  parts: [
    {
      d: VPN_LINE,
      style: { originX: 0.5, originY: 1 },
      variants: {
        off: { scaleX: 1, transition: { duration: 0.2 } },
        on: { scaleX: [0.4, 1], transition: CONTROL_GLYPH_SNAP },
      },
    },
  ],
  over: [
    {
      d: VPN_GLOBE,
      variants: {
        off: {
          rotate: 0,
          transition: { duration: 0.6, ease: [0.3, 0, 0.1, 1] },
        },
        on: {
          rotate: 360,
          transition: { duration: 0.9, ease: [0.3, 0, 0.1, 1] },
        },
      },
    },
  ],
};

export {
  CONTROL_GLYPH_AIRDROP,
  CONTROL_GLYPH_AIRPLANE,
  CONTROL_GLYPH_BLUETOOTH,
  CONTROL_GLYPH_CELLULAR,
  CONTROL_GLYPH_HOTSPOT,
  CONTROL_GLYPH_MASK,
  CONTROL_GLYPH_SLASH,
  CONTROL_GLYPH_SLASH_REACH,
  CONTROL_GLYPH_SLASH_WIDTH,
  CONTROL_GLYPH_TRACE,
  CONTROL_GLYPH_UNDERLAY,
  CONTROL_GLYPH_VPN,
  CONTROL_GLYPH_WIFI,
};
