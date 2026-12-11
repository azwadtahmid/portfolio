import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { C, clamp, MONO, SANS } from "../theme";

// All motion here is driven by useCurrentFrame() (no useFrame), so Studio renders match the site exactly.

type V3 = [number, number, number];

const gauss = (seed: string) => {
  const u = Math.max(1e-6, random(`${seed}a`));
  const v = random(`${seed}b`);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

function cluster(id: string, centre: V3, n: number, spread: number): V3[] {
  return new Array(n).fill(0).map((_, i) => [
    centre[0] + gauss(`${id}${i}x`) * spread,
    centre[1] + gauss(`${id}${i}y`) * spread,
    centre[2] + gauss(`${id}${i}z`) * spread,
  ]);
}

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Instanced points whose scale and colour are set every frame. */
const Dots: React.FC<{ pts: V3[]; scale: (i: number) => number; colour: (i: number) => string; radius?: number }> = ({ pts, scale, colour, radius = 0.045 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    pts.forEach((p, i) => {
      tmp.position.set(p[0], p[1], p[2]);
      tmp.scale.setScalar(Math.max(0.0001, scale(i)));
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      m.setColorAt(i, col.set(colour(i)));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}>
      <icosahedronGeometry args={[radius, 2]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
};

/** Line segments between pairs, each drawn up to progress t (0..1). */
const Segments: React.FC<{ pairs: Array<[V3, V3]>; t: (i: number) => number; opacity: number; colour?: string }> = ({ pairs, t, opacity, colour = "#ffffff" }) => {
  const obj = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pairs.length * 6), 3));
    const mat = new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity, depthWrite: false });
    return new THREE.LineSegments(g, mat);
  }, [pairs, colour, opacity]);
  useLayoutEffect(() => {
    const a = obj.geometry.getAttribute("position") as THREE.BufferAttribute;
    pairs.forEach(([p, q], i) => {
      const k = Math.min(1, Math.max(0, t(i)));
      a.setXYZ(i * 2, p[0], p[1], p[2]);
      a.setXYZ(i * 2 + 1, p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k);
    });
    a.needsUpdate = true;
  });
  return <primitive object={obj} />;
};

// ---------------------------------------------------------------------------------------------
// 1. Neural field: looping 3D embedding space behind the hero.
export const FIELD_DURATION = 360;

export const NeuralField: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const pts = useMemo(
    () => [
      ...cluster("a", [-2.2, 0.8, -0.5], 40, 0.55),
      ...cluster("b", [1.9, -0.6, 0.2], 46, 0.6),
      ...cluster("c", [0.2, 1.6, -1.4], 34, 0.5),
      ...cluster("d", [-0.6, -1.5, 0.9], 30, 0.45),
      ...cluster("e", [0, 0, 0], 50, 2.2),
    ].map(([x, y, z]) => [x, y, Math.max(-2.2, Math.min(1, z))] as V3),
    [],
  );
  const pairs = useMemo(() => {
    const out: Array<[V3, V3]> = [];
    pts.forEach((p, i) => {
      const near = pts
        .map((q, j) => [j, dist(p, q)] as const)
        .filter(([j, d]) => j > i && d < 0.85)
        .sort((x, y) => x[1] - y[1])
        .slice(0, 2);
      near.forEach(([j]) => out.push([p, pts[j]]));
    });
    return out;
  }, [pts]);
  const loop = (frame / FIELD_DURATION) * Math.PI * 2;
  // A "query" pulse travels through the space: points near it light up.
  const probe: V3 = [Math.cos(loop) * 2.1, Math.sin(loop * 2) * 0.9, Math.sin(loop) * 1.2];
  const glow = (i: number) => Math.max(0, 1 - dist(pts[i], probe) / 1.1);

  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 7.4], fov: 40 }} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={1} />
        <fog attach="fog" args={[C.bg, 4.5, 10]} />
        <group rotation={[0.25 + Math.sin(loop) * 0.08, loop, 0]}>
          <Segments pairs={pairs} t={() => 1} opacity={0.16} />
          <Dots pts={pts} scale={(i) => 0.55 + glow(i) * 1.1} colour={(i) => (glow(i) > 0.25 ? "#ffffff" : "#77736f")} radius={0.04} />
          <Dots pts={[probe]} scale={() => 1 + Math.sin(loop * 6) * 0.2} colour={() => "#ffffff"} radius={0.05} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------
// 2. Vector search: how MemChat finds notes by meaning. Scroll-scrubbed.
export const VECTOR_DURATION = 180;

const STEPS = [
  { at: 0, text: "Notes stored as vectors in Qdrant Cloud" },
  { at: 46, text: "The question is embedded into the same space" },
  { at: 92, text: "Nearest notes by meaning, filtered to the user's own ID" },
  { at: 134, text: "Groq answers from those notes and cites the one it used" },
];

