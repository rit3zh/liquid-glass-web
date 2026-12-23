import type { FC } from "react";
import { highlight } from "sugar-high";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { CopyButton } from "./copy-button";
import type { ICodeBlock } from "./interface";
import { escapeHtml } from "./utils/prose.util";

const CodeBlockBase: FC<ICodeBlock> = ({
  code,
  lang = "tsx",
  filename,
}: ICodeBlock & React.ComponentProps<typeof CodeBlockBase>): React.ReactNode &
  React.JSX.Element => {
  const source: string = code.trim();
  const html: string = lang === "tsx" ? highlight(source) : escapeHtml(source);

  return (
    <div className="doc-code group">
      {filename ? <span className="doc-code-name">{filename}</span> : null}
      <pre>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
      <CopyButton value={source} className="absolute top-2.5 right-2.5" />
    </div>
  );
};

const CodeBlock = registerComponent("CodeBlock", CodeBlockBase);

export { CodeBlock };
