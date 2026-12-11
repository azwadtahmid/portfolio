import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, useCurrentFrame, useVideoConfig } from "remotion";
import { useSpring } from "../common";
import { C, clamp, MONO, SANS } from "../theme";

export const SYSTEM_DURATION = 180;

type StageKind = "input" | "embed" | "vector" | "retrieve" | "llm" | "output";
type Stage = { kind: StageKind; title: string; caption: string };

const VARIANTS: Record<"memchat" | "hillingdon", { name: string; tag: string; stages: Stage[]; guard: string }> = {
  memchat: {
    name: "MemChat",
    tag: "RAG over your own notes",
    stages: [
      { kind: "input", title: "Question", caption: "typed or spoken (speech-to-text)" },
      { kind: "embed", title: "Embed", caption: "search notes by meaning" },
      { kind: "vector", title: "Qdrant Cloud", caption: "vector search · filter userId" },
      { kind: "llm", title: "Groq LLM", caption: "answers from the notes" },
      { kind: "output", title: "Cited answer", caption: "names the note it used" },
    ],
    guard: "Rules enforced in code, not the prompt · covered by scripted tests",
  },
  hillingdon: {
    name: "Hillingdon Assist",
    tag: "Grounded council assistant",
    stages: [
      { kind: "input", title: "Resident question", caption: "residents and staff" },
      { kind: "retrieve", title: "Retrieval", caption: "council pages + service guides & FAQs" },
      { kind: "llm", title: "Language model", caption: "grounded in retrieved sources" },
      { kind: "output", title: "Answer", caption: "source citations + action cards" },
    ],
    guard: "Holds no personal data · no live database connection",
  },
};

const StageIcon: React.FC<{ kind: StageKind; t: number; frame: number; size: number }> = ({ kind, t, frame, size }) => {
  if (kind === "vector" || kind === "retrieve") {
    // Embedding space: dots, with the nearest neighbours lighting up.
    const pts = new Array(22).fill(0).map((_, i) => [random(`x${i}`), random(`y${i}`)]);
    return (
      <svg width={size} height={size * 0.62} viewBox="0 0 100 62" aria-hidden>
        {pts.map(([x, y], i) => {
          const near = i % 6 === 0;
          const on = near ? interpolate(t, [0.4, 0.8], [0, 1], clamp) : 0;
          return <circle key={i} cx={8 + x * 84} cy={6 + y * 50} r={near ? 2.6 + on * 1.4 : 2} fill={interpolateColors(on, [0, 1], ["#5d5a58", "#f2f1f0"])} opacity={interpolate(t, [0, 0.3], [0, 1], clamp)} />;
        })}
        <circle cx={50} cy={31} r={interpolate(t, [0.3, 0.8], [0, 30], clamp)} fill="none" stroke="#f2f1f0" strokeDasharray="2 3" opacity={0.6} />
      </svg>
    );
  }
  if (kind === "embed") {
    return (
      <div style={{ display: "flex", gap: 3, height: size * 0.62, alignItems: "flex-end" }}>
        {new Array(14).fill(0).map((_, i) => (
          <div key={i} style={{ width: size / 22, background: i % 4 === 0 ? C.ink : "#5d5a58", height: `${(0.2 + random(`e${i}`) * 0.8) * 100 * Math.min(1, t * 1.6)}%`, borderRadius: 2 }} />
        ))}
      </div>
    );
  }
  if (kind === "llm") {
    const n = Math.floor(interpolate(t, [0.1, 1], [0, 18], clamp));
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, width: size, height: size * 0.62, alignContent: "flex-start" }}>
        {new Array(n).fill(0).map((_, i) => (
          <span key={i} style={{ height: 8, width: 10 + random(`t${i}`) * 26, borderRadius: 4, background: i === n - 1 && frame % 10 < 5 ? C.ink : "#6d6a68" }} />
        ))}
      </div>
    );
  }
  if (kind === "output") {
    return (
      <div style={{ width: size, display: "flex", flexDirection: "column", gap: 6 }}>
        {[1, 0.8, 0.9, 0.5].map((l, i) => (
          <span key={i} style={{ height: 7, width: `${l * 100 * interpolate(t, [i * 0.15, i * 0.15 + 0.4], [0, 1], clamp)}%`, borderRadius: 4, background: "#8a8684" }} />
        ))}
        <span style={{ alignSelf: "flex-start", marginTop: 4, fontFamily: MONO, fontSize: 11, padding: "3px 7px", borderRadius: 4, background: C.ink, color: "#121212", opacity: interpolate(t, [0.7, 0.9], [0, 1], clamp) }}>
          source [1]
        </span>
      </div>
    );
  }
  // input: blinking caret in a field
  return (
    <div style={{ width: size, height: 34, borderRadius: 8, border: "1px solid #3a3837", display: "flex", alignItems: "center", padding: "0 10px", gap: 6 }}>
      <span style={{ height: 7, width: `${interpolate(t, [0, 0.8], [0, 70], clamp)}%`, borderRadius: 4, background: "#8a8684" }} />
      <span style={{ width: 2, height: 16, background: C.ink, opacity: frame % 16 < 8 ? 1 : 0 }} />
    </div>
  );
};

