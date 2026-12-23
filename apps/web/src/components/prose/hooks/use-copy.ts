import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { sileo } from "sileo";
import { PROSE_COPIED_FOR } from "@/constants/components/prose.const";
import type { ICopy } from "../interface";

function useCopy(value: string): ICopy {
  const [copied, setCopied] = useState<boolean>(false);
  const timer: RefObject<number> = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      sileo.error({ title: "Couldn’t copy" });
      return;
    }
    sileo.success({ title: "Copied to clipboard" });
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), PROSE_COPIED_FOR);
  };

  return { copied, copy };
}

export { useCopy };
