import type { TAppTab } from "@/components/app-list";
import type { TGlassVariant } from "@liquid-glass/core";

type TDemoMaterial = "regular" | "clear";

interface IMaterialPicker {
  value: TDemoMaterial;
  onChange: (value: TDemoMaterial) => void;
}

interface IDraggableLens {
  variant?: TGlassVariant;
}

interface IDemoTab {
  value: TAppTab;
  label: string;
  icon: string;
  selectedIcon: string;
}

type TDemoMenuLayout = "grid" | "list";

export {
  type IDemoTab,
  type IDraggableLens,
  type IMaterialPicker,
  type TDemoMaterial,
  type TDemoMenuLayout,
};
