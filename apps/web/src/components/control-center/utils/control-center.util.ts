import type { IControlLayers } from "../interface";

function parseLayers(svg: string): IControlLayers {
  const [, width = "0", height = "0"] =
    /viewBox="0 0 (\S+) ([^"]+)"/.exec(svg) ?? [];
  const layers = [...svg.matchAll(/<path( data-eraser="")? d="([^"]+)"/g)].map(
    ([, eraser, d = ""]) => ({ eraser: eraser !== undefined, d }),
  );
  return {
    width: Number(width),
    height: Number(height),
    drawn: layers.flatMap(({ eraser, d }) => (eraser ? [] : [d])),
    eraser: layers.find(({ eraser }) => eraser)?.d,
  };
}

function splitContours(d: string) {
  return d.match(/M[^Z]*Z/g) ?? [];
}

function diagonal(d: string, reach: number) {
  const points = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)];
  const xs = points.map(([, x]) => Number(x));
  const ys = points.map(([, , y]) => Number(y));
  const start = Math.min(...xs) - reach;
  const end = Math.max(...xs) + reach;
  return `M${start} ${Math.min(...ys) - reach}L${end} ${Math.max(...ys) + reach}`;
}

function bar(x: number, height: number, floor: number) {
  const width = 27;
  const radius = 6.2;
  const top = floor - height;
  return `M${x + radius} ${top}h${width - radius * 2}a${radius} ${radius} 0 0 1 ${radius} ${radius}v${height - radius * 2}a${radius} ${radius} 0 0 1 ${-radius} ${radius}h${radius * 2 - width}a${radius} ${radius} 0 0 1 ${-radius} ${-radius}v${radius * 2 - height}a${radius} ${radius} 0 0 1 ${radius} ${-radius}Z`;
}

function toggleControl(active: ReadonlySet<string>, id: string) {
  const next = new Set<string>(active);
  if (!next.delete(id)) {
    next.add(id);
  }
  return next;
}

export { bar, diagonal, parseLayers, splitContours, toggleControl };
