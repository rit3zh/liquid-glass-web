import {
  MENU_SESSION_CAPTURE_MARGIN,
  MENU_SESSION_CENTRED,
  MENU_SESSION_CORNER_RADIUS,
  MENU_SESSION_FIELD_CELLS,
  MENU_SESSION_FIELD_CELLS_PER_SIGMA,
  MENU_SESSION_LIFT,
  MENU_SESSION_LIGHT_RADIUS,
  MENU_SESSION_MINIMUM_ROWS_SCALE,
  MENU_SESSION_NECK_SIGMA,
  MENU_SESSION_PLATE_FADE,
  MENU_SESSION_PLATE_INSET,
  MENU_SESSION_PLATE_SLIDE,
  MENU_SESSION_POOL,
  MENU_SESSION_RIM_LIFT,
  MENU_SESSION_SCRUB_SLACK,
  MENU_SESSION_SURFACE_GUARD,
} from "../constants/menu-session.const";
import { BlurTarget } from "../primitives/blur-target";
import { LayerTexture } from "../primitives/layer-texture";
import { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";
import type { IGlassLayerSource } from "../engine/interface";
import type { TRgba } from "../interface";
import { clamp, radiusToSigma } from "../utils/math.util";
import type { MenuAnchor } from "./anchor";
import { MenuContent } from "./content";
import type {
  IMenuAnchorOptions,
  IMenuForeground,
  IMenuSessionHost,
  IPlateColors,
} from "./interface";
import { Jelly } from "./jelly";
import type { MenuRow } from "./menu-row";
import type { MorphFrame } from "./morph-frame";
import { MorphTuning } from "./morph-tuning";
import { MenuMotion } from "./motion";
import type { MenuRenderer } from "./renderer";
import { SurfaceState } from "./surface-state";

class MenuSession {
  readonly motion: MenuMotion = new MenuMotion();
  readonly content: MenuContent;
  readonly target: RectF = new RectF();
  readonly source: RectF = new RectF();
  private readonly throughRect: RectF = new RectF();
  private readonly state: SurfaceState = new SurfaceState();
  private rowsDirty: boolean = true;
  private readonly shown: RectF = new RectF();
  private readonly captureBounds: RectF = new RectF();
  private lockedFieldStep: number = 0;
  readonly surface: RectF = new RectF();

  private readonly plateTop: Spring = new Spring(0.25, 8);
  private readonly plateHeight: Spring = new Spring(0.25, 8);
  private readonly plateAlpha: Spring = new Spring(0.004, 0.05);
  readonly jelly: Jelly = new Jelly();
  private readonly plateRect: RectF = new RectF();
  private plateVisible: boolean = false;
  activeRow: MenuRow | null = null;

  private scroll: number = 0;
  private maximumScroll: number = 0;
  private touchStartY: number = 0;
  private touchStartScroll: number = 0;
  private scrolling: boolean = false;
  private touchInside: boolean = false;
  private animating: boolean = true;
  private dismissOnUp: boolean = false;
  private readonly availableWidth: number;
  private readonly maximumHeight: number;
  private readonly opensAbove: boolean;
  private readonly opensFromRight: boolean;

  readonly rowsTexture: LayerTexture = new LayerTexture();
  readonly triggerTexture: LayerTexture = new LayerTexture();
  readonly blurTarget: BlurTarget = new BlurTarget();
  private triggerCanvas: HTMLCanvasElement;
  private triggerVersion: number = 0;
  private triggerDirty: boolean = false;
  private readonly rightToLeft: boolean;
  private readonly unwatch: () => void;
  private readonly live: RectF = new RectF();

  expanded: boolean = true;

  constructor(
    private readonly host: IMenuSessionHost,
    readonly anchor: MenuAnchor,
    private readonly density: number,
    private readonly through: RectF | null,
    windowWidth: number,
    windowHeight: number,
  ) {
    const margin: number = 16 * density;
    this.availableWidth = windowWidth - margin * 2;
    const options: IMenuAnchorOptions = anchor.options;
    this.content = new MenuContent(
      density,
      (slot: number): HTMLElement | null => options.iconElement(slot),
      () => {
        this.rowsDirty = true;
        host.invalidate();
      },
    );
    this.content.dark = anchor.dark;
    this.content.setItems(
      options.items,
      options.menuWidth,
      this.availableWidth,
      options.fontFamily,
    );
    host.anchorRect(anchor, this.source);
    this.throughRect.copy(through ?? this.source);
    this.triggerCanvas = anchor.snapshot(density, this.repaintTrigger);
    this.unwatch = anchor.watch(this.repaintTrigger);
    this.rightToLeft = anchor.rightToLeft;

    const top = 0;
    const bottom: number = windowHeight;
    this.maximumHeight = bottom - top - margin;
    const height: number = Math.min(this.content.height, this.maximumHeight);
    this.maximumScroll = Math.max(this.content.height - height, 0);
    const width: number = this.content.width;
    const offCentre: number = this.throughRect.centerX - windowWidth / 2;
    const alignment: string =
      options.alignment === "auto"
        ? Math.abs(offCentre) < windowWidth * MENU_SESSION_CENTRED
          ? "center"
          : offCentre > 0
            ? "end"
            : "start"
        : options.alignment;
    this.opensFromRight = alignment === "end";
    const left: number = Math.round(
      clamp(
        alignment === "center"
          ? this.throughRect.centerX - width / 2
          : this.opensFromRight
            ? this.source.right - width
            : this.source.left,
        margin,
        Math.max(windowWidth - width - margin, margin),
      ),
    );
    const roomBelow: number = bottom - this.source.top;
    const roomAbove: number = this.source.bottom - top;
    this.opensAbove = roomBelow < height && roomAbove > roomBelow;
    const menuTop: number = Math.round(
      clamp(
        this.opensAbove ? this.source.bottom - height : this.source.top,
        top,
        Math.max(bottom - height, top),
      ),
    );
    this.target.set(left, menuTop, left + width, menuTop + height);
    this.updateCaptureBounds();

    this.motion.initialize(
      this.source,
      this.target,
      MENU_SESSION_CORNER_RADIUS * density,
      density,
      this.throughRect,
      anchor.followsPress,
      new MorphTuning(
        options.triggerConfig.shrink,
        options.triggerConfig.absorb,
      ),
    );
    this.motion.retarget(true);
    this.plateAlpha.reset(0);
    this.plateTop.reset(0);
    this.plateHeight.reset(0);
  }

  private readonly repaintTrigger = () => {
    this.triggerDirty = true;
    this.host.invalidate();
  };

  get needsFrame(): boolean {
    return (
      this.animating ||
      !this.plateAlpha.isSettled ||
      !this.plateTop.isSettled ||
      !this.plateHeight.isSettled ||
      !this.jelly.isSettled
    );
  }

  get rows(): Array<MenuRow> {
    return this.content.rows;
  }

  refreshItems() {
    if (!this.expanded) {
      return;
    }
    const options: IMenuAnchorOptions = this.anchor.options;
    this.content.dark = this.anchor.dark;
    this.content.setItems(
      options.items,
      options.menuWidth,
      this.availableWidth,
      options.fontFamily,
    );
    const height: number = Math.min(this.content.height, this.maximumHeight);
    this.maximumScroll = Math.max(this.content.height - height, 0);
    this.scroll = Math.min(this.scroll, this.maximumScroll);
    const active: MenuRow | null = this.activeRow;
    this.activeRow = null;
    this.rowsDirty = true;
    if (
      height !== this.target.height ||
      this.content.width !== this.target.width
    ) {
      this.plateVisible = false;
      this.plateAlpha.reset(0);
      const left: number = this.opensFromRight
        ? this.target.right - this.content.width
        : this.target.left;
      const top: number = this.opensAbove
        ? this.target.bottom - height
        : this.target.top;
      this.target.set(left, top, left + this.content.width, top + height);
      this.updateCaptureBounds();
      this.motion.updateTarget(
        this.target,
        MENU_SESSION_CORNER_RADIUS * this.density,
      );
      this.animating = true;
    } else if (active) {
      this.activeRow =
        this.rows.find(
          (r: MenuRow): boolean => r.index === active.index && r.selectable,
        ) ?? null;
      if (!this.activeRow) {
        this.plateVisible = false;
        this.plateAlpha.target(0, MENU_SESSION_PLATE_FADE);
      }
    }
    this.host.invalidate();
  }

  reopen() {
    this.expanded = true;
    this.animating = true;
    this.motion.retarget(true);
  }

  close() {
    this.expanded = false;
    this.animating = true;
    this.plateVisible = false;
    this.plateAlpha.target(0, MENU_SESSION_PLATE_FADE);
    this.jelly.release();
    this.followTrigger();
    this.motion.retarget(false);
  }

  private followTrigger() {
    this.host.anchorRect(this.anchor, this.live);
    if (this.live.isEmpty || this.live.equals(this.source)) {
      return;
    }
    if (
      this.live.width !== this.source.width ||
      this.live.height !== this.source.height
    ) {
      this.triggerDirty = true;
    }
    this.source.copy(this.live);
    if (!this.through) {
      this.throughRect.copy(this.source);
    }
    this.updateCaptureBounds();
    this.motion.updateSource(this.source, this.throughRect);
  }

  tick(seconds: number): boolean {
    if (!this.expanded) {
      this.followTrigger();
    }
    const settled: boolean = this.animating
      ? this.motion.advanceBy(seconds)
      : true;
    if (settled) {
      this.animating = false;
    }
    this.plateTop.advance(seconds);
    this.plateHeight.advance(seconds);
    this.plateAlpha.advance(seconds);
    this.jelly.advance(seconds);
    return settled && !this.expanded;
  }

  private updateCaptureBounds() {
    const { density } = this;
    this.captureBounds.copy(this.source).union(this.target);
    this.captureBounds.inset(
      -MENU_SESSION_CAPTURE_MARGIN * density,
      -MENU_SESSION_CAPTURE_MARGIN * density,
    );
    this.lockedFieldStep = Math.max(
      (MENU_SESSION_NECK_SIGMA * density) / MENU_SESSION_FIELD_CELLS_PER_SIGMA,
      Math.max(this.captureBounds.width, this.captureBounds.height) /
        MENU_SESSION_FIELD_CELLS,
    );
    const guard: number = MENU_SESSION_SURFACE_GUARD * density;
    this.surface.guarded(
      this.captureBounds,
      guard,
      new RectF(
        0,
        0,
        window.innerWidth * density,
        window.innerHeight * density,
      ),
    );
  }

  private liveBounds(out: RectF) {
    out.copy(this.motion.frame.bounds);
    this.jelly.deformMenu(
      out,
      this.opensFromRight ? -1 : 1,
      this.opensAbove ? -1 : 1,
      this.density,
      this.anchor.options.config.jelly,
    );
  }

  draw(
    renderer: MenuRenderer,
    gl: WebGL2RenderingContext,
    source: IGlassLayerSource,
  ) {
    const { state, density, anchor } = this;
    const frame: MorphFrame = this.motion.frame;
    const options: IMenuAnchorOptions = anchor.options;
    this.liveBounds(this.shown);
    state.incoming.copy(this.shown);
    state.captureBounds.copy(this.captureBounds);
    state.lockedFieldStep = this.lockedFieldStep;
    state.radiusX = frame.radiusX;
    state.radiusY = frame.radiusY;
    state.hasSource = options.glass;
    state.source.copy(frame.sourceLobe);
    const swell: number =
      anchor.jelly.swell(
        anchor.height * density,
        density,
        options.triggerConfig.jelly,
      ) - 1;
    state.source.inset(
      (-state.source.width * swell) / 2,
      (-state.source.height * swell) / 2,
    );
    state.sourceRadius = Math.min(state.source.width, state.source.height) / 2;
    state.smoothing = frame.smoothing;
    state.lensHeight = frame.lensHeight;
    state.lensAmount = frame.lensAmount;
    state.materialProgress = frame.contentProgress;
    state.surfaceOpacity = options.glass ? 1 : frame.contentProgress;
    state.clarity = frame.clarity;
    state.dark = this.content.dark;
    state.config = options.config;
    state.trigger = options.triggerConfig;
    this.applyLight(frame.contentProgress);
    renderer.prepare(state);
    renderer.drawRegular(state, source, this.blurTarget);

    const width: number = this.target.width;
    const height: number = this.target.height;
    if (this.rowsDirty || this.content.canvas.width !== width) {
      this.rowsDirty = false;
      this.content.draw(width, height, this.scroll);
    }
    this.rowsTexture.upload(gl, this.content.canvas, this.content.version);
    if (this.triggerDirty && frame.sourceOpacity > 0.001) {
      this.triggerDirty = false;
      this.triggerCanvas = anchor.snapshot(density, this.repaintTrigger);
      this.triggerVersion++;
    }
    this.triggerTexture.upload(gl, this.triggerCanvas, this.triggerVersion);
    const zoom: number = frame.contentZoom;
    const shown: RectF = this.shown;
    const rowsScaleX: number = (shown.width / width) * zoom;
    const rowsScaleY: number = (shown.height / height) * zoom;
    const rowsScale: number = Math.max(
      Math.min(rowsScaleX, rowsScaleY),
      MENU_SESSION_MINIMUM_ROWS_SCALE,
    );
    const morphBlur: number = options.config.morphBlur;
    const portal: number = radiusToSigma(frame.portalBlur * morphBlur);
    const rowsLocal: number = radiusToSigma(
      (frame.contentBlur * morphBlur) / rowsScale,
    );

    const lobe: RectF = state.source;
    const triggerScale: number =
      (lobe.height / Math.max(this.triggerCanvas.height, 1)) * frame.sourceZoom;
    const triggerWidth: number = this.triggerCanvas.width * triggerScale;
    const triggerHeight: number = this.triggerCanvas.height * triggerScale;
    const slack: number = lobe.width - triggerWidth;
    const lead: number =
      slack > 0 || !options.glass
        ? slack / 2
        : (state.sourceRadius * slack) / triggerWidth;
    const triggerLeft: number = this.rightToLeft
      ? lobe.right - lead - triggerWidth
      : lobe.left + lead;
    const triggerLocal: number = radiusToSigma(frame.sourceBlur);

    let plate: IMenuForeground["plate"] = null;
    if (this.plateAlpha.value > 0.001) {
      this.updatePlateRect();
      const colors: IPlateColors = this.content.plateColors(
        this.plateAlpha.value,
        options.config.highlightOpacity,
        options.config.shine,
      );
      const lightX: number = clamp(
        this.jelly.lightPositionX - this.target.left,
        this.plateRect.left,
        this.plateRect.right,
      );
      plate = {
        rect: this.plateRect,
        lightX,
        reach: this.plateRect.width * 0.62,
        inner: colors.inner,
        outer: colors.outer,
      };
    }

    renderer.drawForeground(state, {
      warp: this.animating,
      rows: this.rowsTexture,
      rowsMap: [
        shown.left + shown.width * 0.5 * (1 - zoom),
        shown.top + shown.height * 0.5 * (1 - zoom),
        rowsScaleX,
        rowsScaleY,
      ],
      rowsAlpha: frame.rowsOpacity,
      rowsSigma: Math.hypot(rowsLocal * rowsScale, portal),
      plate,
      trigger: this.triggerTexture,
      triggerMap: [
        triggerLeft,
        lobe.centerY - triggerHeight / 2,
        triggerScale,
        triggerScale,
      ],
      triggerAlpha: frame.sourceOpacity,
      triggerSigma: Math.hypot(
        triggerLocal * triggerScale,
        options.glass ? portal : 0,
      ),
      triggerInside: options.glass,
    });
  }

  drawFallback(ctx: CanvasRenderingContext2D) {
    const frame: MorphFrame = this.motion.frame;
    this.liveBounds(this.shown);
    const shown: RectF = this.shown;
    const { surface } = this;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();
    ctx.translate(-surface.left, -surface.top);
    ctx.globalAlpha = frame.contentProgress;
    ctx.fillStyle = this.content.dark
      ? "rgb(30, 30, 32)"
      : "rgb(245, 245, 247)";
    ctx.beginPath();
    ctx.roundRect(
      shown.left,
      shown.top,
      shown.width,
      shown.height,
      Math.min(frame.radiusX, frame.radiusY),
    );
    ctx.fill();
    ctx.clip();
    const width: number = this.target.width;
    const height: number = this.target.height;
    if (this.rowsDirty || this.content.canvas.width !== width) {
      this.rowsDirty = false;
      this.content.draw(width, height, this.scroll);
    }
    ctx.translate(shown.left, shown.top);
    ctx.scale(shown.width / width, shown.height / height);
    if (this.plateAlpha.value > 0.001) {
      this.updatePlateRect();
      const colors: IPlateColors = this.content.plateColors(
        this.plateAlpha.value,
        this.anchor.options.config.highlightOpacity,
        0,
      );
      const [r, g, b, a]: TRgba = colors.outer;
      ctx.fillStyle = `rgba(${r * 255}, ${g * 255}, ${b * 255}, ${a})`;
      const p: RectF = this.plateRect;
      ctx.beginPath();
      ctx.roundRect(p.left, p.top, p.width, p.height, p.height / 2);
      ctx.fill();
    }
    ctx.drawImage(this.content.canvas, 0, 0);
    ctx.restore();
  }

  private applyLight(progress: number) {
    const { state, density, anchor } = this;
    const shine: number = anchor.options.config.shine;
    const glow: number = this.jelly.glowValue * shine * progress;
    if (glow > anchor.jelly.glowValue * (1 - progress)) {
      state.pressX = this.jelly.lightPositionX;
      state.pressY = this.jelly.lightPositionY;
      state.pressRadius = MENU_SESSION_LIGHT_RADIUS * density;
      state.poolGain = MENU_SESSION_POOL * glow;
      state.pressLift = MENU_SESSION_LIFT * glow;
      state.rimLift = MENU_SESSION_RIM_LIFT * glow;
      state.touch = 0;
    } else {
      anchor.applyLight(state, this.source, 1 - progress, density);
    }
  }

  private updatePlateRect() {
    const top: number = this.plateTop.value - this.scroll;
    this.plateRect.set(
      MENU_SESSION_PLATE_INSET * this.density,
      top,
      this.target.width - MENU_SESSION_PLATE_INSET * this.density,
      top + this.plateHeight.value,
    );
  }

  touchDown(x: number, y: number) {
    this.touchInside = this.target.contains(x, y);
    this.dismissOnUp = !this.touchInside;
    this.touchStartY = y;
    this.touchStartScroll = this.scroll;
    this.scrolling = false;
    if (this.touchInside) {
      this.jelly.down(x, y);
      this.highlight(this.rowFor(x, y), true, true);
    }
  }

  touchMove(x: number, y: number) {
    if (!this.touchInside) {
      return;
    }
    const dy: number = y - this.touchStartY;
    if (
      this.maximumScroll > 0 &&
      (this.scrolling || Math.abs(dy) > 10 * this.density)
    ) {
      if (!this.scrolling) {
        this.highlight(null, false, true);
        this.jelly.releaseDrag();
      }
      this.scrolling = true;
      this.setScroll(this.touchStartScroll - dy);
      return;
    }
    this.jelly.move(x, y);
    this.highlight(this.rowFor(x, y), false, true);
  }

  touchUp(x: number, y: number) {
    this.jelly.release();
    const row: MenuRow | null = this.content.rowAt(
      x - this.target.left,
      y - this.target.top + this.scroll,
    );
    if (this.dismissOnUp) {
      this.host.requestClose();
    } else if (row && !this.scrolling) {
      this.select(row.index);
    } else {
      this.highlight(null, false, true);
    }
  }

  touchCancel() {
    this.jelly.release();
    this.highlight(null, false, true);
  }

  hover(x: number, y: number) {
    if (this.target.contains(x, y)) {
      this.jelly.hover(x, y);
      this.highlight(this.rowFor(x, y), false, false);
    } else {
      this.hoverEnd();
    }
  }

  hoverEnd() {
    this.jelly.leave();
    this.highlight(null, false, false);
  }

  mouseDown(x: number, y: number) {
    this.touchInside = this.target.contains(x, y);
    this.dismissOnUp = !this.touchInside;
    if (this.touchInside) {
      this.jelly.pressIn();
    }
  }

  mouseUp(x: number, y: number) {
    this.jelly.pressOut();
    if (this.dismissOnUp) {
      if (!this.target.contains(x, y)) {
        this.host.requestClose();
      }
      return;
    }
    const row: MenuRow | null = this.content.rowAt(
      x - this.target.left,
      y - this.target.top + this.scroll,
    );
    if (row) {
      this.select(row.index);
    }
  }

  wheel(deltaY: number) {
    if (this.maximumScroll <= 0) {
      return;
    }
    this.setScroll(this.scroll + deltaY);
  }

  step(direction: 1 | -1) {
    const rows: Array<MenuRow> = this.rows.filter(
      (r: MenuRow): boolean => r.selectable,
    );
    if (rows.length === 0) {
      return;
    }
    const current: number = this.activeRow ? rows.indexOf(this.activeRow) : -1;
    const next: number =
      current < 0
        ? direction > 0
          ? 0
          : rows.length - 1
        : (current + direction + rows.length) % rows.length;
    const row: MenuRow = rows[next] ?? null;
    if (row) {
      this.reveal(row);
    }
    this.highlight(row, false, false);
  }

  activate() {
    if (this.activeRow) {
      this.select(this.activeRow.index);
    }
  }

  private reveal(row: MenuRow) {
    if (row.rect.top < this.scroll) {
      this.setScroll(row.rect.top - 10 * this.density);
    } else if (row.rect.bottom > this.scroll + this.target.height) {
      this.setScroll(row.rect.bottom - this.target.height + 10 * this.density);
    }
  }

  private setScroll(value: number) {
    const next: number = clamp(value, 0, this.maximumScroll);
    if (next !== this.scroll) {
      this.scroll = next;
      this.rowsDirty = true;
      this.host.invalidate();
    }
  }

  private rowFor(x: number, y: number): MenuRow | null {
    return this.content.nearestRow(
      x - this.target.left,
      y - this.target.top + this.scroll,
      MENU_SESSION_SCRUB_SLACK * this.density,
    );
  }

  private highlight(row: MenuRow | null, immediate: boolean, touch: boolean) {
    if (row === this.activeRow) {
      return;
    }
    const hadRow: boolean = this.activeRow !== null;
    this.activeRow = row;
    this.host.onHighlight(row);
    if (!row) {
      this.plateVisible = false;
      this.plateAlpha.target(0, MENU_SESSION_PLATE_FADE);
      return;
    }
    if (!this.plateVisible && !hadRow) {
      this.plateTop.reset(row.rect.top);
      this.plateHeight.reset(row.rect.height);
    } else {
      this.plateTop.target(row.rect.top, MENU_SESSION_PLATE_SLIDE);
      this.plateHeight.target(row.rect.height, MENU_SESSION_PLATE_SLIDE);
      if (touch) {
        this.host.haptic();
      }
    }
    this.plateVisible = true;
    if (immediate) {
      this.plateAlpha.reset(1);
    } else {
      this.plateAlpha.target(1, MENU_SESSION_PLATE_FADE);
    }
  }

  select(index: number) {
    const row: MenuRow | undefined = this.rows.find(
      (r: MenuRow): boolean => r.index === index,
    );
    if (!row?.selectable) {
      return;
    }
    this.anchor.notifySelect(row.item, row.index);
    if (row.item.keepOpen) {
      this.highlight(null, false, false);
    } else {
      this.host.requestClose();
    }
  }

  release(gl: WebGL2RenderingContext | null) {
    this.unwatch();
    if (gl) {
      this.blurTarget.release(gl);
      for (const t of [this.rowsTexture.texture, this.triggerTexture.texture]) {
        gl.deleteTexture(t);
      }
    }
    this.rowsTexture.forget();
    this.triggerTexture.forget();
  }
}

export { MenuSession };
