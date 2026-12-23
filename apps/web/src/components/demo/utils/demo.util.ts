import { DEMO_BACKGROUND_STORAGE_KEY } from "@/constants/components/demo.const";
import { readItem, storeItem } from "@/utils/storage.util";

const backgroundListeners: Set<() => void> = new Set<() => void>();

function readBackground(): boolean {
  return readItem(DEMO_BACKGROUND_STORAGE_KEY) !== "off";
}

let background: boolean =
  typeof window === "undefined" ? true : readBackground();

function subscribeBackground(change: () => void): () => boolean {
  backgroundListeners.add(change);
  return (): boolean => backgroundListeners.delete(change);
}

function currentBackground(): boolean {
  return background;
}

function setBackground(on: boolean) {
  background = on;
  storeItem(DEMO_BACKGROUND_STORAGE_KEY, on ? "on" : "off");
  for (const listener of backgroundListeners) {
    listener();
  }
}

export { currentBackground, setBackground, subscribeBackground };