export const RagPipeline: React.FC<{ variant?: "memchat" | "hillingdon" }> = ({ variant = "memchat" }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const s = useSpring();
  const v = VARIANTS[variant];
  const n = v.stages.length;
  const vertical = w < 700;
  const pad = vertical ? 20 : Math.max(28, w * 0.04);
  const top = vertical ? 92 : 104;
  const per = 120 / n;
  const boxW = vertical ? w - pad * 2 : (w - pad * 2 - (n - 1) * 28) / n;
  const boxH = vertical ? (h - top - 80 - (n - 1) * 22) / n : Math.min(h - top - 90, 230);
  const pos = v.stages.map((_, i) =>
    vertical ? { x: pad, y: top + i * (boxH + 22) } : { x: pad + i * (boxW + 28), y: top },
  );

  return (
    <AbsoluteFill style={{ background: C.bgDeep, fontFamily: SANS, color: C.ink, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: pad, top: vertical ? 22 : 30, right: pad, display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 11, color: C.grey, letterSpacing: "0.08em", textTransform: "uppercase" }}>{v.tag}</div>
          <div style={{ fontSize: vertical ? 22 : 28, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 4 }}>{v.name} · pipeline</div>
        </div>
      </div>
      {/* connectors with a travelling packet */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }} aria-hidden>
        {pos.slice(0, -1).map((p, i) => {
          const a = vertical ? { x: p.x + boxW / 2, y: p.y + boxH } : { x: p.x + boxW, y: p.y + boxH / 2 };
          const b = vertical ? { x: pos[i + 1].x + boxW / 2, y: pos[i + 1].y } : { x: pos[i + 1].x, y: pos[i + 1].y + boxH / 2 };
          const d = `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
          const st = 10 + (i + 1) * per - 8;
          const draw = interpolate(frame, [st, st + 8], [0, 1], clamp);
          const travel = interpolate(frame, [st, st + 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          const len = getLength(d);
          const pt = getPointAtLength(d, travel * len);
          return (
            <g key={i}>
              <path d={d} stroke="#4a4746" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
              <path d={d} stroke={C.ink} strokeWidth={1.5} fill="none" {...evolvePath(draw, d)} />
              {pt && travel > 0 && travel < 1 && <circle cx={pt.x} cy={pt.y} r={4.5} fill={C.ink} />}
            </g>
          );
        })}
      </svg>
      {v.stages.map((st, i) => {
        const d0 = 10 + i * per;
        const pop = s(d0, { damping: 16, stiffness: 140 });
        const t = interpolate(frame, [d0, d0 + per], [0, 1], clamp);
        const active = frame >= d0 && frame < d0 + per;
        return (
          <div
            key={st.title}
            style={{
              position: "absolute",
              left: pos[i].x,
              top: pos[i].y,
              width: boxW,
              height: boxH,
              boxSizing: "border-box",
              borderRadius: 12,
              padding: vertical ? "12px 14px" : "16px 16px",
              background: "#191818",
              border: `1px solid ${active ? "#bdbab7" : "#2f2d2c"}`,
              display: "flex",
              flexDirection: vertical ? "row" : "column",
              justifyContent: "space-between",
              alignItems: vertical ? "center" : "stretch",
              gap: 12,
              opacity: interpolate(pop, [0, 0.4], [0, 1], clamp),
              scale: String(interpolate(pop, [0, 1], [0.9, 1])),
            }}
          >
            <div>
              <div style={{ fontFamily: MONO, fontSize: 10.5, color: C.greyDim }}>0{i + 1}</div>
              <div style={{ fontSize: vertical ? 16 : 17, fontWeight: 700, marginTop: 4 }}>{st.title}</div>
              <div style={{ fontSize: 12.5, color: C.grey, marginTop: 4, lineHeight: 1.4 }}>{st.caption}</div>
            </div>
            <div style={{ flex: vertical ? "0 0 38%" : "none" }}>
              <StageIcon kind={st.kind} t={t} frame={frame} size={vertical ? (w - pad * 2) * 0.34 : Math.min(boxW - 32, (boxH - 96) / 0.62)} />
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: pad,
          bottom: vertical ? 22 : 30,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: MONO,
          fontSize: vertical ? 10.5 : 12,
          color: "#cfccc9",
          opacity: interpolate(frame, [130, 145], [0, 1], clamp),
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: 2, background: C.ink }} />
        {v.guard}
      </div>
    </AbsoluteFill>
  );
};

const BARS = [
  { label: "Always pick home team", v: 42.1, shown: "42.1%" },
  { label: "Random forest", v: 45, shown: "≈45%" },
  { label: "XGBoost", v: 45, shown: "≈45%" },
  { label: "Poisson goals model", v: 47.3, shown: "47.3%", hero: true },
  { label: "Bet365 favourite", v: 48.9, shown: "48.9%", ref: true },
];

export const ModelBench: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: w } = useVideoConfig();
  const narrow = w < 760;
  const pad = narrow ? 20 : Math.max(28, w * 0.04);
  const count = (to: number, a: number, b: number) => to * interpolate(frame, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const stat = (big: string, small: string, a: number) => (
    <div style={{ opacity: interpolate(frame, [a, a + 10], [0, 1], clamp) }}>
      <div style={{ fontSize: narrow ? 34 : Math.min(54, w * 0.045), fontWeight: 500, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{big}</div>
      <div style={{ fontSize: 12.5, color: C.grey, marginTop: 2 }}>{small}</div>
    </div>
  );
  const runs = Math.round(count(10000, 120, 170));
  const steps = ["GitHub Actions · every 3 hours", "Lock 24h before kick-off", "Score vs real result", "Publish to GitHub Pages"];
  const lo = 35;
  const hi = 50;

  return (
    <AbsoluteFill style={{ background: C.bgDeep, fontFamily: SANS, color: C.ink, padding: pad, boxSizing: "border-box" }}>
      <div style={{ fontFamily: MONO, fontSize: 11, color: C.grey, letterSpacing: "0.08em", textTransform: "uppercase" }}>Unseen 2025/26 season</div>
      <div style={{ fontSize: narrow ? 22 : 28, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 4 }}>Premier League Match Predictor · benchmark</div>
      <div style={{ display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? 22 : 48, marginTop: narrow ? 22 : 34 }}>
        <div style={{ display: "grid", gridTemplateColumns: narrow ? "repeat(3, 1fr)" : "1fr", gap: narrow ? 12 : 24, flex: "0 0 auto", minWidth: narrow ? 0 : 180 }}>
          {stat(Math.round(count(4240, 4, 40)).toLocaleString("en-GB"), "matches since 2015/16", 4)}
          {stat(`${count(47.3, 20, 60).toFixed(1)}%`, "accuracy (Poisson)", 20)}
          {stat(count(1.029, 34, 70).toFixed(3), "log loss", 34)}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: narrow ? 10 : 14 }}>
          {BARS.map((b, i) => {
            const a = 30 + i * 9;
            const t = interpolate(frame, [a, a + 26], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
            const pct = ((b.v - lo) / (hi - lo)) * 100 * t;
            return (
              <div key={b.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: b.hero ? C.ink : C.grey, marginBottom: 5, fontWeight: b.hero ? 700 : 400 }}>
                  <span>{b.label}</span>
                  <span style={{ fontFamily: MONO }}>{b.shown}</span>
                </div>
                <div style={{ height: narrow ? 10 : 14, borderRadius: 3, background: "#1f1e1e", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${pct}%`,
                      borderRadius: 3,
                      background: b.hero ? C.ink : b.ref ? "transparent" : "#575453",
                      boxShadow: b.ref ? "inset 0 0 0 1.5px #a8a5a2" : undefined,
                    }}
                  />
                </div>
              </div>
            );
          })}
          <div style={{ fontFamily: MONO, fontSize: 10.5, color: C.greyDim }}>axis {lo}–{hi}% accuracy · RF/XGBoost on leak-free five-match form features</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: pad, right: pad, bottom: pad, display: "flex", flexDirection: narrow ? "column" : "row", gap: narrow ? 14 : 28, alignItems: narrow ? "stretch" : "flex-end" }}>
        <div style={{ flex: "0 0 auto", opacity: interpolate(frame, [110, 122], [0, 1], clamp) }}>
          <div style={{ fontFamily: MONO, fontSize: 11, color: C.grey }}>Monte Carlo season runs</div>
          <div style={{ fontSize: narrow ? 26 : 34, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{runs.toLocaleString("en-GB")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(40, 1fr)", gap: 2, width: narrow ? "100%" : 220, marginTop: 6 }}>
            {new Array(120).fill(0).map((_, i) => (
              <span key={i} style={{ aspectRatio: "1", borderRadius: 1, background: i / 120 < runs / 10000 ? (random(`mc${i}`) > 0.85 ? C.ink : "#5d5a58") : "#232222" }} />
            ))}
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: narrow ? "flex-start" : "flex-end" }}>
          {steps.map((st, i) => {
            const on = interpolate(frame, [80 + i * 10, 88 + i * 10], [0, 1], clamp);
            return (
              <span
                key={st}
                style={{
                  fontFamily: MONO,
                  fontSize: 11,
                  padding: "7px 10px",
                  borderRadius: 4,
                  border: `1px solid ${interpolateColors(on, [0, 1], ["#2d2b2b", "#d8d5d2"])}`,
                  color: interpolateColors(on, [0, 1], ["#5d5a58", C.ink]),
                }}
              >
                {i + 1}. {st}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const DOC = [
  [0.4, "NAME"],
  [0.9, null],
  [0.75, "ADDRESS"],
  [0.85, null],
  [0.55, "DATE OF BIRTH"],
  [0.95, null],
  [0.7, null],
  [0.5, "EMAIL"],
  [0.8, null],
] as const;

export const RedactDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: w } = useVideoConfig();
  const narrow = w < 700;
  const pad = narrow ? 20 : Math.max(28, w * 0.04);
  const docW = narrow ? w - pad * 2 : Math.min(420, w * 0.42);
  const scan = interpolate(frame, [20, 110], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const bins = ["Redacted copy", "Extracted data", "Routed automatically"];

  return (
    <AbsoluteFill style={{ background: C.bgDeep, fontFamily: SANS, color: C.ink, padding: pad, boxSizing: "border-box" }}>
      <div style={{ fontFamily: MONO, fontSize: 11, color: C.grey, letterSpacing: "0.08em", textTransform: "uppercase" }}>Local-first · no cloud API</div>
      <div style={{ fontSize: narrow ? 22 : 28, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 4 }}>Synthetiq Redact · PII redaction</div>
      <div style={{ display: "flex", flexDirection: narrow ? "column" : "row", gap: 28, marginTop: 26, alignItems: narrow ? "stretch" : "center" }}>
        <div style={{ position: "relative", width: docW, background: C.paper, borderRadius: 8, padding: 22, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 11, overflow: "hidden" }}>
          {DOC.map(([len, tag], i) => {
            const y = (i + 0.5) / DOC.length;
            const hit = tag ? interpolate(scan, [y - 0.02, y + 0.06], [0, 1], clamp) : 0;
            return (
              <div key={i} style={{ position: "relative", height: 12, width: `${len * 100}%` }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 3, background: "#c9c7c5" }} />
                {tag && <div style={{ position: "absolute", inset: "-3px -4px", borderRadius: 3, background: "#0e0e0e", transformOrigin: "0 50%", scale: `${hit} 1` }} />}
                {tag && hit > 0.9 && (
                  <span style={{ position: "absolute", left: "calc(100% + 10px)", top: -3, fontFamily: MONO, fontSize: 9.5, color: "#5a5856", whiteSpace: "nowrap" }}>{tag}</span>
                )}
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 2, background: "#0e0e0e", opacity: scan > 0 && scan < 1 ? 0.6 : 0, boxShadow: "0 0 18px 6px rgba(0,0,0,0.2)" }} />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          {bins.map((b, i) => {
            const on = interpolate(frame, [112 + i * 8, 122 + i * 8], [0, 1], clamp);
            return (
              <div key={b} style={{ display: "flex", alignItems: "center", gap: 12, opacity: on, translate: `${(1 - on) * -16}px 0` }}>
                <span style={{ width: 30, height: 1, background: "#6d6a68" }} />
                <span style={{ fontFamily: MONO, fontSize: 12, padding: "8px 12px", border: "1px solid #3a3837", borderRadius: 6 }}>{b}</span>
              </div>
            );
          })}
          <div style={{ fontSize: 12.5, color: C.grey, marginTop: 8, opacity: interpolate(frame, [138, 150], [0, 1], clamp), maxWidth: 320, lineHeight: 1.5 }}>
            Every model runs on the machine: the brief said no resident data could leave it.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
