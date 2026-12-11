import { random } from "remotion";

// Original ink-style character generator. Each person is drawn around a head centred at (0, 0);
// the body runs down to y≈200 and is meant to be cropped by the rows in front. Traits come from a
// seed, so the crowd is deterministic for rendering. Periods divide the 300-frame footer loop.

export type Traits = {
  kid: boolean;
  elder: boolean;
  hair: number;
  facial: number;
  glasses: number;
  mouth: number;
  brows: number;
  top: number;
  acc: number;
  pose: number;
  earrings: boolean;
  happyEyes: boolean;
  bodyW: number;
  headTilt: number;
};

const pick = (seed: number, key: string, n: number) => Math.floor(random(`${seed}-${key}`) * n);

export function traitsFor(seed: number): Traits {
  const age = random(`${seed}-age`);
  const kid = age < 0.13;
  const elder = !kid && age > 0.83;
  let hair = pick(seed, "hair", 14);
  if (elder) hair = [4, 11, 0, 8, 4][pick(seed, "eh", 5)];
  if (kid) hair = [0, 2, 3, 5, 7, 12, 13][pick(seed, "kh", 7)];
  const longHair = [1, 2, 5, 6, 12].includes(hair);
  return {
    kid,
    elder,
    hair,
    facial: !kid && !longHair && random(`${seed}-f`) < 0.45 ? 1 + pick(seed, "fh", 2) : 0,
    glasses: random(`${seed}-gl`) < (elder ? 0.75 : 0.3) ? 1 + pick(seed, "glt", 3) : 0,
    mouth: pick(seed, "m", 5),
    brows: pick(seed, "b", 3),
    top: pick(seed, "top", 8),
    acc: random(`${seed}-acc`) < 0.45 ? 1 + pick(seed, "acct", 4) : 0,
    pose: random(`${seed}-pose`) < 0.16 ? 1 : 0,
    earrings: longHair && random(`${seed}-er`) < 0.55,
    happyEyes: random(`${seed}-he`) < 0.2,
    bodyW: kid ? 0.74 : 0.9 + random(`${seed}-bw`) * 0.22,
    headTilt: (random(`${seed}-tilt`) - 0.5) * 10,
  };
}

const S = { stroke: "#111", strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const W = "#fdfdfc";
const K = "#111";
const STRAND = { stroke: W, strokeWidth: 1.3, fill: "none", strokeLinecap: "round", opacity: 0.8 } as const;

const BackHair: React.FC<{ h: number }> = ({ h }) => {
  switch (h) {
    case 1:
      return <path d="M -34 -6 C -40 -52 40 -52 34 -6 L 38 64 Q 0 76 -38 64 Z" fill={K} {...S} />;
    case 2:
      return (
        <g>
          {[-36, -30, 30, 36].map((x, i) => (
            <circle key={i} cx={x} cy={6 + (i % 2) * 16} r={13} fill={K} {...S} />
          ))}
          <circle cx={-32} cy={38} r={11} fill={K} {...S} />
          <circle cx={32} cy={38} r={11} fill={K} {...S} />
        </g>
      );
    case 5:
      return <path d="M 22 -26 C 52 -24 56 16 46 52 C 42 28 36 4 22 -8 Z" fill={K} {...S} />;
    case 6:
      return (
        <g>
          <path d="M -40 -6 C -43 -54 43 -54 40 -6 C 42 28 50 64 60 104 Q 0 122 -60 104 C -50 64 -42 28 -40 -6 Z" fill={W} {...S} />
          <path d="M -30 40 Q -22 66 -44 96 M 30 40 Q 22 66 44 96 M -14 46 Q 0 56 14 46" fill="none" {...S} strokeWidth={1.4} />
        </g>
      );
    case 9:
      return (
        <g>
          <circle cx={0} cy={-14} r={46} fill={K} {...S} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle key={i} cx={Math.cos(i * 0.8) * 40} cy={-14 + Math.sin(i * 0.8) * 40} r={9} fill={K} />
          ))}
        </g>
      );
    case 12:
      return <path d="M -34 -6 C -40 -50 40 -50 34 -6 L 35 28 Q 30 36 20 30 L -20 30 Q -30 36 -35 28 Z" fill={K} {...S} />;
    default:
      return null;
  }
};

