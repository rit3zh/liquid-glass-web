import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocNote } from "./interface";

const DocNoteBase = ({ children }: IDocNote) => {
  return <div className="doc-note">{children}</div>;
};

const DocNote = registerComponent("DocNote", DocNoteBase);

export { DocNote };
