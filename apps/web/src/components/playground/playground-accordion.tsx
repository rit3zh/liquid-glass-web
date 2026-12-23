import { motion } from "motion/react";
import { useId, useState } from "react";
import type { FC } from "react";
import chevronDown from "@/assets/symbols/playground/chevron.down.medium.svg?raw";
import { GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import {
  PLAYGROUND_ACCORDION_FOLD,
  PLAYGROUND_ACCORDION_QUESTIONS,
  PLAYGROUND_FILL_CLASS,
} from "@/constants/components/playground.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const PlaygroundAccordionBase: FC = (): React.ReactNode & React.JSX.Element => {
  const [open, setOpen] = useState<number | null>(0);
  const id: string = useId();
  return (
    <GlassView className="rounded-[28px] p-1.5">
      {PLAYGROUND_ACCORDION_QUESTIONS.map(
        (
          [question, answer]: readonly [question: string, answer: string],
          index: number,
        ): React.JSX.Element => {
          const shown: boolean = open === index;
          return (
            <div
              key={question}
              className={cn(
                "rounded-[22px] transition-colors duration-200",
                shown && PLAYGROUND_FILL_CLASS,
              )}
            >
              <button
                type="button"
                id={`${id}-${index}`}
                aria-expanded={shown}
                aria-controls={`${id}-${index}-answer`}
                onClick={() => setOpen(shown ? null : index)}
                className="flex h-11 w-full items-center justify-between rounded-[22px] px-3.5 text-left text-[15px] font-medium"
              >
                {question}
                <SfSymbol
                  svg={chevronDown}
                  className={cn(
                    "text-[11px] text-muted-foreground transition-[rotate] duration-300 ease-out-quint",
                    shown && "rotate-180",
                  )}
                />
              </button>
              <motion.div
                id={`${id}-${index}-answer`}
                role="region"
                aria-labelledby={`${id}-${index}`}
                initial={false}
                animate={{ height: shown ? "auto" : 0, opacity: shown ? 1 : 0 }}
                transition={PLAYGROUND_ACCORDION_FOLD}
                inert={!shown}
                className="overflow-hidden"
              >
                <div className="px-3.5 pb-3 text-[14px] leading-5 text-muted-foreground">
                  {answer}
                </div>
              </motion.div>
            </div>
          );
        },
      )}
    </GlassView>
  );
};

const PlaygroundAccordion = registerComponent(
  "PlaygroundAccordion",
  PlaygroundAccordionBase,
);

export { PlaygroundAccordion };
