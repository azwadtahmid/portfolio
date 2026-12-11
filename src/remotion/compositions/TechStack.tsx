import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { skills } from "../../data/profile";
import { useSpring } from "../common";
import { C, clamp, SANS } from "../theme";
import { useAutoHeight, type AutoHeightProps } from "../useAutoHeight";

export const TECH_DURATION = 150;

const FEATURED = new Set([
  "Retrieval-augmented generation (RAG)",
  "LLM integration",
  "Embeddings & vector search (Qdrant)",
  "Java",
  "Python",
  "TypeScript",
  "React",
  "FastAPI",
  "scikit-learn",
  "PostgreSQL",
  "Qdrant Cloud (vector search)",
  "GitHub Actions",
  "Docker",
]);

const Pill: React.FC<{ label: string; delay: number; sweepAt: number }> = ({ label, delay, sweepAt }) => {
  const frame = useCurrentFrame();
  const s = useSpring();
  const pop = s(delay, { damping: 13, stiffness: 180 });
  // A highlight sweeps through each group; featured pills keep their white fill.
  const pass = interpolate(frame, [sweepAt, sweepAt + 5, sweepAt + 13], [0, 1, 0], clamp);
  const keep = FEATURED.has(label) ? interpolate(frame, [sweepAt, sweepAt + 6], [0, 1], clamp) : 0;
  const hl = Math.max(pass, keep);
  return (
    <span
      style={{
        display: "inline-block",
        padding: "9px 14px",
        borderRadius: 4,
        fontSize: 15,
        lineHeight: 1.2,
        fontWeight: 500,
        background: interpolateColors(hl, [0, 1], ["#272626", "#f2f1f0"]),
        color: interpolateColors(hl, [0, 1], ["#e7e5e3", "#121212"]),
        boxShadow: `inset 0 0 0 1px ${interpolateColors(hl, [0, 1], ["#333131", "#f2f1f0"])}`,
        opacity: interpolate(pop, [0, 0.3], [0, 1], clamp),
        scale: String(interpolate(pop, [0, 1], [0.6, 1])),
        translate: `0 ${interpolate(pop, [0, 1], [12, 0])}px`,
      }}
    >
      {label}
    </span>
  );
};

export const TechStack: React.FC<AutoHeightProps> = ({ onHeight }) => {
  const frame = useCurrentFrame();
  const { width: w } = useVideoConfig();
  const ref = useAutoHeight<HTMLDivElement>(onHeight);
  const mobile = w < 760;
  const cols = mobile ? 1 : w < 1100 ? 2 : 3;
  const head = interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: C.ink }}>
      <div ref={ref} style={{ width: mobile ? "auto" : "min(1110px, 86%)", margin: "0 auto", padding: mobile ? "40px 20px 40px" : "40px 0 60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24, marginBottom: mobile ? 36 : 56 }}>
          <h2
            style={{
              margin: 0,
              fontSize: mobile ? 44 : 66,
              fontWeight: 500,
              letterSpacing: "-0.035em",
              opacity: head,
              translate: `0 ${(1 - head) * 30}px`,
            }}
          >
            Tech Stack
          </h2>
          <p style={{ margin: mobile ? "8px 0 0" : "28px 0 0", color: C.grey, fontSize: 15, lineHeight: 1.6, maxWidth: 190, opacity: head }}>
            The tools behind my work, from models to deployment.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, columnGap: 38, rowGap: mobile ? 44 : 64 }}>
          {skills.map((g, gi) => {
            const gd = 8 + gi * 15;
            const t = interpolate(frame, [gd, gd + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const step = mobile ? 0 : (gi % cols) * 60;
            return (
              <div key={g.title} style={{ marginTop: step }}>
                <div style={{ height: 3, background: "#d9d7d5", transformOrigin: "0 50%", scale: `${t} 1`, marginBottom: 26 }} />
                <h3 style={{ margin: 0, fontSize: mobile ? 27 : 31, fontWeight: 500, lineHeight: 1.15, letterSpacing: "-0.02em", opacity: t, translate: `0 ${(1 - t) * 16}px` }}>
                  {g.title}
                </h3>
                <p style={{ margin: "14px 0 22px", fontSize: 13.5, color: C.grey, lineHeight: 1.55, maxWidth: 280, opacity: t }}>{g.note}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {g.items.map((it, pi) => (
                    <Pill key={it} label={it} delay={gd + 8 + pi * 2.2} sweepAt={gd + 26 + pi * 3} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
