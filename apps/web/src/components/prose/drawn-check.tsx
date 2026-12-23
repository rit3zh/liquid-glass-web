import type { FC } from "react";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDrawnCheck } from "./interface";

const DrawnCheckBase: FC<IDrawnCheck> = ({
  shown,
}: IDrawnCheck & React.ComponentProps<typeof DrawnCheckBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5"
    >
      <path
        d="m4 12 5 5L20 6"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={shown ? 0 : 1}
        className={cn(
          "motion-reduce:transition-none",
          shown
            ? "transition-[stroke-dashoffset] delay-100 duration-300 ease-out"
            : "transition-[stroke-dashoffset] delay-100 duration-0",
        )}
      />
    </svg>
  );
};

const DrawnCheck = registerComponent("DrawnCheck", DrawnCheckBase);

export { DrawnCheck };
