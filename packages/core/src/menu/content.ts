import {
  MENU_CONTENT_CHECK_CENTER,
  MENU_CONTENT_CONTENT_INSET_Y,
  MENU_CONTENT_DEFAULT_FONT_FAMILY,
  MENU_CONTENT_FONT_FIT,
  MENU_CONTENT_HEADING_HEIGHT,
  MENU_CONTENT_ICON_CENTER_PLAIN,
  MENU_CONTENT_ICON_CENTER_WITH_CHECK,
  MENU_CONTENT_ICON_SIZE,
  MENU_CONTENT_LEADING_PLAIN,
  MENU_CONTENT_LEADING_WITH_CHECK,
  MENU_CONTENT_MINIMUM_WIDTH,
  MENU_CONTENT_PLATE_DARK,
  MENU_CONTENT_PLATE_INSET_X,
  MENU_CONTENT_PLATE_LIGHT,
  MENU_CONTENT_PLATE_SHINE,
  MENU_CONTENT_ROW_HEIGHT,
  MENU_CONTENT_SEPARATOR_BLOCK,
  MENU_CONTENT_SEPARATOR_INSET,
  MENU_CONTENT_SUBTITLE_EXTRA,
  MENU_CONTENT_SUBTITLE_SIZE,
  MENU_CONTENT_TEXT_AFTER_ICON_PLAIN,
  MENU_CONTENT_TEXT_AFTER_ICON_WITH_CHECK,
  MENU_CONTENT_TITLE_SIZE,
  MENU_CONTENT_TITLE_TRACKING,
  MENU_CONTENT_TRAILING_INSET,
} from "../constants/menu-content.const";
import type { TRgba } from "../interface";
import { DomPainter } from "../snapshot/dom-painter";
import { cssRgba } from "../utils/color.util";
import { clamp01 } from "../utils/math.util";
import type { IMenuRowItem, IPlateColors } from "./interface";
import { MenuRow } from "./menu-row";
import { ellipsize, hasIcon, setTracking } from "./utils/content.util";
import { iconPath } from "./utils/icons.util";

class MenuContent {
  rows: Array<MenuRow> = [];
  width: number = 0;
  height: number = 0;
  dark: boolean = true;
  readonly canvas: HTMLCanvasElement = document.createElement("canvas");
  version: number = 0;
  private readonly ctx: CanvasRenderingContext2D | null;
  private reservesCheck: boolean = false;
  private titleFont: string = "";
  private subtitleFont: string = "";
  private titleSize: number = 0;
  private titleAscent: number = 0;
  private titleDescent: number = 0;
  private scratch: HTMLCanvasElement | null = null;

  constructor(
    private readonly density: number,
    private readonly iconElement: (slot: number) => HTMLElement | null,
    private readonly onStale: () => void,
  ) {
    this.ctx = this.canvas.getContext("2d");
  }

  setItems(
    items: Array<IMenuRowItem>,
    requestedWidth: number | undefined,
    maximumWidth: number,
    fontFamily: string | undefined,
  ) {
    const { density, ctx } = this;
    const family: string = fontFamily ?? MENU_CONTENT_DEFAULT_FONT_FAMILY;
    this.titleSize = MENU_CONTENT_TITLE_SIZE * density * MENU_CONTENT_FONT_FIT;
    this.titleFont = `400 ${this.titleSize}px ${family}`;
    this.subtitleFont = `400 ${MENU_CONTENT_SUBTITLE_SIZE * density * MENU_CONTENT_FONT_FIT}px ${family}`;
    if (
      typeof document !== "undefined" &&
      document.fonts &&
      !document.fonts.check(this.titleFont)
    ) {
      void document.fonts.load(this.titleFont).then(() => this.onStale());
    }
    this.reservesCheck = items.some(
      (i: IMenuRowItem): boolean => i.checked !== undefined,
    );
    const built: Array<MenuRow> = items.map(
      (entry: IMenuRowItem, index: number): MenuRow =>
        new MenuRow(entry, index),
    );

    let widest: number = MENU_CONTENT_MINIMUM_WIDTH * density;
    if (ctx) {
      this.useTitle(ctx);
      const metrics: TextMetrics = ctx.measureText("Hg");
      this.titleAscent = metrics.fontBoundingBoxAscent;
      this.titleDescent = metrics.fontBoundingBoxDescent;
      for (const row of built) {
        if (row.isSeparator) {
          continue;
        }
        const text: number = ctx.measureText(row.item.title).width;
        widest = Math.max(
          widest,
          this.leading(row.item) * density +
            text +
            MENU_CONTENT_TRAILING_INSET * density,
        );
      }
    }
    this.width = Math.round(
      Math.min(
        requestedWidth === undefined
          ? Math.ceil(widest)
          : requestedWidth * density,
        maximumWidth,
      ),
    );

    let y: number = MENU_CONTENT_CONTENT_INSET_Y * density;
    for (const row of built) {
      const rowHeight: number =
        (row.isSeparator
          ? MENU_CONTENT_SEPARATOR_BLOCK
          : row.isHeading
            ? MENU_CONTENT_HEADING_HEIGHT
            : row.item.subtitle !== undefined
              ? MENU_CONTENT_ROW_HEIGHT + MENU_CONTENT_SUBTITLE_EXTRA
              : MENU_CONTENT_ROW_HEIGHT) * density;
      row.rect.set(
        MENU_CONTENT_PLATE_INSET_X * density,
        y,
        this.width - MENU_CONTENT_PLATE_INSET_X * density,
        y + rowHeight,
      );
      y += rowHeight;
      if (!row.isSeparator && ctx) {
        const available: number =
          this.width -
          this.leading(row.item) * density -
          MENU_CONTENT_TRAILING_INSET * density;
        this.useTitle(ctx);
        row.title = ellipsize(ctx, row.item.title, available);
        if (row.item.subtitle !== undefined) {
          ctx.font = this.subtitleFont;
          setTracking(ctx, 0);
          row.subtitle = ellipsize(ctx, row.item.subtitle, available);
        }
      }
    }
    this.height = Math.round(y + MENU_CONTENT_CONTENT_INSET_Y * density);
    this.rows = built;
  }

