import { SNAPSHOT_FONT_PROBE } from "../../constants/snapshot.const";
import type { ILocale, ITextPaint } from "../interface";

let locale: ILocale | undefined;

function canonicalLocale(lang: string): string | undefined {
  try {
    return Intl.getCanonicalLocales(lang)[0];
  } catch {
    return undefined;
  }
}

function localeOf(lang: string): string | undefined {
  if (locale?.of !== lang) {
    locale = { of: lang, is: canonicalLocale(lang) };
  }
  return locale.is;
}

function transformText(
  text: string,
  transform: string,
  lang: string | undefined,
): string {
  switch (transform) {
    case "uppercase":
      return text.toLocaleUpperCase(lang);
    case "lowercase":
      return text.toLocaleLowerCase(lang);
    case "capitalize":
      return text.replaceAll(
        /(^|\s)(\S)/g,
        (_: string, gap: string, letter: string): string =>
          gap + letter.toUpperCase(),
      );
    default:
      return text;
  }
}

function setFont(ctx: CanvasRenderingContext2D, style: CSSStyleDeclaration) {
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing =
      style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  }
  ctx.direction = style.direction === "rtl" ? "rtl" : "ltr";
  ctx.textAlign = "left";
  ctx.fillStyle = style.color;
  ctx.textBaseline = "alphabetic";
}

function breakLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  rects: Array<DOMRect>,
): Array<string> {
  const words: Array<string> = text.split(" ");
  let next: number = 0;
  return rects.map((rect: DOMRect, index: number): string => {
    if (index === rects.length - 1) {
      return words.slice(next).join(" ");
    }
    let line: string = "";
    while (next < words.length) {
      const candidate: string = line ? `${line} ${words[next]}` : words[next];
      if (line && ctx.measureText(candidate).width > rect.width + 1) {
        break;
      }
      line = candidate;
      next++;
    }
    return line;
  });
}

function drawText(
  ctx: CanvasRenderingContext2D,
  { node, style, origin, lang, range, isVisible }: ITextPaint,
) {
  const raw: string = node.textContent ?? "";
  const plain: string = raw.replaceAll(/\s+/g, " ").trim();
  if (!plain) {
    return;
  }
  range.selectNodeContents(node);
  const rects: Array<DOMRect> = [...range.getClientRects()].filter(
    (rect: DOMRect): boolean => rect.width > 0.5,
  );
  if (!rects.some((rect: DOMRect): boolean => isVisible(rect))) {
    return;
  }
  const text: string = transformText(plain, style.textTransform, lang);
  setFont(ctx, style);
  const metrics: TextMetrics = ctx.measureText(SNAPSHOT_FONT_PROBE);
  const ascent: number = metrics.fontBoundingBoxAscent;
  const descent: number = metrics.fontBoundingBoxDescent;
  const space: number = ctx.measureText(" ").width;
  const indents: boolean = style.direction !== "rtl" && /^\s/.test(raw);
  for (const [index, line] of breakLines(ctx, text, rects).entries()) {
    const rect: DOMRect = rects[index];
    if (!line || !isVisible(rect)) {
      continue;
    }
    const indented: boolean =
      index === 0 &&
      indents &&
      rect.width - ctx.measureText(line).width > space * 0.5;
    ctx.fillText(
      line,
      rect.left - origin.left + (indented ? space : 0),
      rect.top - origin.top + (rect.height - (ascent + descent)) / 2 + ascent,
    );
  }
}

export { drawText, localeOf };
