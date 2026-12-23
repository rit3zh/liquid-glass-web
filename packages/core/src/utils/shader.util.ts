function withDefines<Source extends string>(
  source: Source,
  defines: Record<string, number>,
): string {
  const lines: Array<string> = Object.entries(defines).map(
    ([name, value]: [string, number]): string => `#define ${name} ${value}\n`,
  );
  const bodyStart = source.indexOf("\n") + 1;
  return source.slice(0, bodyStart) + lines.join("") + source.slice(bodyStart);
}

export { withDefines };
