https://linux.fahru.me site repository.

[![CI](https://github.com/mfakhrusy/fahru.me/actions/workflows/ci.yml/badge.svg)](https://github.com/mfakhrusy/fahru.me/actions/workflows/ci.yml)

## Feature flags

- `?terminal=next` switches to the experimental React terminal (no xterm.js);
  `?terminal=classic` switches back. The choice is remembered in
  `localStorage` (`flag:terminal`). See `src/lib/featureFlags.ts`.

## End-to-end tests

Playwright tests live in `e2e/` and cover the boot/home terminal, the desktop
(apps, windows, taskbar, menus, shutdown/reboot) and the touch layout
(iPhone 13 emulation), each run against both terminal variants.

```sh
npx playwright install chromium   # once
npm run test:e2e                  # reuses a running `npm run dev`, or starts one
npm run test:e2e:ui               # interactive mode

# against a production build served by wrangler
npm run build:cloudflare
npx wrangler dev -c dist/fahru_dot_me/wrangler.json --port 8789
E2E_BASE_URL=http://localhost:8789 npm run test:e2e
```

Any uncaught exception or `console.error` fails a test (see `e2e/fixtures.ts`).

CI (`.github/workflows/ci.yml`) runs `npm run check`, the Cloudflare build,
and the full e2e suite against the production build on every push to `main`
and on pull requests.
