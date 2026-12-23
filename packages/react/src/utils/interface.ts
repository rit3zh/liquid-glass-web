import type {
  ComponentType,
  NamedExoticComponent,
  ReactElement,
  ReactNode,
} from "react";

interface INamedComponent {
  displayName?: string;
}
interface IWithChildren {
  children?: ReactNode;
}
type TRegistrable =
  | ComponentType<never>
  | NamedExoticComponent<never>
  | INamedComponent;
type TAnyElement = ReactElement<IWithChildren>;

export {
  type INamedComponent,
  type IWithChildren,
  type TAnyElement,
  type TRegistrable,
};
