import type { Page } from "@playwright/test";
import {
  expect,
  expectTerminal,
  PROMPT,
  runCommand,
  terminalOutput,
  test,
} from "./fixtures";

async function gotoHomeTerminal(page: Page, query = "") {
  await page.goto(`/home${query}`);
  await expect(terminalOutput(page)).toBeVisible({ timeout: 20_000 });
  await expectTerminal(page, PROMPT);
}

test.describe("?terminal= flag", () => {
  test.skip(
    ({ terminalVariant }) => terminalVariant !== "classic",
    "starts from the default terminal",
  );

  test("switches implementations and persists across navigation", async ({
    page,
  }) => {
    await gotoHomeTerminal(page, "?terminal=next");
    await expect(page.locator("[data-terminal]")).toBeVisible();
    await expect(page.locator(".xterm")).toHaveCount(0);

    // in-app navigation drops the query string; the choice must stick
    await runCommand(page, "startx");
    await expect(page).toHaveURL(/\/desktop$/);
    await page
      .locator('p:text-is("Terminal")')
      .filter({ visible: true })
      .first()
      .dblclick();
    await expect(page.locator("[data-terminal]")).toBeVisible();

    await gotoHomeTerminal(page, "?terminal=classic");
    await expect(page.locator(".xterm")).toBeVisible();
    await expect(page.locator("[data-terminal]")).toHaveCount(0);
  });
});

test.describe("React terminal", () => {
  test.skip(({ terminalVariant }) => terminalVariant !== "next", "next only");

  test("does not download xterm.js", async ({ page }) => {
    const xtermScripts: string[] = [];
    page.on("request", (req) => {
      // xterm.css is imported globally in _app; only the JS matters here
      const url = req.url();
      if (
        /xterm/i.test(url) &&
        !/\.css(\?|$)/.test(url) &&
        req.resourceType() === "script"
      ) {
        xtermScripts.push(url);
      }
    });
    await gotoHomeTerminal(page);
    expect(xtermScripts).toEqual([]);
  });

  test("ArrowUp/ArrowDown recall command history", async ({ page }) => {
    await gotoHomeTerminal(page);
    await runCommand(page, "help");
    await runCommand(page, "xyzzy");

    await page.keyboard.press("ArrowUp");
    await expectTerminal(page, /~\$ xyzzy\s*$/);
    await page.keyboard.press("ArrowUp");
    await expectTerminal(page, /~\$ help\s*$/);
    await page.keyboard.press("ArrowDown");
    await expectTerminal(page, /~\$ xyzzy\s*$/);
    await page.keyboard.press("ArrowDown");
    await expectTerminal(page, /~\$\s*$/);
  });

  test("suggests the closest command for typos", async ({ page }) => {
    await gotoHomeTerminal(page);
    await runCommand(page, "hlep");
    await expectTerminal(page, /did you mean 'help'/);
    await runCommand(page, "rebot");
    await expectTerminal(page, /did you mean 'reboot'/);
    await runCommand(page, "shutdwn");
    await expectTerminal(page, /did you mean 'shutdown'/);
  });
});
