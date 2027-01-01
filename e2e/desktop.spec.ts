import {
  APPS,
  box,
  closeWindow,
  desktopIcon,
  expect,
  expectTerminal,
  gotoDesktop,
  openApp,
  openAppMenu,
  PROMPT,
  runCommand,
  terminalSurface,
  test,
  titleBar,
} from "./fixtures";

test.beforeEach(async ({ page }) => {
  await gotoDesktop(page);
});

test("renders all icons with loaded images and the wallpaper", async ({
  page,
}) => {
  for (const [icon] of APPS) {
    await expect(desktopIcon(page, icon)).toBeVisible();
  }

  const { wallpaper, icons } = await page.evaluate(async () => {
    const bgs = Array.from(document.querySelectorAll("div")).map(
      (d) => getComputedStyle(d).backgroundImage,
    );
    const urls = Array.from(
      new Set(
        bgs
          .filter((b) => b.includes("/icons/slate/"))
          .map((b) => b.slice(5, -2)),
      ),
    );
    return {
      wallpaper: bgs.some((b) => b.includes("debian-uwu")),
      icons: await Promise.all(
        urls.map(async (u) => ({ u, status: (await fetch(u)).status })),
      ),
    };
  });
  expect(wallpaper).toBe(true);
  expect(icons.length).toBeGreaterThanOrEqual(APPS.length);
  expect(icons.filter((i) => i.status !== 200)).toEqual([]);
});

test("icon focus: click highlights, Escape clears, Enter opens", async ({
  page,
}) => {
  const icon = desktopIcon(page, "About Me");
  const transparent = "rgba(0, 0, 0, 0)";

  await icon.click();
  await expect(icon).not.toHaveCSS("background-color", transparent);
  await page.keyboard.press("Escape");
  await expect(icon).toHaveCSS("background-color", transparent);

  await icon.click();
  await page.keyboard.press("Enter");
  await expect(titleBar(page, "About Me")).toBeVisible();
  await expect(page.getByText("Professional Headline")).toBeVisible();
});

for (const [icon, windowTitle, content] of APPS) {
  test(`app "${icon}" opens with its content and closes`, async ({ page }) => {
    await openApp(page, icon, windowTitle);
    if (icon === "Creative") {
      await expect(page.getByTitle("creative")).toBeVisible();
    } else if (icon === "Chalkboard Cannons") {
      const game = page.locator('iframe[title="chalkboard cannons"]');
      await expect(game).toBeVisible();
      await expect(game).toHaveAttribute(
        "src",
        "https://chalkboard-cannons.fahru.me/",
      );
    } else if (content) {
      await expect(page.getByText(content).first()).toBeVisible();
    } else {
      await expectTerminal(page, PROMPT);
    }
    await closeWindow(page, windowTitle);
    if (content) await expect(page.getByText(content)).toHaveCount(0);
  });
}

test("window fullscreen via button and title double-click", async ({
  page,
}) => {
  const bar = await openApp(page, "About Me");
  const windowed = (await box(bar)).width;
  const fullscreenBtn = () => titleBar(page, "About Me").locator("svg").nth(0);
  const width = async () => (await box(titleBar(page, "About Me"))).width;

  await fullscreenBtn().click();
  await expect.poll(width).toBeGreaterThanOrEqual(1400);

  await fullscreenBtn().click();
  await expect.poll(width).toBeCloseTo(windowed, -1);

  await titleBar(page, "About Me").locator("p").dblclick();
  await expect.poll(width).toBeGreaterThanOrEqual(1400);
});

test("window can be dragged by its title bar", async ({ page }) => {
  const bar = await openApp(page, "Contacts");
  const before = await box(bar);
  await page.mouse.move(before.x + 60, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + 160, before.y + 80, { steps: 12 });
  await page.mouse.up();

  const after = await box(titleBar(page, "Contacts"));
  expect(
    Math.abs(after.x - before.x) + Math.abs(after.y - before.y),
  ).toBeGreaterThan(50);
});

