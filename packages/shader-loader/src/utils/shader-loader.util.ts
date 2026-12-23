import { SHADER_LOADER_INCLUDE_PATTERN } from "../constants/shader-loader.const.ts";

function toStringModule<T extends string>(source: T): string {
  const imports: Array<string> = [];
  const parts: Array<string> = [];
  let end = 0;
  for (const match of source.matchAll(SHADER_LOADER_INCLUDE_PATTERN)) {
    const name = `include${imports.length}`;
    imports.push(`import ${name} from ${JSON.stringify(match[1])};\n`);
    parts.push(JSON.stringify(source.slice(end, match.index)), name);
    end = match.index + match[0].length;
  }
  parts.push(JSON.stringify(source.slice(end)));
  return `${imports.join("")}export default ${parts.join(" + ")};\n`;
}

export { toStringModule };
