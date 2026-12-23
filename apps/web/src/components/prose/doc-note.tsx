import type { FC } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocNote } from "./interface";

const DocNoteBase: FC<IDocNote> = ({
  children,
}: IDocNote & React.ComponentProps<typeof DocNoteBase>): React.ReactNode &
  React.JSX.Element => {
  return <div className="doc-note">{children}</div>;
};

const DocNote = registerComponent("DocNote", DocNoteBase);

export { DocNote };
