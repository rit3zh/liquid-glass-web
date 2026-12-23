import {
  MENU_MOTION_DEFAULT_ABSORB_DAMPING,
  MENU_MOTION_DEFAULT_ABSORB_DURATION,
  MENU_MOTION_DEFAULT_EJECT_DAMPING,
  MENU_MOTION_DEFAULT_SHRINK_DURATION,
  MENU_MOTION_DEFAULT_SHRINK_SCALE,
  MENU_MOTION_EJECT_RATIO,
  MENU_MOTION_MINIMUM_DAMPING,
  MENU_MOTION_MINIMUM_DURATION,
} from "../constants/menu-motion.const";
import { SpringSpec } from "../primitives/spring-spec";
import { clamp } from "../utils/math.util";
import type { IMenuAbsorb, IMenuShrink } from "./interface";

class MorphTuning {
  readonly shrinkScale: number;
  readonly collapse: SpringSpec;
  readonly eject: SpringSpec;
  readonly absorb: SpringSpec;
  readonly neckHold: number;

  constructor(shrink: IMenuShrink | null, absorb: IMenuAbsorb | null) {
    const shrinkDuration: number = Math.max(
      shrink?.duration ?? MENU_MOTION_DEFAULT_SHRINK_DURATION,
      MENU_MOTION_MINIMUM_DURATION,
    );
    const shrinkDamping: number | null =
      shrink?.damping === undefined
        ? null
        : clamp(shrink.damping, MENU_MOTION_MINIMUM_DAMPING, 1);
    this.shrinkScale = clamp(
      shrink?.scale ?? MENU_MOTION_DEFAULT_SHRINK_SCALE,
      0.05,
      1,
    );
    this.collapse = new SpringSpec(shrinkDamping ?? 1, shrinkDuration);
    this.eject = new SpringSpec(
      shrinkDamping ?? MENU_MOTION_DEFAULT_EJECT_DAMPING,
      shrinkDuration * MENU_MOTION_EJECT_RATIO,
    );
    this.absorb = new SpringSpec(
      absorb?.damping === undefined
        ? MENU_MOTION_DEFAULT_ABSORB_DAMPING
        : clamp(absorb.damping, MENU_MOTION_MINIMUM_DAMPING, 1),
      Math.max(
        absorb?.duration ?? MENU_MOTION_DEFAULT_ABSORB_DURATION,
        MENU_MOTION_MINIMUM_DURATION,
      ),
    );
    this.neckHold = Math.max(
      shrinkDuration / MENU_MOTION_DEFAULT_SHRINK_DURATION,
      1,
    );
  }
}

export { MorphTuning };
