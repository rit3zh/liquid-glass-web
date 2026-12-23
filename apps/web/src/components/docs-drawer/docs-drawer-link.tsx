import type { FC } from "react";
import { Link } from "@/components/ui/link";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocsDrawerLink } from "./interface";
import { revealLink } from "./utils/docs-drawer.util";

const DocsDrawerLinkBase: FC<IDocsDrawerLink> = ({
  page,
  active,
  icon,
}: IDocsDrawerLink &
  React.ComponentProps<typeof DocsDrawerLinkBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <Link
      ref={active ? revealLink : undefined}
      href={page.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 scroll-my-3 items-center gap-3 rounded-2xl px-3 transition-colors duration-150 active:bg-surface dark:active:bg-surface-active",
        active && "bg-surface dark:bg-surface-active",
        active || icon ? "text-foreground" : "text-muted-foreground",
        icon ? "font-medium" : "pl-11",
      )}
    >
      {icon ? (
        <SfSymbol svg={icon} className="h-[18px] w-5 text-[16px]" />
      ) : null}
      {page.title}
    </Link>
  );
};

const DocsDrawerLink = registerComponent("DocsDrawerLink", DocsDrawerLinkBase);

export { DocsDrawerLink };
