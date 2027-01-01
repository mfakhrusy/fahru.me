import React from "react";

export const cycleMs = 2000;
const clamp = (x) => Math.max(0, Math.min(1, x));
const gold = "#ffd84d",
  white = "#eef0ea",
  pink = "#ff7eb0",
  board = "#23292c";
// The quadratic flight path has constant horizontal speed.
const x = (t) => 45 + 159 * t;
const y = (t) => 76 - 181 * t + 192 * t * t;

export function ChalkFrame({ phase }) {
  const t = clamp((phase - 0.06) / 0.59);
  const impact = clamp((phase - 0.65) / 0.19);
  const opacity = 1 - clamp((phase - 0.79) / 0.2);
  const path =
    "M45 76 Q" +
    (45 + 79.5 * t) +
    " " +
    (76 - 90.5 * t) +
    " " +
    x(t) +
    " " +
    y(t);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 144"
      width="240"
      height="144"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke={white} strokeWidth="2.6">
        <path d="M9 101l44 -.4m124 .4 54 -.4" opacity=".36" strokeWidth="1.6" />
        <path d="M16 91l19-23 12 10-24 18Z" fill={board} stroke={gold} />
        <path d="M34 67l14 12" stroke={gold} strokeWidth="4" />
        <circle cx="23" cy="92" r="8.5" stroke={gold} fill={board} />
        <circle cx="23" cy="92" r="2.5" stroke="none" fill={gold} />
        <g stroke={pink}>
          <circle cx="204" cy="87" r="13" />
          <circle cx="204" cy="87" r="6.5" />
          <circle cx="204" cy="87" r="2" fill={pink} stroke="none" />
        </g>
        <g opacity={opacity}>
          <path d={path} strokeWidth="2.3" />
          <path
            d={path}
            strokeWidth="1.3"
            strokeDasharray="3 2 7 4 1 2"
            transform="translate(0 1.6)"
            opacity=".5"
          />
          {Array.from({ length: 18 }, (_, i) => {
            const at = (i + 1) / 20;
            return (
              <circle
                key={i}
                cx={x(at)}
                cy={y(at) + 3 + Math.sin(i * 17) * 2}
                r={i % 3 === 0 ? 0.9 : 0.5}
                fill={white}
                stroke="none"
                opacity={t > at ? 0.55 : 0}
              />
            );
          })}
          {phase >= 0.06 && phase < 0.65 && (
            <circle cx={x(t)} cy={y(t)} r="3.5" fill={white} stroke="none" />
          )}
        </g>
        {impact > 0 && impact < 1 && (
          <g stroke={pink} opacity={1 - impact}>
            {[-110, -70, -27, 15, 150].map((angle) => (
              <path
                key={angle}
                transform={"translate(204 87) rotate(" + angle + ")"}
                d={"M" + (15 + impact * 6) + " 0h" + (3 + impact * 5)}
              />
            ))}
          </g>
        )}
      </g>
      {/* Hand-lettered Loading… keeps the mark independent of web fonts. */}
      <g
        stroke={white}
        strokeWidth="2.1"
        transform="translate(79 114) skewX(-7)"
      >
        <path d="M2 0V14L10 13 M17 5C10 4 10 15 16 14C22 13 21 5 17 5Z M30 6C23 2 20 15 26 14Q29 14 30 8M30 5V14 M41 6C34 1 31 15 37 14Q41 13 41 9M42 0L41 14 M47 5V14M47 1v.2 M52 5V14Q55 4 58 5T61 14 M72 6C65 2 62 15 68 14Q72 13 72 8M72 5V16Q71 23 65 19" />
        <path d="M78 14h.1M83 14h.1M88 14h.1" strokeWidth="2.7" />
      </g>
    </svg>
  );
}

export function ChalkShot({ still = false }) {
  const [phase, setPhase] = React.useState(0);
  const [reduced, setReduced] = React.useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  React.useEffect(() => {
    if (still || reduced) return;
    let frame,
      last = -Infinity;
    const start = performance.now();
    function draw(time) {
      if (time - last >= 1000 / 30 - 1) {
        setPhase(((time - start) % cycleMs) / cycleMs);
        last = time;
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [still, reduced]);
  return (
    <div
      role="status"
      aria-label="Loading Chalkboard Cannons"
      style={{
        display: "grid",
        placeItems: "center",
        height: "100%",
        background: board,
      }}
    >
      <ChalkFrame phase={still || reduced ? 0.65 : phase} />
    </div>
  );
}
