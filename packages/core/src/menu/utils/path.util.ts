function roundRect(
  path: Path2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  path.moveTo(x + r, y);
  path.roundRect(x, y, w, h, r);
}

function circle(path: Path2D, x: number, y: number, r: number) {
  path.moveTo(x + r, y);
  path.arc(x, y, r, 0, Math.PI * 2);
}

export { circle, roundRect };
