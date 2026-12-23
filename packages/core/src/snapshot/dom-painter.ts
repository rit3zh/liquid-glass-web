import { SNAPSHOT_BLUR_PATTERN } from "../constants/snapshot.const";
import {
  isCanvas,
  isDetails,
  isElement,
  isImage,
  isSvg,
  isText,
  isVideo,
} from "../utils/dom.util";
import type { IRect } from "../interface";
import type {
  IDeferredElement,
  IFoundLayers,
  IPaintedBox,
  IPaintedElement,
  ISnapshotOptions,
  TGradient,
  TRadius,
  TSnapshotChild,
} from "./interface";
import { paintBackgrounds } from "./utils/background.util";
import { blurBackdrop } from "./utils/blur.util";
import { paintBorder } from "./utils/border.util";
import { radiusOf } from "./utils/corners.util";
import { isVisibleColor } from "./utils/css.util";
import {
  isEmptyRect,
  isLoose,
  isPinned,
  siblingOrder,
} from "./utils/element.util";
import { clipShape, maskOf, paintMasked } from "./utils/mask.util";
import { drawFitted, drawnImage, drawSvg } from "./utils/media.util";
import { overlaps } from "./utils/region.util";
import { isClean } from "./utils/source.util";
import { drawText, localeOf } from "./utils/text.util";

class DomPainter {
  private readonly deferred: Array<IDeferredElement> = [];
  private readonly range: Range = document.createRange();
  private readonly lang: string | undefined = localeOf(
    document.documentElement.lang,
  );
  private readonly cacheKey: string;

