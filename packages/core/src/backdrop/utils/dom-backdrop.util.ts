import {
  BACKDROP_COMPOSITED_PROPERTIES,
  BACKDROP_IGNORE_SELECTOR,
} from "../../constants/backdrop.const";

function isLeftOut(el: Element, root: Element): boolean {
  const ignored: Element | null = el.closest(BACKDROP_IGNORE_SELECTOR);
  return ignored !== null && ignored !== root && root.contains(ignored);
}

function groundOf(root: HTMLElement): string {
  for (let el: HTMLElement | null = root; el; el = el.parentElement) {
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== "transparent" && !/^rgba\(.*,\s*0\)$|\/\s*0\)$/.test(bg)) {
      return bg;
    }
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "#000" : "#fff";
}

function isKeyframes(effect: AnimationEffect | null): effect is KeyframeEffect {
  return effect !== null && "getKeyframes" in effect;
}

function isAnimating(root: HTMLElement): boolean {
  return root.getAnimations({ subtree: true }).some((animation): boolean => {
    const { effect } = animation;
    return (
      animation.playState === "running" &&
      isKeyframes(effect) &&
      effect.getComputedTiming().iterations !== Infinity &&
      effect.target !== null &&
      !isLeftOut(effect.target, root) &&
      effect
        .getKeyframes()
        .some((frame) =>
          BACKDROP_COMPOSITED_PROPERTIES.some(
            (property): boolean => property in frame,
          ),
        )
    );
  });
}

export { groundOf, isAnimating, isLeftOut };
