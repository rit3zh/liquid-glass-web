import type { Button as ButtonPrimitive } from "@base-ui/react/button";

type TButtonVariant =
  | "default"
  | "destructive"
  | "ghost"
  | "link"
  | "outline"
  | "secondary";

type TButtonSize =
  | "default"
  | "icon"
  | "icon-lg"
  | "icon-sm"
  | "icon-xs"
  | "lg"
  | "sm"
  | "xs";

interface IButtonVariants {
  variants: {
    variant: Record<TButtonVariant, string>;
    size: Record<TButtonSize, string>;
  };
  defaultVariants: {
    variant: TButtonVariant;
    size: TButtonSize;
  };
}

interface IButton extends ButtonPrimitive.Props {
  variant?: TButtonVariant | null;
  size?: TButtonSize | null;
}

export {
  type IButton,
  type IButtonVariants,
  type TButtonSize,
  type TButtonVariant,
};
