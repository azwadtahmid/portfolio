import { evolvePath } from "@remotion/paths";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { timeline, type TimelineItem } from "../../data/profile";
import { useSpring } from "../common";
import { C, clamp, SANS } from "../theme";
import { useAutoHeight, type AutoHeightProps } from "../useAutoHeight";

export const TIMELINE_DURATION = 170;

const Entry: React.FC<{ it: TimelineItem; t: number; compact?: boolean }> = ({ it, t, compact }) => (
  <div style={{ opacity: t, translate: `0 ${(1 - t) * 22}px` }}>
    {it.badge && (
      <span
        style={{
          display: "inline-block",
          fontSize: 11,
          padding: "4px 8px",
          borderRadius: 3,
          background: it.badge === "Current role" ? C.ink : "transparent",
          color: it.badge === "Current role" ? "#141414" : C.ink,
          border: `1px solid ${C.ink}`,
          marginBottom: 12,
        }}
      >
        {it.badge}
      </span>
    )}
    <div style={{ fontSize: 13, color: C.grey, marginBottom: 10 }}>{it.date}</div>
    <div style={{ fontSize: compact ? 21 : 23, fontWeight: 500, lineHeight: 1.18, letterSpacing: "-0.02em" }}>{it.title}</div>
    <div style={{ fontSize: 15, color: "#cbc8c5", marginTop: 8 }}>{it.org}</div>
    <p style={{ fontSize: 13.5, color: C.grey, lineHeight: 1.55, margin: "10px 0 0" }}>{it.desc}</p>
  </div>
);

const Dot: React.FC<{ x: number; y: number; p: number; first?: boolean }> = ({ x, y, p, first }) => (
  <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p * 2)}>
    <circle r={first ? 19 : 17} fill={first ? C.ink : C.bg} stroke={C.ink} strokeWidth={1.6} />
    <circle r={4.5} fill={first ? "#141414" : C.ink} />
  </g>
);

export const Timeline: React.FC<AutoHeightProps> = ({ onHeight }) => {
  const frame = useCurrentFrame();
  const { width: w } = useVideoConfig();
  const ref = useAutoHeight<HTMLDivElement>(onHeight);
  const s = useSpring();
  const mobile = w < 820;
  const head = interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  const header = (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20, marginBottom: mobile ? 40 : 70 }}>
      <h2 style={{ margin: 0, fontSize: mobile ? 44 : 66, fontWeight: 500, letterSpacing: "-0.035em", opacity: head, translate: `0 ${(1 - head) * 30}px` }}>
        Experience.
      </h2>
      <p style={{ margin: mobile ? "6px 0 0" : "26px 0 0", color: C.grey, fontSize: 15, lineHeight: 1.6, textAlign: "left", opacity: head }}>
        Current roles.
        <br />
        Back to the foundations.
      </p>
    </div>
  );

  if (mobile) {
    const per = 140 / timeline.length;
    const line = interpolate(frame, [10, 150], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ fontFamily: SANS, color: C.ink }}>
        <div ref={ref} style={{ padding: "40px 20px 50px" }}>
          {header}
          <div style={{ position: "relative", paddingLeft: 46 }}>
            <div style={{ position: "absolute", left: 15, top: 10, bottom: 10, width: 1.5, background: "#3a3837" }} />
            <div style={{ position: "absolute", left: 15, top: 10, bottom: 10, width: 1.5, background: C.ink, transformOrigin: "50% 0", scale: `1 ${line}` }} />
            {timeline.map((it, i) => {
              const d = 10 + i * per;
              const p = s(d, { damping: 12, stiffness: 160 });
              const t = interpolate(frame, [d + 2, d + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
              return (
                <div key={it.id} style={{ position: "relative", paddingBottom: 38 }}>
                  <svg width={40} height={40} style={{ position: "absolute", left: -46, top: -8, overflow: "visible" }} aria-hidden>
                    <Dot x={16} y={18} p={p} first={i === 0} />
                  </svg>
                  <Entry it={it} t={t} compact />
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const rowW = Math.min(1110, w * 0.86);
  const gap = 26;
  const colW = (rowW - gap * 3) / 4;
  const rows = [timeline.slice(0, 4), timeline.slice(4, 8)];
  const ys = [26, 96, 40, 104];

  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: C.ink }}>
      <div ref={ref} style={{ width: rowW, margin: "0 auto", padding: "40px 0 70px" }}>
        {header}
        {rows.map((row, ri) => {
          const f0 = 12 + ri * 78;
          const pts = row.map((_, i) => ({ x: i * (colW + gap) + 20, y: ys[i] }));
          const endX = rowW - 6;
          let d = `M ${pts[0].x} ${pts[0].y}`;
          [...pts.slice(1), { x: endX, y: 60 }].forEach((p, i) => {
            const a = i === 0 ? pts[0] : pts[i];
            const mx = (a.x + p.x) / 2;
            d += ` C ${mx} ${a.y}, ${mx} ${p.y}, ${p.x} ${p.y}`;
          });
          const draw = interpolate(frame, [f0, f0 + 62], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          return (
            <div key={ri} style={{ position: "relative", marginBottom: ri === 0 ? 70 : 0 }}>
              <svg width={rowW} height={140} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} aria-hidden>
                <path d={d} fill="none" stroke="#3a3837" strokeWidth={1.4} strokeDasharray="2 6" strokeLinecap="round" />
                <path d={d} fill="none" stroke="#e8e6e3" strokeWidth={1.6} {...evolvePath(draw, d)} />
                {pts.map((p, i) => (
                  <Dot key={i} x={p.x} y={p.y} p={s(f0 + i * 15, { damping: 11, stiffness: 170 })} first={ri === 0 && i === 0} />
                ))}
              </svg>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(4, ${colW}px)`, columnGap: gap, alignItems: "start" }}>
                {row.map((it, i) => {
                  const t = interpolate(frame, [f0 + i * 15 + 4, f0 + i * 15 + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
                  return (
                    <div key={it.id} style={{ marginTop: ys[i] + 40 }}>
                      <Entry it={it} t={t} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
