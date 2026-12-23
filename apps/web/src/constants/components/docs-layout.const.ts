import type { ComponentType } from "react";
import { FallbacksPage } from "@/components/docs-pages/fallbacks-page";
import { GettingStartedPage } from "@/components/docs-pages/getting-started-page";
import { GlassContainerPage } from "@/components/docs-pages/glass-container-page";
import { GlassLensPage } from "@/components/docs-pages/glass-lens-page";
import { GlassViewPage } from "@/components/docs-pages/glass-view-page";
import { MenuPage } from "@/components/docs-pages/menu-page";
import { MotionPage } from "@/components/docs-pages/motion-page";
import { OpticsPage } from "@/components/docs-pages/optics-page";
import { OverviewPage } from "@/components/docs-pages/overview-page";
import { PerformancePage } from "@/components/docs-pages/performance-page";
import { PlaygroundPage } from "@/components/docs-pages/playground-page";
import { SegmentedControlPage } from "@/components/docs-pages/segmented-control-page";
import { SliderPage } from "@/components/docs-pages/slider-page";
import { SwitchPage } from "@/components/docs-pages/switch-page";
import { TabBarPage } from "@/components/docs-pages/tab-bar-page";

const DOCS_LAYOUT_ROUTES: Record<string, ComponentType> = {
  "/docs": OverviewPage,
  "/docs/getting-started": GettingStartedPage,
  "/docs/playground": PlaygroundPage,
  "/docs/glass-view": GlassViewPage,
  "/docs/glass-container": GlassContainerPage,
  "/docs/glass-lens": GlassLensPage,
  "/docs/motion": MotionPage,
  "/docs/tab-bar": TabBarPage,
  "/docs/segmented-control": SegmentedControlPage,
  "/docs/slider": SliderPage,
  "/docs/switch": SwitchPage,
  "/docs/menu": MenuPage,
  "/docs/optics": OpticsPage,
  "/docs/fallbacks": FallbacksPage,
  "/docs/performance": PerformancePage,
};

const DOCS_LAYOUT_WIDE_PAGES: ReadonlySet<string> = new Set<string>([
  "/docs/playground",
]);

export { DOCS_LAYOUT_ROUTES, DOCS_LAYOUT_WIDE_PAGES };
