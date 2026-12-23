import { RectF } from "../primitives/rect";
import type { IMenuRowItem } from "./interface";

class MenuRow {
  readonly rect: RectF = new RectF();
  title: string = "";
  subtitle: string | null = null;

  constructor(
    readonly item: IMenuRowItem,
    readonly index: number,
  ) {}

  get isSeparator(): boolean {
    return this.item.separator === true;
  }

  get isHeading(): boolean {
    return this.item.heading === true;
  }

  get selectable(): boolean {
    const i: IMenuRowItem = this.item;
    return !i.separator && !i.heading && !i.disabled;
  }
}

export { MenuRow };
