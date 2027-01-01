import React from "react";
import { createRoot } from "react-dom/client";
import { Loading } from "./ChalkShot.stories.jsx";
import {
  Collection,
  Compare,
  MokaVsPetal,
  OnDesktop,
} from "./Icons.stories.jsx";
import {
  Collection as Slate,
  OnDesktop as SlateDesktop,
  OnMobile,
} from "./Slate.stories.jsx";
function Page() {
  const [i, set] = React.useState(0),
    Story = [
      SlateDesktop,
      Loading,
      OnMobile,
      Slate,
      Collection,
      Compare,
      MokaVsPetal,
      OnDesktop,
    ][i];
  return (
    <>
      <div
        style={{
          background: "#191722",
          font: "14px system-ui",
          padding: "10px 3%",
          borderBottom: "1px solid #373447",
        }}
      >
        {[
          "Slate desktop",
          "Cannon loading",
          "Slate mobile",
          "Slate",
          "Petal",
          "Compare",
          "Moka vs Petal",
          "Petal desktop",
        ].map((v, j) => (
          <button
            style={{
              color: i === j ? "#191722" : "white",
              background: i === j ? "#ffb6c6" : "transparent",
              border: 0,
              padding: 8,
              cursor: "pointer",
            }}
            key={v}
            aria-pressed={i === j}
            onClick={() => set(j)}
          >
            {v}
          </button>
        ))}
      </div>
      <Story />
    </>
  );
}
createRoot(document.querySelector("#root")).render(<Page />);