const FrontHair: React.FC<{ h: number }> = ({ h }) => {
  switch (h) {
    case 0:
      return (
        <g>
          <path d="M -29 -2 C -34 -44 34 -44 29 -2 C 24 -16 8 -22 -2 -16 C -10 -22 -22 -16 -29 -2 Z" fill={K} {...S} />
          <path d="M -16 -26 Q -6 -32 6 -28 M 2 -22 Q 12 -28 22 -20" {...STRAND} />
        </g>
      );
    case 1:
      return (
        <g>
          <path d="M -30 2 C -34 -44 34 -44 30 2 C 22 -14 8 -22 2 -28 C -4 -18 -18 -10 -30 2 Z" fill={K} {...S} />
          <path d="M 0 -26 Q 12 -20 20 -8 M -2 -24 Q -12 -16 -20 -4" {...STRAND} />
        </g>
      );
    case 2:
      return (
        <g>
          {[-165, -140, -115, -90, -65, -40, -15].map((a, i) => (
            <circle key={i} cx={Math.cos((a * Math.PI) / 180) * 27} cy={-4 + Math.sin((a * Math.PI) / 180) * 30} r={12} fill={K} {...S} />
          ))}
        </g>
      );
    case 3:
      return (
        <g>
          <circle cx={0} cy={-42} r={13} fill={K} {...S} />
          <path d="M -29 -4 C -33 -40 33 -40 29 -4 C 18 -20 -18 -20 -29 -4 Z" fill={K} {...S} />
          <path d="M -10 -30 Q 0 -34 10 -30" {...STRAND} />
        </g>
      );
    case 4:
      return (
        <g fill={W} {...S}>
          <path d="M -29 0 C -36 -8 -34 -22 -26 -26 C -24 -16 -22 -8 -24 0 Z" />
          <path d="M 29 0 C 36 -8 34 -22 26 -26 C 24 -16 22 -8 24 0 Z" />
          <path d="M -12 -26 Q 0 -30 12 -26" fill="none" strokeWidth={1.3} />
        </g>
      );
    case 5:
      return (
        <g>
          <path d="M -29 -2 C -32 -40 32 -42 29 -4 C 16 -22 -10 -22 -29 -2 Z" fill={K} {...S} />
          <path d="M -12 -28 Q 4 -34 18 -24" {...STRAND} />
        </g>
      );
    case 6:
      return <path d="M -29 -10 Q 0 -34 29 -10" fill="none" {...S} />;
    case 7:
      return (
        <g>
          <path d="M -30 -6 C -30 -44 30 -44 30 -6 Z" fill={K} {...S} />
          <path d="M -30 -6 L 46 -6" {...S} strokeWidth={5} />
          <circle cx={0} cy={-40} r={3} fill={K} />
          <path d="M -6 -34 Q 0 -20 0 -8" fill="none" stroke={W} strokeWidth={1.2} />
        </g>
      );
    case 8:
      return (
        <g>
          <path d="M -31 -6 C -31 -50 31 -50 31 -6 Z" fill={W} {...S} />
          <rect x={-32} y={-14} width={64} height={11} rx={4} fill={W} {...S} />
          {[-18, -9, 0, 9, 18].map((x) => (
            <path key={x} d={`M ${x} -16 L ${x + 1} -40`} {...S} strokeWidth={1.2} />
          ))}
          <circle cx={0} cy={-50} r={6} fill={W} {...S} />
        </g>
      );
    case 9:
      return <path d="M -28 -4 C -26 -30 26 -30 28 -4 C 14 -16 -14 -16 -28 -4 Z" fill={K} {...S} />;
    case 10:
      return (
        <g>
          <path d="M -30 2 C -36 -44 34 -44 30 0 C 26 -12 16 -16 10 -24 C 2 -12 -14 -14 -30 2 Z" fill={K} {...S} />
          <path d="M 10 -24 Q 18 -30 26 -18" {...STRAND} />
        </g>
      );
    case 11:
      return (
        <g>
          <circle cx={0} cy={-38} r={11} fill={W} {...S} />
          <path d="M -29 -2 C -34 -40 34 -40 29 -2 C 16 -20 -16 -20 -29 -2 Z" fill={W} {...S} />
          <path d="M -14 -26 Q 0 -20 12 -28 M -20 -16 Q -6 -22 6 -18" fill="none" {...S} strokeWidth={1.1} />
        </g>
      );
    case 12:
      return <path d="M -31 -2 C -34 -42 34 -42 31 -2 L 31 -8 Q 0 -14 -31 -8 Z" fill={K} {...S} />;
    default:
      return (
        <path
          d="M -29 -2 L -32 -18 L -22 -16 L -24 -32 L -12 -24 L -8 -40 L 2 -28 L 10 -40 L 14 -24 L 26 -32 L 24 -16 L 32 -18 L 29 -2 C 18 -12 -18 -12 -29 -2 Z"
          fill={K}
          {...S}
        />
      );
  }
};

