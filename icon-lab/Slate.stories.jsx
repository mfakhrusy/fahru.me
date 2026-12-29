import React from "react";
import { apps, labels, old, asset } from "./icons.js";

export default {
  title: "Desktop / Slate",
  parameters: { layout: "fullscreen" },
};

export function Collection() {
  const [size, resize] = React.useState(70);
  const [background, setBackground] = React.useState("Charcoal");
  const [reference, compare] = React.useState("None");
  const backdrops = {
    Charcoal: "#303842",
    Paper: "#F5F4ED",
    Wallpaper:
      'center / cover url("' + asset("wallpapers/debian-uwu.png") + '")',
  };
  const options = (title, values, current, change) => (
    <label>
      {title}{" "}
      <select
        style={{
          font: "inherit",
          color: "#fff",
          background: "#364554",
          padding: 6,
          border: "1px solid #647788",
          borderRadius: 3,
        }}
        value={current}
        onChange={(e) => change(values[e.target.selectedIndex])}
      >
        {values.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <main
      style={{
        font: "14px system-ui",
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        color: "white",
      }}
    >
      <header
        style={{
          background: "#1b252f",
          padding: "16px 4%",
          display: "flex",
          gap: 20,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <strong style={{ fontSize: 20, marginRight: "auto" }}>Slate</strong>
        {options("Size (px)", [24, 30, 48, 70, 96, 144], size, resize)}
        {options(
          "Background",
          Object.keys(backdrops),
          background,
          setBackground,
        )}
        {options("Show on left", ["None", "Moka", "Petal"], reference, compare)}
      </header>
      <section
        style={{
          background: backdrops[background],
          color: background === "Paper" ? "#21313f" : "white",
          flex: 1,
          padding: "4%",
          display: "grid",
          gap: "32px 12px",
          alignContent: "center",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(min(100%," +
            Math.max(135, size * (reference === "None" ? 1 : 2) + 32) +
            "px),1fr))",
        }}
      >
        {apps.map((app, i) => (
          <figure key={app} style={{ margin: 0, textAlign: "center" }}>
            {reference !== "None" && (
              <img
                width={size}
                height={size}
                src={asset(
                  reference === "Moka"
                    ? "moka/" + old[i] + ".png"
                    : "petal/" + app + ".svg",
                )}
                alt={reference + " " + labels[i]}
              />
            )}
            <img
              width={size}
              height={size}
              src={asset("slate/" + app + ".svg")}
              alt={"Slate " + labels[i]}
            />
            <figcaption style={{ marginTop: 6 }}>{labels[i]}</figcaption>
          </figure>
        ))}
      </section>
    </main>
  );
}