  private constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly root: Element,
    private readonly options: ISnapshotOptions,
  ) {
    this.cacheKey = options.cacheKey ?? document.documentElement.className;
  }

  static paint(
    ctx: CanvasRenderingContext2D,
    root: Element,
    options: ISnapshotOptions,
  ) {
    new DomPainter(ctx, root, options).run();
  }

  private run() {
    const { pinnedIn }: ISnapshotOptions = this.options;
    this.walk(this.root, 1);
    for (const { element, opacity } of this.deferred) {
      if (!pinnedIn || overlaps(element.getBoundingClientRect(), pinnedIn)) {
        this.walk(element, opacity, true);
      }
    }
    this.ctx.globalAlpha = 1;
  }

  private intersects(rect: DOMRect): boolean {
    const { region }: ISnapshotOptions = this.options;
    return !region || overlaps(rect, region);
  }

  private walk(
    element: Element,
    parentOpacity: number,
    isDeferred: boolean = false,
    style: CSSStyleDeclaration = getComputedStyle(element),
    measured?: DOMRect,
  ) {
    const { origin, skip, found }: ISnapshotOptions = this.options;
    if (skip?.(element)) {
      return;
    }
    const display: string = style.display;
    if (display === "none" || style.visibility === "hidden") {
      return;
    }
    const opacity: number = parentOpacity * Number(style.opacity);
    if (opacity < 0.01) {
      return;
    }
    if (!isDeferred && element !== this.root && isPinned(style)) {
      this.deferred.push({ element, opacity: parentOpacity });
      found?.pinned.push(element);
      return;
    }
    const painted: IPaintedElement = { element, style, display, opacity };
    if (display === "contents") {
      this.paintChildren(painted);
      return;
    }
    const rect: DOMRect = measured ?? element.getBoundingClientRect();
    if (isEmptyRect(rect) || !this.intersects(rect)) {
      return;
    }
    if (found) {
      this.note(found, painted, isDeferred);
    }
    const box: IRect = {
      x: rect.left - origin.left,
      y: rect.top - origin.top,
      w: rect.width,
      h: rect.height,
    };
    this.paintClipped({ ...painted, rect, box });
  }

  private note(
    found: IFoundLayers,
    { element, style }: IPaintedElement,
    isDeferred: boolean,
  ) {
    if (isDeferred) {
      found.touched = true;
    } else if (!found.loose) {
      found.loose = isLoose(element, style);
    }
  }

  private childrenOf({
    element,
    style,
    display,
  }: IPaintedElement): Array<TSnapshotChild> {
    const inFlexOrGrid: boolean = /flex|grid/.test(display);
    const closed: boolean = isDetails(element) && !element.open;
    const summary: Element | null = closed
      ? element.querySelector(":scope > summary")
      : null;
    const children: Array<TSnapshotChild> = [];
    if (style.contentVisibility === "hidden") {
      return children;
    }
    for (const node of element.childNodes) {
      if (closed && node !== summary) {
        continue;
      }
      if (isText(node)) {
        children.push({ kind: "text", node, layer: 1, z: 0 });
        continue;
      }
      if (!isElement(node)) {
        continue;
      }
      const childStyle: CSSStyleDeclaration = getComputedStyle(node);
      const boxed: boolean =
        !isPinned(childStyle) && childStyle.display !== "contents";
      const rect: DOMRect | undefined = boxed
        ? node.getBoundingClientRect()
        : undefined;
      if (rect && (isEmptyRect(rect) || !this.intersects(rect))) {
        continue;
      }
      children.push({
        kind: "element",
        element: node,
        style: childStyle,
        rect,
        ...siblingOrder(childStyle, inFlexOrGrid),
      });
    }
    return children.toSorted(
      (a: TSnapshotChild, b: TSnapshotChild): number =>
        a.layer - b.layer || a.z - b.z,
    );
  }

  private paintChildren(painted: IPaintedElement) {
    const { origin }: ISnapshotOptions = this.options;
    for (const child of this.childrenOf(painted)) {
      if (child.kind === "element") {
        this.walk(
          child.element,
          painted.opacity,
          false,
          child.style,
          child.rect,
        );
        continue;
      }
      this.ctx.globalAlpha = painted.opacity;
      drawText(this.ctx, {
        node: child.node,
        style: painted.style,
        origin,
        lang: this.lang,
        range: this.range,
        isVisible: (rect: DOMRect): boolean => this.intersects(rect),
      });
    }
  }

  private paintClipped(painted: IPaintedBox) {
    const { ctx } = this;
    const { style, box }: IPaintedBox = painted;
    const shape: Path2D | null = clipShape(style.clipPath, box);
    if (shape) {
      ctx.save();
      ctx.clip(shape);
    }
    try {
      const mask: TGradient | null = maskOf(style, box);
      if (mask) {
        paintMasked(ctx, box, mask, () => this.paintBox(painted));
      } else {
        this.paintBox(painted);
      }
    } finally {
      if (shape) {
        ctx.restore();
      }
    }
  }

  private paintBox(painted: IPaintedBox) {
    const { ctx } = this;
    const { element, style, display, rect, box, opacity }: IPaintedBox =
      painted;
    let corners: TRadius | undefined;
    const rounded = (): TRadius =>
      (corners ??= radiusOf(style, rect.width, rect.height));
    const blur: RegExpExecArray | null = SNAPSHOT_BLUR_PATTERN.exec(
      style.backdropFilter,
    );
    if (blur) {
      blurBackdrop(ctx, box, rounded(), Number(blur[1]));
    }
    ctx.globalAlpha = opacity;
    const lines: Array<DOMRect> =
      display === "inline" ? [...element.getClientRects()] : [];
    if (lines.length > 1) {
      this.paintLines(style, lines);
    } else {
      this.paintFrame(style, box, rounded);
    }
    if (this.paintReplaced(painted, rounded)) {
      return;
    }
    const clips: boolean =
      element !== this.root &&
      style.overflow !== "visible" &&
      element !== document.body &&
      element !== document.documentElement;
    if (clips) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, rounded());
      ctx.clip();
    }
    this.paintChildren(painted);
    if (clips) {
      ctx.restore();
    }
  }

  private paintLines(style: CSSStyleDeclaration, lines: Array<DOMRect>) {
    const { ctx } = this;
    const { origin }: ISnapshotOptions = this.options;
    const breaks: string =
      style.boxDecorationBreak ||
      style.getPropertyValue("-webkit-box-decoration-break");
    const rtl: boolean = style.direction === "rtl";
    const length: number = lines.reduce(
      (sum: number, line: DOMRect): number => sum + line.width,
      0,
    );
    let done: number = 0;
    for (const line of lines) {
      const part: IRect = {
        x: line.left - origin.left,
        y: line.top - origin.top,
        w: line.width,
        h: line.height,
      };
      ctx.save();
      ctx.beginPath();
      ctx.rect(part.x, part.y, part.w, part.h);
      ctx.clip();
      if (breaks !== "clone") {
        part.x -= rtl ? length - done - line.width : done;
        part.w = length;
      }
      done += line.width;
      let corners: TRadius | undefined;
      this.paintFrame(
        style,
        part,
        (): TRadius => (corners ??= radiusOf(style, part.w, part.h)),
      );
      ctx.restore();
    }
  }

  private paintFrame(
    style: CSSStyleDeclaration,
    box: IRect,
    rounded: () => TRadius,
  ) {
    const { ctx } = this;
    const hasBox: boolean = style.backgroundClip !== "text";
    const fill: string = hasBox ? style.backgroundColor : "";
    if (isVisibleColor(fill)) {
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, rounded());
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (hasBox && style.backgroundImage !== "none") {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, rounded());
      ctx.clip();
      paintBackgrounds(ctx, {
        style,
        area: this.backgroundArea(style, box),
        bounds: this.visibleBounds(box),
        onStale: this.options.onStale,
      });
      ctx.restore();
    }
    if (style.borderWidth !== "0px") {
      paintBorder(ctx, style, box, rounded);
    }
  }

  private backgroundArea(style: CSSStyleDeclaration, box: IRect): IRect {
    const { origin }: ISnapshotOptions = this.options;
    return style.backgroundAttachment.includes("fixed")
      ? {
          x: -origin.left,
          y: -origin.top,
          w: window.innerWidth,
          h: window.innerHeight,
        }
      : box;
  }

  private visibleBounds(box: IRect): IRect {
    const { origin, region }: ISnapshotOptions = this.options;
    if (!region) {
      return box;
    }
    const x: number = Math.max(box.x, region.left - origin.left);
    const y: number = Math.max(box.y, region.top - origin.top);
    return {
      x,
      y,
      w: Math.min(box.x + box.w, region.right - origin.left) - x,
      h: Math.min(box.y + box.h, region.bottom - origin.top) - y,
    };
  }

  private paintReplaced(
    { element, style, box }: IPaintedBox,
    rounded: () => TRadius,
  ): boolean {
    const { ctx, cacheKey } = this;
    const { onStale }: ISnapshotOptions = this.options;
    if (isSvg(element)) {
      drawSvg(ctx, {
        svg: element,
        color: style.color,
        box,
        onStale,
        cacheKey,
      });
      return true;
    }
    if (isCanvas(element)) {
      if (element.width > 0 && element.height > 0 && isClean(element)) {
        ctx.drawImage(element, box.x, box.y, box.w, box.h);
      }
      return true;
    }
    if (isImage(element)) {
      const source: HTMLImageElement | null = drawnImage(element, onStale);
      if (source) {
        const { naturalWidth: width, naturalHeight: height }: HTMLImageElement =
          source;
        drawFitted(ctx, {
          source,
          width,
          height,
          box,
          radius: rounded(),
          style,
        });
      }
      return true;
    }
    if (isVideo(element)) {
      const { videoWidth: width, videoHeight: height }: HTMLVideoElement =
        element;
      if (
        element.readyState >= 2 &&
        width > 0 &&
        isClean(element, element.currentSrc)
      ) {
        drawFitted(ctx, {
          source: element,
          width,
          height,
          box,
          radius: rounded(),
          style,
        });
      }
      return true;
    }
    return false;
  }
}

export { DomPainter };
