import React, { useState } from "react";
const apps = [
  "profile",
  "site",
  "mail",
  "education",
  "work",
  "projects",
  "blog",
  "creative",
  "terminal",
  "launcher",
  "restart",
  "shutdown",
];
const labels = [
  "About Me",
  "About Site",
  "Contacts",
  "Education",
  "Work History",
  "Hobby Projects",
  "Blog",
  "Creative",
  "Terminal",
  "Applications",
  "Restart",
  "Shutdown",
];
const old = [
  "config-users",
  "info",
  "email",
  "education",
  "resume",
  "games",
  "book",
  "app-other",
  "terminal",
  "app-other",
  "restart",
  "shutdown",
];
const asset = (x) => window.assets?.[x] || x;
import palettes from "./palettes.json";
const schemes = Object.keys(palettes),
  styles = ["Gloss", "Print", "Tile", "Tube"];
const src = (i, p, s) =>
  asset(s === "Moka" ? "moka/" + old[i] + ".png" : "sets/" + p + "/" + s + "/" + apps[i] + ".svg");
export default { title: "Desktop / Petal", parameters: { layout: "fullscreen" } };
function Pick({ title, items, value, choose, swatch = false }) {
  return (
    <div className="choices">
      <b>{title}</b>
      {items.map((x) => (
        <button key={x} aria-pressed={value === x} onClick={() => choose(x)}>
          {swatch && (
            <span className="dots">
              {palettes[x].map((c) => (
                <i key={c} style={{ background: "#" + c }} />
              ))}
            </span>
          )}
          {x}
        </button>
      ))}
    </div>
  );
}
let selection = { palette: "Original", style: "Gloss" };
function Review({ mode = "Collection" }) {
  const desktop = mode === "Desktop",
    matrix = mode === "Compare",
    compare = mode === "Moka vs Petal";
  const [p, P] = useState(selection.palette),
    [s, S] = useState(selection.style),
    [size, Z] = useState(desktop ? 70 : matrix ? 70 : 96),
    [bg, B] = useState(desktop ? "Wallpaper" : "Ink"),
    [index, I] = useState(2);
  const icon = (i, p, s) => (
    <img
      key={p + s + i}
      src={src(i, p, s)}
      width={size}
      height={size}
      alt={s + " " + labels[i]}
      title={s === "Moka" ? s : p + " · " + s + " · " + labels[i]}
    />
  );
  return (
    <main
      style={{
        background: "#191722",
        color: "#fff",
        font: "14px system-ui",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>{`
 button,select{font:inherit;font-size:13px;color:#ddd9ee;background:transparent;border:0;border-radius:7px;padding:7px 10px;cursor:pointer}
 button:hover{background:#403851}button[aria-pressed=true]{color:#221f30;background:#ffb6c6;font-weight:600}
 nav,.choices,.dots{display:flex;align-items:center;gap:4px;flex-wrap:wrap}nav{padding:12px 3%;gap:10px 24px;border-bottom:1px solid #403851}
 .choices b{color:#b8b1c9;font-size:12px;margin-right:5px}.dots{display:inline-flex;gap:0;margin-right:6px;vertical-align:middle}
 .dots i{width:9px;height:12px}.dots i:first-child{border-radius:4px 0 0 4px}.dots i:last-child{border-radius:0 4px 4px 0}
 select{background:#3b344f}figure{margin:0;text-align:center}figcaption{margin-top:6px;font-weight:500}img{vertical-align:middle}table{margin:auto;text-align:center;border-spacing:6px}td,th{padding:5px}th{font-weight:600}td{background:#8882a11c;border-radius:12px}th:first-child{text-align:left}td button{padding:4px 12px}
 `}</style>
      <nav>
        {matrix ? (
          <label>
            Compare all 24 combinations　
            <select value={index} onChange={(e) => I(+e.target.value)}>
              {labels.map((x, i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <>
            <Pick
              title="Palette"
              items={schemes}
              value={p}
              choose={(x) => {
                selection.palette = x;
                P(x);
              }}
              swatch
            />
            <Pick
              title="Style"
              items={styles}
              value={s}
              choose={(x) => {
                selection.style = x;
                S(x);
              }}
            />
          </>
        )}
        <Pick title="Size" items={[24, 30, 70, 96, 144]} value={size} choose={Z} />
        <Pick title="Background" items={["Ink", "Paper", "Wallpaper"]} value={bg} choose={B} />
        {compare && (
          <span>
            Moka on the left · {p} {s} on the right
          </span>
        )}
      </nav>
      <section
        style={{
          flex: 1,
          overflow: "auto",
          background:
            bg === "Wallpaper"
              ? "center / cover url(" + asset("wallpapers/debian-uwu.png") + ")"
              : bg === "Paper"
                ? "#faf6ee"
                : "#252237",
          color: bg === "Paper" ? "#302a43" : "white",
          textShadow: bg === "Wallpaper" ? "0 1px 3px black" : "none",
          padding: matrix ? 12 : "3%",
          display: matrix ? "block" : "grid",
          gridTemplateColumns: desktop
            ? "repeat(2," + Math.max(106, size) + "px)"
            : "repeat(auto-fit,minmax(min(100%," +
              Math.max(compare ? size * 2 + 32 : size + 44, compare ? 210 : 140) +
              "px),1fr))",
          gap: desktop ? 14 : 28,
          alignContent: desktop ? "start" : "center",
        }}
      >
        {matrix ? (
          <table>
            <thead>
              <tr>
                <th>{labels[index]}</th>
                {styles.map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {schemes.map((a) => (
                <tr key={a}>
                  <th>{a}</th>
                  {styles.map((b) => (
                    <td style={{ minWidth: 112 }} key={b}>
                      {icon(index, a, b)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          apps.slice(0, desktop ? 9 : 12).map((x, i) => (
            <figure key={x}>
              {compare && icon(i, p, "Moka")}
              {icon(i, p, s)}
              <figcaption>{labels[i]}</figcaption>
            </figure>
          ))
        )}
      </section>
    </main>
  );
}
export const Collection = () => <Review />;
export const Compare = () => <Review mode="Compare" />;
export const MokaVsPetal = () => <Review mode="Moka vs Petal" />;
export const OnDesktop = () => <Review mode="Desktop" />;
