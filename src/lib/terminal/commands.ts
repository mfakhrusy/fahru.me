/**
 * Command logic for the React terminal (`?terminal=next`). Pure: returns what
 * to print and what to do, and leaves rendering and navigation to the caller.
 */

export const COMMANDS = [
  { name: "help", description: "getting this help" },
  { name: "startx", description: "access GUI" },
  { name: "shutdown", description: "shut the site down" },
  { name: "reboot", description: "restart the site" },
  { name: "clear", description: "clear the terminal" },
] as const;

export type CommandResult =
  | { kind: "output"; lines: string[] }
  | { kind: "clear" }
  | {
      kind: "navigate";
      lines: string[];
      path: string;
      /** Close the Terminal app window before navigating away. */
      closeApp: boolean;
    };

type Context = { pathname: string };

export function runCommand(
  input: string,
  { pathname }: Context,
): CommandResult {
  const command = input.trim();

  switch (command) {
    case "":
      return { kind: "output", lines: [] };
    case "help":
      return { kind: "output", lines: helpLines() };
    case "clear":
      return { kind: "clear" };
    case "startx":
      return pathname.includes("desktop")
        ? { kind: "output", lines: ["you're already accessing the GUI"] }
        : { kind: "navigate", lines: [], path: "/desktop", closeApp: false };
    case "shutdown":
      return {
        kind: "navigate",
        lines: ["Site is shutting down..."],
        path: "/shutdown/process",
        closeApp: true,
      };
    case "reboot":
      return {
        kind: "navigate",
        lines: ["Site is rebooting..."],
        path: "/shutdown/process?reboot=true",
        closeApp: true,
      };
  }

  const suggestion = closestCommand(command);
  return {
    kind: "output",
    lines: [
      `command not found: ${command}`,
      suggestion
        ? `did you mean '${suggestion}' ?`
        : "to see available commands, use 'help'",
    ],
  };
}

function helpLines(): string[] {
  const width = Math.max(...COMMANDS.map((c) => c.name.length)) + 4;
  return [
    "Available commands:",
    ...COMMANDS.map((c) => `  ${c.name.padEnd(width)}${c.description}`),
  ];
}

/** Nearest command within edit distance 2 (catches typos like "helo", "clera"). */
function closestCommand(input: string): string | undefined {
  let best: { name: string; distance: number } | undefined;
  for (const { name } of COMMANDS) {
    const distance = editDistance(input, name);
    if (distance <= 2 && (!best || distance < best.distance)) {
      best = { name, distance };
    }
  }
  return best?.name;
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}
