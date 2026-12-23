function readRadius(
  style: CSSStyleDeclaration,
  width: number,
  height: number,
): number {
  const value: string = style.borderTopLeftRadius.split(" ")[0] ?? "0";
  const n: number = Number.parseFloat(value) || 0;
  const r: number = value.endsWith("%")
    ? (Math.min(width, height) * n) / 100
    : n;
  return Math.min(r, width / 2, height / 2);
}

export { readRadius };
