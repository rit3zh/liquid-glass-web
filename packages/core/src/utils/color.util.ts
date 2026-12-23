import type { TRgba } from "../interface";

let probe: CanvasRenderingContext2D | null | undefined;

function parseRgba(color: string | undefined): TRgba | null {
  if (!color || typeof document === "undefined") {
    return null;
  }
  probe ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!probe) {
    return null;
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  probe.globalCompositeOperation = "copy";
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0]: ImageDataArray = probe.getImageData(
    0,
    0,
    1,
    1,
  ).data;
  return [r / 255, g / 255, b / 255, a / 255];
}

function premultiply(c: TRgba): TRgba {
  return [c[0] * c[3], c[1] * c[3], c[2] * c[3], c[3]];
}

function cssRgba([r, g, b, a]: TRgba): string {
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function mixRgba(a: TRgba, b: TRgba, t: number): TRgba {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
  ];
}

export { cssRgba, mixRgba, parseRgba, premultiply };
