import React from "react";

export function ChalkDots({ still = false }) {
  return (
    <div
      role="status"
      aria-label="Loading Chalkboard Cannons"
      style={{
        display: "grid",
        placeItems: "center",
        height: "100%",
        background: "#23292c",
      }}
    >
      <style>{`
        @keyframes chalk-pulse {
          0%, 60%, 100% { opacity: .28 }
          25% { opacity: 1 }
        }
        @media (prefers-reduced-motion: no-preference) {
          .chalk-pulse { animation: chalk-pulse 1.2s ease-in-out infinite both }
        }
      `}</style>
      <svg
        aria-hidden="true"
        width="64"
        height="24"
        viewBox="0 0 64 24"
        fill="#eef0ea"
      >
        {[-12, 95, 212].map((angle, i) => (
          <g
            key={angle}
            className={still ? undefined : "chalk-pulse"}
            style={{ animationDelay: i * 200 + "ms" }}
            transform={`translate(${12 + i * 20} 12) rotate(${angle})`}
          >
            <path d="M-5 -1L-4 -3.4 -1 -5 2 -4.6 4.7 -2 5 1 3.2 4 0 5 -3.5 4 -5 1Z" />
            <path
              fill="#23292c"
              opacity=".65"
              d="M-4 1l5 -2 -2 1.4zM0 3l4 -2 -1.2 1.2zM-2 -3h1v1h-1zM2 -2h.7v.8H2z"
            />
            <path
              opacity=".6"
              d="M-5 3h1v1h-1zM2 -6h1v1H2zM5 2h.8v.8H5zM-6 -2h.8v.8H-6z"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
