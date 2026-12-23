import {
  MENU_MOTION_ABSORB_CONTENT_SPRING,
  MENU_MOTION_ABSORB_EJECTEE_KICK,
  MENU_MOTION_ABSORB_EJECTEE_UNKICK_DELAY,
  MENU_MOTION_ABSORB_EJECTEE_UNKICK_SPRING,
  MENU_MOTION_ABSORB_FROST_DELAY,
  MENU_MOTION_ABSORB_FROST_SPRING,
  MENU_MOTION_ABSORB_KICK_SPRING,
  MENU_MOTION_ABSORB_LENS_OFF_SPRING,
  MENU_MOTION_ABSORB_OPTICAL_RELEASE_DELAY,
  MENU_MOTION_ABSORB_SMOOTHING_RELEASE_DELAY,
  MENU_MOTION_ABSORB_SMOOTHING_SPRING,
  MENU_MOTION_ABSORB_SOURCE_KICK,
  MENU_MOTION_ABSORB_SOURCE_UNKICK_DELAY,
  MENU_MOTION_ABSORB_SOURCE_UNKICK_SPRING,
  MENU_MOTION_BLUR_IN_SPRING,
  MENU_MOTION_BLUR_OUT_SPRING,
  MENU_MOTION_CLEAR_SPRING,
  MENU_MOTION_CLEARED,
  MENU_MOTION_CLOSE_PINCH,
  MENU_MOTION_COLLAPSE_SPRING,
  MENU_MOTION_CORRECTION_DELAY,
  MENU_MOTION_CORRECTION_SPRING,
  MENU_MOTION_EJECT_FROST_DELAY,
  MENU_MOTION_EJECT_FROST_SPRING,
  MENU_MOTION_EJECT_LENS_OFF_SPRING,
  MENU_MOTION_EJECT_OPTICAL_RELEASE_DELAY,
  MENU_MOTION_EJECT_SPRING,
  MENU_MOTION_KICK_SPRING,
  MENU_MOTION_LENS_ON_SPRING,
  MENU_MOTION_MAX_GROWTH,
  MENU_MOTION_PORTAL_BLUR,
  MENU_MOTION_ROWS_BLUR,
  MENU_MOTION_ROWS_REVEAL_SPRING,
  MENU_MOTION_SMOOTHING_RELEASE_DELAY,
  MENU_MOTION_SMOOTHING_RELEASE_SPRING,
} from "../constants/menu-motion.const";
import { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";
import { clamp } from "../utils/math.util";
import { MorphFrame } from "./morph-frame";
import { MorphTuning } from "./morph-tuning";
import { boundedCenter } from "./utils/motion.util";

class MenuMotion {
  readonly frame: MorphFrame = new MorphFrame();
  initialized: boolean = false;
  expanded: boolean = false;

  private readonly source: RectF = new RectF();
  private readonly through: RectF = new RectF();
  private readonly destination: RectF = new RectF();
  private destinationRadius: number = 0;
  private zoomReferenceHeight: number = 0;
  private density: number = 1;
  private followsPress: boolean = false;
  private tuning: MorphTuning = new MorphTuning(null, null);
  private elapsed: number = 0;
  private correctionApplied: boolean = false;
  private smoothingReleased: boolean = false;
  private lensReleased: boolean = false;
  private closingKickReleased: boolean = false;
  private sourceKickReleased: boolean = false;
  private portalBlurReleased: boolean = false;
  private frostReleased: boolean = false;

  private readonly x: Spring = new Spring();
  private readonly y: Spring = new Spring();
  private readonly width: Spring = new Spring();
  private readonly height: Spring = new Spring();
  private readonly radiusX: Spring = new Spring();
  private readonly radiusY: Spring = new Spring();
  private readonly sourceX: Spring = new Spring();
  private readonly sourceY: Spring = new Spring();
  private readonly sourceWidth: Spring = new Spring();
  private readonly sourceHeight: Spring = new Spring();
  private readonly sourceScale: Spring = new Spring(0.0005, 0.01);
  private readonly incomingScale: Spring = new Spring(0.0005, 0.01);
  private readonly kick: Spring = new Spring();
  private readonly sourceKick: Spring = new Spring();
  private readonly content: Spring = new Spring(0.001, 0.01);
  private readonly rowsReveal: Spring = new Spring(0.001, 0.01);
  private readonly sourceContent: Spring = new Spring(0.001, 0.01);
  private readonly lens: Spring = new Spring(0.001, 0.01);
  private readonly portalBlur: Spring = new Spring(0.001, 0.01);
  private readonly clarity: Spring = new Spring(0.001, 0.01);
  private readonly smoothing: Spring = new Spring(0.05, 1);
  private readonly channels: Array<Spring> = [
    this.x,
    this.y,
    this.width,
    this.height,
    this.radiusX,
    this.radiusY,
    this.sourceX,
    this.sourceY,
    this.sourceWidth,
    this.sourceHeight,
    this.sourceScale,
    this.incomingScale,
    this.kick,
    this.sourceKick,
    this.content,
    this.rowsReveal,
    this.sourceContent,
    this.lens,
    this.portalBlur,
    this.clarity,
    this.smoothing,
  ];

  initialize(
    sourceRect: RectF,
    target: RectF,
    targetRadius: number,
    density: number,
    throughRect: RectF,
    fromPress: boolean,
    tuning: MorphTuning,
  ) {
    this.followsPress = fromPress;
    this.tuning = tuning;
    this.source.copy(sourceRect);
    this.through.copy(throughRect);
    this.destination.copy(target);
    this.destinationRadius = Math.min(
      targetRadius,
      Math.min(target.width, target.height) / 2,
    );
    this.zoomReferenceHeight = target.height;
    this.density = density;
    const diameter: number = this.initialIncomingDiameter();
    this.x.reset(this.pressedCenterX());
    this.y.reset(this.pressedCenterY());
    this.width.reset(target.width);
    this.height.reset(target.width);
    this.radiusX.reset(target.width / 2);
    this.radiusY.reset(target.width / 2);
    this.incomingScale.reset(diameter / target.width);
    this.sourceX.reset(this.source.centerX);
    this.sourceY.reset(this.source.centerY);
    this.sourceWidth.reset(this.source.width);
    this.sourceHeight.reset(this.source.height);
    this.sourceScale.reset(1);
    this.kick.reset(0);
    this.sourceKick.reset(0);
    this.content.reset(0);
    this.rowsReveal.reset(0);
    this.sourceContent.reset(1);
    this.lens.reset(1);
    this.portalBlur.reset(0);
    this.clarity.reset(0);
    this.smoothing.reset(0);
    this.expanded = false;
    this.elapsed = 0;
    this.correctionApplied = false;
    this.smoothingReleased = false;
    this.lensReleased = false;
    this.closingKickReleased = false;
    this.sourceKickReleased = false;
    this.portalBlurReleased = false;
    this.initialized = true;
    this.publish();
  }

  updateSource(sourceRect: RectF, throughRect: RectF) {
    if (!this.initialized) {
      return;
    }
    this.source.copy(sourceRect);
    this.through.copy(throughRect);
    if (!this.expanded) {
      this.configureCollapse();
    }
  }

  updateTarget(target: RectF, targetRadius: number) {
    if (!this.initialized) {
      return;
    }
    this.destination.copy(target);
    this.destinationRadius = Math.min(
      targetRadius,
      Math.min(target.width, target.height) / 2,
    );
    if (this.expanded) {
      this.configureExpansionGeometry();
    } else {
      this.configureCollapse();
    }
    this.publish();
  }

  retarget(nextExpanded: boolean) {
    if (!this.initialized) {
      return;
    }
    this.expanded = nextExpanded;
    this.zoomReferenceHeight = this.destination.height;
    this.elapsed = 0;
    this.correctionApplied = false;
    this.smoothingReleased = false;
    this.lensReleased = false;
    this.closingKickReleased = false;
    this.sourceKickReleased = nextExpanded;
    this.portalBlurReleased = false;
    this.frostReleased = false;
    this.clarity.target(MENU_MOTION_CLEARED, MENU_MOTION_CLEAR_SPRING);
    this.portalBlur.target(1, MENU_MOTION_BLUR_IN_SPRING);
    this.lens.target(1, MENU_MOTION_LENS_ON_SPRING);
    if (nextExpanded) {
      this.configureExpansionGeometry();
      this.incomingScale.target(1, MENU_MOTION_EJECT_SPRING);
      this.sourceKick.target(0, MENU_MOTION_KICK_SPRING);
      this.sourceContent.target(0, this.tuning.eject);
      this.content.target(1, MENU_MOTION_EJECT_SPRING);
      this.rowsReveal.target(1, MENU_MOTION_ROWS_REVEAL_SPRING);
      this.smoothing.target(20 * this.density, MENU_MOTION_COLLAPSE_SPRING);
    } else {
      this.configureCollapse();
    }
    this.publish();
  }

  private configureExpansionGeometry() {
    const { source, through, destination, tuning } = this;
    const side: number = Math.min(source.width, source.height);
    const inset: number = side / 8;
    this.sourceX.target(
      this.alignedCenter(
        boundedCenter(
          through.centerX * 0.75 + destination.centerX * 0.25,
          destination.left,
          destination.right,
          inset,
        ),
        side,
      ),
      tuning.eject,
    );
    this.sourceY.target(
      this.alignedCenter(
        boundedCenter(
          through.centerY * 0.75 + destination.centerY * 0.25,
          destination.top,
          destination.bottom,
          inset,
        ),
        side,
      ),
      tuning.eject,
    );
    this.sourceWidth.target(side, tuning.collapse);
    this.sourceHeight.target(side, tuning.collapse);
    this.sourceScale.target(tuning.shrinkScale, tuning.eject);
    this.x.target(destination.centerX, MENU_MOTION_EJECT_SPRING);
    this.y.target(destination.centerY, MENU_MOTION_EJECT_SPRING);
    this.width.target(destination.width, MENU_MOTION_EJECT_SPRING);
    this.height.target(destination.height, MENU_MOTION_EJECT_SPRING);
    const radius: number = this.correctionApplied
      ? this.destinationRadius
      : destination.width;
    this.radiusX.target(radius, MENU_MOTION_EJECT_SPRING);
    this.radiusY.target(radius, MENU_MOTION_EJECT_SPRING);
    this.kick.target(
      this.correctionApplied ? 0 : this.kickAmount(-80),
      MENU_MOTION_KICK_SPRING,
    );
  }

  advanceBy(seconds: number): boolean {
    if (!this.initialized) {
      return true;
    }
    let remaining: number = Number.isFinite(seconds) ? Math.max(seconds, 0) : 0;
    while (remaining > 0) {
      this.applyTimelineActions();
      let next: number = Number.POSITIVE_INFINITY;
      if (this.expanded && !this.correctionApplied) {
        next = Math.min(next, MENU_MOTION_CORRECTION_DELAY);
      }
      if (!this.lensReleased || !this.portalBlurReleased) {
        next = Math.min(next, this.opticalReleaseDelay());
      }
      if (!this.frostReleased) {
        next = Math.min(next, this.frostDelay());
      }
      if (!this.smoothingReleased) {
        next = Math.min(
          next,
          this.expanded
            ? MENU_MOTION_SMOOTHING_RELEASE_DELAY * this.tuning.neckHold
            : MENU_MOTION_ABSORB_SMOOTHING_RELEASE_DELAY,
        );
      }
      if (!this.expanded && !this.closingKickReleased) {
        next = Math.min(next, MENU_MOTION_ABSORB_EJECTEE_UNKICK_DELAY);
      }
      if (!this.expanded && !this.sourceKickReleased) {
        next = Math.min(next, MENU_MOTION_ABSORB_SOURCE_UNKICK_DELAY);
      }
      const step: number = Math.min(
        remaining,
        Math.max(next - this.elapsed, 0),
      );
      if (step <= 0) {
        this.applyTimelineActions();
        continue;
      }
      for (const channel of this.channels) {
        channel.advance(step);
      }
      this.elapsed += step;
      remaining -= step;
    }
    this.applyTimelineActions();
    this.publish();
    if (!this.expanded && this.visuallyCollapsed()) {
      for (const channel of this.channels) {
        channel.finish();
      }
      this.publish();
      return true;
    }
    return (
      (!this.expanded || this.smoothingReleased) &&
      this.channels.every((c: Spring): boolean => c.isSettled)
    );
  }

  private applyTimelineActions() {
    const now: number = this.elapsed + 0.000001;
    if (!this.portalBlurReleased && now >= this.opticalReleaseDelay()) {
      this.portalBlurReleased = true;
      this.portalBlur.target(0, MENU_MOTION_BLUR_OUT_SPRING);
    }
    if (!this.frostReleased && now >= this.frostDelay()) {
      this.frostReleased = true;
      this.clarity.target(
        0,
        this.expanded
          ? MENU_MOTION_EJECT_FROST_SPRING
          : MENU_MOTION_ABSORB_FROST_SPRING,
      );
    }
    if (!this.lensReleased && now >= this.opticalReleaseDelay()) {
      this.lensReleased = true;
      this.lens.target(
        0,
        this.expanded
          ? MENU_MOTION_EJECT_LENS_OFF_SPRING
          : MENU_MOTION_ABSORB_LENS_OFF_SPRING,
      );
    }
    if (!this.expanded) {
      if (
        !this.closingKickReleased &&
        now >= MENU_MOTION_ABSORB_EJECTEE_UNKICK_DELAY
      ) {
        this.closingKickReleased = true;
        this.kick.target(0, MENU_MOTION_ABSORB_EJECTEE_UNKICK_SPRING);
      }
      if (
        !this.sourceKickReleased &&
        now >= MENU_MOTION_ABSORB_SOURCE_UNKICK_DELAY
      ) {
        this.sourceKickReleased = true;
        this.sourceKick.target(0, MENU_MOTION_ABSORB_SOURCE_UNKICK_SPRING);
      }
      if (
        !this.smoothingReleased &&
        now >= MENU_MOTION_ABSORB_SMOOTHING_RELEASE_DELAY
      ) {
        this.smoothingReleased = true;
        this.smoothing.target(0, MENU_MOTION_SMOOTHING_RELEASE_SPRING);
      }
      return;
    }
    if (!this.correctionApplied && now >= MENU_MOTION_CORRECTION_DELAY) {
      this.correctionApplied = true;
      this.radiusX.target(
        this.destinationRadius,
        MENU_MOTION_CORRECTION_SPRING,
      );
      this.radiusY.target(
        this.destinationRadius,
        MENU_MOTION_CORRECTION_SPRING,
      );
      this.kick.target(0, MENU_MOTION_KICK_SPRING);
    }
    if (
      !this.smoothingReleased &&
      now >= MENU_MOTION_SMOOTHING_RELEASE_DELAY * this.tuning.neckHold
    ) {
      this.smoothingReleased = true;
      this.smoothing.target(0, MENU_MOTION_SMOOTHING_RELEASE_SPRING);
    }
  }

  private configureCollapse() {
    const { source, destination, tuning } = this;
    const diameter: number = this.initialIncomingDiameter();
    this.x.target(
      this.followsPress ? this.pressedCenterX() : source.centerX,
      tuning.absorb,
    );
    this.y.target(
      this.followsPress ? this.pressedCenterY() : source.centerY,
      tuning.absorb,
    );
    this.width.target(
      destination.width * MENU_MOTION_CLOSE_PINCH,
      tuning.absorb,
    );
    this.height.target(destination.width, tuning.absorb);
    this.incomingScale.target(diameter / destination.width, tuning.absorb);
    this.radiusX.target(destination.width / 2, tuning.absorb);
    this.radiusY.target(destination.width / 2, tuning.absorb);
    this.sourceX.target(source.centerX, tuning.absorb);
    this.sourceY.target(source.centerY, tuning.absorb);
    this.sourceWidth.target(source.width, tuning.absorb);
    this.sourceHeight.target(source.height, tuning.absorb);
    this.sourceScale.target(1, tuning.absorb);
    if (!this.closingKickReleased) {
      this.kick.target(
        this.kickAmount(MENU_MOTION_ABSORB_EJECTEE_KICK),
        MENU_MOTION_ABSORB_KICK_SPRING,
      );
    }
    if (!this.sourceKickReleased) {
      this.sourceKick.target(
        this.kickAmount(MENU_MOTION_ABSORB_SOURCE_KICK),
        MENU_MOTION_ABSORB_KICK_SPRING,
      );
    }
    this.content.target(0, MENU_MOTION_ABSORB_CONTENT_SPRING);
    this.rowsReveal.target(0, MENU_MOTION_ABSORB_CONTENT_SPRING);
    this.sourceContent.target(1, tuning.absorb);
    this.smoothing.target(
      this.smoothingReleased ? 0 : 20 * this.density,
      this.smoothingReleased
        ? MENU_MOTION_SMOOTHING_RELEASE_SPRING
        : MENU_MOTION_ABSORB_SMOOTHING_SPRING,
    );
  }

  private visuallyCollapsed(): boolean {
    const { frame, source } = this;
    const shell: RectF = frame.sourceLobe;
    const epsilon: number = this.density * 0.5;
    if (
      Math.abs(shell.left - source.left) > epsilon ||
      Math.abs(shell.top - source.top) > epsilon ||
      Math.abs(shell.right - source.right) > epsilon ||
      Math.abs(shell.bottom - source.bottom) > epsilon
    ) {
      return false;
    }
    const incoming: RectF = frame.bounds;
    return (
      incoming.left >= source.left - epsilon &&
      incoming.top >= source.top - epsilon &&
      incoming.right <= source.right + epsilon &&
      incoming.bottom <= source.bottom + epsilon &&
      frame.contentProgress < 0.02 &&
      frame.sourceOpacity > 0.98 &&
      Math.abs(this.kick.value) < epsilon &&
      Math.abs(this.sourceKick.value) < epsilon &&
      frame.smoothing < epsilon &&
      this.lens.value < 0.02 &&
      this.clarity.value < 0.02
    );
  }

  private pressedCenterX(): number {
    const { through, source, destination } = this;
    return this.alignedCenter(
      boundedCenter(
        through.centerX,
        source.left,
        source.right,
        through.width / 2,
      ),
      destination.width,
    );
  }

  private pressedCenterY(): number {
    const { through, source, destination } = this;
    return this.alignedCenter(
      boundedCenter(
        through.centerY,
        source.top,
        source.bottom,
        through.height / 2,
      ),
      destination.width,
    );
  }

  private initialIncomingDiameter(): number {
    const { destination, through } = this;
    return Math.max(
      (destination.width * 0.5 * through.height) /
        Math.max(destination.width, destination.height),
      1,
    );
  }

  private alignedCenter(center: number, side: number): number {
    const points: number = (center - side / 2) / this.density;
    const aligned: number =
      (points < 0 ? Math.ceil(points - 0.5) : Math.floor(points + 0.5)) *
      this.density;
    return aligned + side / 2;
  }

  private kickAmount(points: number): number {
    const { destination, through, density } = this;
    const heightPoints: number = destination.height / density;
    const heightFactor: number = clamp((heightPoints - 60) / 140, 0.5, 1);
    const anchorY: number = clamp(
      (through.centerY - destination.top) / destination.height,
      0,
      1,
    );
    return points * density * heightFactor * (2 * anchorY - 1);
  }

  private publish() {
    const { frame, density, destination } = this;
    const scaleIn: number = Math.max(this.incomingScale.value, 0.001);
    const w: number = Math.max(this.width.value * scaleIn, 1);
    const h: number = Math.max(this.height.value * scaleIn, 1);
    const restingScale: number =
      this.initialIncomingDiameter() / Math.max(destination.width, 1);
    const growth: number = this.followsPress
      ? clamp(
          (scaleIn - restingScale) / Math.max(1 - restingScale, 0.001),
          0,
          MENU_MOTION_MAX_GROWTH,
        )
      : 1;
    const originX: number = this.pressedCenterX();
    const originY: number = this.pressedCenterY();
    const cx: number = originX + (this.x.value - originX) * growth;
    const cy: number =
      originY + (this.y.value + this.kick.value * scaleIn - originY) * growth;
    frame.bounds.set(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
    const scale: number = Math.max(this.sourceScale.value, 0.01);
    const sw: number = Math.max(this.sourceWidth.value * scale, 1);
    const sh: number = Math.max(this.sourceHeight.value * scale, 1);
    const scy: number = this.sourceY.value + this.sourceKick.value * scale;
    frame.sourceLobe.set(
      this.sourceX.value - sw / 2,
      scy - sh / 2,
      this.sourceX.value + sw / 2,
      scy + sh / 2,
    );
    const contentValue: number = clamp(this.content.value, 0, 1);
    const sourceValue: number = clamp(this.sourceContent.value, 0, 1);
    const lensValue: number = clamp(this.lens.value, 0, 1);
    const lensDimension: number = Math.min(w, h);
    const lensHeight: number =
      75 * density * lensValue * Math.min(lensDimension / (250 * density), 1);
    const zoom: number =
      1 + (this.portalZoomScale() - 1) * this.portalBlur.value;
    frame.radiusX = Math.max(this.radiusX.value * scaleIn, 0);
    frame.radiusY = Math.max(this.radiusY.value * scaleIn, 0);
    frame.contentProgress = contentValue;
    frame.sourceRadius = Math.min(sw, sh) / 2;
    frame.smoothing = Math.max(this.smoothing.value, 0);
    frame.sourceOpacity = sourceValue;
    frame.sourceBlur = 4 * density * (1 - sourceValue);
    frame.sourceZoom = zoom;
    const reveal: number = clamp(this.rowsReveal.value, 0, 1);
    frame.rowsOpacity = reveal;
    frame.contentBlur = MENU_MOTION_ROWS_BLUR * density * (1 - reveal);
    frame.contentZoom = zoom;
    frame.portalBlur =
      MENU_MOTION_PORTAL_BLUR * density * Math.max(this.portalBlur.value, 0);
    frame.clarity = clamp(this.clarity.value, 0, 1);
    frame.lensHeight = lensHeight;
    frame.lensAmount = Math.min(-lensHeight, -0.001 * density);
  }

  private opticalReleaseDelay(): number {
    return this.expanded
      ? MENU_MOTION_EJECT_OPTICAL_RELEASE_DELAY
      : MENU_MOTION_ABSORB_OPTICAL_RELEASE_DELAY;
  }

  private frostDelay(): number {
    return this.expanded
      ? MENU_MOTION_EJECT_FROST_DELAY
      : MENU_MOTION_ABSORB_FROST_DELAY;
  }

  private portalZoomScale(): number {
    const heightFactor: number = clamp(
      (this.zoomReferenceHeight / this.density - 215) / 305,
      0,
      1,
    );
    return 1.65 + (1.2 - 1.65) * heightFactor;
  }
}

export { MenuMotion };
