import { motion } from "motion/react";
import type { FC } from "react";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IRailGlyph } from "./interface";
import { measureSymbol } from "./utils/rail-glyph.util";

const RailGlyphBase: FC<IRailGlyph> = ({
  icon,
  parts,
  className,
}: IRailGlyph & React.ComponentProps<typeof RailGlyphBase>): React.ReactNode &
  React.JSX.Element => {
  const { width, height } = measureSymbol(icon);

  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid place-items-center", className)}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={`${width / 100}em`}
        height={`${height / 100}em`}
        fill="currentColor"
        fillRule="evenodd"
        className="overflow-visible"
      >
        {parts.map(({ d, style, variants }, index) => (
          <motion.path key={index} d={d} style={style} variants={variants} />
        ))}
      </svg>
    </span>
  );
};

const RailGlyph = registerComponent("RailGlyph", RailGlyphBase);

export { RailGlyph };
