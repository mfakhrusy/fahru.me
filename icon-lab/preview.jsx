import React from "react";
import { createRoot } from "react-dom/client";
import {
  Collection,
  Compare,
  MokaVsPetal,
  OnDesktop,
} from "./Icons.stories.jsx";
import { Collection as Slate } from "./Slate.stories.jsx";
function Page() {
  const [i, set] = React.useState(0),
    Story = [Slate, Collection, Compare, MokaVsPetal, OnDesktop][i];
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
        {["Slate", "Petal", "Compare", "Moka vs Petal", "Desktop"].map(
          (v, j) => (
            <button key={v} aria-pressed={i === j} onClick={() => set(j)}>
              {v}
            </button>
          ),
        )}
      </div>
      <Story />
    </>
  );
}
createRoot(document.querySelector("#root")).render(<Page />);
