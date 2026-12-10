import {
  expect,
  expectTerminal,
  PROMPT,
  runCommand,
  terminalText,
  terminalOutput,
  test,
} from "./fixtures";

test("/ redirects to /boot-up", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.ok()).toBe(true);
  await expect(page).toHaveURL(/\/boot-up$/);
});

test("boot-up animation finishes and ENTER goes to /home", async ({ page }) => {
  await page.goto("/boot-up");
  await expect(page.getByText("Starting the site")).toBeVisible();
  await expect(
    page.getByText("Please press ENTER/RETURN to continue"),
  ).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/home$/);
});

test.describe("home terminal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByText("Hello, my name is Fahru")).toBeVisible();
    await expect(terminalOutput(page)).toBeVisible({ timeout: 20_000 });
    await expectTerminal(page, /type 'help'/);
    await expectTerminal(page, PROMPT);
  });

  test("help lists all commands", async ({ page }) => {
    await runCommand(page, "help");
    await expectTerminal(page, /Available commands/);
    const text = await terminalText(page);
    for (const cmd of ["help", "startx", "shutdown", "reboot", "clear"]) {
      expect(text).toContain(cmd);
    }
  });

  test("typos get suggestions, unknown commands are reported", async ({
    page,
  }) => {
    await runCommand(page, "helo");
    await expectTerminal(page, /did you mean 'help'/);
    await runCommand(page, "tartx");
    await expectTerminal(page, /did you mean 'startx'/);
    await runCommand(page, "clera");
    await expectTerminal(page, /did you mean 'clear'/);
    await runCommand(page, "xyzzy");
    await expectTerminal(page, /command not found: xyzzy/);
  });

  test("backspace edits the current command", async ({ page }) => {
    await page.keyboard.type("helpx", { delay: 15 });
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Enter");
    await expectTerminal(page, /Available commands/);
    expect(await terminalText(page)).not.toContain("command not found: helpx");
  });

  test("clear wipes the screen", async ({ page }) => {
    await runCommand(page, "help");
    await expectTerminal(page, /Available commands/);
    await runCommand(page, "clear");
    await expect
      .poll(() => terminalText(page))
      .not.toContain("Available commands");
  });

  test("startx opens the desktop", async ({ page }) => {
    await runCommand(page, "startx");
    await expect(page).toHaveURL(/\/desktop$/);
    await expect(page.getByText("Applications", { exact: true })).toBeVisible();
  });

  test("shutdown runs the shutdown process", async ({ page }) => {
    await runCommand(page, "shutdown");
    await expect(page).toHaveURL(/\/shutdown\/process$/);
    await expect(page).toHaveURL(/\/shutdown$/, { timeout: 15_000 });
  });
});

test("shutdown screen: any key shows prompt, ENTER boots again", async ({
  page,
}) => {
  await page.goto("/shutdown");
  await page.waitForTimeout(500);
  await page.keyboard.press("a");
  await expect(
    page.getByText("hit ENTER/RETURN key to start the boot process"),
  ).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/boot-up$/);
});

test("unknown route returns 404", async ({ page, errorLog }) => {
  errorLog.allow(/status of 404/);
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
});
