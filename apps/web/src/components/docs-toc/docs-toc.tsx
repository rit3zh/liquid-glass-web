import { FlightPathToc } from "@/components/flight-path-toc";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useDocHeadings } from "./hooks/use-doc-headings";
import type { IDocsToc } from "./interface";

const DocsTocBase = ({ pathname }: IDocsToc) => {
  const { entries, activeId, setActiveId } = useDocHeadings(pathname);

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
