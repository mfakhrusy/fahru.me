import {
  test as base,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";

type ErrorLog = { errors: string[]; allow: (pattern: RegExp) => void };

export type TerminalVariant = "classic" | "next";

/**
 * Fails any test that logs a console error or throws an uncaught exception.
 * A test that expects a specific error can call `errorLog.allow(/pattern/)`.
 */
export const test = base.extend<{
  errorLog: ErrorLog;
  terminalVariant: TerminalVariant;
}>({
  /** Which terminal to test; set per project in playwright.config.ts. */
  terminalVariant: ["classic", { option: true }],

  // Apply the terminal flag before any page script runs (same storage key the
  // app uses for `?terminal=...`, see src/lib/featureFlags.ts).
  // (the callback is named `provide`, not `use`, so React hook lint rules
  // don't mistake it for React's `use()`)
  page: async ({ page, terminalVariant }, provide) => {
    await page.addInitScript((variant) => {
      localStorage.setItem("flag:terminal", variant);
    }, terminalVariant);
    await provide(page);
  },

  errorLog: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      const allowed: RegExp[] = [];

      page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
      });

      await use({ errors, allow: (p) => allowed.push(p) });

      const unexpected = errors.filter((e) => !allowed.some((p) => p.test(e)));
      if (unexpected.length) {
        await testInfo.attach("unexpected-errors", {
          body: unexpected.join("\n\n"),
          contentType: "text/plain",
        });
      }
      expect(
        unexpected,
        "unexpected console errors / uncaught exceptions",
      ).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

// ---------- shared helpers ----------

export const PROMPT = /guest@fakhrusy\.com ~\$/;

/** [desktop icon title, window title, text expected inside the window] */
export const APPS: Array<[string, string, string | null]> = [
  ["Hobby Projects", "Hobby Projects", "Mathematic Hub: Equation Visualizer"],
  ["Blog", "Blog", "My Blog"],
  ["Terminal", "Terminal", null],
  ["About Me", "About Me", "Professional Headline"],
  ["About Site", "About Site", "Tech Stack & Libraries"],
  ["Contacts", "Contacts", "hello@fahru.me"],
  ["Education", "Education", "Bandung Institute of Technology"],
  ["Work History", "Work History", "Ruangguru"],
  ["To-Dos", "Todo", "List of things that I want to implement"],
];

/** The terminal's output area: xterm's DOM rows, or the React terminal's log. */
export function terminalOutput(scope: Page | Locator) {
  return scope.locator(".xterm-rows, [data-terminal-output]").last();
}

/** Click target that focuses either terminal's keyboard input. */
export function terminalSurface(scope: Page | Locator) {
  return scope.locator(".xterm, [data-terminal]").last();
}

/** Terminal text with non-breaking spaces normalised. */
export async function terminalText(page: Page) {
  const text = await terminalOutput(page).innerText();
  return text.replace(/\u00a0/g, " ");
}

export async function expectTerminal(page: Page, re: RegExp) {
  await expect.poll(() => terminalText(page)).toMatch(re);
}

export async function runCommand(page: Page, cmd: string) {
  await page.keyboard.type(cmd, { delay: 15 });
  await page.keyboard.press("Enter");
}

export async function gotoDesktop(page: Page) {
  await page.goto("/desktop");
  await expect(page.getByText("Applications", { exact: true })).toBeVisible();
}

/** The hidden Applications menu repeats the app titles, so match visible ones only. */
export function desktopIcon(page: Page, title: string) {
  return page
    .locator(`p:text-is("${title}")`)
    .filter({ visible: true })
    .first();
}

/** A window's title bar: the title text plus the fullscreen/close icons. */
export function titleBar(page: Page, title: string) {
  return page.locator(`div:has(> p:text-is("${title}")):has(svg)`).last();
}

export async function openApp(page: Page, icon: string, windowTitle = icon) {
  await desktopIcon(page, icon).dblclick();
  const bar = titleBar(page, windowTitle);
  await expect(bar).toBeVisible();
  return bar;
}

export async function closeWindow(page: Page, title: string) {
  const bar = titleBar(page, title);
  await bar.locator("svg").nth(1).click();
  await expect(bar).toHaveCount(0);
}

/** Bounding box that must exist (the element is visible). */
export async function box(locator: Locator) {
  const b = await locator.boundingBox();
  if (!b) throw new Error(`no bounding box for ${locator}`);
  return b;
}

export async function openAppMenu(page: Page) {
  const reboot = page.getByText("Reboot", { exact: true });
  if (!(await reboot.isVisible())) {
    await page.getByText("Applications", { exact: true }).click();
  }
  await expect(reboot).toBeVisible();
}
