import {
  MENU_FIELD_CORNER_ADJUSTMENT,
  MENU_FIELD_CORNER_EXPANSION,
} from "../constants/menu-field.const";
import type { RectF } from "../primitives/rect";
import { clamp01 } from "../utils/math.util";

class RoundedField {
  private centerX: number = 0;
  private centerY: number = 0;
  private inverseAxisX: number = 1;
  private inverseAxisY: number = 1;
  private halfWidth: number = 0;
  private halfHeight: number = 0;
  private radius: number = 0;
  private expandedRadius: number = 0;
  private curvatureX: number = 0;
  private curvatureY: number = 0;
  private baseRadius: number = 0;
  private circular: boolean = false;
  gradientX: number = 0;
  gradientY: number = 0;

  set(bounds: RectF, radiusXIn: number, radiusYIn: number) {
    this.centerX = bounds.centerX;
    this.centerY = bounds.centerY;
    const rx: number = Math.max(radiusXIn, 0.01);
    const ry: number = Math.max(radiusYIn, 0.01);
    this.radius = Math.min(rx, ry);
    this.inverseAxisX = this.radius / rx;
    this.inverseAxisY = this.radius / ry;
    this.halfWidth = (bounds.width / 2) * this.inverseAxisX;
    this.halfHeight = (bounds.height / 2) * this.inverseAxisY;
    this.expandedRadius = this.radius * MENU_FIELD_CORNER_EXPANSION;
    this.curvatureX = clamp01(
      2.8915570351735034 -
        (1.4457785175867517 * (this.halfWidth * 2)) / this.expandedRadius,
    );
    this.curvatureY = clamp01(
      2.8915570351735034 -
        (1.4457785175867517 * (this.halfHeight * 2)) / this.expandedRadius,
    );
    this.baseRadius =
      this.radius *
      (MENU_FIELD_CORNER_EXPANSION -
        MENU_FIELD_CORNER_ADJUSTMENT *
          Math.max(this.curvatureX, this.curvatureY));
    this.circular = this.curvatureX === 1 && this.curvatureY === 1;
  }

  distance(x: number, y: number): number {
    const qx: number =
      Math.abs((x - this.centerX) * this.inverseAxisX) - this.halfWidth;
    const qy: number =
      Math.abs((y - this.centerY) * this.inverseAxisY) - this.halfHeight;
    const circularX: number = qx + this.baseRadius;
    const circularY: number = qy + this.baseRadius;
    const interior: number = Math.min(Math.max(circularX, circularY), 0);
    if (this.circular) {
      const dx: number = Math.max(circularX, 0);
      const dy: number = Math.max(circularY, 0);
      return interior + Math.sqrt(dx * dx + dy * dy) - this.radius;
    }
    const e: number = this.expandedRadius;
    const ux: number = (qx + e) / e;
    const uy: number = (qy + e) / e;
    const zx: number = Math.max(ux, 0);
    const zy: number = Math.max(uy, 0);
    const maximum: number = Math.max(zx, zy);
    const t: number = maximum > 0 ? Math.min(zx, zy) / maximum : 0;
    const length: number = Math.sqrt(zx * zx + zy * zy);
    const polynomial: number =
      ((((-0.9260540008544922 * t + 3.1560099124908447) * t -
        3.6412200927734375) *
        t +
        1.268030047416687) *
        t +
        0.2685309946537018) *
      t *
      t;
    const continuous: number =
      length + 1 - 1 / (1 - polynomial * Math.min(length, 1));
    const ax: number = Math.max(
      MENU_FIELD_CORNER_EXPANSION * ux - MENU_FIELD_CORNER_ADJUSTMENT,
      0,
    );
    const ay: number = Math.max(
      MENU_FIELD_CORNER_EXPANSION * uy - MENU_FIELD_CORNER_ADJUSTMENT,
      0,
    );
    const correction: number =
      0.3458344340324402 -
      continuous +
      0.6541655659675598 * Math.sqrt(ax * ax + ay * ay);
    const weight: number = clamp01((zx < zy ? 1 : -1) * (t - 1) + 0.5);
    const corner: number =
      continuous -
      1 +
      correction *
        (this.curvatureX + (this.curvatureY - this.curvatureX) * weight);
    return interior + e * corner;
  }

  gradient(x: number, y: number) {
    const localX: number = (x - this.centerX) * this.inverseAxisX;
    const localY: number = (y - this.centerY) * this.inverseAxisY;
    const qx: number = Math.abs(localX) - this.halfWidth + this.baseRadius;
    const qy: number = Math.abs(localY) - this.halfHeight + this.baseRadius;
    let nx: number = Math.max(qx, 0);
    let ny: number = Math.max(qy, 0);
    const cornerLength: number = Math.sqrt(nx * nx + ny * ny);
    if (cornerLength > 0.000001) {
      nx /= cornerLength;
      ny /= cornerLength;
    } else if (qx > qy) {
      nx = 1;
      ny = 0;
    } else {
      nx = 0;
      ny = 1;
    }
    if (localX < 0) {
      nx = -nx;
    }
    if (localY < 0) {
      ny = -ny;
    }
    let ovalX: number = localX;
    let ovalY: number =
      (localY * this.halfWidth) / Math.max(this.halfHeight, 0.000001);
    const ovalLength: number = Math.sqrt(ovalX * ovalX + ovalY * ovalY);
    if (ovalLength > 0.000001) {
      ovalX /= ovalLength;
      ovalY /= ovalLength;
    } else {
      ovalX = nx;
      ovalY = ny;
    }
    nx += ovalX;
    ny += ovalY;
    const length: number = Math.sqrt(nx * nx + ny * ny);
    if (length <= 0.000001) {
      this.gradientX = 0;
      this.gradientY = 0;
      return;
    }
    this.gradientX = (nx / length) * this.inverseAxisX;
    this.gradientY = (ny / length) * this.inverseAxisY;
  }
}

export { RoundedField };
