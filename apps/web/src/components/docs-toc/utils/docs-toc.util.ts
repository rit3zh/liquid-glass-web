import { DOCS_TOC_ACTIVE_OFFSET } from "@/constants/components/docs-toc.const";

function docHeadings() {
  return [...document.querySelectorAll<HTMLElement>("[data-doc-heading]")];
}

function activeHeadingId(): string | null {
  const all = docHeadings();
  let active: string | null = null;
  for (const heading of all) {
    if (heading.getBoundingClientRect().top <= DOCS_TOC_ACTIVE_OFFSET) {
      active = heading.id;
    }
  }
  const atEnd =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 4;
  const last = all.at(-1);
  if (atEnd && last) {
    const linked = all.find(
      (heading) => `#${heading.id}` === window.location.hash,
    );
    active =
      linked && linked.getBoundingClientRect().top >= 0 ? linked.id : last.id;
  }
  return active ?? all[0]?.id ?? null;
}

function tocItems() {
  return docHeadings().map((heading) => ({
    id: heading.id,
    label: heading.textContent ?? "",
    href: `#${heading.id}`,
  }));
}

export { activeHeadingId, tocItems };
