import fs from "node:fs";
import { build } from "vite";
const result = await build({
  publicDir: false,
  build: {
    write: false,
    lib: { entry: "preview.jsx", formats: ["iife"], name: "Preview" },
    minify: true,
  },
  define: { "process.env.NODE_ENV": '"production"' },
});
let assets = {};
for (const [dir, folder] of [
  ["moka", "../public/icons"],
  ["sets", "public/sets"],
  ["slate", "../public/icons/slate"],
  ["petal", "public/petal"],
])
  for (let f of fs
    .readdirSync(folder, { recursive: dir !== "moka" })
    .filter((f) => f.match(/\.(png|svg)$/)))
    assets[dir + "/" + f.replaceAll("\\", "/")] =
      "data:image/" +
      (dir === "moka" ? "png" : "svg+xml") +
      ";base64," +
      fs.readFileSync(folder + "/" + f).toString("base64");
assets["wallpapers/debian-uwu.png"] =
  "data:image/png;base64," +
  fs
    .readFileSync("../public/images/desktop-bg/debian-uwu.png")
    .toString("base64");
fs.writeFileSync(
  "Petal-Studio.html",
  '<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>Petal · Fahru</title><body style="margin:0;background:#191722"><div id="root"></div><script>window.assets=' +
    JSON.stringify(assets) +
    ";" +
    result[0].output[0].code.replaceAll("</script", "<\\/script") +
    "</script>",
);
