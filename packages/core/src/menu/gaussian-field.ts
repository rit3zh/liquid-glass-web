import { MENU_FIELD_MAXIMUM_CELLS } from "../constants/menu-field.const";
import type { RectF } from "../primitives/rect";
import { clamp01 } from "../utils/math.util";
import { RoundedField } from "./rounded-field";

class GaussianField {
  originX: number = 0;
  originY = 0;
  step = 1;
  width = 0;
  height = 0;
  rgba: Float32Array<ArrayBuffer> = new Float32Array(0);
  generation = 0;

  private raw: Float32Array<ArrayBuffer> = new Float32Array(0);
  private horizontal: Float32Array<ArrayBuffer> = new Float32Array(0);
  private readonly weights: Float32Array<ArrayBuffer> = new Float32Array(17);
  private readonly incoming: RoundedField = new RoundedField();
  private readonly outgoing: RoundedField = new RoundedField();
  private hasOutgoing: boolean = false;
  private blend = 0;

  constructor(private readonly minimumStep: number) {}

  update(
    incomingRect: RectF,
    radiusX: number,
    radiusY: number,
    outgoingRect: RectF | null,
    outgoingRadius: number,
    smoothing: number,
    lockedStep: number = 0,
  ): boolean {
    const sigma = Math.max(smoothing, 0);
    if (sigma <= 0.000001) {
      return false;
    }
    let left = incomingRect.left;
    let top = incomingRect.top;
    let right = incomingRect.right;
    let bottom = incomingRect.bottom;
    if (outgoingRect) {
      left = Math.min(left, outgoingRect.left);
      top = Math.min(top, outgoingRect.top);
      right = Math.max(right, outgoingRect.right);
      bottom = Math.max(bottom, outgoingRect.bottom);
    }
    const grow = outgoingRect
      ? (sigma * 0.25 * Math.max(radiusX, radiusY)) /
        Math.max(Math.min(radiusX, radiusY), 0.01)
      : 0;
    left -= grow;
    top -= grow;
    right += grow;
    bottom += grow;
    this.step =
      lockedStep > 0
        ? Math.max(lockedStep, this.minimumStep)
        : Math.max(
            Math.max(this.minimumStep, sigma / 4),
            Math.max(right - left, bottom - top) / MENU_FIELD_MAXIMUM_CELLS,
          );
    const step = this.step;
    const localSigma = sigma / step;
    const weights: Float32Array<ArrayBuffer> = this.weights;
    const maximumRadius = Math.min(
      Math.ceil(localSigma * 4),
      weights.length - 1,
    );
    let sum = 0;
    for (let i = 0; i <= maximumRadius; i++) {
      const value = Math.exp((-i * i) / (2 * localSigma * localSigma));
      weights[i] = value;
      sum += i === 0 ? value : value * 2;
    }
    for (let i = 0; i <= maximumRadius; i++) {
      weights[i] = (weights[i] ?? 0) / sum;
    }
    let radius = maximumRadius;
    while (radius > 0 && (weights[radius] ?? 0) < 0.002) {
      radius--;
    }
    if (radius === 0) {
      return false;
    }
    sum = weights[0] ?? 0;
    for (let i = 1; i <= radius; i++) {
      sum += (weights[i] ?? 0) * 2;
    }
    for (let i = 0; i <= radius; i++) {
      weights[i] = (weights[i] ?? 0) / sum;
    }

    this.incoming.set(incomingRect, radiusX, radiusY);
    this.hasOutgoing = outgoingRect !== null;
    if (outgoingRect) {
      this.outgoing.set(outgoingRect, outgoingRadius, outgoingRadius);
    }
    this.blend = sigma;
    this.originX = Math.floor(left / step) * step - step;
    this.originY = Math.floor(top / step) * step - step;
    const width = Math.max(2, Math.ceil((right - this.originX) / step) + 2);
    const height = Math.max(2, Math.ceil((bottom - this.originY) / step) + 2);
    this.width = width;
    this.height = height;
    const paddedWidth = width + radius * 2;
    const paddedHeight = height + radius * 2;
    if (this.rgba.length < width * height * 4) {
      this.rgba = new Float32Array(width * height * 4 + 4096);
    }
    if (this.raw.length < paddedWidth * paddedHeight * 3) {
      this.raw = new Float32Array(paddedWidth * paddedHeight * 3 + 4096);
    }
    if (this.horizontal.length < width * paddedHeight * 3) {
      this.horizontal = new Float32Array(width * paddedHeight * 3 + 4096);
    }
    const { raw, horizontal, rgba } = this;

    for (let row = 0; row < paddedHeight; row++) {
      const y = this.originY + (row - radius) * step;
      for (let column = 0; column < paddedWidth; column++) {
        this.sample(
          this.originX + (column - radius) * step,
          y,
          (row * paddedWidth + column) * 3,
        );
      }
    }
    for (let row = 0; row < paddedHeight; row++) {
      for (let column = 0; column < width; column++) {
        const center = (row * paddedWidth + column + radius) * 3;
        const w0 = weights[0] ?? 0;
        let distance = (raw[center] ?? 0) * w0;
        let nx = (raw[center + 1] ?? 0) * w0;
        let ny = (raw[center + 2] ?? 0) * w0;
        for (let offset = 1; offset <= radius; offset++) {
          const a = center - offset * 3;
          const b = center + offset * 3;
          const weight = weights[offset] ?? 0;
          distance += ((raw[a] ?? 0) + (raw[b] ?? 0)) * weight;
          nx += ((raw[a + 1] ?? 0) + (raw[b + 1] ?? 0)) * weight;
          ny += ((raw[a + 2] ?? 0) + (raw[b + 2] ?? 0)) * weight;
        }
        const output = (row * width + column) * 3;
        horizontal[output] = distance;
        horizontal[output + 1] = nx;
        horizontal[output + 2] = ny;
      }
    }
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        const center = ((row + radius) * width + column) * 3;
        const w0 = weights[0] ?? 0;
        let distance = (horizontal[center] ?? 0) * w0;
        let nx = (horizontal[center + 1] ?? 0) * w0;
        let ny = (horizontal[center + 2] ?? 0) * w0;
        for (let offset = 1; offset <= radius; offset++) {
          const a = center - offset * width * 3;
          const b = center + offset * width * 3;
          const weight = weights[offset] ?? 0;
          distance += ((horizontal[a] ?? 0) + (horizontal[b] ?? 0)) * weight;
          nx += ((horizontal[a + 1] ?? 0) + (horizontal[b + 1] ?? 0)) * weight;
          ny += ((horizontal[a + 2] ?? 0) + (horizontal[b + 2] ?? 0)) * weight;
        }
        const length = Math.sqrt(nx * nx + ny * ny);
        const output = (row * width + column) * 4;
        rgba[output] = distance;
        rgba[output + 1] = length > 0.000001 ? nx / length : 0;
        rgba[output + 2] = length > 0.000001 ? ny / length : 0;
        rgba[output + 3] = 1;
      }
    }
    this.generation++;
    return true;
  }

  private sample(x: number, y: number, index: number) {
    const { raw, incoming, outgoing } = this;
    const a = incoming.distance(x, y);
    incoming.gradient(x, y);
    const ax = incoming.gradientX;
    const ay = incoming.gradientY;
    if (!this.hasOutgoing) {
      raw[index] = a;
      raw[index + 1] = ax;
      raw[index + 2] = ay;
      return;
    }
    const b = outgoing.distance(x, y);
    outgoing.gradient(x, y);
    const bx = outgoing.gradientX;
    const by = outgoing.gradientY;
    if (Math.abs(a - b) >= this.blend) {
      const first: boolean = a <= b;
      raw[index] = Math.min(a, b);
      raw[index + 1] = first ? ax : bx;
      raw[index + 2] = first ? ay : by;
      return;
    }
    const alignment = ax * bx + ay * by;
    const radius = this.blend * clamp01(0.5 - 0.5 * alignment);
    const weight =
      radius <= 0.000001
        ? a <= b
          ? 0
          : 1
        : clamp01(0.5 + (0.5 * (a - b)) / radius);
    raw[index] = a + (b - a) * weight - radius * weight * (1 - weight);
    raw[index + 1] = ax + (bx - ax) * weight;
    raw[index + 2] = ay + (by - ay) * weight;
  }
}

export { GaussianField };
