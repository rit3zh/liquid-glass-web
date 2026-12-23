class SpringSpec {
  readonly omega: number;
  readonly alpha: number;
  readonly frequency: number;

  constructor(
    readonly dampingRatio: number,
    readonly response: number,
  ) {
    this.omega = (2 * Math.PI) / response;
    this.alpha = dampingRatio * this.omega;
    this.frequency =
      dampingRatio >= 0.9999
        ? 0
        : this.omega * Math.sqrt(1 - dampingRatio * dampingRatio);
  }
}

export { SpringSpec };
