import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Arrow, useSpring } from "../common";
import { C, clamp, MONO, SANS } from "../theme";
import { useAutoHeight, type AutoHeightProps } from "../useAutoHeight";

export const HERO_DURATION = 75;

type Props = AutoHeightProps & { minHeight?: number };

/** A line that rises out of a mask. */
const Rise: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay, children, style }) => {
  const s = useSpring();
  const p = s(delay, { damping: 200 }, 22);
  return (
    <span style={{ display: "block", overflow: "hidden", paddingBottom: "0.08em", marginBottom: "-0.08em" }}>
      <span style={{ display: "block", translate: `0 ${interpolate(p, [0, 1], [105, 0])}%`, ...style }}>{children}</span>
    </span>
  );
};

const Fade: React.FC<{ delay: number; children: React.ReactNode; y?: number; style?: React.CSSProperties }> = ({ delay, children, y = 14, style }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <div style={{ opacity: t, translate: `0 ${(1 - t) * y}px`, ...style }}>{children}</div>;
};

const PITCH: Array<[string, boolean]> = [
  ["I build", false],
  ["RAG assistants,", true],
  ["machine learning models", true],
  ["and", false],
  ["full-stack web apps.", true],
];

export const Hero: React.FC<Props> = ({ onHeight, minHeight }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const ref = useAutoHeight<HTMLDivElement>(onHeight);
  const s = useSpring();
  const mobile = w < 820;
  const big = mobile ? Math.min(w * 0.15, 64) : Math.min(w * 0.058, 86);
  const sub = mobile ? 22 : Math.min(w * 0.021, 30);
  const photo = s(8, { damping: 22, stiffness: 80 });
  let word = 0;

  const left = (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <h1 style={{ margin: 0, fontWeight: 700, fontSize: big, lineHeight: 1.02, letterSpacing: "-0.035em" }}>
        <Rise delay={0}>Hi, I’m</Rise>
        <Rise delay={4}>Azwad.</Rise>
      </h1>
      <div style={{ marginTop: big * 0.42, fontSize: sub, fontWeight: 500, lineHeight: 1.22, letterSpacing: "-0.01em" }}>
        <Rise delay={10}>CS student,</Rise>
        <Rise delay={13}>AI & full-stack.</Rise>
      </div>
      <div
        style={{
          height: 1,
          background: C.line,
          margin: `${mobile ? 24 : 32}px 0 ${mobile ? 18 : 26}px`,
          transformOrigin: "0 50%",
          scale: `${interpolate(frame, [16, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })} 1`,
        }}
      />
      <Fade delay={24}>
        <div style={{ fontSize: 13, color: C.grey, marginBottom: 12 }}>Currently</div>
        <div style={{ fontSize: 15.5, lineHeight: 1.6, fontWeight: 500 }}>BSc Computer Science, Brunel University London</div>
        <div style={{ fontSize: 15.5, lineHeight: 1.6, color: "#b9b6b4" }}>Secretary, Brunel Blockchain Society</div>
      </Fade>
    </div>
  );

  const card = (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "0.87",
        borderRadius: 14,
        overflow: "hidden",
        background: "#cfcfcf",
        transform: `perspective(1200px) rotateY(${interpolate(photo, [0, 1], [-16, 0])}deg) scale(${interpolate(photo, [0, 1], [0.92, 1])})`,
        clipPath: `inset(${interpolate(photo, [0, 1], [100, 0])}% 0 0 0 round 14px)`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
      }}
    >
      <Img
        src={staticFile("img/azwad-bw-1200.webp")}
        alt="Black and white portrait of Azwad Tahmid"
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%", scale: String(interpolate(photo, [0, 1], [1.18, 1])) }}
      />
    </div>
  );

  const right = (
    <div>
      <p style={{ margin: 0, fontSize: mobile ? 21 : Math.min(w * 0.0185, 27), lineHeight: 1.36, letterSpacing: "-0.01em", fontWeight: 500 }}>
        {PITCH.map(([chunk, strong], ci) => (
          <span key={ci}>
            {chunk.split(" ").map((wd) => {
              const d = 18 + word++ * 1.3;
              const t = interpolate(frame, [d, d + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
              return (
                <span key={wd + d} style={{ display: "inline-block", opacity: t, translate: `0 ${(1 - t) * 10}px`, color: strong ? C.ink : C.grey, fontWeight: strong ? 700 : 500, marginRight: "0.26em" }}>
                  {wd}
                </span>
              );
            })}
          </span>
        ))}
      </p>
      <Fade delay={38} y={10} style={{ marginTop: 26, display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
        <a
          href="#projects"
          className="hero-cta"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            background: C.ink,
            color: "#141414",
            borderRadius: 7,
            padding: "13px 18px",
            fontSize: 15,
            fontWeight: 500,
            textDecoration: "none",
            scale: String(interpolate(s(38, { damping: 12, stiffness: 160 }), [0, 1], [0.85, 1])),
          }}
        >
          Explore projects <Arrow />
        </a>
      </Fade>
      <Fade delay={46} y={8} style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 12, color: C.grey }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 99,
            background: "#e9e7e4",
            boxShadow: `0 0 0 ${interpolate(frame % 45, [0, 45], [0, 7])}px rgba(233,231,228,${interpolate(frame % 45, [0, 45], [0.35, 0])})`,
          }}
        />
        open to a 12 month placement · Summer 2027
      </Fade>
    </div>
  );

  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: C.ink }}>
      <div
        ref={ref}
        style={{
          minHeight: minHeight ?? h,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          padding: mobile ? "104px 20px 64px" : "120px 0 80px",
        }}
      >
        {mobile ? (
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 34 }}>
            {left}
            <div style={{ maxWidth: 420 }}>{card}</div>
            {right}
          </div>
        ) : (
          <div
            style={{
              width: "min(1110px, 86%)",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "1fr 1.08fr 1fr",
              gap: "clamp(28px, 3.2vw, 46px)",
              alignItems: "center",
            }}
          >
            {left}
            {card}
            {right}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
