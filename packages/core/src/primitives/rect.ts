class RectF {
  left: number = 0;
  top: number = 0;
  right: number = 0;
  bottom: number = 0;

  constructor(
    left: number = 0,
    top: number = 0,
    right: number = 0,
    bottom: number = 0,
  ) {
    this.set(left, top, right, bottom);
  }

  set(left: number, top: number, right: number, bottom: number): this {
    this.left = left;
    this.top = top;
    this.right = right;
    this.bottom = bottom;
    return this;
  }

  copy(other: RectF): this {
    return this.set(other.left, other.top, other.right, other.bottom);
  }

  get width(): number {
    return this.right - this.left;
  }

  get height(): number {
    return this.bottom - this.top;
  }

  get centerX(): number {
    return (this.left + this.right) / 2;
  }

  get centerY(): number {
    return (this.top + this.bottom) / 2;
  }

  get isEmpty(): boolean {
    return this.left >= this.right || this.top >= this.bottom;
  }

  union(other: RectF): this {
    return this.set(
      Math.min(this.left, other.left),
      Math.min(this.top, other.top),
      Math.max(this.right, other.right),
      Math.max(this.bottom, other.bottom),
    );
  }

  inset(dx: number, dy: number): this {
    return this.set(
      this.left + dx,
      this.top + dy,
      this.right - dx,
      this.bottom - dy,
    );
  }

  contains(x: number, y: number): boolean {
    return x >= this.left && x < this.right && y >= this.top && y < this.bottom;
  }

  equals(other: RectF): boolean {
    return (
      this.left === other.left &&
      this.top === other.top &&
      this.right === other.right &&
      this.bottom === other.bottom
    );
  }

  guarded(bounds: RectF, guard: number, limits: RectF): this {
    return this.set(
      Math.max(Math.floor(bounds.left - guard), limits.left),
      Math.max(Math.floor(bounds.top - guard), limits.top),
      Math.min(Math.ceil(bounds.right + guard), limits.right),
      Math.min(Math.ceil(bounds.bottom + guard), limits.bottom),
    );
  }
}

export { RectF };
