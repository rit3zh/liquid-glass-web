import { Copy as CopyIcon } from "lucide-react";
import type { FC } from "react";
import { IconSwap } from "@/components/ui/icon-swap";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { DrawnCheck } from "./drawn-check";
import { useCopy } from "./hooks/use-copy";
import type { ICopy, ICopyButton } from "./interface";

const CopyButtonBase: FC<ICopyButton> = ({
  value,
  className,
}: ICopyButton & React.ComponentProps<typeof CopyButtonBase>): React.ReactNode &
  React.JSX.Element => {
  const { copied, copy }: ICopy = useCopy(value);

  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy"}
      data-copied={copied || undefined}
      onClick={() => void copy()}
      className={cn(
        "grid size-8 place-items-center rounded-full text-muted-foreground opacity-0 transition-[opacity,scale,color,background-color] duration-200 group-hover:opacity-100 hover:bg-surface-active hover:text-foreground focus-visible:opacity-100 active:scale-92 data-copied:text-foreground data-copied:opacity-100 pointer-coarse:opacity-100",
        className,
      )}
    >
      <IconSwap
        swapped={copied}
        from={<CopyIcon className="size-3.5" />}
        to={<DrawnCheck shown={copied} />}
      />
    </button>
  );
};

const CopyButton = registerComponent("CopyButton", CopyButtonBase);

export { CopyButton };
