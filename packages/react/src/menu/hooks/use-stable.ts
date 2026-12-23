import { useState } from "react";

function useStable<TValue>(value: TValue): TValue {
  const [stable, setStable] = useState<TValue>(value);
  const same: boolean = JSON.stringify(stable) === JSON.stringify(value);
  if (!same) {
    setStable(value);
  }
  return same ? stable : value;
}

export { useStable };
