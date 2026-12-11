import { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Azwad } from "../crowd/Azwad";
import { Person, traitsFor } from "../crowd/Person";
import { C, clamp, DISPLAY } from "../theme";

export const CROWD_DURATION = 300; // 10 s seamless loop for bobbing, blinking and waving

type Props = { scrollProgress?: number; name?: string };

const ROWS = [
  { y: 0.41, scale: 0.74, gap: 92 },
  { y: 0.54, scale: 0.88, gap: 104 },
  { y: 0.69, scale: 1.04, gap: 116 },
  { y: 0.86, scale: 1.24, gap: 128 },
];

export const crowdHeight = (w: number) => (w < 700 ? Math.round(w * 1.05) : Math.round(Math.min(680, Math.max(400, w * 0.44))));

export const FooterCrowd: React.FC<Props> = ({ scrollProgress, name = "AZWAD" }) => {
  const frame = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  // Entrance follows the scroll on the site; in Studio it simply plays over the first 100 frames.
  const E = scrollProgress === undefined ? Math.min(frame, 100) : scrollProgress * 100;
  const s0 = w < 700 ? w / 560 : Math.min(1.15, Math.max(0.5, (w / 1440) * 1.05));
  const cx = w / 2;
  const hole = 74 * s0;

  const people = useMemo(() => {
    const out: Array<{ seed: number; x: number; row: number; delay: number }> = [];
    let seed = 1;
    ROWS.forEach((r, ri) => {
      // Every head stays fully inside the panel: spread people between the side margins.
      const margin = 58 * r.scale * s0;
      const want = r.gap * r.scale * s0 * 0.98;
      const n = Math.max(2, Math.round((w - margin * 2) / want) + 1);
      const gap = (w - margin * 2) / (n - 1);
      for (let i = 0; i < n; i++) {
        const jitter = i === 0 || i === n - 1 ? 0 : (random(`jx${ri}-${i}`) - 0.5) * gap * 0.3;
        const x = margin + i * gap + (ri % 2 && i < n - 1 ? gap * 0.5 : 0) + jitter;
        seed++;
        if (ri <= 2 && Math.abs(x - cx) < hole * [1.15, 1.35, 0.55][ri]) continue; // leave the centre for Azwad
        out.push({ seed: seed * 13 + ri, x, row: ri, delay: 18 + ri * 13 + random(`d${seed}`) * 10 });
      }
    });
    return out;
  }, [w, s0, cx, hole]);

  const nameT = interpolate(E, [0, 32], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const meP = spring({ frame: E - 30, fps, config: { damping: 12, stiffness: 110 } });
  const az = s0 * 0.74;
  const p = scrollProgress ?? 1;
  const loop = (k: number, seed: number, amp: number) => Math.sin(((frame / CROWD_DURATION) * k + random(`ph${seed}`)) * Math.PI * 2) * amp;

  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: h * 0.04,
          textAlign: "center",
          fontFamily: DISPLAY,
          fontWeight: 900,
          fontSize: w * 0.215,
          lineHeight: 1,
          letterSpacing: "-0.02em",
          color: C.crowdName,
          opacity: nameT,
          translate: `0 ${(1 - nameT) * h * 0.25 + (1 - p) * 30}px`,
        }}
      >
        {name}
      </div>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }} role="img" aria-label="Hand-drawn crowd of many different cartoon people, with Azwad standing in the middle">
        {ROWS.map((r, ri) => (
          <g key={ri} transform={`translate(0 ${(1 - p) * (ri + 1) * 22 * s0})`}>
            {people
              .filter((pp) => pp.row === ri)
              .map((pp) => {
                const pop = spring({ frame: E - pp.delay, fps, config: { damping: 11, stiffness: 140 } });
                const sc = r.scale * s0 * (0.9 + random(`sz${pp.seed}`) * 0.2);
                const bob = loop(3, pp.seed, 2.2);
                const y = r.y * h + (random(`dy${pp.seed}`) - 0.5) * 22 * s0 + (1 - pop) * 170 * sc + bob;
                return (
                  <g key={pp.seed} transform={`translate(${pp.x} ${y}) scale(${sc})`} opacity={Math.min(1, pop * 3)}>
                    <Person seed={pp.seed} frame={frame} t={traitsFor(pp.seed)} />
                  </g>
                );
              })}
            {ri === 1 && (
              // Azwad, standing full-length in the middle of the crowd (quiff top level with the back row's heads).
              <g
                transform={`translate(${cx - 100 * az} ${ROWS[0].y * h - 46 * s0 + 58 * az + (1 - meP) * h * 0.7 + loop(2, 999, 1.5)}) scale(${az})`}
                opacity={Math.min(1, meP * 3)}
              >
                <Azwad blink={(frame + 40) % 150 < 4} turn={Math.sin((frame / CROWD_DURATION) * Math.PI * 4) * 2.5} />
              </g>
            )}
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
