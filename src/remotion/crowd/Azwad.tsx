// Azwad as an ink character, traced from his photo: tall swept-up quiff, short beard, black puffer
// jacket with the "H" badge, neck gaiter, grey T-shirt, hands in pockets, head turned to his left.
// Local coordinates: 200 wide, feet at y≈520. Same stroke language as Person.tsx.

const S = { stroke: "#111", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const K = "#111";
const W = "#fdfdfc";
const FOLD = { stroke: "#fdfdfc", strokeWidth: 1.5, fill: "none", strokeLinecap: "round", opacity: 0.85 } as const;

export const AZWAD_W = 200;
export const AZWAD_H = 525;

export const Azwad: React.FC<{ blink?: boolean; turn?: number }> = ({ blink = false, turn = 0 }) => (
  <g>
    {/* legs */}
    <path d="M 56 330 L 146 330 L 142 500 L 108 500 L 101 392 L 94 500 L 60 500 Z" fill={K} {...S} />
    <path d="M 76 352 L 78 490 M 124 352 L 122 490" {...FOLD} opacity={0.35} />
    {/* trainers */}
    <path d="M 56 498 L 96 498 C 100 506 100 516 94 518 L 48 518 C 44 512 48 502 56 498 Z" fill={W} {...S} />
    <path d="M 106 498 L 146 498 C 154 502 158 512 154 518 L 108 518 C 102 516 102 506 106 498 Z" fill={W} {...S} />
    <path d="M 50 512 L 96 512 M 106 512 L 154 512" {...S} strokeWidth={1.4} />

    {/* puffer jacket: sleeves */}
    <path d="M 46 140 C 26 168 20 230 26 300 L 58 306 C 56 250 58 196 66 160 Z" fill={K} {...S} />
    <path d="M 154 140 C 174 168 180 230 174 300 L 142 306 C 144 250 142 196 134 160 Z" fill={K} {...S} />
    <path d="M 30 196 Q 44 200 60 194 M 26 240 Q 42 246 58 240 M 27 282 Q 42 288 57 282" {...FOLD} />
    <path d="M 170 196 Q 156 200 140 194 M 174 240 Q 158 246 142 240 M 173 282 Q 158 288 143 282" {...FOLD} />
    {/* hands tucked into pockets */}
    <path d="M 26 296 L 58 302" {...FOLD} />
    <path d="M 174 296 L 142 302" {...FOLD} />
    {/* body */}
    <path d="M 46 138 C 52 122 72 114 100 114 C 128 114 148 122 154 138 L 160 250 C 162 292 160 320 154 338 L 46 338 C 40 320 38 292 40 250 Z" fill={K} {...S} />
    {/* T-shirt showing between the open collar */}
    <path d="M 80 118 L 100 170 L 120 118 Z" fill="#cfcdca" {...S} />
    <path d="M 89 118 Q 100 126 111 118" fill="none" {...S} strokeWidth={1.6} />
    {/* quilting, zip and pockets */}
    <path d="M 46 184 Q 72 192 98 186 M 102 186 Q 128 192 154 184" {...FOLD} />
    <path d="M 42 228 Q 70 236 98 230 M 102 230 Q 130 236 158 228" {...FOLD} />
    <path d="M 42 272 Q 70 280 98 274 M 102 274 Q 130 280 158 272" {...FOLD} />
    <path d="M 44 314 Q 70 320 98 316 M 102 316 Q 130 320 156 314" {...FOLD} />
    <path d="M 100 170 L 100 336" stroke={W} strokeWidth={1.6} strokeDasharray="3 3" />
    <path d="M 60 282 L 74 304 M 140 282 L 126 304" {...FOLD} />
    <text x={126} y={168} fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={15} fill="#9b9896">
      H
    </text>
    {/* high collar */}
    <path d="M 66 124 L 72 98 Q 84 112 100 112 Q 116 112 128 98 L 134 124 Q 120 136 120 118 L 100 170 L 80 118 Q 80 136 66 124 Z" fill={K} {...S} />
    <path d="M 74 104 L 70 122 M 126 104 L 130 122" {...FOLD} opacity={0.5} />

    {/* head group, turned slightly to his left */}
    <g transform={`translate(100 112) scale(1.45) rotate(${turn}) translate(-100 -112)`}>
      {/* neck gaiter */}
      <path d="M 80 86 C 80 100 82 108 100 110 C 118 108 120 100 120 86 Z" fill={K} {...S} />
      <path d="M 84 96 Q 100 102 116 96 M 86 104 Q 100 108 114 104" {...FOLD} opacity={0.6} />
      {/* ear (his right side faces us more) */}
      <ellipse cx={78} cy={60} rx={6} ry={9} fill={W} {...S} />
      <path d="M 77 56 Q 74 60 77 64" fill="none" {...S} strokeWidth={1.4} />
      {/* face */}
      <path d="M 78 40 C 78 22 94 16 106 18 C 120 20 128 32 127 48 C 127 62 126 74 120 84 C 114 92 106 96 99 95 C 90 94 82 86 80 74 C 78 64 78 52 78 40 Z" fill={W} {...S} />
      {/* beard and moustache */}
      <path d="M 81 70 C 84 86 92 95 100 96 C 108 96 117 90 121 80 C 117 89 109 93 101 92 C 93 91 86 84 81 70 Z" fill={K} {...S} strokeWidth={1.6} />
      <path d="M 84 74 L 85 80 M 88 82 L 89 86 M 114 84 L 113 88" {...S} strokeWidth={1.2} />
      <path d="M 99 75 Q 108 71 117 75 Q 108 74 99 75 Z" fill={K} {...S} strokeWidth={2} />
      <path d="M 102 81 Q 108 83 114 80" fill="none" {...S} strokeWidth={1.8} />
      {/* eyes looking to his left (our right) */}
      <path d="M 95 54 Q 99 51 104 53 M 112 53 Q 117 50 122 53" fill="none" {...S} strokeWidth={1.4} />
      {blink ? (
        <path d="M 96 56 L 103 56 M 113 55 L 120 55" {...S} strokeWidth={1.8} />
      ) : (
        <g fill={K}>
          <ellipse cx={101} cy={56.5} rx={2.4} ry={2.8} />
          <ellipse cx={118} cy={55.5} rx={2.3} ry={2.7} />
        </g>
      )}
      {/* thick brows */}
      <path d="M 92 47 Q 99 42 106 45 M 111 44 Q 118 41 124 44" fill="none" {...S} strokeWidth={3.2} />
      {/* nose in three-quarter view */}
      <path d="M 111 56 C 113 62 117 66 115 69 C 113 70 110 70 108 68" fill="none" {...S} strokeWidth={1.8} />
      {/* tall swept-up quiff with a faded side */}
      <path d="M 77 46 C 72 30 74 10 92 2 C 108 -5 128 -2 134 10 C 138 18 134 30 128 40 C 124 30 114 24 104 26 C 94 28 86 34 82 44 Z" fill={K} {...S} />
      <path d="M 90 10 Q 108 0 126 8 M 86 20 Q 104 10 124 18" {...FOLD} />
      <path d="M 78 44 L 80 56" {...S} strokeWidth={4} />
    </g>
  </g>
);
