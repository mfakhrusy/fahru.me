import { useSyncExternalStore } from "react";

/**
 * Terminal implementation switch, for trying the xterm.js-free terminal in prod.
 *
 * `?terminal=next` opts in and `?terminal=classic` opts out. The choice is kept
 * in localStorage because in-app navigation (router.replace) drops the query
 * string.
 */
export type TerminalVariant = "classic" | "next";

const STORAGE_KEY = "flag:terminal";
const PARAM = "terminal";

let cachedVariant: TerminalVariant | undefined;

function readTerminalVariant(): TerminalVariant {
  const fromQuery = new URLSearchParams(window.location.search).get(PARAM);
  try {
    if (fromQuery === "next" || fromQuery === "classic") {
      localStorage.setItem(STORAGE_KEY, fromQuery);
    }
    return localStorage.getItem(STORAGE_KEY) === "next" ? "next" : "classic";
  } catch {
    // storage blocked: honour the query string for this page only
    return fromQuery === "next" ? "next" : "classic";
  }
}

function getSnapshot(): TerminalVariant {
  cachedVariant ??= readTerminalVariant();
  return cachedVariant;
}

const subscribe = () => () => {};
const getServerSnapshot = (): TerminalVariant => "classic";

export function useTerminalVariant(): TerminalVariant {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
