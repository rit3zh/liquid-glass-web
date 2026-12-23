import type { TRegistrable } from "./interface";

const registerComponent = <TComponent extends TRegistrable>(
  name: string,
  component: TComponent,
): TComponent => {
  component.displayName = name;
  return component;
};

export { registerComponent };
