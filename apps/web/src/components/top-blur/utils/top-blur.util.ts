function fadeMask(end: number) {
  const stops = [1, 0.9, 0.65, 0.35, 0.1, 0].map(
    (alpha, index, all) =>
      `rgb(0 0 0 / ${alpha}) ${(end * index) / (all.length - 1)}%`,
  );
  return `linear-gradient(to bottom, ${stops.join(", ")})`;
}

export { fadeMask };
