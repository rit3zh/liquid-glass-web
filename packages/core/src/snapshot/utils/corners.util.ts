import { SNAPSHOT_CORNERS } from "../../constants/snapshot.const";
import type { IPosition } from "../../interface";
import type { TCornerName, TRadius } from "../interface";
import { lengthOf } from "./css.util";

function radiusOf(
  style: CSSStyleDeclaration,
  width: number,
  height: number,
): TRadius {
  const all: string = style.borderRadius;
  if (all && !all.includes("%") && !all.includes(" ") && !all.includes("/")) {
    return Math.min(Number.parseFloat(all) || 0, width / 2, height / 2);
  }
  const first: string = style.borderTopLeftRadius;
  if (
    !first.includes("%") &&
    !first.includes(" ") &&
    first === style.borderTopRightRadius &&
    first === style.borderBottomRightRadius &&
    first === style.borderBottomLeftRadius
  ) {
    return Math.min(Number.parseFloat(first) || 0, width / 2, height / 2);
  }
  return SNAPSHOT_CORNERS.map((corner: TCornerName): IPosition => {
    const [rx = "0", ry = rx]: Array<string> =
      style[`border${corner}Radius`].split(" ");
    return {
      x: Math.max(0, lengthOf(rx, width)),
      y: Math.max(0, lengthOf(ry, height)),
    };
  });
}

function isRounded(radius: TRadius): boolean {
  return typeof radius === "number"
    ? radius > 0
    : radius.some((corner: IPosition): boolean => corner.x > 0 && corner.y > 0);
}

function insetRadius(radius: TRadius, by: number): TRadius {
  return typeof radius === "number"
    ? Math.max(0, radius - by)
    : radius.map((corner: IPosition): IPosition => ({
        x: Math.max(0, corner.x - by),
        y: Math.max(0, corner.y - by),
      }));
}

export { insetRadius, isRounded, radiusOf };
