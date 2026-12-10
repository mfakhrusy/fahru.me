import {
  test as base,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";

/**
 * Known, pre-existing console errors. Anything not listed here fails the test,
 * so new runtime errors are caught. Remove an entry once the bug is fixed.
 */
const KNOWN_ERRORS: Array<{ pattern: RegExp; reason: string }> = [
  {
    // DesktopMainView's click handler calls className.split, but an SVG's
    // className is an SVGAnimatedString (e.g. clicking a window's close icon).
    pattern: /className\.split is not a function/,
    reason: "DesktopMainView unfocusApp assumes string className",
  },
  {
    // <ExternalLinkIcon /> in AppAboutSite markdown is rendered as raw HTML.
    pattern: /The tag <%s> is unrecognized in this browser/,
    reason: "ExternalLinkIcon used inside markdown",
  },
];

type ErrorLog = { errors: string[]; allow: (pattern: RegExp) => void };

export const test = base.extend<{ errorLog: ErrorLog }>({
  errorLog: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      const allowed: RegExp[] = KNOWN_ERRORS.map((k) => k.pattern);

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
        "unexpected console errors / uncaught exceptions"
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

/** xterm's rendered text (DOM renderer), with non-breaking spaces normalised. */
export async function terminalText(page: Page) {
  const text = await page.locator(".xterm-rows").last().innerText();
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
