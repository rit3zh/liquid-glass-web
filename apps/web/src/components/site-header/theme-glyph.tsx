import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import type { FC } from "react";
import {
  THEME_GLYPH_BITE,
  THEME_GLYPH_BITE_SPRING,
  THEME_GLYPH_CORE,
  THEME_GLYPH_CORE_SPRING,
  THEME_GLYPH_DROPLETS,
  THEME_GLYPH_GOO,
  THEME_GLYPH_STAGGER,
  THEME_GLYPH_STILL,
} from "@/constants/components/theme-glyph.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { useSettledKey } from "./hooks/use-settled-key";
import type { IThemeGlyph } from "./interface";
import { ThemeDroplet } from "./theme-droplet";

const ThemeGlyphBase: FC<IThemeGlyph> = ({
  dark,
}: IThemeGlyph & React.ComponentProps<typeof ThemeGlyphBase>): React.ReactNode &
  React.JSX.Element => {
  const id = useId();
  const reduced = useReducedMotion();
  const settled = useSettledKey(dark);
  const shape = dark ? "moon" : "sun";

  return (
    <svg
      key={settled}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="pointer-events-none size-[22px] overflow-visible transition-colors delay-150 duration-150 motion-reduce:transition-none"
    >
      <filter
        id={`${id}goo`}
        filterUnits="userSpaceOnUse"
        x="-4"
        y="-4"
        width="32"
        height="32"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur stdDeviation="0.6" />
        <feColorMatrix values={THEME_GLYPH_GOO} />
      </filter>
      <mask
        id={`${id}bite`}
        maskUnits="userSpaceOnUse"
        x="-4"
        y="-4"
        width="32"
        height="32"
      >
        <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
        <motion.circle
          fill="#000"
          initial={false}
          animate={THEME_GLYPH_BITE[shape]}
          transition={reduced ? THEME_GLYPH_STILL : THEME_GLYPH_BITE_SPRING}
        />
      </mask>
      <g filter={`url(#${id}goo)`}>
        <g mask={`url(#${id}bite)`}>
          <motion.circle
            initial={false}
            animate={THEME_GLYPH_CORE[shape]}
            transition={reduced ? THEME_GLYPH_STILL : THEME_GLYPH_CORE_SPRING}
          />
          {THEME_GLYPH_DROPLETS.map((angle, index) => (
            <ThemeDroplet
              key={angle}
              dark={dark}
              angle={angle}
              delay={index * THEME_GLYPH_STAGGER}
            />
          ))}
        </g>
      </g>
    </svg>
  );
};

const ThemeGlyph = registerComponent("ThemeGlyph", ThemeGlyphBase);

export { ThemeGlyph };
