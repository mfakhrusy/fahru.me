import React from "react";
import { ChalkDots } from "../src/components/shared/ChalkDots";
import { asset } from "./icons.js";

export default {
  title: "Desktop / Chalkboard Cannons",
  parameters: { layout: "fullscreen" },
};

export function Loading() {
  const [replay, restart] = React.useReducer((n) => n + 1, 0);
  const [still, toggle] = React.useState(false);
  const [full, maximize] = React.useState(false);
  return (
    <main
      className="shot-preview"
      style={{
        backgroundImage: 'url("' + asset("wallpapers/debian-uwu.png") + '")',
      }}
    >
      <style>{`
 .shot-preview{font:14px system-ui,sans-serif;color:white;background:#55445c center;display:flex;flex-direction:column;height:100dvh;min-height:300px}
 .shot-preview nav{background:#21282e;display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:8px 12px}
 .shot-preview button{font:inherit;cursor:pointer;color:white;background:#39454f;border:0;padding:7px 12px;border-radius:5px}
 .shot-preview button:hover{background:#52626f}
 .shot-preview label{display:flex;align-items:center;gap:5px;cursor:pointer}
 .shot-preview section{display:grid;grid-template-rows:35px minmax(0,1fr);width:min(1000px,94%);height:min(635px,calc(100% - 100px));margin:auto;overflow:hidden;border-radius:10px}
 .shot-preview section.full{width:100%;flex:1;border-radius:0}
 .shot-preview header{display:grid;place-items:center;background:#8e738d;font-size:16px;font-weight:600;letter-spacing:.05em}
 `}</style>
      <nav>
        <button onClick={restart}>Replay</button>
        <button onClick={() => maximize(!full)}>
          {full ? "Windowed" : "Fullscreen"}
        </button>
        <label>
          <input
            type="checkbox"
            checked={still}
            onChange={(e) => toggle(e.target.checked)}
          />
          Reduced motion
        </label>
      </nav>
      <section className={full ? "full" : ""}>
        <header>Chalkboard Cannons</header>
        <ChalkDots key={replay} still={still} />
      </section>
    </main>
  );
}
