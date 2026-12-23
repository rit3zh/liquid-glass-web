import { DEMO_BACKGROUND_STORAGE_KEY } from "@/constants/components/demo.const";
import { readItem, storeItem } from "@/utils/storage.util";

const backgroundListeners = new Set<() => void>();

function readBackground() {
  return readItem(DEMO_BACKGROUND_STORAGE_KEY) !== "off";
}

let _background = typeof window === "undefined" ? true : readBackground();

function subscribeBackground(change: () => void) {
  backgroundListeners.add(change);
  return () => backgroundListeners.delete(change);
}

function currentBackground() {
  return _background;
}

function setBackground(on: boolean) {
  _background = on;
  storeItem(DEMO_BACKGROUND_STORAGE_KEY, on ? "on" : "off");
  for (const listener of backgroundListeners) {
    listener();
  }
}

export { currentBackground, setBackground, subscribeBackground };
