import { WheelPicker as WheelPickerPrimitive } from "@ncdai/react-wheel-picker";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { TWheelPicker, TWheelPickerValue } from "./interface";
import "@ncdai/react-wheel-picker/style.css";

const WheelPickerBase = <TValue extends TWheelPickerValue = string>({
  classNames,
  ...props
}: TWheelPicker<TValue>): React.ReactNode & React.JSX.Element => {
  return (
    <WheelPickerPrimitive
      classNames={{
        optionItem: cn(
          "text-zinc-400 dark:text-zinc-500 data-disabled:opacity-40",
          classNames?.optionItem,
        ),
        highlightWrapper: cn(
          "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50",
          "data-rwp-focused:inset-ring-2 data-rwp-focused:inset-ring-zinc-300 dark:data-rwp-focused:inset-ring-zinc-600",
          classNames?.highlightWrapper,
        ),
        highlightItem: cn(
          "data-disabled:opacity-40",
          classNames?.highlightItem,
        ),
      }}
      {...props}
    />
  );
};

const WheelPicker = registerComponent("WheelPicker", WheelPickerBase);

export { WheelPicker };