  private useTitle(ctx: CanvasRenderingContext2D) {
    ctx.font = this.titleFont;
    setTracking(ctx, MENU_CONTENT_TITLE_TRACKING * this.titleSize);
  }

  private leading(entry: IMenuRowItem): number {
    if (entry.heading) {
      return this.reservesCheck
        ? MENU_CONTENT_LEADING_WITH_CHECK
        : MENU_CONTENT_LEADING_PLAIN;
    }
    if (this.reservesCheck) {
      return hasIcon(entry)
        ? MENU_CONTENT_TEXT_AFTER_ICON_WITH_CHECK
        : MENU_CONTENT_LEADING_WITH_CHECK;
    }
    return hasIcon(entry)
      ? MENU_CONTENT_TEXT_AFTER_ICON_PLAIN
      : MENU_CONTENT_LEADING_PLAIN;
  }

  rowAt(x: number, y: number): MenuRow | null {
    return (
      this.rows.find(
        (r: MenuRow): boolean =>
          r.selectable &&
          y >= r.rect.top &&
          y < r.rect.bottom &&
          x >= 0 &&
          x <= this.width,
      ) ?? null
    );
  }

  nearestRow(x: number, y: number, slack: number): MenuRow | null {
    if (
      x < -slack ||
      x > this.width + slack ||
      y < -slack ||
      y > this.height + slack
    ) {
      return null;
    }
    let best: MenuRow | null = null;
    let distance: number = Number.MAX_VALUE;
    for (const row of this.rows) {
      if (!row.selectable) {
        continue;
      }
      const gap: number =
        y < row.rect.top
          ? row.rect.top - y
          : y > row.rect.bottom
            ? y - row.rect.bottom
            : 0;
      if (gap < distance) {
        distance = gap;
        best = row;
      }
    }
    return best;
  }

  plateColors(alpha: number, strength: number, shine: number): IPlateColors {
    const dark: boolean = this.dark;
    const base: number = dark
      ? MENU_CONTENT_PLATE_DARK
      : MENU_CONTENT_PLATE_LIGHT;
    const edge: number = clamp01(base * alpha * strength);
    const center: number = clamp01(
      (base + (dark ? MENU_CONTENT_PLATE_SHINE : 0) * shine) * alpha * strength,
    );
    const tone: number = dark ? 235 / 255 : 60 / 255;
    const blue: number = dark ? 245 / 255 : 67 / 255;
    return {
      inner: [tone, tone, blue, center],
      outer: [tone, tone, blue, edge],
    };
  }

