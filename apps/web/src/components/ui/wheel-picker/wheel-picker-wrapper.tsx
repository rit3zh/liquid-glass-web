import { WheelPickerWrapper as WheelPickerWrapperPrimitive } from "@ncdai/react-wheel-picker";
import type { FC } from "react";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { TWheelPickerWrapper } from "./interface";

const WheelPickerWrapperBase: FC<TWheelPickerWrapper> = ({
  className,
  ...props
}: TWheelPickerWrapper &
  React.ComponentProps<typeof WheelPickerWrapperBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <WheelPickerWrapperPrimitive
      className={cn(
        "w-56 rounded-lg border border-zinc-200 bg-white px-1 shadow-xs dark:border-zinc-700/80 dark:bg-zinc-900",
        "*:data-rwp:first:*:data-rwp-highlight-wrapper:rounded-s-md",
        "*:data-rwp:last:*:data-rwp-highlight-wrapper:rounded-e-md",
        className,
      )}
      {...props}
    />
  );
};

const WheelPickerWrapper = registerComponent(
  "WheelPickerWrapper",
  WheelPickerWrapperBase,
);

export { WheelPickerWrapper };
