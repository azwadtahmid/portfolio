import { evolvePath } from "@remotion/paths";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Grain, Scanlines, useSpring } from "../common";
import { C, clamp, DISPLAY, MONO, SANS } from "../theme";

export const INTRO_SCENE = 108;
export const INTRO_EXIT = 22;
export const INTRO_DURATION = INTRO_SCENE + 30 - INTRO_EXIT;

const CODE = `const azwad = {
  role: "CS student · AI & full-stack",
  based: "London, UK",
  studying: "BSc Computer Science @ Brunel",
  builds: ["RAG assistants", "ML models", "full-stack web apps"],
  strongest: "Java", alsoUses: ["Python", "TypeScript", "SQL"],
  seeking: "12 month placement · Summer 2027",
};

async function ask(query: string, userId: string) {
  const vector = await embed(query);
  const hits = await qdrant.search("notes", { vector, filter: { userId } });
  return llm.answer({ query, context: hits, cite: true });
}

// poisson goals model · 4,240 matches since 2015/16
const lambdaHome = attack[home] * defence[away] * homeAdvantage;
const p = poissonGrid(lambdaHome, lambdaAway);
for (let run = 0; run < 10_000; run++) simulateSeason(fixtures, p);

export default function Portfolio() {
  return <Intro /> && <Hero /> && <Projects />;
}
`;

const Bracket: React.FC<{ d: string; size: number; progress: number; rot: number; stroke: number }> = ({ d, size, progress, rot, stroke }) => {
  const evo = evolvePath(progress, d);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ overflow: "visible", rotate: `${rot}deg`, filter: "drop-shadow(6px 6px 0 rgba(0,0,0,0.55))" }}
      aria-hidden
    >
      <path d={d} fill="none" stroke={C.ink} strokeWidth={stroke} strokeLinecap="square" strokeLinejoin="miter" {...evo} />
    </svg>
  );
};

