import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, clamp, SANS } from "../theme";

export const SPLASH_DURATION = 54;

/** "Get to know Azwad's work." — a short card that plays before the chat opens. */
export const AskSplash: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const words = ["Get", "to", "know", "Azwad’s", "work."];
  const out = interpolate(frame, [42, SPLASH_DURATION], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#141313", fontFamily: SANS, color: C.ink, justifyContent: "center", padding: 28, opacity: out }}>
      {/* a small neural lattice that wires itself up */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, opacity: 0.35 }} aria-hidden>
        {new Array(14).fill(0).map((_, i) => {
          const x1 = random(`a${i}`) * w;
          const y1 = random(`b${i}`) * h;
          const x2 = random(`c${i}`) * w;
          const y2 = random(`d${i}`) * h;
          const t = interpolate(frame, [i * 1.5, i * 1.5 + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke="#6b6866" strokeWidth={0.8} />
              <circle cx={x1} cy={y1} r={2} fill="#8d8a88" />
            </g>
          );
        })}
      </svg>
      <div style={{ fontSize: Math.min(34, w * 0.09), fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.02em", position: "relative" }}>
        {words.map((wd, i) => {
          const t = interpolate(frame, [4 + i * 3, 16 + i * 3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: t, translate: `0 ${(1 - t) * 18}px`, filter: `blur(${(1 - t) * 6}px)` }}>
              {wd}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
