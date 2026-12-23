import { useDocsPage } from "@/components/demo";
import { MotionGlassLens } from "@liquid-glass/react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDraggableLens } from "./interface";

const DraggableLensBase = ({ variant = "regular" }: IDraggableLens) => {
  const page = useDocsPage();
  return (
    <MotionGlassLens
      variant={variant}
      live
      drag
      dragMomentum={false}
      dragConstraints={page}
      aria-label="Lens"
      className="absolute top-[calc(50%-4.5rem)] left-[calc(50%-4.5rem)] z-50 size-36 cursor-grab touch-none rounded-full active:cursor-grabbing"
    />
  );
};

const DraggableLens = registerComponent("DraggableLens", DraggableLensBase);

export { DraggableLens };
