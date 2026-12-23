import { useEffect } from "react";
import { Link } from "@/components/ui/link";
import { DOCS_PAGES } from "@/constants/docs.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocPage } from "./interface";

const DocPageBase = ({ href, title, lead, children }: IDocPage) => {
  const index = DOCS_PAGES.findIndex((page) => page.href === href);
  const previous = index > 0 ? DOCS_PAGES[index - 1] : undefined;
  const next = index >= 0 ? DOCS_PAGES[index + 1] : undefined;

  useEffect(() => {
    document.title = `${title} · Liquid Glass`;
  }, [title]);

  return (
    <article>
      <h1 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h1>
      <p className="mt-1 text-muted-foreground">{lead}</p>
      <div className="doc-body">{children}</div>
      <nav
        aria-label="Pages"
        className="mt-22 flex flex-wrap items-center justify-between gap-4 text-[15px]"
      >
        {previous ? (
          <Link
            href={previous.href}
            className="group inline-flex items-center gap-1.5 text-faint transition-colors hover:text-foreground"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 ease-out-quint group-hover:-translate-x-0.5"
            >
              ←
            </span>
            {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={next.href}
            className="group ml-auto inline-flex h-11 items-center gap-1.5 rounded-full bg-surface px-5 font-medium transition-colors hover:bg-surface-hover"
          >
            {next.title}
            <span
              aria-hidden="true"
              className="transition-transform duration-200 ease-out-quint group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
};

const DocPage = registerComponent("DocPage", DocPageBase);

export { DocPage };
