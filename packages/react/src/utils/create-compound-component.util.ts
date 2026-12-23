import type { TRegistrable } from "./interface";
import { registerComponent } from "./register-component.util";

const createCompoundComponent = <
  TComponent extends TRegistrable,
  TCompound extends Record<string, unknown>,
>(
  name: string,
  component: TComponent,
  compound: TCompound,
): TComponent & TCompound =>
  Object.assign<TComponent, TCompound>(
    registerComponent(name, component),
    compound,
  );

export { createCompoundComponent };
