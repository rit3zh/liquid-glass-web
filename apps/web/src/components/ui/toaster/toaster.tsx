import type { FC } from "react";
import { Toaster as Sileo } from "sileo";
import { TOASTER_OPTIONS } from "@/constants/components/toaster.const";
import { useTheme } from "@/hooks/use-theme";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const ToasterBase: FC = (): React.ReactNode & React.JSX.Element => {
  return (
    <Sileo position="top-center" theme={useTheme()} options={TOASTER_OPTIONS} />
  );
};

const Toaster = registerComponent("Toaster", ToasterBase);

export { Toaster };
