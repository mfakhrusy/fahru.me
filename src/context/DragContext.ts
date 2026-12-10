import { createContext, type RefObject } from "react";

/** Ref to the desktop drag area that icons and windows are constrained to. */
export const DragContext = createContext<RefObject<HTMLDivElement | null>>({
  current: null,
});