  draw(width: number, height: number, scroll: number) {
    const { ctx, canvas, density, dark } = this;
    if (!ctx) {
      return;
    }
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
    const foreground: TRgba = dark
      ? [255, 255, 255, 245 / 255]
      : [0, 0, 0, 235 / 255];
    const muted: TRgba = dark ? [235, 235, 245, 0.6] : [60, 60, 67, 0.6];
    const destructive: TRgba = dark ? [255, 82, 84, 1] : [220, 30, 48, 1];
    ctx.save();
    ctx.translate(0, -scroll);
    ctx.textBaseline = "alphabetic";
    for (const row of this.rows) {
      if (row.rect.bottom < scroll || row.rect.top > scroll + height) {
        continue;
      }
      if (row.isSeparator) {
        ctx.fillStyle = dark
          ? "rgba(255, 255, 255, 0.0667)"
          : "rgba(0, 0, 0, 0.102)";
        const y: number = row.rect.centerY;
        const half: number = density / 2;
        ctx.fillRect(
          MENU_CONTENT_SEPARATOR_INSET * density,
          y - half,
          this.width - MENU_CONTENT_SEPARATOR_INSET * 2 * density,
          half * 2,
        );
        continue;
      }
      const alpha: number = row.item.disabled ? 0.38 : 1;
      const base: TRgba = row.item.destructive ? destructive : foreground;
      const color: TRgba = [base[0], base[1], base[2], base[3] * alpha];
      const left: number = this.leading(row.item) * density;
      if (row.isHeading) {
        ctx.font = this.subtitleFont;
        setTracking(ctx, 0);
        ctx.fillStyle = cssRgba(muted);
        ctx.fillText(row.title, left, row.rect.bottom - 8 * density);
        continue;
      }
      const centerY: number = row.rect.centerY;
      if (row.item.checked === true) {
        this.drawIcon(
          ctx,
          iconPath("check"),
          MENU_CONTENT_CHECK_CENTER * density,
          centerY,
          13.5,
          color,
          1.9,
          false,
        );
      }
      if (hasIcon(row.item)) {
        const center: number =
          (this.reservesCheck
            ? MENU_CONTENT_ICON_CENTER_WITH_CHECK
            : MENU_CONTENT_ICON_CENTER_PLAIN) * density;
        const slot: number | undefined = row.item.iconSlot;
        if (slot !== undefined) {
          this.drawIconElement(ctx, slot, center, centerY, alpha);
        } else if (row.item.iconPath) {
          this.drawIcon(
            ctx,
            new Path2D(row.item.iconPath),
            center,
            centerY,
            MENU_CONTENT_ICON_SIZE,
            color,
            0,
            true,
          );
        } else if (row.item.icon) {
          this.drawIcon(
            ctx,
            iconPath(row.item.icon),
            center,
            centerY,
            MENU_CONTENT_ICON_SIZE,
            color,
            1.45,
            false,
          );
        }
      }
      this.useTitle(ctx);
      ctx.fillStyle = cssRgba(color);
      if (row.subtitle === null) {
        const baseline: number =
          centerY + (this.titleAscent - this.titleDescent) / 2;
        ctx.fillText(row.title, left, baseline);
      } else {
        ctx.fillText(row.title, left, centerY - 2 * density);
        ctx.font = this.subtitleFont;
        setTracking(ctx, 0);
        ctx.fillStyle = cssRgba([
          muted[0],
          muted[1],
          muted[2],
          muted[3] * alpha,
        ]);
        ctx.fillText(row.subtitle, left, centerY + 16 * density);
      }
    }
    ctx.restore();
    this.version++;
  }

  private drawIcon(
    ctx: CanvasRenderingContext2D,
    path: Path2D,
    centerX: number,
    centerY: number,
    size: number,
    color: TRgba,
    weight: number,
    fill: boolean,
  ) {
    const pixels: number = size * this.density;
    const scale: number = pixels / 24;
    ctx.save();
    ctx.translate(centerX - pixels / 2, centerY - pixels / 2);
    ctx.scale(scale, scale);
    if (fill) {
      ctx.fillStyle = cssRgba(color);
      ctx.fill(path);
    } else {
      ctx.strokeStyle = cssRgba(color);
      ctx.lineWidth = (weight * this.density) / scale;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke(path);
    }
    ctx.restore();
  }

  private drawIconElement(
    ctx: CanvasRenderingContext2D,
    slot: number,
    centerX: number,
    centerY: number,
    alpha: number,
  ) {
    const element: HTMLElement | null = this.iconElement(slot);
    if (!element) {
      return;
    }
    const rect: DOMRect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    const { density } = this;
    const w: number = rect.width * density;
    const h: number = rect.height * density;
    let target: CanvasRenderingContext2D = ctx;
    if (alpha < 1) {
      this.scratch ??= document.createElement("canvas");
      this.scratch.width = Math.ceil(w);
      this.scratch.height = Math.ceil(h);
      const scratch: CanvasRenderingContext2D | null =
        this.scratch.getContext("2d");
      if (!scratch) {
        return;
      }
      target = scratch;
    }
    target.save();
    if (target === ctx) {
      target.translate(centerX - w / 2, centerY - h / 2);
    }
    target.scale(density, density);
    DomPainter.paint(target, element, { origin: rect, onStale: this.onStale });
    target.restore();
    if (target !== ctx && this.scratch) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.scratch, centerX - w / 2, centerY - h / 2);
      ctx.restore();
    }
  }
}

export { MenuContent };
