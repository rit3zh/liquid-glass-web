import { motion } from "motion/react";
import { useState } from "react";
import type { FC } from "react";
import { Link } from "@/components/ui/link";
import { SfSymbol } from "@/components/ui/sf-symbol";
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

const DocsRailBase: FC<IDocsRail> = ({
  pathname,
}: IDocsRail & React.ComponentProps<typeof DocsRailBase>): React.ReactNode &
  React.JSX.Element => {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const { follow, listProps, pillStyle }: IHoverPill = useHoverPill();
  const currentSection: IDocsSection =
    DOCS_SECTIONS.find((section: IDocsSection): boolean =>
      section.pages.some(
        (page: IDocsPageLink): boolean => page.href === pathname,
      ),
    ) ?? DOCS_SECTIONS[0];
  const current: IDocsPageLink | undefined = currentSection?.pages.find(
    (page: IDocsPageLink): boolean => page.href === pathname,
  );

  return (
    <nav
      aria-label="Docs"
      data-glass-ignore=""
      className="no-scrollbar relative z-[60] md:sticky md:top-10 md:max-h-[calc(100dvh-5rem)] md:self-start md:overflow-y-auto"
    >
      <button
        type="button"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open: boolean): boolean => !open)}
        className="flex h-11 w-full items-center justify-between rounded-full bg-surface px-[18px] text-sm md:hidden"
      >
        <span className="flex items-center gap-2">
          {currentSection ? (
            <SfSymbol
              svg={currentSection.icon}
              className="mr-1 w-5 text-[16px]"
            />
          ) : null}
          {currentSection && currentSection.pages.length > 1 ? (
            <>
              <span className="text-faint">{currentSection.title}</span>
              <span aria-hidden="true" className="text-faint">
                /
              </span>
            </>
          ) : null}
          <span>{current?.title ?? "Docs"}</span>
        </span>
        <motion.svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          animate={{ rotate: menuOpen ? 180 : 0 }}
          transition={DOCS_RAIL_FOLD}
          className="size-3.5 text-faint"
        >
          <path d="m4 6 4 4 4-4" />
        </motion.svg>
      </button>

      <div
        {...listProps}
        className={cn(
          "relative isolate max-md:mt-4 max-md:px-1",
          !menuOpen && "max-md:hidden",
        )}
      >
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
                <Link
                  href={first.href}
                  aria-expanded={unfolds ? open : undefined}
                  aria-current={open && !unfolds ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "group flex items-center gap-3 py-[7px] transition-colors duration-150",
                    open
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <SfSymbol
                    svg={section.icon}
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
                                onClick={() => setMenuOpen(false)}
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
