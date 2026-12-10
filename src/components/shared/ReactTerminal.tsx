import { Box } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { useRouter } from "next/router";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { runCommand } from "@/lib/terminal/commands";
import { setActiveDesktopApp } from "@/store/desktop";

const PROMPT = "guest@fakhrusy.com ~$ ";

type Line = { id: number; text: string; isCommand?: boolean };

type Props = {
  withHelp: boolean;
};

// Keys for rendered lines; only needs to be unique, not reactive.
let lineId = 0;
const makeLine = (text: string, isCommand = false): Line => ({
  id: lineId++,
  text,
  isCommand,
});

const blink = keyframes`
  50% { opacity: 0; }
`;

/**
 * Lightweight terminal without xterm.js: plain text output plus a visually
 * hidden <input>, so mobile keyboards and screen readers work natively.
 * Enabled with `?terminal=next` (see lib/featureFlags).
 */
export default function ReactTerminal({ withHelp }: Props) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [lines, setLines] = useState<Line[]>(() =>
    withHelp
      ? [
          makeLine("To see available commands"),
          makeLine("type 'help' and hit ENTER or RETURN"),
          makeLine(""),
        ]
      : [],
  );
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    promptRef.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  const submit = () => {
    const result = runCommand(input, { pathname: router.pathname });
    const echo = makeLine(input, true);

    if (result.kind === "clear") {
      setLines([]);
    } else {
      setLines((prev) => [
        ...prev,
        echo,
        ...result.lines.map((l) => makeLine(l)),
      ]);
    }

    if (input.trim() !== "") {
      setHistory((prev) => [...prev, input]);
    }
    setHistoryIndex(null);
    setInput("");

    if (result.kind === "navigate") {
      if (result.closeApp) dispatch(setActiveDesktopApp("DesktopMainView"));
      router.replace(result.path);
    }
  };

  const recall = (direction: -1 | 1) => {
    if (history.length === 0) return;
    const current = historyIndex ?? history.length;
    const next = Math.min(Math.max(current + direction, 0), history.length);
    setHistoryIndex(next === history.length ? null : next);
    setInput(next === history.length ? "" : history[next]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      recall(-1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      recall(1);
    }
  };

  // Clicking anywhere focuses the input, unless the user is selecting text.
  const focusInput = () => {
    if (window.getSelection()?.toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <Box
      data-terminal
      position="relative"
      w="100%"
      color="white"
      fontFamily="DOS VGA"
      fontSize="15px"
      lineHeight={1.2}
      whiteSpace="pre-wrap"
      wordBreak="break-word"
      cursor="text"
      onClick={focusInput}
    >
      <Box data-terminal-output role="log" aria-live="polite">
        {lines.map((line) => (
          <div key={line.id}>
            {line.isCommand ? PROMPT + line.text : line.text || <br />}
          </div>
        ))}
        <div ref={promptRef}>
          {PROMPT}
          {input}
          <Box
            as="span"
            display="inline-block"
            w="2px"
            h="1em"
            verticalAlign="text-bottom"
            bg="white"
            visibility={isFocused ? "visible" : "hidden"}
            animation={`${blink} 1s step-end infinite`}
          />
        </div>
      </Box>
      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        aria-label="Terminal command"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "1px",
          height: "1px",
          opacity: 0,
          // >= 16px stops iOS Safari from zooming in on focus
          fontSize: "16px",
        }}
      />
    </Box>
  );
}
