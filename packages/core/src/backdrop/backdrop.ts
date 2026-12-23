import type { IRect } from "../interface";
import type { IBackdropImage } from "./interface";

abstract class Backdrop {
  readonly root: HTMLElement;
  version: number = 0;
  failed: boolean = false;
  protected readonly wake: () => void;
  protected readonly stop: AbortController = new AbortController();

  constructor(root: HTMLElement, wake: () => void) {
    this.root = root;
    this.wake = wake;
  }

  abstract poll(): void;
  abstract image(): IBackdropImage | null;
  abstract box(): IRect | null;
  abstract get live(): boolean;

  invalidate() {
    this.dirty();
  }

  protected dirty() {
    this.version++;
    this.wake();
  }

  destroy() {
    this.stop.abort();
  }
}

export { Backdrop };
