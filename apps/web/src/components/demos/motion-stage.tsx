import { AnimatePresence, motion } from "motion/react";
import type { FC } from "react";
import eraser from "@/assets/symbols/eraser.fill.svg?raw";
import scribble from "@/assets/symbols/scribble.variable.svg?raw";
import {
  GlassContainer,
  GlassView,
  MotionGlassView,
} from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  DEMOS_MORPH_ERASER_GLASS,
  DEMOS_MORPH_ERASER_SYMBOL,
  DEMOS_MORPH_PENCIL_GLASS,
} from "@/constants/components/demos.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useGlassMorph } from "./hooks/use-glass-morph";
import type { IGlassMorph } from "./interface";

const MotionStageBase: FC = (): React.ReactNode & React.JSX.Element => {
  const { expanded, scale, filter, spacing, toggle }: IGlassMorph =
    useGlassMorph();

  return (
    <div className="flex flex-col items-center gap-14">
      <GlassContainer
        spacing={spacing}
        className="grid size-20 place-items-center"
      >
        <MotionGlassView
          variants={DEMOS_MORPH_PENCIL_GLASS}
          initial={false}
          animate={expanded ? "paired" : "alone"}
          style={{ scale }}
          className="col-start-1 row-start-1 size-20"
        >
          <motion.div style={{ filter }} className="size-full">
            <SfSymbol svg={scribble} className="size-full text-[36px]" />
          </motion.div>
        </MotionGlassView>
        <AnimatePresence>
          {expanded ? (
            <MotionGlassView
              key="eraser"
              variants={DEMOS_MORPH_ERASER_GLASS}
              initial="hidden"
              animate="shown"
              exit="hidden"
              className="col-start-1 row-start-1 size-20"
            >
              <motion.div
                variants={DEMOS_MORPH_ERASER_SYMBOL}
                className="size-full"
              >
                <SfSymbol svg={eraser} className="size-full text-[36px]" />
              </motion.div>
            </MotionGlassView>
          ) : null}
        </AnimatePresence>
      </GlassContainer>
      <GlassView interactive className="text-[15px] font-medium">
        <button
          type="button"
          aria-pressed={expanded}
          onClick={toggle}
          className="h-9 rounded-full px-4"
        >
          Toggle
        </button>
      </GlassView>
    </div>
  );
};

const MotionStage = registerComponent("MotionStage", MotionStageBase);

export { MotionStage };
