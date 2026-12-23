import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect } from "react";
import type { FC } from "react";
import {
  THEME_GLYPH_CENTER,
  THEME_GLYPH_DROPLET_RADIUS,
  THEME_GLYPH_DROPLET_SPRING,
  THEME_GLYPH_ORBIT,
  THEME_GLYPH_STILL,
  THEME_GLYPH_TWIST,
} from "@/constants/components/theme-glyph.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IThemeDroplet } from "./interface";

const ThemeDropletBase: FC<IThemeDroplet> = ({
  dark,
  angle,
  delay,
}: IThemeDroplet &
  React.ComponentProps<typeof ThemeDropletBase>): React.ReactNode &
  React.JSX.Element => {
  const reduced = useReducedMotion();
  const pull = useMotionValue(dark ? 1 : 0);
  const cx = useTransform(
    pull,
    (p) =>
      THEME_GLYPH_CENTER +
      Math.cos(angle + p * THEME_GLYPH_TWIST) * THEME_GLYPH_ORBIT * (1 - p),
  );
  const cy = useTransform(
    pull,
    (p) =>
      THEME_GLYPH_CENTER +
      Math.sin(angle + p * THEME_GLYPH_TWIST) * THEME_GLYPH_ORBIT * (1 - p),
  );

  useEffect(() => {
    const controls = animate(
      pull,
      dark ? 1 : 0,
      reduced ? THEME_GLYPH_STILL : { ...THEME_GLYPH_DROPLET_SPRING, delay },
    );
    return () => controls.stop();
  }, [dark, delay, pull, reduced]);

  return <motion.circle cx={cx} cy={cy} r={THEME_GLYPH_DROPLET_RADIUS} />;
};

const ThemeDroplet = registerComponent("ThemeDroplet", ThemeDropletBase);

export { ThemeDroplet };
