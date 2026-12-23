import { motion, useReducedMotion } from "motion/react";
import type { FC } from "react";
import { Link } from "@/components/ui/link";
import {
  DOCS_RAIL_FOLD,
  DOCS_RAIL_PILL_SPRING,
} from "@/constants/components/docs-rail.const";
import { DOCS_SECTIONS } from "@/constants/docs.const";
import type { IDocsPageLink, IDocsSection } from "@/constants/interface";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useHoverPill } from "./hooks/use-hover-pill";
import type { IDocsRail, IHoverPill } from "./interface";
import { RailGlyph } from "./rail-glyph";

const DocsRailBase: FC<IDocsRail> = ({
  pathname,
}: IDocsRail & React.ComponentProps<typeof DocsRailBase>): React.ReactNode &
  React.JSX.Element => {
  const { follow, listProps, pillStyle }: IHoverPill = useHoverPill();
  const reduced = useReducedMotion();

  return (
    <nav
      aria-label="Docs"
      data-glass-ignore=""
      className="no-scrollbar sticky top-10 -ml-3 pl-3 z-[60] max-h-[calc(100dvh-5rem)] self-start overflow-y-auto max-md:hidden"
    >
      <div {...listProps} className="relative isolate">
        <motion.span
          aria-hidden="true"
          style={pillStyle}
          className="pointer-events-none absolute top-0 left-0 -z-10 rounded-lg bg-surface"
        />
        {DOCS_SECTIONS.map(
          (section: IDocsSection): React.JSX.Element | null => {
            const open: boolean = section.pages.some(
              (page: IDocsPageLink): boolean => page.href === pathname,
            );
            const first: IDocsPageLink = section.pages[0];
            const unfolds: boolean = section.pages.length > 1;
            if (!first) {
              return null;
            }
            return (
              <div key={section.title} className="mb-1">
                <motion.div
                  initial="rest"
                  animate="rest"
                  whileHover={reduced ? undefined : "hover"}
                >
                  <Link
                    href={first.href}
                    aria-expanded={unfolds ? open : undefined}
                    aria-current={open && !unfolds ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-3 py-[7px] transition-colors duration-150",
                      open
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <RailGlyph
                      icon={section.icon}
                      parts={section.glyph}
                      className={cn(
                        "h-[18px] w-5 text-[16px] transition-opacity duration-150",
                        open
                          ? "opacity-100"
                          : "opacity-40 group-hover:opacity-80",
                      )}
                    />
                    <span className={cn(open && "font-medium")}>
                      {section.title}
                    </span>
                  </Link>
                </motion.div>
                {unfolds ? (
                  <motion.div
                    initial={false}
                    animate={{
                      height: open ? "auto" : 0,
                      opacity: open ? 1 : 0,
                    }}
                    transition={DOCS_RAIL_FOLD}
                    onUpdate={follow}
                    inert={!open}
                    className="overflow-hidden"
                  >
                    <ul className="isolate flex flex-col gap-px pt-1 pb-3 pl-[18px]">
                      {section.pages.map(
                        (page: IDocsPageLink): React.JSX.Element => {
                          const active: boolean = page.href === pathname;
                          return (
                            <li key={page.href}>
                              <Link
                                href={page.href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                  "relative block rounded-lg px-3 py-[5px] text-sm transition-colors duration-150",
                                  active
                                    ? "text-foreground"
                                    : "text-faint hover:text-foreground",
                                )}
                              >
                                {active ? (
                                  <motion.span
                                    layoutId="docs-rail-active"
                                    transition={DOCS_RAIL_PILL_SPRING}
                                    aria-hidden="true"
                                    className="absolute inset-0 rounded-lg bg-surface"
                                  />
                                ) : null}
                                <span className="relative z-10">
                                  {page.title}
                                </span>
                              </Link>
                            </li>
                          );
                        },
                      )}
                    </ul>
                  </motion.div>
                ) : null}
              </div>
            );
          },
        )}
      </div>
    </nav>
  );
};

const DocsRail = registerComponent("DocsRail", DocsRailBase);

export { DocsRail };