const FlipWord: React.FC<{ word: string; delay: number; size: number }> = ({ word, delay, size }) => {
  const s = useSpring();
  return (
    <div style={{ display: "flex", perspective: size * 6 }}>
      {word.split("").map((ch, i) => {
        const p = s(delay + i * 1.6, { damping: 13, stiffness: 110, mass: 0.7 });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transformOrigin: "50% 85%",
              rotate: `x ${interpolate(p, [0, 1], [-100, 0])}deg`,
              translate: `0 ${interpolate(p, [0, 1], [size * 0.28, 0])}px`,
              opacity: interpolate(p, [0, 0.25], [0, 1], clamp),
              color: interpolateColors(p, [0.3, 1], ["#77736f", C.ink]),
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const s = useSpring();
  const mobile = w < 720;
  const size = mobile ? Math.min(w * 0.118, h * 0.08) : Math.min(w * 0.104, h * 0.2);
  const titleTop = mobile ? h * 0.24 : h * 0.2;
  const lineH = size * 0.9;
  const cardW = mobile ? w * 0.52 : size * 2.05;
  const cardH = cardW * 1.16;
  const cardTop = titleTop + lineH * 2 - size * 0.12;

  // Portrait: a thin slit that swings open into a card.
  const open = s(4, { damping: 18, stiffness: 70 });
  const slitW = interpolate(open, [0, 1], [3, cardW]);
  const label = "{{ /AI & FULL-STACK DEVELOPMENT }}";
  const typed = label.slice(0, Math.max(0, Math.floor((frame - 6) * 1.4)));
  const caret = Math.floor(frame / 8) % 2 === 0;
  const brackL = s(30, { damping: 200 }, 26);
  const brackR = s(44, { damping: 200 }, 26);
  const settle = interpolate(frame, [70, INTRO_SCENE], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: SANS, color: C.ink, overflow: "hidden" }}>
      {/* faint code layer */}
      <AbsoluteFill style={{ padding: mobile ? 16 : "6% 7%", opacity: 0.055, translate: `0 ${-frame * 0.5}px` }}>
        <pre style={{ fontFamily: MONO, fontSize: mobile ? 8 : 12.5, lineHeight: 1.75, margin: 0, whiteSpace: "pre-wrap", columnCount: mobile ? 1 : 2, columnGap: "18%" }}>
          {CODE + "\n" + CODE}
        </pre>
      </AbsoluteFill>

      {/* portrait card */}
      <div
        style={{
          position: "absolute",
          left: (w - slitW) / 2,
          top: cardTop,
          width: slitW,
          height: cardH,
          overflow: "hidden",
          background: "#d8d8d8",
          transform: `perspective(900px) rotateY(${interpolate(open, [0, 1], [70, 0])}deg)`,
          opacity: interpolate(frame, [2, 6], [0, 1], clamp),
          scale: String(interpolate(settle, [0, 1], [1, 1.015])),
        }}
      >
        <Img
          src={staticFile("img/azwad-bw-640.webp")}
          alt="Black and white portrait of Azwad Tahmid"
          style={{ position: "absolute", left: (slitW - cardW) / 2, top: 0, width: cardW, height: cardH, objectFit: "cover", objectPosition: "50% 22%" }}
        />
      </div>

      {/* title */}
      <div
        style={{
          position: "absolute",
          top: titleTop,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: DISPLAY,
          fontWeight: 900,
          fontSize: size,
          lineHeight: `${lineH}px`,
          letterSpacing: "-0.02em",
          textShadow: "0 4px 18px rgba(0,0,0,0.45)",
        }}
        role="heading"
        aria-level={1}
        aria-label="Future Engineer"
      >
        <div style={{ display: "flex", alignItems: "center", gap: size * 0.14 }}>
          <Bracket d="M 70 10 L 20 50 L 70 90" size={size * 0.48} progress={brackL} rot={interpolate(brackL, [0, 1], [-50, 0])} stroke={11} />
          <FlipWord word="FUTURE" delay={18} size={size} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: size * 0.14, marginLeft: size * 0.55 }}>
          <FlipWord word="ENGINEER" delay={28} size={size} />
          <div style={{ display: "flex", alignItems: "center", gap: size * 0.02 }}>
            <Bracket d="M 62 12 L 30 92" size={size * 0.36} progress={brackR} rot={0} stroke={13} />
            <Bracket d="M 25 10 L 75 50 L 25 90" size={size * 0.48} progress={brackR} rot={interpolate(brackR, [0, 1], [50, 0])} stroke={11} />
          </div>
        </div>
      </div>

      {/* corner labels */}
      <div
        style={{
          position: "absolute",
          left: mobile ? 18 : w * 0.115,
          bottom: mobile ? h * 0.07 : h * 0.06,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: mobile ? 26 : Math.max(26, size * 0.38),
          opacity: interpolate(frame, [4, 14], [0, 1], clamp),
          translate: `0 ${interpolate(frame, [4, 16], [14, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px`,
        }}
      >
        ©2026
      </div>
      <div
        style={{
          position: "absolute",
          right: mobile ? 18 : w * 0.115,
          bottom: mobile ? h * 0.035 : h * 0.07,
          fontFamily: MONO,
          fontSize: mobile ? 10.5 : 14,
          letterSpacing: "0.02em",
          whiteSpace: "pre",
        }}
      >
        {typed}
        <span style={{ opacity: caret ? 1 : 0 }}>▍</span>
      </div>
      <Scanlines />
      <Grain />
    </AbsoluteFill>
  );
};

export const Intro: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={INTRO_SCENE} premountFor={fps}>
        <IntroScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={linearTiming({ durationInFrames: INTRO_EXIT, easing: Easing.bezier(0.7, 0, 0.2, 1) })}
      />
      <TransitionSeries.Sequence durationInFrames={30} premountFor={fps}>
        {/* transparent: the page underneath is revealed as the intro slides away */}
        <AbsoluteFill />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
