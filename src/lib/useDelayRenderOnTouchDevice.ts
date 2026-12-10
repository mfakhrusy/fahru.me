import { useEffect, useState } from "react";
import useIsTouchDevice from "@/lib/useIsTouchDevice";

export type UseDelayRenderConfig = {
  delayAmount: number;
};

/** On touch devices, delays rendering by `delayAmount` ms; renders immediately otherwise. */
export default function useDelayRenderOnTouchDevice({
  delayAmount,
}: UseDelayRenderConfig) {
  const isTouchDevice = useIsTouchDevice();
  const [delayElapsed, setDelayElapsed] = useState(false);

  useEffect(() => {
    if (!isTouchDevice) return;

    const timeout = setTimeout(() => setDelayElapsed(true), delayAmount);
    return () => clearTimeout(timeout);
  }, [delayAmount, isTouchDevice]);

  return !isTouchDevice || delayElapsed;
}
