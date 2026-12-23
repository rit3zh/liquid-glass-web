import { SNAPSHOT_DASH, SNAPSHOT_SIDES } from "../../constants/snapshot.const";
import type { IRect } from "../../interface";
import type { IBorderSide, TPoint, TRadius, TSideName } from "../interface";
import { insetRadius, isRounded } from "./corners.util";
import { isVisibleColor } from "./css.util";

function sidesOf(style: CSSStyleDeclaration): Array<IBorderSide> {
  return SNAPSHOT_SIDES.map((side: TSideName): IBorderSide => ({
    width: Number.parseFloat(style[`border${side}Width`]) || 0,
    line: style[`border${side}Style`],
    color: style[`border${side}Color`],
  }));
}

function past(point: TPoint, other: TPoint): TPoint {
  return [2 * point[0] - other[0], 2 * point[1] - other[1]];
}

function between(a: TPoint, b: TPoint): TPoint {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

function cornersOf(
  left: number,
  top: number,
  right: number,
  bottom: number,
): Array<TPoint> {
  return [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ];
}

function traceSide(
  ctx: CanvasRenderingContext2D,
  outer: Array<TPoint>,
  inner: Array<TPoint>,
  index: number,
) {
  const next: number = (index + 1) % 4;
  const a: TPoint = outer[index];
  const b: TPoint = outer[next];
  const c: TPoint = inner[next];
  const d: TPoint = inner[index];
  for (const [x, y] of [past(a, d), past(b, c), past(c, b), past(d, a)]) {
    ctx.lineTo(x, y);
  }
  ctx.clip();
  ctx.beginPath();
  const from: TPoint = between(a, d);
  const to: TPoint = between(b, c);
  ctx.moveTo(...past(from, to));
  ctx.lineTo(...past(to, from));
}

function paintBorder(
  ctx: CanvasRenderingContext2D,
  style: CSSStyleDeclaration,
  box: IRect,
  rounded: () => TRadius,
) {
  const sides: Array<IBorderSide> = sidesOf(style);
  const [top, right, bottom, left]: Array<number> = sides.map(
    (side: IBorderSide): number => side.width,
  );
  const even: boolean = sides.every(
    (side: IBorderSide): boolean =>
      side.width === top &&
      side.line === sides[0].line &&
      side.color === sides[0].color,
  );
  const outer: Array<TPoint> = cornersOf(
    box.x,
    box.y,
    box.x + box.w,
    box.y + box.h,
  );
  const inner: Array<TPoint> = cornersOf(
    box.x + left,
    box.y + top,
    box.x + box.w - right,
    box.y + box.h - bottom,
  );
  for (const [index, { width, line, color }] of sides.entries()) {
    if (
      !(width > 0) ||
      line === "none" ||
      !isVisibleColor(color) ||
      (even && index > 0)
    ) {
      continue;
    }
    ctx.save();
    ctx.beginPath();
    if (even) {
      ctx.roundRect(
        box.x + width / 2,
        box.y + width / 2,
        box.w - width,
        box.h - width,
        insetRadius(rounded(), width / 2),
      );
    } else {
      if (isRounded(rounded())) {
        ctx.roundRect(box.x, box.y, box.w, box.h, rounded());
        ctx.clip();
        ctx.beginPath();
      }
      traceSide(ctx, outer, inner, index);
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.setLineDash(line === "dashed" ? SNAPSHOT_DASH : []);
    ctx.stroke();
    ctx.restore();
  }
}

export { paintBorder };
