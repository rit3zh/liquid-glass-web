import { motion, useScroll, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import type { FC } from "react";
import {
  TOP_BLUR_LAYERS,
  TOP_BLUR_REVEAL_DISTANCE,
  TOP_BLUR_WASH_MASK,
} from "@/constants/components/top-blur.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ITopBlurLayer } from "./interface";

const TopBlurBase: FC = (): React.ReactNode & React.JSX.Element => {
  const { scrollY } = useScroll();
  const reveal: MotionValue<number> = useTransform(
    scrollY,
    [0, TOP_BLUR_REVEAL_DISTANCE],
    [0, 1],
  );
  const wash: MotionValue<number> = useTransform(
    reveal,
    (shown: number): number => shown * 0.6,
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-32 md:z-50"
    >
      {TOP_BLUR_LAYERS.map(
        ({ blur, mask }: ITopBlurLayer): React.JSX.Element => (
          <motion.div
            key={blur}
            style={{
              opacity: reveal,
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
            className="absolute inset-0 [@media(prefers-reduced-transparency:reduce)]:hidden"
          />
        ),
      )}
      <motion.div
        style={{
          opacity: wash,
          maskImage: TOP_BLUR_WASH_MASK,
          WebkitMaskImage: TOP_BLUR_WASH_MASK,
        }}
        className="absolute inset-0 bg-background"
      />
    </div>
  );
};

const TopBlur = registerComponent("TopBlur", TopBlurBase);

export { TopBlur };
