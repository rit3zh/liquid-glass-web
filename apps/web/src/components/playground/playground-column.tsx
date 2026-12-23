import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IColumn } from "./interface";

const PlaygroundColumnBase = ({ className, children }: IColumn) => {
  return <div className={cn("flex flex-col gap-6", className)}>{children}</div>;
};

const PlaygroundColumn = registerComponent(
  "PlaygroundColumn",
  PlaygroundColumnBase,
);

export { PlaygroundColumn };
