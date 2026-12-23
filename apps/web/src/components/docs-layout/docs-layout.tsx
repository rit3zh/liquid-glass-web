import { useRef } from "react";
import type { ComponentType, FC, RefObject } from "react";
import { DocsPageContext } from "@/components/demo";
import { DocsDrawer } from "@/components/docs-drawer";
import { DocsRail } from "@/components/docs-rail";
import { DocsToc } from "@/components/docs-toc";
import { GlassBackdrop } from "@liquid-glass/react";
import { SiteHeader } from "@/components/site-header";
import { TopBlur } from "@/components/top-blur";
import { Toaster } from "@/components/ui/toaster";
import {
  DOCS_LAYOUT_ROUTES,
  DOCS_LAYOUT_WIDE_PAGES,
} from "@/constants/components/docs-layout.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocsLayout } from "./interface";
import { MissingPage } from "./missing-page";

const DocsLayoutBase: FC<IDocsLayout> = ({
  pathname,
}: IDocsLayout & React.ComponentProps<typeof DocsLayoutBase>): React.ReactNode &
  React.JSX.Element => {
  const Page: ComponentType = DOCS_LAYOUT_ROUTES[pathname] ?? MissingPage;
  const wide: boolean = DOCS_LAYOUT_WIDE_PAGES.has(pathname);
  const page: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement | null>(
    null,
  );

  return (
    <DocsPageContext value={page}>
      <GlassBackdrop
        ref={page}
        className="min-h-dvh overflow-x-clip bg-background"
      >
        <SiteHeader className="h-auto max-w-[1200px] pt-6 max-md:sticky max-md:-top-3 max-md:z-[75] md:pt-10">
          <DocsDrawer pathname={pathname} />
        </SiteHeader>
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-6 pt-8 pb-24 md:grid-cols-[232px_minmax(0,640px)] md:gap-14 md:pt-[72px] xl:grid-cols-[232px_minmax(0,640px)_minmax(0,1fr)]">
          <DocsRail pathname={pathname} />
          <main
            className={cn("relative z-10 min-w-0", wide && "xl:col-span-2")}
          >
            <Page key={pathname} />
          </main>
          {wide ? null : <DocsToc pathname={pathname} />}
        </div>
      </GlassBackdrop>
      <TopBlur />
      <Toaster />
    </DocsPageContext>
  );
};

const DocsLayout = registerComponent("DocsLayout", DocsLayoutBase);

export { DocsLayout };