export const VectorSpace: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const narrow = width < 700;
  const groups = useMemo(
    () => [cluster("n1", [-1.7, 0.7, 0], 18, 0.42), cluster("n2", [1.5, 0.4, -0.6], 18, 0.42), cluster("n3", [0.1, -1.2, 0.7], 18, 0.42)],
    [],
  );
  const pts = useMemo(() => groups.flat(), [groups]);
  const qEnd: V3 = [1.25, 0.55, -0.15];
  const nearest = useMemo(
    () =>
      pts
        .map((p, i) => [i, dist(p, qEnd)] as const)
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3)
        .map(([i]) => i),
    // qEnd is a constant
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pts],
  );
  const e = (a: number, b: number, ease = Easing.out(Easing.cubic)) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: ease });
  const fly = e(46, 88, Easing.inOut(Easing.cubic));
  const q: V3 = [interpolate(fly, [0, 1], [-3.6, qEnd[0]]), interpolate(fly, [0, 1], [2.6, qEnd[1]]) + Math.sin(fly * Math.PI) * 0.6, interpolate(fly, [0, 1], [1.6, qEnd[2]])];
  const shell = e(92, 118);
  const pick = e(104, 130);
  const dim = e(134, 160);
  const isNear = (i: number) => nearest.includes(i);
  const appear = (i: number) => {
    const g = Math.floor(i / 18);
    return interpolate(frame, [4 + g * 10 + (i % 18) * 0.8, 16 + g * 10 + (i % 18) * 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  };
  const rot = interpolate(frame, [0, VECTOR_DURATION], [-0.7, 0.55]);
  const zoom = interpolate(frame, [0, 120, 180], [7.2, 6.2, 5.4], clamp);
  const r = dist(qEnd, pts[nearest[2]]) + 0.06;
  const step = [...STEPS].reverse().find((s) => frame >= s.at) ?? STEPS[0];

  return (
    <AbsoluteFill style={{ background: C.bgDeep, fontFamily: SANS, color: C.ink }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.6, zoom], fov: narrow ? 58 : 40 }} gl={{ antialias: true }}>
        <color attach="background" args={[C.bgDeep]} />
        <ambientLight intensity={1} />
        <fog attach="fog" args={[C.bgDeep, 5, 12]} />
        <group rotation={[0.18, rot, 0]}>
          <gridHelper args={[9, 18, "#2a2828", "#1e1d1d"]} position={[0, -2.2, 0]} />
          <Dots
            pts={pts}
            scale={(i) => appear(i) * (isNear(i) ? 1 + pick * 1.2 : 1 - dim * 0.35)}
            colour={(i) => (isNear(i) && pick > 0.5 ? "#ffffff" : dim > 0.5 ? "#4a4746" : "#9a9693")}
            radius={0.055}
          />
          <Segments pairs={nearest.map((i) => [q, pts[i]] as [V3, V3])} t={(i) => interpolate(frame, [104 + i * 5, 122 + i * 5], [0, 1], clamp)} opacity={0.9} />
          {fly > 0 && <Dots pts={[q]} scale={() => 1 + Math.sin(frame / 4) * 0.12} colour={() => "#ffffff"} radius={0.1} />}
          {fly > 0 && (
            <mesh position={q} rotation={[0, -rot, 0]}>
              <ringGeometry args={[0.17, 0.19, 48]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.8} side={THREE.DoubleSide} />
            </mesh>
          )}
          {shell > 0 && (
            <mesh position={qEnd} scale={Math.max(0.001, shell * r)}>
              <sphereGeometry args={[1, 24, 16]} />
              <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.14 * (1 - dim * 0.5)} />
            </mesh>
          )}
        </group>
      </ThreeCanvas>
      <div style={{ position: "absolute", left: narrow ? 20 : 32, top: narrow ? 20 : 28, right: narrow ? 20 : 32 }}>
        <div style={{ fontFamily: MONO, fontSize: 11, color: C.grey, letterSpacing: "0.08em", textTransform: "uppercase" }}>MemChat · vector search</div>
        <div style={{ fontSize: narrow ? 22 : 28, fontWeight: 500, letterSpacing: "-0.02em", marginTop: 4 }}>Searching notes by meaning</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: narrow ? "40px 20px 20px" : "48px 32px 26px",
          background: `linear-gradient(transparent, ${C.bgDeep} 55%)`,
          display: "flex",
          flexDirection: narrow ? "column" : "row",
          gap: narrow ? 8 : 24,
          alignItems: narrow ? "flex-start" : "center",
          justifyContent: "space-between",
        }}
      >
        <div key={step.at} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: narrow ? 14 : 16, lineHeight: 1.35, minWidth: 0, opacity: interpolate(frame - step.at, [0, 10], [0.25, 1], clamp), translate: `0 ${interpolate(frame - step.at, [0, 10], [8, 0], clamp)}px` }}>
          <span style={{ flex: "none", fontFamily: MONO, fontSize: 11, padding: "3px 7px", borderRadius: 4, background: C.ink, color: "#111" }}>0{STEPS.indexOf(step) + 1}</span>
          {step.text}
        </div>
        <div style={{ display: "flex", flex: "none", gap: 14, fontFamily: MONO, fontSize: 11, color: C.grey, whiteSpace: "nowrap" }}>
          <span>● note</span>
          <span style={{ color: C.ink }}>● question</span>
          <span>○ nearest by meaning</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
