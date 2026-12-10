// https://stackoverflow.com/a/61519537/5835100

import { useSyncExternalStore } from "react";
import {
  isAndroid,
  isIPad13,
  isIPhone13,
  isMobileSafari,
  isTablet,
  isWinPhone,
} from "react-device-detect";

function isTouchDevice() {
  if (typeof window === "undefined") return false;

  const prefixes = " -webkit- -mox- -o- -ms- ".split(" ");
  function mq(query: string) {
    return typeof window !== "undefined" && window.matchMedia(query).matches;
  }

  if (
    "ontouchstart" in window ||
    // oxlint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    (window?.DocumentTouch && document instanceof DocumentTouch)
  )
    return true;

  const query = ["(", prefixes.join("touch-enabled),("), "heartz", ")"].join(
    "",
  );

  return mq(query);
}

const STORAGE_KEY = "isTouchDevice";

function detectTouchDevice(): boolean {
  return (
    isAndroid ||
    isIPad13 ||
    isIPhone13 ||
    isWinPhone ||
    isMobileSafari ||
    isTablet ||
    isTouchDevice()
  );
}

let cachedIsTouch: boolean | undefined;

/** Detects once per page load, remembering the result in localStorage. */
function getSnapshot(): boolean {
  if (cachedIsTouch === undefined) {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      // storage unavailable (e.g. blocked); fall back to detection
    }

    if (stored === "true" || stored === "false") {
      cachedIsTouch = stored === "true";
    } else {
      cachedIsTouch = detectTouchDevice();
      try {
        localStorage.setItem(STORAGE_KEY, String(cachedIsTouch));
      } catch {
        // ignore
      }
    }
  }
  return cachedIsTouch;
}

const subscribe = () => () => {};
const getServerSnapshot = () => false;

export default function useIsTouchDevice(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
