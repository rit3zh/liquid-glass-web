import { SNAPSHOT_REPEAT_LIMIT } from "../../constants/snapshot.const";
import type {
  IGradientStop,
  ILinearGradient,
  IRadialGradient,
  IRamp,
  TGradient,
  TRampStop,
} from "../interface";
import { clearOf, isVisibleColor, lengthOf, placeOf } from "./css.util";

function stopPositions(
  stops: Array<IGradientStop>,
  length: number,
): Array<number> {
  const given: Array<number | null> = stops.map(
    (stop: IGradientStop): number | null => {
      if (stop.at === null) {
        return null;
      }
      return stop.px ? stop.at / Math.max(length, 1e-6) : stop.at / 100;
    },
  );
  given[0] ??= 0;
  given[given.length - 1] ??= 1;
  const placed: Array<number> = [];
  for (const [index, position] of given.entries()) {
    const previous: number = placed[index - 1] ?? -Infinity;
    if (position !== null) {
      placed.push(Math.max(position, previous));
      continue;
    }
    const start: number = given.findLastIndex(
      (value: number | null, at: number): boolean =>
        at < index && value !== null,
    );
    const next: number = given.findIndex(
      (value: number | null, at: number): boolean =>
        at > index && value !== null,
    );
    const low: number = placed[start];
    const high: number = Math.max(given[next] ?? 1, low);
    placed.push(
      Math.max(
        low + ((high - low) * (index - start)) / (next - start),
        previous,
      ),
    );
  }
  return placed;
}

function stopColors(stops: Array<IGradientStop>, index: number): Array<string> {
  const { color }: IGradientStop = stops[index];
  if (isVisibleColor(color)) {
    return [color];
  }
  const neighbours: Array<IGradientStop | undefined> = [
    stops[index - 1],
    stops[index + 1],
  ];
  const colors: Array<string> = neighbours.flatMap(
    (stop: IGradientStop | undefined): Array<string> =>
      stop && isVisibleColor(stop.color) ? [clearOf(stop.color)] : [],
  );
  return colors.length > 0 ? colors : [color];
}

function rampOf(
  stops: Array<IGradientStop>,
  length: number,
  repeating: boolean,
  reach: number = 1,
): IRamp | null {
  const positions: Array<number> = stopPositions(stops, length);
  let list: Array<TRampStop> = stops.flatMap(
    (_: IGradientStop, index: number): Array<TRampStop> =>
      stopColors(stops, index).map((color: string): TRampStop => [
        positions[index],
        color,
      ]),
  );
  let from: number = list[0][0];
  let to: number = (list.at(-1) ?? list[0])[0];
  const period: number = to - from;
  if (repeating && period > 1e-4) {
    const first: number = Math.floor(-from / period);
    const count: number = Math.ceil((reach - from) / period) - first;
    if (count > SNAPSHOT_REPEAT_LIMIT) {
      return null;
    }
    const once: Array<TRampStop> = list;
    list = Array.from(
      { length: Math.max(count, 0) },
      (_: unknown, turn: number) => first + turn,
    ).flatMap((turn: number): Array<TRampStop> =>
      once.map(([position, color]: TRampStop): TRampStop => [
        position + turn * period,
        color,
      ]),
    );
    from += first * period;
    to = from + count * period;
  }
  const span: number = Math.max(to - from, 0.02 / Math.max(length, 1e-6));
  return {
    from,
    to: from + span,
    stops: list.map(([position, color]: TRampStop): TRampStop => [
      Math.min(1, Math.max(0, (position - from) / span)),
      color,
    ]),
  };
}

function cornerAngle(corner: string, width: number, height: number): number {
  const base: number = Math.atan2(height, width);
  switch (corner) {
    case "br":
      return Math.PI - base;
    case "bl":
      return Math.PI + base;
    case "tl":
      return -base;
    default:
      return base;
  }
}

function fillLinear(
  ctx: CanvasRenderingContext2D,
  gradient: ILinearGradient,
  width: number,
  height: number,
) {
  const angle: number = gradient.corner
    ? cornerAngle(gradient.corner, width, height)
    : gradient.angle;
  const sin: number = Math.sin(angle);
  const cos: number = Math.cos(angle);
  const length: number = Math.abs(width * sin) + Math.abs(height * cos);
  const ramp: IRamp | null = rampOf(gradient.stops, length, gradient.repeating);
  if (!ramp) {
    return;
  }
  const fill: CanvasGradient = ctx.createLinearGradient(
    width / 2 + sin * length * (ramp.from - 0.5),
    height / 2 - cos * length * (ramp.from - 0.5),
    width / 2 + sin * length * (ramp.to - 0.5),
    height / 2 - cos * length * (ramp.to - 0.5),
  );
  for (const [position, color] of ramp.stops) {
    fill.addColorStop(position, color);
  }
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, width, height);
}

function radialReach(
  { circle, extent, size }: IRadialGradient,
  dx: [number, number],
  dy: [number, number],
  width: number,
  height: number,
): [number, number] {
  if (size.length > 0) {
    const across: number = lengthOf(size[0], width);
    return [across, size[1] ? lengthOf(size[1], height) : across];
  }
  const pick: (...values: Array<number>) => number = extent.startsWith(
    "closest",
  )
    ? Math.min
    : Math.max;
  const rx: number = pick(...dx);
  const ry: number = pick(...dy);
  const toCorner: boolean = extent.endsWith("corner");
  if (circle) {
    const radius: number = toCorner ? Math.hypot(rx, ry) : pick(rx, ry);
    return [radius, radius];
  }
  return toCorner ? [rx * Math.SQRT2, ry * Math.SQRT2] : [rx, ry];
}

function fillRadial(
  ctx: CanvasRenderingContext2D,
  gradient: IRadialGradient,
  width: number,
  height: number,
) {
  const [cx, cy]: [number, number] = placeOf(gradient.at, width, height);
  const dx: [number, number] = [Math.abs(cx), Math.abs(width - cx)];
  const dy: [number, number] = [Math.abs(cy), Math.abs(height - cy)];
  const [rx, ry]: [number, number] = radialReach(
    gradient,
    dx,
    dy,
    width,
    height,
  );
  if (rx < 0.01 || ry < 0.01) {
    return;
  }
  const reach: number = Math.hypot(Math.max(...dx) / rx, Math.max(...dy) / ry);
  const ramp: IRamp | null = rampOf(
    gradient.stops,
    rx,
    gradient.repeating,
    reach,
  );
  if (!ramp) {
    return;
  }
  const inner: number = Math.max(0, rx * ramp.from);
  const outer: number = Math.max(rx * ramp.to, inner + 1e-3);
  const fill: CanvasGradient = ctx.createRadialGradient(
    0,
    0,
    inner,
    0,
    0,
    outer,
  );
  for (const [position, color] of ramp.stops) {
    fill.addColorStop(position, color);
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = fill;
  ctx.fillRect(-cx, (-cy * rx) / ry, width, (height * rx) / ry);
  ctx.restore();
}

function fillGradient(
  ctx: CanvasRenderingContext2D,
  gradient: TGradient,
  width: number,
  height: number,
) {
  if (gradient.kind === "linear") {
    fillLinear(ctx, gradient, width, height);
  } else {
    fillRadial(ctx, gradient, width, height);
  }
}

export { fillGradient };
