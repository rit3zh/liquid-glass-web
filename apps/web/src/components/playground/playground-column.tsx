import type { FC } from "react";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IColumn } from "./interface";

const PlaygroundColumnBase: FC<IColumn> = ({
  className,
  children,
}: IColumn &
  React.ComponentProps<typeof PlaygroundColumnBase>): React.ReactNode &
  React.JSX.Element => {
  return <div className={cn("flex flex-col gap-6", className)}>{children}</div>;
};

const PlaygroundColumn = registerComponent(
  "PlaygroundColumn",
  PlaygroundColumnBase,
);

export { PlaygroundColumn };
