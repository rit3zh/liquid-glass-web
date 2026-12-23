import { cva } from "class-variance-authority";
import {
  BUTTON_BASE_CLASS,
  BUTTON_VARIANTS,
} from "@/constants/components/button.const";

const buttonVariants = cva(BUTTON_BASE_CLASS, BUTTON_VARIANTS);

export { buttonVariants };
