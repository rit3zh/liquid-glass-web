import { useEffect, useRef, useState } from "react";
import { sileo } from "sileo";
import { PROSE_COPIED_FOR } from "@/constants/components/prose.const";

function useCopy(value: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(0);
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
