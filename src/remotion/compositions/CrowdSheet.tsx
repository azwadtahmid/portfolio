import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Azwad } from "../crowd/Azwad";
import { Person } from "../crowd/Person";
import { C } from "../theme";

/** Studio-only QA sheet: Azwad's character plus a grid of generated crowd characters. */
export const CrowdSheet: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <svg width="100%" height="100%" viewBox="0 0 1400 620">
        <g transform="translate(30 50)">
          <Azwad blink={frame % 60 < 4} turn={Math.sin((frame / 90) * Math.PI * 2) * 3} />
        </g>
        {new Array(24).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${330 + (i % 8) * 135} ${90 + Math.floor(i / 8) * 190}) scale(0.82)`}>
            <Person seed={(i + 2) * 13} frame={frame} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
