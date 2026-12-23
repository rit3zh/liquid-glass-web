import { AnimatePresence, motion } from "motion/react";
import type { FC } from "react";
import plus from "@/assets/symbols/playground/plus.medium.svg?raw";
import { GlassContainer, MotionGlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_TOOL_GLASS,
  PLAYGROUND_TOOL_SYMBOL,
  PLAYGROUND_TOOLS,
} from "@/constants/components/playground.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useToolsMorph } from "./hooks/use-tools-morph";
import type { ITool, IToolsMorph } from "./interface";

const PlaygroundToolsBase: FC = (): React.ReactNode & React.JSX.Element => {
  const { open, scale, spacing, toggle }: IToolsMorph = useToolsMorph();

  return (
    <GlassContainer spacing={spacing} className="h-12 w-full">
      <AnimatePresence>
        {open
          ? PLAYGROUND_TOOLS.map(
              ({ label, svg }: ITool, index: number): React.JSX.Element => (
                <MotionGlassView
                  key={label}
                  custom={index}
                  variants={PLAYGROUND_TOOL_GLASS}
                  initial="hidden"
                  animate="shown"
                  exit="hidden"
                  className="absolute top-0 left-0 size-12"
                >
                  <button
                    type="button"
                    aria-label={label}
                    onClick={toggle}
                    className="grid size-full place-items-center rounded-full"
                  >
                    <motion.span
                      variants={PLAYGROUND_TOOL_SYMBOL}
                      className="grid"
                    >
                      <SfSymbol svg={svg} className="text-[18px]" />
                    </motion.span>
                  </button>
                </MotionGlassView>
              ),
            )
          : null}
      </AnimatePresence>
      <MotionGlassView
        interactive
        style={{ scale }}
        className="absolute top-0 left-0 size-12"
      >
        <button
          type="button"
          aria-label="Tools"
          aria-expanded={open}
          onClick={toggle}
          className="grid size-full place-items-center rounded-full"
        >
          <SfSymbol
            svg={plus}
            className={cn(
              "text-[18px] transition-[rotate] duration-500 ease-out-quint",
              open && "rotate-45",
            )}
          />
        </button>
      </MotionGlassView>
    </GlassContainer>
  );
};

const PlaygroundTools = registerComponent(
  "PlaygroundTools",
  PlaygroundToolsBase,
);

export { PlaygroundTools };
