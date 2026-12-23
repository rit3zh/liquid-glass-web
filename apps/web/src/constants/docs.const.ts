import book from "@/assets/symbols/rail/book.fill.svg?raw";
import drop from "@/assets/symbols/rail/drop.fill.svg?raw";
import handTap from "@/assets/symbols/rail/hand.tap.fill.svg?raw";
import paperplane from "@/assets/symbols/rail/paperplane.fill.svg?raw";
import switches from "@/assets/symbols/rail/switch.2.svg?raw";
import {
  RAIL_GLYPH_BOOK,
  RAIL_GLYPH_DROP,
  RAIL_GLYPH_PLANE,
  RAIL_GLYPH_SWITCHES,
  RAIL_GLYPH_TAP,
} from "./components/rail-glyph.const";
import type { IDocsPageLink, IDocsSection } from "./interface";

const DOCS_SECTIONS: Array<IDocsSection> = [
  {
    title: "Begin",
    icon: paperplane,
    glyph: RAIL_GLYPH_PLANE,
    pages: [
      { title: "Overview", href: "/docs" },
      { title: "Getting Started", href: "/docs/getting-started" },
    ],
  },
  {
    title: "Playground",
    icon: handTap,
    glyph: RAIL_GLYPH_TAP,
    pages: [{ title: "Playground", href: "/docs/playground" }],
  },
  {
    title: "Glass",
    icon: drop,
    glyph: RAIL_GLYPH_DROP,
    pages: [
      { title: "GlassView", href: "/docs/glass-view" },
      { title: "GlassContainer", href: "/docs/glass-container" },
      { title: "GlassLens", href: "/docs/glass-lens" },
      { title: "Motion", href: "/docs/motion" },
    ],
  },
  {
    title: "Controls",
    icon: switches,
    glyph: RAIL_GLYPH_SWITCHES,
    pages: [
      { title: "TabBar", href: "/docs/tab-bar" },
      { title: "SegmentedControl", href: "/docs/segmented-control" },
      { title: "Slider", href: "/docs/slider" },
      { title: "Switch", href: "/docs/switch" },
      { title: "Menu", href: "/docs/menu" },
    ],
  },
  {
    title: "Reference",
    icon: book,
    glyph: RAIL_GLYPH_BOOK,
    pages: [
      { title: "Optics", href: "/docs/optics" },
      { title: "Fallbacks", href: "/docs/fallbacks" },
      { title: "Performance", href: "/docs/performance" },
    ],
  },
];

const DOCS_PAGES: Array<IDocsPageLink> = DOCS_SECTIONS.flatMap(
  (section: IDocsSection): Array<IDocsPageLink> => section.pages,
);

export { DOCS_PAGES, DOCS_SECTIONS };
