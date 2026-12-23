import type { ITocItem } from "@/components/flight-path-toc";
import { DOCS_TOC_ACTIVE_OFFSET } from "@/constants/components/docs-toc.const";

function docHeadings(): Array<HTMLElement> {
  return [...document.querySelectorAll<HTMLElement>("[data-doc-heading]")];
}

function activeHeadingId(): string | null {
  const all: Array<HTMLElement> = docHeadings();
  let active: string | null = null;
  for (const heading of all) {
    if (heading.getBoundingClientRect().top <= DOCS_TOC_ACTIVE_OFFSET) {
      active = heading.id;
    }
  }
  const atEnd: boolean =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 4;
  const last: HTMLElement | undefined = all.at(-1);
  if (atEnd && last) {
    const linked: HTMLElement | undefined = all.find(
      (heading: HTMLElement): boolean =>
        `#${heading.id}` === window.location.hash,
    );
    active =
      linked && linked.getBoundingClientRect().top >= 0 ? linked.id : last.id;
  }
  return active ?? all[0]?.id ?? null;
}

function tocItems(): Array<ITocItem> {
  return docHeadings().map((heading: HTMLElement): ITocItem => ({
    id: heading.id,
    label: heading.textContent ?? "",
    href: `#${heading.id}`,
  }));
}

export { activeHeadingId, tocItems };
