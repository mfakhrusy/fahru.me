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

// Match DesktopDragArea: local apps first, then markdown apps.
const shortcuts = [
  "projects",
  "blog",
  "creative",
  "terminal",
  "profile",
  "site",
  "mail",
  "education",
  "work",
];

export function OnDesktop() {
  const [selected, select] = React.useState(null);
  const [open, toggle] = React.useState(false);
  const [theme, switchTheme] = React.useState("Slate");
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  function close() {
    toggle(false);
    select(null);
  }
  function icon(name, size) {
    const path =
      theme === "Moka"
        ? "moka/" + old[apps.indexOf(name)] + ".png"
        : theme.toLowerCase() + "/" + name + ".svg";
    return (
      <img
        src={asset(path)}
        width={size}
        height={size}
        alt=""
        draggable={false}
      />
    );
  }
  function shortcut(name, menu = false) {
    return (
      <button
        type="button"
        key={name}
        className={menu ? "entry" : "shortcut"}
        aria-pressed={selected === name}
        onClick={() => {
          select(name);
          toggle(false);
        }}
      >
        {icon(name, menu ? 30 : 70)}
        {labels[apps.indexOf(name)]}
      </button>
    );
  }
  return (
    <main
      className="slate-screen"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <style>{`
 .slate-screen{font:16px/1.5 system-ui,sans-serif;color:white;display:flex;flex-direction:column;height:100dvh;position:relative;background:#8e738d;user-select:none}
 .slate-screen button,.slate-screen select{font:inherit;background:transparent;color:inherit;border:0;cursor:pointer;display:flex;align-items:center;gap:8px;padding:0}
 .slate-screen header{height:35px;display:flex;align-items:center;flex:none;font-size:15px;border-bottom:1px solid #0002;box-sizing:border-box}
 .slate-screen header button{height:100%;padding-right:8px;border-right:1px solid #ffffff44}
 .slate-screen header button:hover,.slate-screen header button[aria-expanded=true],.slate-screen .entry:hover{background:#7f677f}
 .slate-screen select{margin-left:auto;padding:3px 5px;font-size:13px}
 .slate-screen option{color:#253340;background:white}
 .slate-screen time{padding:0 16px;border-left:1px solid #ffffff44;font-variant-numeric:tabular-nums}
 .slate-screen section{flex:1;display:flex;gap:15px;align-items:flex-start;align-content:flex-start;flex-wrap:wrap;overflow:auto;background-position:center}
 .slate-screen .shortcut{width:70px;flex-direction:column;text-align:center;font-size:12px;font-weight:600;gap:0;border-radius:8px}
 .slate-screen .shortcut:hover{background:#0002}
 .slate-screen .shortcut[aria-pressed=true]{background:#0005}
 .slate-screen button:focus-visible{outline:2px solid white;outline-offset:-2px}
 .slate-screen aside{position:absolute;top:35px;left:0;background:#8e738d;padding:16px;box-sizing:border-box;width:min(400px,100%);max-height:calc(100% - 35px);overflow:auto;border:1px solid #0002}
 .slate-screen .entries{display:grid;grid-template-columns:40% 60%}
 .slate-screen .entries>span{padding-top:8px;border-right:1px solid #0002}
 .slate-screen .entry{padding:8px;border-radius:5px;width:100%;text-align:left}
 .slate-screen footer{display:flex;border-top:1px solid #0002;margin-top:8px;padding-top:8px}
 @media(max-width:750px){.slate-screen section{gap:8px 0;background-repeat:no-repeat}.slate-screen .shortcut{width:80px;padding-top:5px}}
 @media(max-width:400px){.slate-screen .entries{display:block}.slate-screen .entries>span{display:none}.slate-screen time{padding:0 6px}.slate-screen header svg{display:none}}
 `}</style>
      <header>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            toggle(!open);
            select(null);
          }}
        >
          {icon("launcher", 25)}Applications
        </button>
        <select
          aria-label="Icon theme"
          value={theme}
          onChange={(e) => switchTheme(e.target.value)}
        >
          {["Slate", "Moka", "Petal"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          style={{ margin: "0 14px" }}
        >
          <path
            d="M2 7Q10 0 18 7 M5 10Q10 5 15 10 M8 13Q10 11 12 13"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="10" cy="16" r="1" fill="currentColor" />
        </svg>
        <time>{now.toTimeString().slice(0, 5)}</time>
      </header>
      <section
        aria-label="Desktop shortcuts"
        style={{
          backgroundImage: 'url("' + asset("wallpapers/debian-uwu.png") + '")',
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {shortcuts.map((name) => shortcut(name))}
      </section>
      {open && (
        <aside aria-label="Applications">
          <div className="entries">
            <span>All</span>
            <div>{shortcuts.map((name) => shortcut(name, true))}</div>
          </div>
          <footer>
            {shortcut("shutdown", true)}
            {shortcut("restart", true)}
          </footer>
        </aside>
      )}
    </main>
  );
}