test("desktop icon can be dragged", async ({ page }) => {
  const icon = desktopIcon(page, "Education");
  const before = await box(icon);
  await page.mouse.move(before.x + before.width / 2, before.y - 20);
  await page.mouse.down();
  await page.mouse.move(before.x + 200, before.y + 150, { steps: 12 });
  await page.mouse.up();

  const after = await box(icon);
  expect(
    Math.abs(after.x - before.x) + Math.abs(after.y - before.y),
  ).toBeGreaterThan(50);
});

test.describe("Applications menu", () => {
  test("toggles open and closed", async ({ page }) => {
    const button = page.getByText("Applications", { exact: true });
    const reboot = page.getByText("Reboot", { exact: true });
    await button.click();
    await expect(reboot).toBeVisible();
    await expect(page.getByText("Shutdown", { exact: true })).toBeVisible();
    await button.click();
    await expect(reboot).toBeHidden();
  });

  test("launches an app and closes itself", async ({ page }) => {
    await openAppMenu(page);
    // the menu is rendered before the desktop icons, so the first match is the menu entry
    await page.getByText("Work History", { exact: true }).first().click();
    await expect(titleBar(page, "Work History")).toBeVisible();
    await expect(page.getByText("Reboot", { exact: true })).toBeHidden();
    await expect(page.getByText("Ruangguru").first()).toBeVisible();
  });

  test("closes when clicking the desktop", async ({ page }) => {
    await openAppMenu(page);
    await page.mouse.click(900, 600);
    await expect(page.getByText("Reboot", { exact: true })).toBeHidden();
  });

  test("closes when clicking the taskbar's empty area", async ({ page }) => {
    await openAppMenu(page);
    await page.mouse.click(700, 17); // between "Applications" and the wifi icon
    await expect(page.getByText("Reboot", { exact: true })).toBeHidden();
  });
});

test("time widget closes when clicking the taskbar's empty area", async ({
  page,
}) => {
  const clock = page
    .locator("p")
    .filter({ hasText: /^\d\d$/ })
    .filter({ visible: true })
    .first();
  const calendarOnScreen = async () =>
    ((await page.locator(".react-calendar").boundingBox())?.y ?? -1) >= 0;

  await clock.click();
  await expect.poll(calendarOnScreen).toBe(true);
  await page.mouse.click(700, 17);
  await expect.poll(calendarOnScreen).toBe(false);
});

test("taskbar clock opens a ticking time widget with calendar", async ({
  page,
}) => {
  const clock = page
    .locator("p")
    .filter({ hasText: /^\d\d$/ })
    .filter({ visible: true })
    .first();
  const calendarOnScreen = async () =>
    ((await page.locator(".react-calendar").boundingBox())?.y ?? -1) >= 0;
  const bigClock = page
    .locator("p")
    .filter({ hasText: /^\d\d:\d\d:\d\d$/ })
    .first();

  await clock.click();
  await expect.poll(calendarOnScreen).toBe(true);
  const first = await bigClock.innerText();
  await expect.poll(() => bigClock.innerText()).not.toBe(first);

  // long date line, date-fns "cccc, d LLLL yyyy" (e.g. "Thursday, 10 December 2026")
  const today = new Date();
  const longDate = `${today.toLocaleDateString("en-GB", { weekday: "long" })}, ${today.getDate()} ${today.toLocaleDateString("en-GB", { month: "long" })} ${today.getFullYear()}`;
  await expect(page.getByText(longDate, { exact: true })).toBeVisible();

  await clock.click();
  await expect.poll(calendarOnScreen).toBe(false);
});

test("wifi and info popovers", async ({ page }) => {
  const buttons = page.getByRole("button", { name: "button" });
  await buttons.first().click();
  await expect(page.getByText("Connected to the Internet")).toBeVisible();
  await page.keyboard.press("Escape");
  await buttons.last().click();
  await expect(page.getByText(/double click or single click/)).toBeVisible();
});

