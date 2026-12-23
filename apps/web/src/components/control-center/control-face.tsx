import { motion } from "motion/react";
import chevrons from "@/assets/symbols/playground/chevron.up.chevron.down.medium.svg?raw";
import { NumericLabel } from "@/components/ui/numeric-text";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { NUMERIC_TEXT_GLIDE } from "@/constants/components/numeric-text.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { ControlGlyph } from "./control-glyph";
import type { IControlFace } from "./interface";

const ControlFaceBase = ({
  control,
  on,
  status,
  value,
  onToggle,
}: IControlFace) => {
  const { title, symbol, size, color, wide, dims } = control;
  const dimmed = dims && !on;
  const icon = (
    <span
      style={{ fontSize: size, backgroundColor: on ? color : undefined }}
      className={cn(
        "grid size-[34px] shrink-0 place-items-center overflow-hidden rounded-full transition-colors duration-300",
        on
          ? "text-white"
          : "bg-black/8 text-foreground dark:bg-white/16 dark:text-white",
        dimmed &&
          "bg-black/5 text-foreground/30 dark:bg-white/8 dark:text-white/30",
      )}
    >
      <ControlGlyph symbol={symbol} on={on} />
    </span>
  );

  return (
    <div
      className={cn(
        "pointer-events-none relative flex size-full p-3",
        wide ? "items-center gap-2" : "flex-col justify-between",
      )}
    >
      {onToggle ? (
        <button
          type="button"
          aria-label={title}
          aria-pressed={on}
          onClick={onToggle}
          className="pointer-events-auto -m-2 w-fit rounded-full p-2 transition-[scale] duration-200 active:scale-92"
        >
          {icon}
        </button>
      ) : (
        icon
      )}
      <div
        className={cn(
          "text-[12px] leading-[17px] text-foreground/55",
          !wide && "pb-0.5 pl-[3px]",
          dimmed && "text-foreground/35",
        )}
      >
        <div
          className={cn(
            "text-[13px] font-medium transition-colors duration-300",
            dimmed ? "text-foreground/60" : "text-foreground",
          )}
        >
          {title}
        </div>
        <span className="flex items-center gap-1 whitespace-nowrap">
          <NumericLabel text={status} value={value} />
          {onToggle ? (
            <motion.span
              layout="position"
              layoutDependency={status}
              transition={NUMERIC_TEXT_GLIDE}
              className="grid"
            >
              <SfSymbol svg={chevrons} className="text-[9px]" />
            </motion.span>
          ) : null}
        </span>
      </div>
    </div>
  );
};

const ControlFace = registerComponent("ControlFace", ControlFaceBase);

export { ControlFace };
