import {
  SNAPSHOT_CALC_PATTERN,
  SNAPSHOT_CLEAR_LEGACY_PATTERN,
  SNAPSHOT_CLEAR_MODERN_PATTERN,
  SNAPSHOT_COLOR_PATTERN,
  SNAPSHOT_NUMBER_PATTERN,
  SNAPSHOT_RGB_PATTERN,
} from "../../constants/snapshot.const";

function isVisibleColor(color: string): boolean {
  return (
    color !== "" &&
    color !== "transparent" &&
    !SNAPSHOT_CLEAR_LEGACY_PATTERN.test(color) &&
    !SNAPSHOT_CLEAR_MODERN_PATTERN.test(color)
  );
}

function clearOf(color: string): string {
  const legacy: RegExpExecArray | null = SNAPSHOT_RGB_PATTERN.exec(color);
  if (legacy) {
    return `rgba(${legacy[1]}, ${legacy[2]}, ${legacy[3]}, 0)`;
  }
  const modern: RegExpExecArray | null = SNAPSHOT_COLOR_PATTERN.exec(color);
  return modern ? `${modern[1]} / 0)` : color;
}

function splitTop(text: string, separator: string): Array<string> {
  const parts: Array<string> = [];
  let depth: number = 0;
  let start: number = 0;
  for (let i: number = 0; i < text.length; i++) {
    const char: string = text[i];
    if (char === "(") {
      depth++;
    } else if (char === ")") {
      depth--;
    } else if (char === separator && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.flatMap((part: string): Array<string> => {
    const token: string = part.trim();
    return token ? [token] : [];
  });
}

function lengthOf(token: string, span: number): number {
  const value: number = Number.parseFloat(token);
  return token.endsWith("%") ? (span * value) / 100 : value || 0;
}

function along(token: string | undefined, free: number): number {
  if (!token) {
    return free / 2;
  }
  const calc: RegExpExecArray | null = SNAPSHOT_CALC_PATTERN.exec(token);
  if (calc) {
    return (
      (free * Number(calc[1])) / 100 +
      (calc[2] === "-" ? -1 : 1) * Number(calc[3])
    );
  }
  if (SNAPSHOT_NUMBER_PATTERN.test(token)) {
    return lengthOf(token, free);
  }
  if (token === "left" || token === "top") {
    return 0;
  }
  return token === "right" || token === "bottom" ? free : free / 2;
}

function placeOf(
  position: string,
  freeX: number,
  freeY: number,
): [number, number] {
  const [a, b, c, d]: Array<string | undefined> = splitTop(position, " ");
  if (d) {
    return [
      a === "right" ? freeX - along(b, freeX) : along(b, freeX),
      c === "bottom" ? freeY - along(d, freeY) : along(d, freeY),
    ];
  }
  if (a === "top" || a === "bottom" || b === "left" || b === "right") {
    return [along(b, freeX), along(a, freeY)];
  }
  return [along(a, freeX), along(b, freeY)];
}

export { clearOf, isVisibleColor, lengthOf, placeOf, splitTop };
