function splitSymbol(svg: string): Array<string> {
  const data = / d="([^"]+)"/.exec(svg)?.[1] ?? "";
  return data.match(/M[^Z]*Z/g) ?? [];
}

function measureSymbol(svg: string) {
  const [, width = "0", height = "0"] =
    /viewBox="0 0 (\S+) ([^"]+)"/.exec(svg) ?? [];
  return { width: Number(width), height: Number(height) };
}

function pill(x: number, y: number, width: number, height: number) {
  const radius = height / 2;
  const left = x + radius;
  const right = x + width - radius;
  return `M${left} ${y}L${right} ${y}A${radius} ${radius} 0 0 1 ${right} ${y + height}L${left} ${y + height}A${radius} ${radius} 0 0 1 ${left} ${y}Z`;
}

function sway(path: string, height: number, lean: number, stretch: number) {
  return path.replaceAll(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) => {
      const rise = 1 - Number(y) / height;
      const nextX = Number(x) + lean * rise ** 2;
      const nextY = height - height * rise * stretch;
      return `${nextX.toFixed(2)} ${nextY.toFixed(2)}`;
    },
  );
}

export { measureSymbol, pill, splitSymbol, sway };
