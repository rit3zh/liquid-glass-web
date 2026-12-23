import { MenuRenderer } from "../../menu/renderer";
import type { ITabRenderers } from "../interface";
import { TabRenderer } from "../renderer";

const sharedRenderers: WeakMap<
  WebGL2RenderingContext,
  Map<number, ITabRenderers>
> = new WeakMap<WebGL2RenderingContext, Map<number, ITabRenderers>>();

function renderersFor(
  gl: WebGL2RenderingContext,
  density: number,
): ITabRenderers {
  let byDensity: Map<number, ITabRenderers> | undefined =
    sharedRenderers.get(gl);
  if (!byDensity) {
    byDensity = new Map();
    sharedRenderers.set(gl, byDensity);
  }
  let entry: ITabRenderers | undefined = byDensity.get(density);
  if (!entry) {
    entry = {
      menu: new MenuRenderer(gl, density),
      tabs: new TabRenderer(gl, density),
    };
    byDensity.set(density, entry);
  }
  return entry;
}

function forgetRenderers(gl: WebGL2RenderingContext) {
  sharedRenderers.delete(gl);
}

export { forgetRenderers, renderersFor };
