# Desktop icons

Open **Desktop → Slate → On Desktop** to preview the shortcuts against the Debian wallpaper. Use the taskbar selector to switch between Slate, Moka and Petal. Click Applications for menu sizes. This preview only selects icons. It does not launch applications or perform power actions.

Open **Desktop → Slate → On Mobile** for the touch layout without a taskbar. Choose a screen size, rotate it, or switch icon themes. The preview scales to fit the canvas while preserving the selected screen dimensions.

Open **Desktop → Slate → Collection** for the flat, shadow-free [Slate icons](../public/icons/slate). Use the dropdowns to compare against Moka or Petal at desktop and menu sizes.

## Petal

Explore all 12 icons in six palettes and four styles. This Storybook is independent of the website build and uses the site's original wallpaper and Moka icons for comparison.

From the repository root, with Node.js 24 and npm installed, run

```sh
cd icon-lab
npm install
npm run storybook
```

Open [Storybook](http://localhost:6006). **Compare** shows all 24 combinations for one icon. **Collection** shows a full set. **Moka vs Petal** puts Moka on the left. **On Desktop** uses the site's wallpaper and 70 px icons.

## Files

- [SVG sets](public/sets) are organized by palette, style and icon name.
- [Original drawings](public/petal) and [variants.py](variants.py) generate the sets and palette swatches. Run `python3 variants.py` here after editing them.
- `npm run build` creates a static Storybook in `storybook-static/`.
- `node review.mjs` exports a standalone offline preview to `Petal-Studio.html`.

## Reference artwork

[Moka](https://snwh.org/moka) by Sam Hewitt ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Debian wallpaper credited on the site to PineAndApplePizza/open-wallpapers and u/Ishaan_P ([GPL](https://www.gnu.org/licenses/gpl-3.0.html)).
