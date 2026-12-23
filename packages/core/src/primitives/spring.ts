import { SPRING_DEFAULT_SPEC } from "../constants/spring.const";
import type { SpringSpec } from "./spring-spec";

class Spring {
  value: number = 0;
  private velocity: number = 0;
  private destination: number = 0;
  private spec: SpringSpec = SPRING_DEFAULT_SPEC;

  constructor(
    private readonly valueTolerance: number = 0.2,
    private readonly velocityTolerance: number = 3,
  ) {}

  get isSettled(): boolean {
    return (
      Math.abs(this.value - this.destination) < this.valueTolerance &&
      Math.abs(this.velocity) < this.velocityTolerance
    );
  }

  reset(next: number) {
    this.value = next;
    this.destination = next;
    this.velocity = 0;
  }

  target(next: number, spec: SpringSpec) {
    this.destination = next;
    this.spec = spec;
  }

  finish() {
    this.value = this.destination;
    this.velocity = 0;
  }

  advance(seconds: number) {
    const { omega, alpha, dampingRatio, frequency }: SpringSpec = this.spec;
    const displacement: number = this.value - this.destination;
    const decay: number = Math.exp(-alpha * seconds);
    if (dampingRatio >= 0.9999) {
      const coefficient: number = this.velocity + omega * displacement;
      const next: number = decay * (displacement + coefficient * seconds);
      this.velocity = decay * (this.velocity - omega * coefficient * seconds);
      this.value = this.destination + next;
    } else {
      const cosine: number = Math.cos(frequency * seconds);
      const sine: number = Math.sin(frequency * seconds);
      const coefficient: number =
        (this.velocity + alpha * displacement) / frequency;
      const next: number = decay * (displacement * cosine + coefficient * sine);
      this.velocity =
        decay *
        (-alpha * (displacement * cosine + coefficient * sine) +
          frequency * (-displacement * sine + coefficient * cosine));
      this.value = this.destination + next;
    }
    if (this.isSettled) {
      this.value = this.destination;
      this.velocity = 0;
    }
  }
}

export { Spring };
