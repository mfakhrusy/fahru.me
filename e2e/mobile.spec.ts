import {
  APPS,
  desktopIcon,
  expect,
  expectTerminal,
  PROMPT,
  runCommand,
  terminalSurface,
  terminalOutput,
  test,
} from "./fixtures";

test("boot-up asks for a tap and tapping goes to /home", async ({ page }) => {
  await page.goto("/boot-up");
  await expect(page.getByText("Please tap anywhere to continue")).toBeVisible();
  await page.touchscreen.tap(200, 400);
  await expect(page).toHaveURL(/\/home$/);
});

test("home terminal works and startx opens the touch desktop", async ({
  page,
}) => {
  await page.goto("/home");
  await expect(terminalOutput(page)).toBeVisible({ timeout: 20_000 });
  await expectTerminal(page, PROMPT);
  await terminalSurface(page).tap();
  await runCommand(page, "help");
  await expectTerminal(page, /Available commands/);
  await runCommand(page, "startx");
  await expect(page).toHaveURL(/\/desktop$/);
});

test("touch desktop has no taskbar", async ({ page }) => {
  await page.goto("/desktop");
  await expect(desktopIcon(page, "About Me")).toBeVisible();
  await expect(page.getByText("Hobby Projects", { exact: true })).toHaveCount(
    0,
  );
  await expect(page.getByText("Applications", { exact: true })).toHaveCount(0);
});

for (const [icon, , content] of APPS) {
  test(`tapping "${icon}" opens it full-screen and it closes`, async ({
    page,
  }) => {
    await page.goto("/desktop");
    await desktopIcon(page, icon).tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    if (icon === "Creative") {
      const gallery = dialog.locator('iframe[title="creative"]');
      await expect(gallery).toBeVisible();
      await expect(gallery).toHaveAttribute("src", "https://creative.fahru.me");
    } else if (icon === "Chalkboard Cannons") {
      const game = dialog.locator('iframe[title="chalkboard cannons"]');
      await expect(game).toBeVisible();
      await expect(game).toHaveAttribute(
        "src",
        "https://chalkboard-cannons.fahru.me/",
      );
    } else if (content) {
      await expect(dialog.getByText(content).first()).toBeVisible();
    } else {
      await expect(terminalOutput(dialog)).toBeVisible();
    }
    await dialog.locator("svg").first().tap();
    await expect(dialog).toHaveCount(0);
  });
}

for (const path of ["/boot-up", "/home", "/desktop", "/shutdown"]) {
  test(`no horizontal overflow on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(1500);
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
}
