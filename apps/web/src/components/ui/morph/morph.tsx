import { Calligraph } from "calligraph";
import { useReducedMotion } from "motion/react";
import type { FC } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IMorph } from "./interface";

const MorphBase: FC<IMorph> = ({
  children,
}: IMorph & React.ComponentProps<typeof MorphBase>): React.ReactNode &
  React.JSX.Element => {
  const reduced: boolean | null = useReducedMotion();
  if (reduced) {
    return <>{children}</>;
  }
  return (
    <span className="relative inline-block whitespace-pre">
      <span className="sr-only select-none">{children}</span>
      <Calligraph
        aria-hidden="true"
        animation="smooth"
        stagger={0}
        style={{ display: "inline-block", position: "relative" }}
      >
        {children}
      </Calligraph>
    </span>
  );
};

const Morph = registerComponent("Morph", MorphBase);

export { Morph };
