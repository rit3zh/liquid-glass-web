import {
  SNAPSHOT_ANGLE_PATTERN,
  SNAPSHOT_COLOR_SPACE_PATTERN,
  SNAPSHOT_CURRENT_COLOR_PATTERN,
  SNAPSHOT_EXTENT_PATTERN,
  SNAPSHOT_GRADIENT_PATTERN,
  SNAPSHOT_PARSE_LIMIT,
  SNAPSHOT_SHAPE_PATTERN,
  SNAPSHOT_SIDE_ANGLES,
  SNAPSHOT_SIZE_PATTERN,
  SNAPSHOT_STOP_PATTERN,
  SNAPSHOT_URL_PATTERN,
} from "../../constants/snapshot.const";
import type {
  IGradientStop,
  ILinearDirection,
  ILinearGradient,
  IRadialGradient,
  TBackgroundImage,
} from "../interface";
import { splitTop } from "./css.util";

const parsedImages: Map<string, Array<TBackgroundImage | null>> = new Map<
  string,
  Array<TBackgroundImage | null>
>();

function parseStop(text: string, currentColor: string): Array<IGradientStop> {
  const tokens: Array<string> = splitTop(text, " ");
  const last: number = tokens.findLastIndex(
    (token: string): boolean => !SNAPSHOT_STOP_PATTERN.test(token),
  );
  if (last < 0) {
    return [];
  }
  const color: string = tokens
    .slice(0, last + 1)
    .join(" ")
    .replaceAll(new RegExp(SNAPSHOT_CURRENT_COLOR_PATTERN, "gi"), currentColor);
  const positions: Array<string> = tokens.slice(last + 1);
  if (positions.length === 0) {
    return [{ color, at: null, px: false }];
  }
  return positions.map((position: string): IGradientStop => ({
    color,
    at: Number.parseFloat(position),
    px: position.endsWith("px"),
  }));
}

function parseStops(
  args: Array<string>,
  currentColor: string,
): Array<IGradientStop> | null {
  const stops: Array<IGradientStop> = args.flatMap(
    (arg: string): Array<IGradientStop> => parseStop(arg, currentColor),
  );
  return stops.length > 1 ? stops : null;
}

function angleOf(head: string): number {
  const value: number = Number.parseFloat(head);
  if (head.endsWith("turn")) {
    return value * Math.PI * 2;
  }
  if (head.endsWith("grad")) {
    return (value * Math.PI) / 200;
  }
  return head.endsWith("rad") ? value : (value * Math.PI) / 180;
}

function sideOf(head: string, first: string, second: string): string {
  if (head.includes(first)) {
    return first.slice(0, 1);
  }
  return head.includes(second) ? second.slice(0, 1) : "";
}

function directionOf(head: string): ILinearDirection {
  if (/^to\s/.test(head)) {
    const vertical: string = sideOf(head, "top", "bottom");
    const horizontal: string = sideOf(head, "left", "right");
    return vertical && horizontal
      ? { angle: Math.PI, corner: vertical + horizontal, given: true }
      : {
          angle: SNAPSHOT_SIDE_ANGLES[vertical || horizontal] ?? Math.PI,
          corner: "",
          given: true,
        };
  }
  return SNAPSHOT_ANGLE_PATTERN.test(head)
    ? { angle: angleOf(head), corner: "", given: true }
    : { angle: Math.PI, corner: "", given: false };
}

function parseLinear(
  args: Array<string>,
  head: string,
  repeating: boolean,
  currentColor: string,
): ILinearGradient | null {
  const { angle, corner, given }: ILinearDirection = directionOf(head);
  const skipsFirst: boolean = given || (head === "" && (args[0] ?? "") !== "");
  const stops: Array<IGradientStop> | null = parseStops(
    skipsFirst ? args.slice(1) : args,
    currentColor,
  );
  return stops && { kind: "linear", repeating, stops, angle, corner };
}

function parseRadial(
  args: Array<string>,
  head: string,
  repeating: boolean,
  currentColor: string,
): IRadialGradient | null {
  const shaped: boolean =
    (head === "" && (args[0] ?? "") !== "") ||
    SNAPSHOT_SHAPE_PATTERN.test(head);
  const [shape = "", at = "center"]: Array<string> = shaped
    ? head.split(/\s*\bat\s+/)
    : [];
  const size: Array<string> = shape.match(SNAPSHOT_SIZE_PATTERN) ?? [];
  const stops: Array<IGradientStop> | null = parseStops(
    shaped ? args.slice(1) : args,
    currentColor,
  );
  return (
    stops && {
      kind: "radial",
      repeating,
      stops,
      circle: shape.includes("circle") || size.length === 1,
      extent: SNAPSHOT_EXTENT_PATTERN.exec(shape)?.[0] ?? "farthest-corner",
      size,
      at,
    }
  );
}

function parseImage(
  text: string,
  currentColor: string,
): TBackgroundImage | null {
  const url: RegExpExecArray | null = SNAPSHOT_URL_PATTERN.exec(text);
  if (url) {
    return { kind: "url", src: url[2] };
  }
  const gradient: RegExpExecArray | null = SNAPSHOT_GRADIENT_PATTERN.exec(text);
  if (!gradient) {
    return null;
  }
  const repeating: boolean = Boolean(gradient[1]);
  const args: Array<string> = splitTop(gradient[3], ",");
  const head: string = (args[0] ?? "")
    .replace(SNAPSHOT_COLOR_SPACE_PATTERN, "")
    .trim();
  return gradient[2] === "linear"
    ? parseLinear(args, head, repeating, currentColor)
    : parseRadial(args, head, repeating, currentColor);
}

function imagesOf(style: CSSStyleDeclaration): Array<TBackgroundImage | null> {
  const value: string = style.backgroundImage;
  const color: string = style.color;
  const key: string = SNAPSHOT_CURRENT_COLOR_PATTERN.test(value)
    ? `${value}|${color}`
    : value;
  const known: Array<TBackgroundImage | null> | undefined =
    parsedImages.get(key);
  if (known) {
    return known;
  }
  if (parsedImages.size > SNAPSHOT_PARSE_LIMIT) {
    parsedImages.clear();
  }
  const images: Array<TBackgroundImage | null> = splitTop(value, ",").map(
    (image: string): TBackgroundImage | null => parseImage(image, color),
  );
  parsedImages.set(key, images);
  return images;
}

export { imagesOf, parseImage };
