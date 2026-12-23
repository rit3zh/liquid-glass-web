import type { FC } from "react";
import { Link } from "@/components/ui/link";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ISiteHeader } from "./interface";
import { SiteMark } from "./site-mark";
import { ThemeToggle } from "./theme-toggle";

const SiteHeaderBase: FC<ISiteHeader> = ({
  className,
}: ISiteHeader & React.ComponentProps<typeof SiteHeaderBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <header
      className={cn(
        "mx-auto flex h-16 items-center justify-between px-6",
        className,
      )}
    >
      <Link
        href="/"
        className="flex items-center gap-2.5 font-semibold tracking-tight"
      >
        <SiteMark />
        Liquid Glass
      </Link>
      <div className="flex items-center gap-1">
        <nav aria-label="Site" className="text-sm">
          <Link
            href="/docs"
            aria-current="page"
            className="rounded-full px-3 py-1.5 text-foreground transition-colors hover:bg-surface"
          >
            Docs
          </Link>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
};

const SiteHeader = registerComponent("SiteHeader", SiteHeaderBase);

export { SiteHeader };
