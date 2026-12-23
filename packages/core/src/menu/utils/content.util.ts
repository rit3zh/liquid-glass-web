import type { IMenuRowItem } from "../interface";

function hasIcon(entry: IMenuRowItem): boolean {
  return (
    entry.icon !== undefined ||
    entry.iconPath !== undefined ||
    entry.iconSlot !== undefined
  );
}

function setTracking(ctx: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing = `${px}px`;
  }
}

function ellipsize(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
): string {
  if (ctx.measureText(text).width <= width) {
    return text;
  }
  let low: number = 0;
  let high: number = text.length;
  while (low < high) {
    const mid: number = Math.ceil((low + high) / 2);
    if (ctx.measureText(`${text.slice(0, mid).trimEnd()}…`).width <= width) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return `${text.slice(0, low).trimEnd()}…`;
}

export { ellipsize, hasIcon, setTracking };
