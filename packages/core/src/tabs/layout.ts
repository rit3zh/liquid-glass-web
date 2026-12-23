import { TAB_BAR_GEOMETRY } from "../constants/tab-bar.const";
import { clamp } from "../utils/math.util";
import type { ITabBarGeometry } from "./interface";
import { tabWidth } from "./utils/bar.util";

class TabLayout {
  width: number = 0;
  height: number = 0;
  count: number = 0;
  tab: number = 0;
  step: number = 0;
  geometry: ITabBarGeometry = TAB_BAR_GEOMETRY;

  update(
    width: number,
    height: number,
    count: number,
    geometry: ITabBarGeometry,
  ): boolean {
    if (
      width === this.width &&
      height === this.height &&
      count === this.count &&
      geometry === this.geometry
    ) {
      return false;
    }
    this.width = width;
    this.height = height;
    this.count = count;
    this.geometry = geometry;
    const inset: number = geometry.inset;
    if (geometry.equal) {
      this.step = width / Math.max(count, 1);
      this.tab = Math.max(this.step - 2 * inset, 1);
    } else {
      this.tab = tabWidth(width, count, inset);
      this.step = count > 1 ? (width - 2 * inset - this.tab) / (count - 1) : 0;
    }
    return true;
  }

  center(index: number): number {
    if (this.geometry.equal) {
      return (index + 0.5) * this.step;
    }
    return this.geometry.inset + this.tab / 2 + index * this.step;
  }

  indexAt(x: number): number {
    if (this.count <= 1) {
      return 0;
    }
    return clamp(
      Math.round((x - this.center(0)) / this.step),
      0,
      this.count - 1,
    );
  }

  get lensHeight(): number {
    return this.height - 2 * this.geometry.inset;
  }
}

export { TabLayout };
