import type { FC } from "react";
import { FlightPathToc } from "@/components/flight-path-toc";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useDocHeadings } from "./hooks/use-doc-headings";
import type { IDocHeadings, IDocsToc } from "./interface";

const DocsTocBase: FC<IDocsToc> = ({
  pathname,
}: IDocsToc & React.ComponentProps<typeof DocsTocBase>): React.ReactNode &
  React.JSX.Element => {
  const { entries, activeId, setActiveId }: IDocHeadings =
    useDocHeadings(pathname);

  if (entries.length < 2) {
    return <div aria-hidden="true" className="hidden xl:block" />;
  }

  return (
    <div
      data-glass-ignore=""
      className="relative z-[60] hidden xl:sticky xl:top-10 xl:-mr-12 xl:block xl:self-start"
    >
      <FlightPathToc
        key={pathname}
        items={entries}
        activeId={activeId ?? undefined}
        onSelect={setActiveId}
      />
    </div>
  );
};

const DocsToc = registerComponent("DocsToc", DocsTocBase);

export { DocsToc };
