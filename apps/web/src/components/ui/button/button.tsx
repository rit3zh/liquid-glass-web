import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IButton } from "./interface";
import { buttonVariants } from "./utils/button.util";

const ButtonBase = ({
  className,
  variant = "default",
  size = "default",
  ...props
}: IButton) => {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
};

const Button = registerComponent("Button", ButtonBase);

export { Button };
