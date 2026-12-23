import {
  TAB_MOTION_GLOW_IN,
  TAB_MOTION_GLOW_OUT,
  TAB_MOTION_HIGHLIGHT_PRESS,
  TAB_MOTION_LENS_LIFT,
  TAB_MOTION_MAX_FRAME,
  TAB_MOTION_MINIMUM_LIFT_SECONDS,
  TAB_MOTION_PANEL_SETTLE,
  TAB_MOTION_RESTING_CENTER,
  TAB_MOTION_RESTING_WIDTH,
  TAB_MOTION_TRACKING_CENTER,
  TAB_MOTION_TRACKING_WIDTH,
} from "../constants/tab-motion.const";
import { Spring } from "../primitives/spring";
import { SpringSpec } from "../primitives/spring-spec";
import { lerp } from "../utils/math.util";
import type { IFlexSpec } from "./interface";
import { flex, lowPassAlpha } from "./utils/motion.util";

class TabMotion {
  private readonly center: Spring;
  private readonly width: Spring;
  private readonly lift: Spring = new Spring(0.001, 0.015);
  private readonly flexX: Spring = new Spring(0.001, 0.015);
  private readonly flexY: Spring = new Spring(0.001, 0.015);
  private readonly drift: Spring;
  private targetCenter: number = 0;
  private targetWidth: number = 0;
  private tracking: boolean = false;
  private liftRequested: boolean = false;
  private releasePending: boolean = false;
  private liftedFor: number = 0;

  private filteredPosition: number = 0;
  private filteredVelocity: number = 0;
  private filteredAcceleration: number = 0;
  private movementPending: boolean = false;
  private flexFraction: number = -1;
  private flexSpec: IFlexSpec = {
    minScale: 0.75,
    maxScale: 1.15,
    scalePoints: 100,
    normalization: 2500,
  };
  private trackingFlex: SpringSpec = new SpringSpec(0.9, 0.5);
  private restingFlex: SpringSpec = new SpringSpec(1, 0.5);

  private readonly puff: Spring = new Spring(0.001, 0.015);
  private puffPress: SpringSpec = new SpringSpec(0.625, 0.314);
  private puffRelease: SpringSpec = new SpringSpec(0.6, 0.36);
  private readonly glow: Spring = new Spring(0.001, 0.015);
  private readonly highlight: Spring = new Spring(0.001, 0.015);
  private readonly dissipation: Spring = new Spring(0.001, 0.015);
  private readonly offset: Spring = new Spring(0.05, 0.5);
  pressed: boolean = false;

  constructor(
    private density: number,
    center: number,
    width: number,
    private height: number,
  ) {
    this.center = new Spring(0.05 * density, 0.5 * density);
    this.width = new Spring(0.05 * density, 0.5 * density);
    this.drift = new Spring(0.05 * density, 0.5 * density);
    this.center.reset(center);
    this.width.reset(width);
    this.targetCenter = center;
    this.targetWidth = width;
    this.filteredPosition = center / density;
    this.flex1();
  }

  private flex1() {
    this.flexX.reset(1);
    this.flexY.reset(1);
    this.drift.reset(0);
  }

  setBar(width: number, height: number) {
    const length: number = Math.max(width, height);
    const progress: number =
      length < 120 ? 0 : Math.min(Math.max((length - 44) / 116, 0), 1);
    this.puffPress = new SpringSpec(0.625, lerp(0.262, 0.314, progress));
    this.puffRelease = new SpringSpec(
      lerp(0.375, 0.6, progress),
      lerp(0.4, 0.36, progress),
    );
  }

  setDensity(density: number, height: number) {
    this.density = density;
    this.height = height;
  }

  get centerPx(): number {
    return this.center.value;
  }
  get widthPx(): number {
    return this.width.value;
  }
  get liftProgress(): number {
    return this.lift.value;
  }
  get scaleX(): number {
    return this.flexX.value;
  }
  get scaleY(): number {
    return this.flexY.value;
  }
  get driftPx(): number {
    return this.drift.value;
  }
  get puffProgress(): number {
    return this.puff.value;
  }
  get glowProgress(): number {
    return this.glow.value;
  }
  get dissipationProgress(): number {
    return this.dissipation.value;
  }
  get highlightProgress(): number {
    return this.highlight.value;
  }
  get panelOffset(): number {
    return this.offset.value;
  }

  get isMoving(): boolean {
    return !this.center.isSettled || !this.width.isSettled;
  }

  get needsFrame(): boolean {
    return (
      this.isMoving ||
      !this.lift.isSettled ||
      this.releasePending ||
      (this.liftRequested &&
        this.liftedFor < TAB_MOTION_MINIMUM_LIFT_SECONDS) ||
      this.movementPending ||
      !this.flexX.isSettled ||
      !this.flexY.isSettled ||
      !this.drift.isSettled ||
      !this.puff.isSettled ||
      !this.glow.isSettled ||
      !this.highlight.isSettled ||
      !this.dissipation.isSettled ||
      !this.offset.isSettled
    );
  }

  moveTo(center: number, width: number, tracking: boolean = false) {
    if (
      this.targetCenter === center &&
      this.targetWidth === width &&
      this.tracking === tracking
    ) {
      return;
    }
    this.targetCenter = center;
    this.targetWidth = width;
    this.tracking = tracking;
    this.center.target(
      center,
      tracking ? TAB_MOTION_TRACKING_CENTER : TAB_MOTION_RESTING_CENTER,
    );
    this.width.target(
      width,
      tracking ? TAB_MOTION_TRACKING_WIDTH : TAB_MOTION_RESTING_WIDTH,
    );
  }

