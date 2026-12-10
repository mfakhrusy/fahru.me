import type { Terminal as Terminal_ } from "@xterm/xterm";
import { NextRouter } from "next/router";
import { isMobileOnly } from "react-device-detect";

export type TerminalCommand =
  | "help"
  | "startx"
  | "reboot"
  | "shutdown"
  | "clear"
  | string;

type Config = {
  command: TerminalCommand;
  terminal: Terminal_;
  router: NextRouter;
};

export function executeCommand({ command, terminal, router }: Config) {
  const trimmedCommand = command.trim();
  terminal.write("\r\n");

  switch (trimmedCommand) {
    case "help":
      if (isMobileOnly) {
        terminal.write("\r\nAvailable commands:");
        terminal.write("\r\n  help\t\tgetting this help");
        terminal.write("\r\n  startx\taccess GUI");
        terminal.write("\r\n  shutdown\tshut the site down");
        terminal.write("\r\n  reboot\trestart the site");
        terminal.write("\r\n  clear\t\tclear the terminal\r\n");
      } else {
        terminal.write("\r\nAvailable commands:");
        terminal.write("\r\n\thelp\t\tgetting this help");
        terminal.write("\r\n\tstartx\t\taccess GUI");
        terminal.write("\r\n\tshutdown\tshut the site down");
        terminal.write("\r\n\treboot\t\trestart the site");
        terminal.write("\r\n\tclear\t\tclear the terminal\r\n");
      }
      break;
    case "startx":
      if (router.pathname.includes("desktop")) {
        terminal.write("you're already accessing the GUI");
      } else {
        router.replace("/desktop");
      }
      break;
    case "shutdown":
      terminal.write("\rSite is shutting down...");
      router.replace("/shutdown/process");
      break;
    case "reboot":
      terminal.write("\rSite is rebooting...");
      router.replace("/shutdown/process?reboot=true");
      break;
    case "clear":
      terminal.write("\x1bc");
      break;
    case "helo":
    case "hepl":
    case "hep":
    case "hel":
    case "helpp":
    case "gelp":
      terminal.write("command not found: " + command);
      terminal.write("\r\ndid you mean 'help' ?\r\n");
      break;
    case "start":
    case "tartx":
      terminal.write("command not found: " + command);
      terminal.write("\r\ndid you mean 'startx' ?\r\n");
      break;
    case "clea":
    case "clera":
    case "lear":
      terminal.write("command not found: " + command);
      terminal.write("\r\ndid you mean 'clear' ?\r\n");
      break;
    default:
      if (command !== "") {
        terminal.write("command not found: " + command);
        terminal.write("\r\nto see available commands, use 'help'\r\n");
      }
      break;
  }
}
