import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { achievements, certifications } from "../../data/profile";
import { C, clamp, DISPLAY, MONO, SANS } from "../theme";
import { useAutoHeight, type AutoHeightProps } from "../useAutoHeight";

export const ACHIEVEMENTS_DURATION = 140;

/** Odometer: each digit rolls up through 0..n inside a mask. */
const Roll: React.FC<{ value: string; t: number; size: number }> = ({ value, t, size }) => (
  <div style={{ display: "flex", fontFamily: DISPLAY, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: "-0.04em" }} role="img" aria-label={value}>
    {value.split("").map((ch, i) => {
      const n = Number(ch) + 10; // roll a full turn before landing
      const p = interpolate(t, [i * 0.12, 0.8 + i * 0.12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      return (
        <span key={i} style={{ display: "inline-block", height: "1em", overflow: "hidden" }} aria-hidden="true">
          <span style={{ display: "flex", flexDirection: "column", translate: `0 ${-p * n}em` }}>
            {new Array(n + 1).fill(0).map((_, k) => (
              <span key={k} style={{ height: "1em" }}>
                {k % 10}
              </span>
            ))}
          </span>
        </span>
      );
    })}
  </div>
);

export const Achievements: React.FC<AutoHeightProps> = ({ onHeight }) => {
  const frame = useCurrentFrame();
  const { width: w } = useVideoConfig();
  const ref = useAutoHeight<HTMLDivElement>(onHeight);
  const mobile = w < 820;
  const ease = (a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const head = ease(0, 16);

  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: C.ink }}>
      <div ref={ref} style={{ width: mobile ? "auto" : "min(1110px, 86%)", margin: "0 auto", padding: mobile ? "40px 20px 40px" : "40px 0 60px" }}>
        <div style={{ display: "flex", flexDirection: mobile ? "column" : "row", justifyContent: "space-between", gap: mobile ? 4 : 20, marginBottom: mobile ? 30 : 50 }}>
          <h2 style={{ margin: 0, fontSize: mobile ? 44 : 66, fontWeight: 500, letterSpacing: "-0.035em", opacity: head, translate: `0 ${(1 - head) * 30}px` }}>
            Achievements.
          </h2>
          <p style={{ margin: mobile ? "6px 0 0" : "26px 0 0", color: C.grey, fontSize: 15, lineHeight: 1.6, maxWidth: 220, opacity: head }}>
            Hackathons, competitions and certifications.
          </p>
        </div>
        {achievements.map((a, i) => {
          const f = 10 + i * 24;
          const line = ease(f, f + 20);
          const t = ease(f + 4, f + 22);
          return (
            <div key={a.rank} style={{ position: "relative", padding: mobile ? "24px 0 28px" : "34px 0 38px" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "#3a3837", transformOrigin: "0 50%", scale: `${line} 1` }} />
              <div style={{ display: "grid", gridTemplateColumns: mobile ? "minmax(0, 1fr)" : "220px minmax(0, 1fr) minmax(0, 1.1fr)", gap: mobile ? 12 : 36, alignItems: "start" }}>
                <Roll value={a.rank} t={interpolate(frame, [f, f + 34], [0, 1], clamp)} size={mobile ? 72 : 120} />
                <div style={{ opacity: t, translate: `0 ${(1 - t) * 16}px` }}>
                  <div style={{ fontFamily: MONO, fontSize: 12, color: C.grey, textTransform: "uppercase", letterSpacing: "0.06em" }}>{a.place}</div>
                  <h3 style={{ margin: "10px 0 0", fontSize: mobile ? 25 : 30, fontWeight: 500, lineHeight: 1.15, letterSpacing: "-0.02em" }}>{a.event}</h3>
                  <div style={{ fontSize: 13.5, color: C.grey, marginTop: 10, lineHeight: 1.5 }}>{a.meta}</div>
                </div>
                <div style={{ opacity: ease(f + 10, f + 28) }}>
                  {a.detail.map((d) => (
                    <p key={d} style={{ margin: "0 0 10px", fontSize: 14.5, color: "#a9a6a3", lineHeight: 1.6 }}>
                      {d}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
        <div style={{ position: "relative", paddingTop: 34 }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "#3a3837", transformOrigin: "0 50%", scale: `${ease(80, 100)} 1` }} />
          <div style={{ display: "grid", gridTemplateColumns: mobile ? "minmax(0, 1fr)" : "220px minmax(0, 1fr)", gap: mobile ? 18 : 36 }}>
            <div style={{ fontFamily: MONO, fontSize: 12, color: C.grey, textTransform: "uppercase", letterSpacing: "0.06em", opacity: ease(84, 96) }}>Certifications</div>
            <div>
              {certifications.map((c, i) => {
                const t = ease(90 + i * 10, 106 + i * 10);
                return (
                  <div
                    key={c.name}
                    style={{
                      display: "flex",
                      flexDirection: mobile ? "column" : "row",
                      justifyContent: "space-between",
                      gap: mobile ? 4 : 16,
                      padding: "14px 0",
                      borderBottom: "1px solid #2a2828",
                      opacity: t,
                      translate: `${(1 - t) * 24}px 0`,
                    }}
                  >
                    <span style={{ fontSize: mobile ? 17 : 20, fontWeight: 500 }}>{c.name}</span>
                    <span style={{ fontSize: 13.5, color: C.grey, whiteSpace: mobile ? "normal" : "nowrap", alignSelf: mobile ? "flex-start" : "center" }}>
                      {c.issuer} · {c.date}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
