import { Toaster as Sileo } from "sileo";
import { TOASTER_OPTIONS } from "@/constants/components/toaster.const";
import { useTheme } from "@/hooks/use-theme";
import { registerComponent } from "@liquid-glass/react/utils/register-component";

const ToasterBase = () => {
  return (
    <Sileo position="top-center" theme={useTheme()} options={TOASTER_OPTIONS} />
  );
};

const Toaster = registerComponent("Toaster", ToasterBase);

export { Toaster };