const Top: React.FC<{ t: number; id: string; bw: number }> = ({ t, id, bw }) => {
  const x = 62 * bw;
  const body = `M ${-x} 210 L ${-x} 96 C ${-x} 66 ${-x * 0.68} 50 -16 46 L 16 46 C ${x * 0.68} 50 ${x} 66 ${x} 96 L ${x} 210 Z`;
  const dark = t === 5;
  const line = dark ? W : K;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={dark ? K : W} {...S} />
      <g clipPath={`url(#${id})`} fill="none" {...S} strokeWidth={1.3}>
        {t === 4 && new Array(14).fill(0).map((_, i) => <path key={i} d={`M ${-70 + i * 10} 56 L ${-70 + i * 10} 210`} />)}
        {t === 7 &&
          new Array(14).fill(0).map((_, i) => (
            <g key={i}>
              <path d={`M ${-70 + i * 11} 46 L ${-70 + i * 11} 210`} />
              <path d={`M -70 ${56 + i * 11} L 70 ${56 + i * 11}`} />
            </g>
          ))}
        {t === 6 && <path d="M -20 46 L 0 130 L 20 46 Z" fill={K} />}
      </g>
      {/* arm seams so the shoulders read as arms */}
      <path d={`M ${-x * 0.7} 74 C ${-x * 0.74} 110 ${-x * 0.74} 160 ${-x * 0.72} 210 M ${x * 0.7} 74 C ${x * 0.74} 110 ${x * 0.74} 160 ${x * 0.72} 210`} fill="none" stroke={line} strokeWidth={1.6} strokeLinecap="round" />
      {(t === 0 || t === 4 || t === 7) && <path d="M -16 47 Q 0 62 16 47" fill={W} {...S} />}
      {t === 5 && <path d="M -16 47 Q 0 62 16 47" fill="none" stroke={W} strokeWidth={2} />}
      {(t === 1 || t === 2) && (
        <g {...S}>
          <path d="M -17 44 L -5 64 L 0 54 L 5 64 L 17 44" fill={W} />
          <path d={`M 0 56 L 0 ${t === 2 ? 210 : 90}`} fill="none" />
          <circle cx={4} cy={72} r={1.6} fill={K} />
          <circle cx={4} cy={84} r={1.6} fill={K} />
        </g>
      )}
      {t === 3 && (
        <g fill="none" {...S}>
          <path d="M -32 50 Q 0 84 32 50" fill={W} />
          <path d="M -7 74 L -9 100 M 7 74 L 9 100" strokeWidth={1.8} />
        </g>
      )}
      {t === 6 && <path d="M -20 46 L -9 98 M 20 46 L 9 98" fill="none" {...S} />}
    </g>
  );
};

