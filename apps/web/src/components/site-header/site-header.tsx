import type { FC } from "react";
import { Link } from "@/components/ui/link";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ISiteHeader } from "./interface";
import { SiteMark } from "./site-mark";
import { ThemeToggle } from "./theme-toggle";

const SiteHeaderBase: FC<ISiteHeader> = ({
  children,
  className,
}: ISiteHeader & React.ComponentProps<typeof SiteHeaderBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <header
      data-glass-ignore=""
      className={cn(
        "mx-auto flex h-16 items-center justify-between px-6",
        className,
      )}
    >
      <div className="flex items-center gap-1">
        {children}
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight"
        >
          <SiteMark />
          Liquid Glass
        </Link>
      </div>
      <ThemeToggle />
    </header>
  );
};

const SiteHeader = registerComponent("SiteHeader", SiteHeaderBase);

export { SiteHeader };