  snapTo(center: number, width: number) {
    this.targetCenter = center;
    this.targetWidth = width;
    this.tracking = false;
    this.center.reset(center);
    this.width.reset(width);
    this.resetFlex();
  }

  press() {
    this.releasePending = false;
    if (!this.liftRequested) {
      this.liftedFor = 0;
    }
    this.liftRequested = true;
    this.lift.target(1, TAB_MOTION_LENS_LIFT);
    this.pressed = true;
    this.puff.target(1, this.puffPress);
    this.highlight.target(1, TAB_MOTION_HIGHLIGHT_PRESS);
    this.glow.target(1, TAB_MOTION_GLOW_IN);
    this.dissipation.reset(0);
  }

  release() {
    if (this.pressed) {
      this.pressed = false;
      this.puff.target(0, this.puffRelease);
      this.highlight.target(0, TAB_MOTION_HIGHLIGHT_PRESS);
      this.glow.target(0, TAB_MOTION_GLOW_OUT);
      this.dissipation.target(1, TAB_MOTION_GLOW_OUT);
    }
    this.offset.target(0, TAB_MOTION_PANEL_SETTLE);
    if (this.liftRequested) {
      this.releasePending = true;
    }
  }

  dragOffset(px: number) {
    this.offset.reset(px);
  }

  finish() {
    this.center.finish();
    this.width.finish();
    if (this.releasePending) {
      this.liftRequested = false;
    }
    this.releasePending = false;
    this.liftedFor = TAB_MOTION_MINIMUM_LIFT_SECONDS;
    this.lift.reset(this.liftRequested ? 1 : 0);
    this.puff.reset(this.pressed ? 1 : 0);
    this.glow.reset(0);
    this.highlight.reset(0);
    this.dissipation.reset(0);
    this.offset.reset(0);
    this.resetFlex();
  }

  advance(seconds: number) {
    if (seconds <= 0) {
      return;
    }
    const dt: number = Math.min(seconds, TAB_MOTION_MAX_FRAME);
    const wasMoving: boolean = !this.center.isSettled;
    this.center.advance(dt);
    this.width.advance(dt);
    this.lift.advance(dt);
    if (this.liftRequested) {
      this.liftedFor = Math.min(
        this.liftedFor + dt,
        TAB_MOTION_MINIMUM_LIFT_SECONDS,
      );
    }
    if (
      this.releasePending &&
      this.liftedFor >= TAB_MOTION_MINIMUM_LIFT_SECONDS &&
      Math.abs(this.center.value - this.targetCenter) <= 8 * this.density
    ) {
      this.releasePending = false;
      this.liftRequested = false;
      this.lift.target(0, TAB_MOTION_LENS_LIFT);
    }
    if (wasMoving || this.movementPending) {
      this.updateFlex(dt);
    }
    this.flexX.advance(dt);
    this.flexY.advance(dt);
    this.drift.advance(dt);
    this.puff.advance(dt);
    this.glow.advance(dt);
    this.highlight.advance(dt);
    this.dissipation.advance(dt);
    this.offset.advance(dt);
  }

  private updateFlex(dt: number) {
    const { density } = this;
    const position: number = this.center.value / density;
    const alpha: number = lowPassAlpha(0.3, dt);
    const nextPosition: number = lerp(this.filteredPosition, position, alpha);
    const nextVelocity: number = lerp(
      this.filteredVelocity,
      (nextPosition - this.filteredPosition) / dt,
      alpha,
    );
    const acceleration: number =
      (Math.abs(nextVelocity) - Math.abs(this.filteredVelocity)) / dt;
    this.filteredAcceleration = lerp(
      this.filteredAcceleration,
      acceleration,
      alpha,
    );
    this.filteredPosition = nextPosition;
    this.filteredVelocity = nextVelocity;
    this.movementPending =
      !this.center.isSettled ||
      Math.abs(this.filteredPosition - position) > 0.01 ||
      Math.abs(this.filteredVelocity) > 0.1 ||
      Math.abs(this.filteredAcceleration) > 2;
    const lift: number = this.lift.value;
    const liveWidth: number = Math.max(
      this.width.value / density + 16 * lift,
      1,
    );
    const liveHeight: number = this.height / density + 16 * lift;
    const fraction: number = Math.min(
      Math.max((Math.min(liveWidth, liveHeight) - 37) / 33, 0),
      1,
    );
    if (fraction !== this.flexFraction) {
      this.flexFraction = fraction;
      this.flexSpec = {
        minScale: lerp(0.9, 0.75, fraction),
        maxScale: lerp(1.1, 1.15, fraction),
        scalePoints: lerp(10, 100, fraction),
        normalization: lerp(2000, 2500, fraction),
      };
      const response: number = lerp(0.444, 0.5, fraction);
      this.trackingFlex = new SpringSpec(lerp(0.56, 0.9, fraction), response);
      this.restingFlex = new SpringSpec(lerp(0.56, 1, fraction), response);
    }
    const spec: SpringSpec = this.tracking
      ? this.trackingFlex
      : this.restingFlex;
    const [sx, sy, drift]: [number, number, number] = this.movementPending
      ? flex(
          this.filteredAcceleration,
          this.filteredVelocity,
          liveWidth,
          liveHeight,
          this.flexSpec,
        )
      : [1, 1, 0];
    this.flexX.target(sx, spec);
    this.flexY.target(sy, spec);
    this.drift.target(drift * density, spec);
  }

  private resetFlex() {
    this.filteredPosition = this.center.value / this.density;
    this.filteredVelocity = 0;
    this.filteredAcceleration = 0;
    this.movementPending = false;
    this.flex1();
  }
}

export { TabMotion };