const Eye: React.FC<{ x: number; ry: number; happy: boolean; look: number }> = ({ x, ry, happy, look }) =>
  happy ? (
    <path d={`M ${x - 5} 3 Q ${x} -3 ${x + 5} 3`} fill="none" {...S} />
  ) : (
    <g>
      <ellipse cx={x + look} cy={2} rx={3.4} ry={ry} fill={K} />
      {ry > 1 && <circle cx={x + look + 1.1} cy={0.4} r={1.1} fill={W} />}
    </g>
  );

export const Person: React.FC<{ seed: number; frame: number; t?: Traits }> = ({ seed, frame, t: tIn }) => {
  const t = tIn ?? traitsFor(seed);
  const blink = (frame + Math.floor(random(`${seed}-blink`) * 150)) % 150 < 4;
  const look = Math.sin(((frame + seed * 11) / 150) * Math.PI * 2) * 1.2;
  const headS = t.kid ? 0.9 : 1;
  const id = `clip-${seed}`;
  const eyeRy = blink ? 0.6 : t.kid ? 4.8 : 4.2;
  const wave = Math.sin(((frame + seed * 7) / 30) * Math.PI * 2) * 16;

  return (
    <g>
      {t.pose === 1 && (
        <g transform={`rotate(${wave - 12} 46 80)`}>
          <path d="M 38 100 C 54 64 62 34 64 12 L 82 14 C 80 44 70 78 58 108 Z" fill={W} {...S} />
          <path d="M 63 14 L 81 16" {...S} strokeWidth={1.5} />
          <path d="M 64 10 C 60 -4 62 -18 68 -20 C 70 -14 70 -10 72 -6 L 74 -22 C 78 -22 80 -18 79 -6 L 82 -18 C 86 -18 87 -12 84 2 C 82 10 70 14 64 10 Z" fill={W} {...S} />
        </g>
      )}
      <Top t={t.top} id={id} bw={t.bodyW} />
      <path d="M -10 24 L -10 46 Q 0 52 10 46 L 10 24" fill={W} {...S} />
      {t.acc === 1 && (
        <g {...S}>
          <path d="M -26 34 Q 0 58 26 34" fill="none" strokeWidth={4.5} />
          <ellipse cx={-27} cy={34} rx={9} ry={11} fill={K} />
          <ellipse cx={27} cy={34} rx={9} ry={11} fill={K} />
          <ellipse cx={-27} cy={34} rx={4} ry={5} fill="none" stroke={W} strokeWidth={1.2} />
          <ellipse cx={27} cy={34} rx={4} ry={5} fill="none" stroke={W} strokeWidth={1.2} />
        </g>
      )}
      <g transform={`rotate(${t.headTilt}) scale(${headS})`}>
        <BackHair h={t.hair} />
        {t.hair !== 6 && (
          <>
            <ellipse cx={-28} cy={4} rx={6} ry={8} fill={W} {...S} />
            <ellipse cx={28} cy={4} rx={6} ry={8} fill={W} {...S} />
          </>
        )}
        <ellipse cx={0} cy={0} rx={28} ry={32} fill={W} {...S} />
        {t.facial === 1 && <path d="M -28 4 C -26 46 26 46 28 4 C 18 26 -18 26 -28 4 Z" fill={K} {...S} />}
        <Eye x={-10} ry={eyeRy} happy={t.happyEyes} look={look} />
        <Eye x={10} ry={eyeRy} happy={t.happyEyes} look={look} />
        <g fill="none" {...S} strokeWidth={2.2}>
          {t.brows === 0 && <path d="M -16 -9 Q -10 -13 -4 -10 M 4 -10 Q 10 -13 16 -9" />}
          {t.brows === 1 && <path d="M -16 -11 L -5 -10 M 5 -10 L 16 -11" />}
          {t.brows === 2 && <path d="M -16 -8 L -5 -13 M 5 -13 L 16 -8" />}
        </g>
        <path d="M 1 5 Q -4 12 2 13" fill="none" {...S} strokeWidth={1.8} />
        {t.mouth === 0 && <path d="M -9 19 Q 0 26 9 19" fill="none" {...S} />}
        {t.mouth === 1 && (
          <g {...S}>
            <path d="M -11 18 Q 0 33 11 18 Z" fill={K} />
            <path d="M -5 26 Q 0 23 5 26 Q 0 30 -5 26 Z" fill={W} strokeWidth={0} />
          </g>
        )}
        {t.mouth === 2 && <path d="M -6 21 Q 0 22 6 20" fill="none" {...S} />}
        {t.mouth === 3 && <ellipse cx={0} cy={21} rx={3.4} ry={4.2} fill={K} />}
        {t.mouth === 4 && (
          <g {...S}>
            <path d="M -12 18 Q 0 31 12 18 Z" fill={W} />
            <path d="M -11 19 L 11 19" strokeWidth={1.4} />
          </g>
        )}
        {t.facial === 1 && t.mouth !== 1 && <path d="M -10 18 Q 0 26 10 18" fill="none" stroke={W} strokeWidth={2.2} />}
        {t.facial === 2 && <path d="M -12 15 Q -6 9 0 13 Q 6 9 12 15 Q 0 14 -12 15 Z" fill={K} {...S} />}
        {(t.mouth === 0 || t.mouth === 4) && !t.facial && <path d="M -19 12 q 3 2 6 0 M 13 12 q 3 2 6 0" fill="none" {...S} strokeWidth={1.1} />}
        {t.elder && <path d="M -12 -19 Q 0 -21 12 -19 M -20 8 Q -18 12 -19 15 M 20 8 Q 18 12 19 15" fill="none" {...S} strokeWidth={1.1} />}
        {t.glasses === 1 && (
          <g fill="none" {...S} strokeWidth={1.9}>
            <circle cx={-10} cy={2} r={8} />
            <circle cx={10} cy={2} r={8} />
            <path d="M -2 1 L 2 1 M -18 0 L -28 -2 M 18 0 L 28 -2" />
          </g>
        )}
        {t.glasses === 2 && (
          <g fill="none" {...S} strokeWidth={1.9}>
            <rect x={-19} y={-5} width={16} height={13} rx={3} />
            <rect x={3} y={-5} width={16} height={13} rx={3} />
            <path d="M -3 0 L 3 0 M -19 0 L -28 -2 M 19 0 L 28 -2" />
          </g>
        )}
        {t.glasses === 3 && (
          <g {...S} strokeWidth={1.9}>
            <path d="M -20 -4 L -2 -4 Q -3 9 -11 9 Q -19 9 -20 -4 Z M 2 -4 L 20 -4 Q 19 9 11 9 Q 3 9 2 -4 Z" fill={K} />
            <path d="M -2 -3 L 2 -3" fill="none" />
            <path d="M -15 -1 L -12 2 M 7 -1 L 10 2" stroke={W} strokeWidth={1.2} />
          </g>
        )}
        {t.earrings && t.hair !== 6 && (
          <g fill="none" {...S} strokeWidth={1.6}>
            <circle cx={-28} cy={16} r={3.6} />
            <circle cx={28} cy={16} r={3.6} />
          </g>
        )}
        <FrontHair h={t.hair} />
        {t.acc === 4 && ![6, 7, 8, 9].includes(t.hair) && (
          <g {...S}>
            <path d="M -31 -2 C -34 -52 34 -52 31 -2" fill="none" strokeWidth={4.5} />
            <rect x={-38} y={-10} width={12} height={22} rx={5} fill={K} />
            <rect x={26} y={-10} width={12} height={22} rx={5} fill={K} />
          </g>
        )}
      </g>
      {t.acc === 2 && t.pose !== 1 && (
        <g {...S}>
          <path d="M 44 210 C 44 160 40 130 30 112" fill="none" />
          <rect x={12} y={76} width={20} height={34} rx={4} fill={K} transform="rotate(-8 22 93)" />
          <path d="M 6 116 C 4 100 12 94 24 100 L 36 108 C 38 118 30 124 20 124 Z" fill={W} />
        </g>
      )}
      {t.acc === 3 && (
        <g fill="none" {...S} strokeWidth={5}>
          <path d="M -40 60 L -34 210 M 40 60 L 34 210" />
        </g>
      )}
    </g>
  );
};
