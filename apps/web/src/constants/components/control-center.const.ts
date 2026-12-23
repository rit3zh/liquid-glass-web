import type { IControl } from "@/components/control-center/interface";
import {
  CONTROL_GLYPH_AIRDROP,
  CONTROL_GLYPH_AIRPLANE,
  CONTROL_GLYPH_BLUETOOTH,
  CONTROL_GLYPH_CELLULAR,
  CONTROL_GLYPH_HOTSPOT,
  CONTROL_GLYPH_VPN,
  CONTROL_GLYPH_WIFI,
} from "./control-glyph.const";

const CONTROL_CENTER_BLUE = "#0A84FF";
const CONTROL_CENTER_GREEN = "#34C759";
const CONTROL_CENTER_ORANGE = "#FF9500";

const CONTROL_CENTER_RADIUS = 34;

const CONTROL_CENTER_ACTIVE = new Set<string>(["wifi", "airdrop", "bluetooth"]);

const CONTROL_CENTER_CONTROLS: Array<IControl> = [
  {
    id: "airplane",
    title: "Airplane Mode",
    symbol: CONTROL_GLYPH_AIRPLANE,
    size: 18,
    color: CONTROL_CENTER_ORANGE,
    wide: true,
  },
  {
    id: "wifi",
    title: "Wi-Fi",
    symbol: CONTROL_GLYPH_WIFI,
    size: 17,
    color: CONTROL_CENTER_BLUE,
    choices: [
      { title: "Apartment" },
      { title: "Home" },
      { title: "Studio" },
      { title: "Office" },
    ],
  },
  {
    id: "airdrop",
    title: "AirDrop",
    symbol: CONTROL_GLYPH_AIRDROP,
    size: 17,
    color: CONTROL_CENTER_BLUE,
    off: "Receiving Off",
    choices: [
      { title: "Contacts Only" },
      { title: "Everyone for 10 Minutes", label: "Everyone" },
    ],
  },
  {
    id: "cellular",
    title: "Mobile Data",
    symbol: CONTROL_GLYPH_CELLULAR,
    size: 17,
    color: CONTROL_CENTER_GREEN,
  },
  {
    id: "bluetooth",
    title: "Bluetooth",
    symbol: CONTROL_GLYPH_BLUETOOTH,
    size: 17,
    color: CONTROL_CENTER_BLUE,
    choices: [
      { title: "AirPods Max" },
      { title: "AirPods Pro" },
      { title: "HomePod" },
    ],
  },
  {
    id: "hotspot",
    title: "Personal Hotspot",
    symbol: CONTROL_GLYPH_HOTSPOT,
    size: 17,
    color: CONTROL_CENTER_GREEN,
    wide: true,
    dims: true,
  },
  {
    id: "vpn",
    title: "VPN",
    symbol: CONTROL_GLYPH_VPN,
    size: 17,
    color: CONTROL_CENTER_BLUE,
    wide: true,
    dims: true,
  },
];

export {
  CONTROL_CENTER_ACTIVE,
  CONTROL_CENTER_CONTROLS,
  CONTROL_CENTER_RADIUS,
};
