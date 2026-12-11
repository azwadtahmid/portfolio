import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";

/** Animated film grain: a new turbulence seed every 2 frames, deterministic for rendering. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.16 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(random(`grain-${Math.floor(frame / 2)}`) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%" aria-hidden>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Scanlines: React.FC<{ opacity?: number }> = ({ opacity = 0.035 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity,
      backgroundImage: "repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 3px)",
    }}
  />
);

/** Spring that starts at `delay` frames. */
export const useSpring = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (delay: number, config: Parameters<typeof spring>[0]["config"] = { damping: 200 }, durationInFrames?: number) =>
    spring({ frame: frame - delay, fps, config, durationInFrames });
};

export const Arrow: React.FC<{ size?: number; color?: string }> = ({ size = 12, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden style={{ flex: "none" }}>
    <path d="M3 9 9 3M4 3h5v5" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
