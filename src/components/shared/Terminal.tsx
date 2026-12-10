import dynamic from "next/dynamic";
import { useTerminalVariant } from "@/lib/featureFlags";

const ClassicTerminal = dynamic(() => import("./XTerm"), { ssr: false });
const NextTerminal = dynamic(() => import("./ReactTerminal"), { ssr: false });

type Props = {
  withHelp: boolean;
};

/** xterm.js terminal by default; the React terminal with `?terminal=next`. */
export function Terminal(props: Props) {
  const variant = useTerminalVariant();
  return variant === "next" ? (
    <NextTerminal {...props} />
  ) : (
    <ClassicTerminal {...props} />
  );
}