test("wifi icon follows the browser's online/offline state", async ({
  page,
  context,
}) => {
  const wifiButton = page.getByRole("button", { name: "button" }).first();

  await context.setOffline(true);
  await wifiButton.click();
  await expect(page.getByText("404 Internet Not Found")).toBeVisible();

  await context.setOffline(false);
  await expect(page.getByText("Connected to the Internet")).toBeVisible();
});

test("right-click menu opens, closes, and stays on screen", async ({
  page,
}) => {
  const menu = page.getByAltText("Desktop context menu");

  await page.mouse.click(800, 500, { button: "right" });
  await expect(menu).toBeVisible();
  expect(
    await menu.evaluate((i: HTMLImageElement) => i.naturalWidth),
  ).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);

  await page.mouse.click(800, 500, { button: "right" });
  await expect(menu).toBeVisible();
  await page.mouse.click(300, 700);
  await expect(menu).toHaveCount(0);

  await page.mouse.click(1430, 890, { button: "right" });
  const menuBox = await box(menu);
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(1440);
  expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(900);
});

test("shutdown dialog: cancel, then confirm runs shutdown", async ({
  page,
}) => {
  await openAppMenu(page);
  await page.getByText("Shutdown", { exact: true }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(
    dialog.getByText("Are you sure you want to shutdown the system?"),
  ).toBeVisible();
  // the least destructive action gets initial focus (SystemModal cancelRef)
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);

  await openAppMenu(page);
  await page.getByText("Shutdown", { exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Shutdown" })
    .click();
  await expect(page).toHaveURL(/\/shutdown\/process$/);
  await expect(page.getByText("Shutdown process is started")).toBeVisible();
  await expect(page).toHaveURL(/\/shutdown$/, { timeout: 15_000 });
});

test("reboot dialog: confirm reboots to /boot-up", async ({ page }) => {
  await openAppMenu(page);
  await page.getByText("Reboot", { exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: /reboot/i })
    .click();
  await expect(page).toHaveURL(/\/shutdown\/process\?reboot=true$/);
  await expect(page).toHaveURL(/\/boot-up$/, { timeout: 15_000 });
  await expect(page.getByText("Starting the site")).toBeVisible();
});

test("terminal app: startx is a no-op, reboot works", async ({ page }) => {
  await openApp(page, "Terminal");
  await expectTerminal(page, PROMPT);
  await terminalSurface(page).click();
  await runCommand(page, "help");
  await expectTerminal(page, /Available commands/);
  await runCommand(page, "startx");
  await expectTerminal(page, /already accessing the GUI/);
  await runCommand(page, "reboot");
  await expect(page).toHaveURL(/reboot=true/);
  await expect(page).toHaveURL(/\/boot-up$/, { timeout: 15_000 });
});

test("blog: intro, external link, and inline iframe", async ({ page }) => {
  await openApp(page, "Blog");
  const newTab = page.getByRole("link", { name: /Open in New Tab/ });
  await expect(newTab).toHaveAttribute("href", "https://blog.fahru.me");
  await expect(newTab).toHaveAttribute("target", "_blank");

  await page.getByRole("button", { name: "Read Here" }).click();
  await expect(page.getByRole("button", { name: "Read Here" })).toHaveCount(0);
  await expect(page.getByTitle("blog")).toHaveAttribute(
    "src",
    "https://blog.fahru.me",
  );
});

test("Chalkboard Cannons shows chalk dots on launch, maximize and restore", async ({
  page,
}) => {
  const name = "Chalkboard Cannons";
  const game = page.locator('iframe[title="chalkboard cannons"]');
  const loader = page.getByRole("status", {
    name: "Loading Chalkboard Cannons",
  });
  const url = "https://chalkboard-cannons.fahru.me/";
  for (const action of ["launch", "maximize", "restore"]) {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      url,
      async (route) => {
        await pending;
        await route.fulfill({
          contentType: "text/html",
          body: "<main>Game ready</main>",
        });
      },
      { times: 1 },
    );
    try {
      if (action === "launch") await openApp(page, name);
      else await titleBar(page, name).locator("svg").first().click();
      await expect(loader).toBeVisible();
      await expect(loader.locator("svg > g")).toHaveCount(3);
      await expect(loader).toHaveCSS("background-color", "rgb(35, 41, 44)");
      await expect(game).toHaveCSS("visibility", "hidden");
    } finally {
      release();
    }
    await expect(game).toBeVisible();
    await expect(game.contentFrame().getByText("Game ready")).toBeVisible();
    await expect(loader).toHaveCount(0);
  }
});

test("creative opens inline without a prompt", async ({ page }) => {
  await openApp(page, "Creative");
  await expect(page.getByRole("link", { name: /Open in New Tab/ })).toHaveCount(
    0,
  );
  await expect(page.getByTitle("creative")).toHaveAttribute(
    "src",
    "https://creative.fahru.me",
  );
});

test("fullscreen Creative fills the desktop below its title bar", async ({
  page,
}) => {
  const bar = await openApp(page, "Creative");
  await bar.locator("svg").first().click();
  const frame = page.locator('iframe[title="creative"]');
  await expect(frame).toBeVisible();
  for (const [width, height] of [
    [1440, 900],
    [1024, 540],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(bar).toHaveCSS("width", width + "px");
    const title = await box(bar);
    const gallery = await box(frame);
    expect(gallery.x).toBeCloseTo(0);
    expect(gallery.y).toBeCloseTo(title.y + title.height);
    expect(gallery.width).toBeCloseTo(width);
    expect(gallery.y + gallery.height).toBeCloseTo(height);
    await expect(frame).toHaveCSS("border-top-width", "0px");
  }
});

test("Hobby Projects is hidden from the desktop and Applications menu", async ({
  page,
}) => {
  await openAppMenu(page);
  await expect(page.getByText("Hobby Projects", { exact: true })).toHaveCount(
    0,
  );
});

test.skip("projects: demo image loads and links are correct", async ({
  page,
}) => {
  await openApp(page, "Hobby Projects");
  const img = page.getByAltText("Mathematic Hub: Equation Visualizer");
  await expect
    .poll(() =>
      img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0),
    )
    .toBe(true);
  await expect(page.getByRole("link", { name: /GitHub/ })).toHaveAttribute(
    "href",
    "https://github.com/mfakhrusy/math-hub",
  );
});

test("contacts: all links render", async ({ page }) => {
  await openApp(page, "Contacts");
  await expect(
    page.getByRole("link", { name: "hello@fahru.me" }),
  ).toHaveAttribute("href", "mailto:hello@fahru.me");
  await expect(page.locator(".react-markdown a")).toHaveCount(6);
});

test("about site: <ExternalLinkIcon /> in markdown renders as an icon", async ({
  page,
}) => {
  await openApp(page, "About Site");
  await expect(page.locator(".react-markdown svg.chakra-icon")).toHaveCount(3);
  await expect(page.locator(".react-markdown externallinkicon")).toHaveCount(0);
});

test("clicking an SVG while an icon is focused unfocuses it without errors", async ({
  page,
}) => {
  const icon = desktopIcon(page, "About Me");
  await icon.click();
  await expect(icon).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  // the info button's icon is an <svg>, whose className is not a string
  await page
    .getByRole("button", { name: "button" })
    .last()
    .locator("svg")
    .click();
  await expect(icon).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("reloading /desktop keeps working", async ({ page }) => {
  await page.reload();
  await expect(page.getByText("Applications", { exact: true })).toBeVisible();
  await openApp(page, "Education");
});
