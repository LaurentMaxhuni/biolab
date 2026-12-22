"use client";
import { organRenderer } from "./software";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Shape,
  Vector2,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Vector3,
  CatmullRomCurve3,
  SphereGeometry,
} from "three";
import { Pause, Play, RotateCcw } from "lucide-react";
type V = [number, number, number];
const red = "#db4353",
  blue = "#417acc",
  gold = "#ffc56a",
  air = "#ffe2cd";
function Tissue({
  at,
  size,
  color,
  shape = 0,
  ghost = false,
}: {
  at: V;
  size: V;
  color: string;
  shape?: number;
  ghost?: boolean;
}) {
  const geom = useMemo(() => {
    const g = new SphereGeometry(1, shape ? 128 : 40, shape ? 112 : 32),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      if (shape === 1) {
        x = x * (0.95 + 0.33 * y) - 0.36 * y;
        z *= 0.94 + 0.24 * y;
      }
      if (shape === 2 || shape === 4) {
        // Oblique fissures, right horizontal fissure and left cardiac notch
        const crease =
          Math.exp(-650 * (y + 0.21 - 0.29 * x) ** 2) +
          (shape === 4 ? Math.exp(-800 * (y - 0.09) ** 2) * Math.max(0, z) : 0);
        if (shape === 2)
          x += 0.35 * Math.max(0, -x) * Math.exp(-10 * (y + 0.29) ** 2);
        z *= 1 - 0.095 * crease;
        x *= 1 - 0.043 * crease;
        x = x * (1 - 0.44 * y) + 0.22 * y;
        z *= 1 - 0.32 * y;
        y += 0.145 * x * x + 0.11 * Math.max(0, -y) ** 6;
      }
      if (shape === 3) {
        x += 0.43 * Math.exp(-12 * y * y) * Math.max(0, -x) - 0.22 * y * y;
      }
      p.setXYZ(i, x, y, z);
    }
    const colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const grain =
        0.045 * Math.sin(91 * x + 53 * z) * Math.sin(87 * y - 34 * z);
      const fold =
        shape === 2 || shape === 4
          ? 0.27 * Math.exp(-550 * (y + 0.21 - 0.29 * x) ** 2)
          : 0;
      const v =
        0.87 +
        grain +
        0.067 * Math.sin(17 * x + 6 * y) * Math.sin(12 * z + 11 * y) -
        fold;
      colors.push(v, v ** 1.7, v ** 1.5);
    }
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [shape]);
  return (
    <mesh
      renderOrder={ghost ? 2 : 0}
      position={at}
      scale={size}
      geometry={geom}
    >
      <meshPhysicalMaterial
        vertexColors={shape !== 0}
        transparent={ghost}
        opacity={ghost ? (shape === 2 || shape === 4 ? 0.32 : 0.14) : 1}
        depthWrite={!ghost}
        color={color}
        roughness={0.41}
        clearcoat={shape ? 0.39 : 0.1}
        clearcoatRoughness={0.35}
      />
    </mesh>
  );
}
function Tube({
  points,
  r,
  c,
  flow = 0,
  glass = false,
  stopped = false,
}: {
  points: V[];
  r: number;
  c: string;
  flow?: number;
  glass?: boolean;
  stopped?: boolean;
}) {
  const curve = useMemo(
    () => new CatmullRomCurve3(points.map((p) => new Vector3(...p))),
    [points],
  );
  const dots = useRef<Group>(null);
  useFrame((_, dt) => {
    if (dots.current && flow) {
      const g = dots.current;
      g.userData.t = ((g.userData.t || 0) + (stopped ? 0 : dt * flow)) % 1;
      g.children.forEach((m, i) =>
        m.position.copy(curve.getPoint((g.userData.t + i / 4) % 1)),
      );
    }
  });
  return (
    <>
      <mesh>
        <tubeGeometry args={[curve, 36, r, 12, false]} />
        <meshStandardMaterial
          transparent={glass}
          opacity={glass ? 0.49 : 1}
          depthWrite={!glass}
          color={c}
          roughness={0.4}
        />
      </mesh>
      <group ref={dots}>
        {!!flow &&
          [0, 1, 2, 3].map((i) => (
            <mesh key={i}>
              <sphereGeometry args={[r * 1.14, 12, 10]} />
              <meshStandardMaterial
                color={
                  c === blue ? "#95e2ff" : c === red ? "#ff9583" : "#fff3ba"
                }
              />
            </mesh>
          ))}
      </group>
    </>
  );
}
type Props = { tab: number; x: number; y: number; result: number };
type Clock = { current: number };
const oxygen = "#00dcff",
  carbon = "#ffae24";
function Stream({
  path,
  clock,
  color,
  mode,
  rad = 0.055,
  count = 6,
}: {
  path: V[];
  clock: Clock;
  color: string;
  mode: "in" | "out" | "pump" | "fill" | "exchange";
  rad?: number;
  count?: number;
}) {
  const curve = useMemo(
    () => new CatmullRomCurve3(path.map((v) => new Vector3(...v))),
    [path],
  );
  const particles = useRef<Group>(null);
  useFrame(() => {
    const t = clock.current,
      half = mode === "in" || mode === "out";
    const active = !half || (mode === "in" ? t < 0.5 : t >= 0.5);
    const u = half ? (t % 0.5) * 2 : t;
    const ease = (n: number) =>
      (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, n)))) / 2;
    const travel = half
      ? ease(u) * 2
      : mode === "pump"
        ? 0.1 * t + 0.9 * ease(t / 0.42)
        : mode === "fill"
          ? 0.15 * t + 0.85 * ease((t - 0.42) / 0.58)
          : t * 2;
    particles.current?.children.forEach((m, i) => {
      const v = (travel + i / count) % 1;
      m.visible = active;
      m.position.copy(curve.getPointAt(v));
      m.scale.setScalar(
        rad *
          Math.min(1, Math.sin(Math.PI * v) * 6) *
          (half ? Math.sin(Math.PI * u) ** 0.45 : 1),
      );
    });
  });
  return (
    <group ref={particles}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.45}
            roughness={0.24}
          />
        </mesh>
      ))}
    </group>
  );
}
function HeartFlow({ clock, inside }: { clock: Clock; inside: boolean }) {
  return (
    <>
      {[-1, 1].map((s) => {
        const poor = s < 0,
          col = poor ? "#4fdcff" : "#ff4433";
        const atrium: V = poor ? [-0.73, 0.27, 0.09] : [0.55, 0.3, -0.08];
        const vent: V = poor ? [-0.32, -0.56, 0.28] : [0.47, -0.82, 0.02];
        const inlet: V[] = poor
          ? [[-0.76, 1.35, 0], atrium]
          : [[1.35, 0.29, -0.15], atrium];
        const outlet: V[] = poor
          ? [
              vent,
              [-0.4, -0.12, 0.49],
              [-0.21, 0.54, 0.53],
              [0.24, 0.78, 0.34],
              [1.07, 0.69, 0],
            ]
          : [
              vent,
              [0.02, 0.18, 0],
              [-0.07, 1, 0.02],
              [0.38, 1.22, -0.1],
              [0.73, 0.9, -0.32],
              [0.75, -0.66, -0.61],
            ];
        return (
          <group key={s}>
            {!poor && <Tube glass points={inlet} r={0.12} c={red} />}
            <Stream
              clock={clock}
              path={inlet}
              color={col}
              mode="fill"
              count={4}
              rad={0.072}
            />
            <Stream
              clock={clock}
              path={outlet}
              color={col}
              mode="pump"
              count={9}
              rad={0.081}
            />
            {inside && (
              <>
                {[atrium, vent].map((v, i) => (
                  <mesh
                    key={i}
                    position={v}
                    scale={
                      i ? [0.34, poor ? 0.48 : 0.56, 0.32] : [0.35, 0.32, 0.34]
                    }
                    rotation={[0, 0, poor ? 0.42 : 0.2]}
                  >
                    <sphereGeometry args={[1, 40, 30]} />
                    <meshPhysicalMaterial
                      color={poor ? blue : red}
                      transparent
                      opacity={0.46}
                      depthWrite={false}
                      roughness={0.32}
                    />
                  </mesh>
                ))}
                <Stream
                  clock={clock}
                  path={[atrium, [s * 0.48, -0.08, 0.19], vent]}
                  color={col}
                  mode="fill"
                  rad={0.068}
                  count={4}
                />
              </>
            )}
          </group>
        );
      })}
      <Stream
        clock={clock}
        path={[
          [0.18, 0.72, 0.28],
          [-0.35, 0.74, -0.24],
          [-1.16, 0.66, -0.3],
        ]}
        color="#4fdcff"
        mode="pump"
        count={4}
      />
      <Stream
        clock={clock}
        path={[
          [-0.7, -0.7, -0.2],
          [-0.76, 0.34, 0],
        ]}
        color="#4fdcff"
        mode="fill"
        count={3}
      />
    </>
  );
}
const airRoutes: V[][] = [
  [
    [0.83, 0.34, -0.04],
    [0.86, 0.52, -0.12],
  ],
  [
    [0.62, -0.18, 0],
    [0.96, -0.19, 0],
    [1.14, -0.34, -0.08],
  ],
  [
    [0.62, -0.18, 0],
    [0.83, -0.69, -0.05],
    [0.78, -1, -0.08],
  ],
];
function Breathing({ clock }: { clock: Clock }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          {[0, 1, 2].map((i) => {
            const path: V[] = [
              [0.045, 1.56, 0],
              [0.045, 0.42, 0],
              [0.38, 0.08, 0],
              ...airRoutes[i],
            ];
            return (
              <group key={i}>
                <Stream
                  clock={clock}
                  path={path}
                  color={oxygen}
                  mode="in"
                  count={7 + i}
                  rad={0.042}
                />
                <Stream
                  clock={clock}
                  path={[...path].reverse()}
                  color={carbon}
                  mode="out"
                  count={7 + i}
                  rad={0.042}
                />
              </group>
            );
          })}
        </group>
      ))}
    </>
  );
}
function Alveolus({ clock, y }: { clock: Clock; y: number }) {
  const sac = useRef<Group>(null);
  useFrame(() => {
    if (sac.current) {
      const f = ((1 - Math.cos(clock.current * 2 * Math.PI)) * y) / 13000;
      sac.current.scale.set(1 + f, 1 + f * 0.4, 1 + f);
      sac.current.position.y = f * 0.36;
    }
  });
  return (
    <>
      <group ref={sac}>
        <Tube
          glass
          points={[
            [0, 1.52, 0],
            [0, 0.6, 0],
          ]}
          c={air}
          r={0.22}
        />
        {[-1, 1].map((s) => (
          <Tissue
            key={s}
            at={[0.7 * s, 0.15, -0.55]}
            size={[0.58, 0.59, 0.58]}
            color="#dc7777"
          />
        ))}
        <mesh position={[0, 0.12, 0]} scale={[1, 0.92, 0.93]}>
          <sphereGeometry args={[1, 64, 48]} />
          <meshPhysicalMaterial
            transparent
            opacity={0.29}
            depthWrite={false}
            color="#ff9990"
            clearcoat={0.5}
            side={DoubleSide}
          />
        </mesh>
      </group>
      {[-1, 1].map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          <Tube
            glass
            points={[
              [1.46, -0.31, 0],
              [1, -0.79, 0.15],
              [0.56, -1.04, 0.2],
              [0, -1.12, 0.21],
            ]}
            c={s < 0 ? blue : red}
            r={0.19}
          />
        </group>
      ))}
      <Stream
        clock={clock}
        mode="exchange"
        path={[
          [-1.46, -0.31, 0],
          [-1, -0.79, 0.15],
          [-0.56, -1.04, 0.2],
          [0, -1.12, 0.21],
        ]}
        color="#418bff"
        rad={0.106}
      />
      <Stream
        clock={clock}
        mode="exchange"
        path={[
          [0, -1.12, 0.21],
          [0.56, -1.04, 0.2],
          [1, -0.79, 0.15],
          [1.46, -0.31, 0],
        ]}
        color="#ff3727"
        rad={0.106}
      />
      <Stream
        clock={clock}
        path={[
          [0, 1.52, 0],
          [0.04, 0.55, 0],
          [0.37, 0.02, 0.24],
        ]}
        color={oxygen}
        mode="in"
      />
      <Stream
        clock={clock}
        path={[
          [-0.37, 0.02, 0.24],
          [-0.04, 0.55, 0],
          [0, 1.52, 0],
        ]}
        color={carbon}
        mode="out"
      />
      {[0.18, 0.42, 0.65].map((d) => (
        <group key={d}>
          <Stream
            clock={clock}
            path={[
              [d, -0.14, 0.2],
              [d, -1, 0.2],
            ]}
            color={oxygen}
            mode="exchange"
            count={3}
          />
          <Stream
            clock={clock}
            path={[
              [-d, -1, 0.2],
              [-d, -0.14, 0.2],
            ]}
            color={carbon}
            mode="exchange"
            count={3}
          />
        </group>
      ))}
    </>
  );
}

// Project vessels onto the same tapered ventricular surface as the muscle.
function coronaries() {
  const paths: { points: V[]; r: number; c: string }[] = [];
  function surface(a: number, h: number): V {
    h = Math.max(-0.986, Math.min(0.986, h));
    const u = Math.sqrt(1 - h * h);
    return [
      0.97 * (u * Math.sin(a) * (0.95 + 0.33 * h) - 0.36 * h),
      1.13 * h - 0.36,
      0.77 * u * Math.cos(a) * (0.94 + 0.24 * h),
    ];
  }
  for (const rear of [0, Math.PI]) {
    for (const vein of [0, 1]) {
      const c = vein ? "#684470" : "#f48161";
      const angle = (h: number) =>
        rear + 0.23 + 0.11 * vein + 0.11 * Math.sin(5 * h);
      const trunk = Array.from({ length: 25 }, (_, i) => {
        const h = 0.62 - i * 0.066;
        return surface(angle(h), h);
      });
      paths.push({ points: trunk, c, r: vein ? 0.027 : 0.037 });
      for (let i = 0; i < 6; i++) {
        const h = 0.44 - i * 0.208 - vein * 0.073,
          d = i % 2 ? 1 : -1;
        function branch(t: number) {
          return surface(
            angle(h) + d * (1.24 * t + 0.04 * Math.sin(t * 9)),
            h - 0.28 * t + 0.06 * Math.sin(t * 4 + i) * t,
          );
        }
        paths.push({
          points: Array.from({ length: 12 }, (_, j) => branch(j / 11)),
          r: 0.019 - i * 0.001,
          c,
        });
        for (const k of [0.32, 0.62]) {
          const [x, y, z] = branch(k);
          const b = (y + 0.36) / 1.13;
          const a = angle(h) + d * (1.24 * k + 0.04 * Math.sin(k * 9));
          paths.push({
            points: [
              [x, y, z],
              surface(a + d * 0.16, b - 0.12),
              surface(a + d * 0.4, b - 0.22),
            ],
            r: 0.009,
            c,
          });
        }
      }
    }
  }
  return paths;
}
const vessels = coronaries();
function CoronaryTree() {
  return (
    <>
      {vessels.map((v, i) => (
        <Tube key={i} {...v} />
      ))}
    </>
  );
}

function Bronchi() {
  // Branching in three planes keeps the airway tree legible when rotated.
  const branches = useMemo(() => {
    const paths: { points: V[]; r: number }[] = [];
    function split(start: V, end: V, r: number, n: number, angle: number) {
      const [x, y, z] = end;
      paths.push({
        points: [
          start,
          [(start[0] + x) / 2, (start[1] + y) / 2 + 0.023, (start[2] + z) / 2],
          end,
        ],
        r,
      });
      if (n === 0) return;
      for (const d of [-1, 1]) {
        const a = angle + d * (0.44 + 0.12 * n),
          len = 0.068 * n + 0.036;
        split(
          end,
          [x + len * Math.cos(a), y + len * Math.sin(a), z + d * 0.067],
          r * 0.63,
          n - 1,
          a,
        );
      }
    }
    split([0.38, 0.08, 0], airRoutes[0][0], 0.057, 2, 1.05);
    split([0.62, -0.18, 0], airRoutes[1][1], 0.052, 2, -0.14);
    split([0.62, -0.18, 0], airRoutes[2][1], 0.061, 2, -1.42);
    split(airRoutes[2][1], airRoutes[2][2], 0.042, 2, -1.7);
    return paths;
  }, []);
  return (
    <>
      {branches.map((b, i) => (
        <Tube glass key={i} {...b} c="#ffdec1" />
      ))}
    </>
  );
}
function FrameModel() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    camera.zoom = Math.min(1.07, (1.05 * size.width) / size.height);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function Anatomy({
  result,
  tab,
  x,
  y,
  paused,
  detail,
  slow,
  tree,
}: Props & { paused: boolean; detail: boolean; slow: boolean; tree: boolean }) {
  const organ = useRef<Group>(null),
    phase = useRef(0);
  useFrame((_, dt) => {
    if (!organ.current || paused) return;
    const g = organ.current,
      t = (phase.current =
        (phase.current +
          Math.min(dt, 0.06) * (slow ? 0.35 : 1) * (tab < 2 ? x / 60 : 0.1)) %
        1);
    if (tab === 0) {
      const s = (Math.sin(Math.PI * Math.min(1, t / 0.42)) ** 2 * y) / 850;
      g.scale.set(1 - s, 1 - 0.62 * s, 1 - s);
      g.rotation.z = -0.07 + s * 0.6;
    }
    if (tab === 1 && !detail) {
      const s = ((1 - Math.cos(2 * Math.PI * t)) * y) / 15000;
      g.scale.set(1 + s, 1 + s, 1 + s);
      g.position.y = -s * 0.85;
    }
    if (tab === 2) g.rotation.y += dt * 0.22;
  });
  return (
    <group ref={organ} key={String(detail)}>
      {tab === 0 && (
        <>
          <HeartFlow clock={phase} inside={detail} />
          <Tissue
            ghost={detail}
            at={[0, -0.36, 0]}
            size={[0.97, 1.13, 0.77]}
            color="#b1373e"
            shape={1}
          />
          <Tissue
            ghost={detail}
            at={[-0.65, 0.19, -0.08]}
            size={[0.52, 0.62, 0.57]}
            color="#963854"
          />
          <Tissue
            ghost={detail}
            at={[0.49, 0.31, -0.22]}
            size={[0.54, 0.5, 0.54]}
            color="#ae354c"
          />
          <Tube
            glass
            points={[
              [-0.76, 1.35, 0],
              [-0.76, 0.4, 0],
              [-0.7, -0.7, -0.2],
            ]}
            r={0.18}
            c={blue}
          />
          <Tube
            glass
            points={[
              [0.02, 0.18, 0],
              [-0.07, 1, 0.02],
              [0.38, 1.22, -0.1],
              [0.73, 0.9, -0.32],
              [0.75, -0.66, -0.61],
            ]}
            r={0.22}
            c={red}
          />
          {[0, 0.24, 0.48].map((v) => (
            <Tube
              glass
              key={v}
              points={[
                [v, 1.1, -0.06],
                [v + 0.07, 1.53, -0.09],
              ]}
              r={0.074}
              c={red}
            />
          ))}
          <Tube
            glass
            points={[
              [-0.4, -0.12, 0.49],
              [-0.21, 0.54, 0.53],
              [0.24, 0.78, 0.34],
              [1.07, 0.69, 0],
            ]}
            r={0.16}
            c={blue}
          />
          <Tube
            glass
            points={[
              [0.18, 0.72, 0.28],
              [-0.35, 0.74, -0.24],
              [-1.16, 0.66, -0.3],
            ]}
            r={0.13}
            c={blue}
          />
          {!detail && <CoronaryTree />}
        </>
      )}
      {tab === 1 && detail && <Alveolus clock={phase} y={y} />}
      {tab === 1 && !detail && (
        <>
          <Breathing clock={phase} />
          <Tube
            glass
            points={[
              [0, 1.56, 0],
              [0, 0.36, 0],
            ]}
            r={0.134}
            c="#cd927b"
          />
          {Array.from({ length: 10 }, (_, i) => (
            <mesh
              key={i}
              position={[0, 1.49 - i * 0.11, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[0.135, 0.022, 8, 24]} />
              <meshStandardMaterial
                color={air}
                transparent
                opacity={0.55}
                depthWrite={false}
              />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s} scale={[s, 1, 1]}>
              <Tissue
                at={[0.77, -0.19, -0.11]}
                size={[s === 1 ? 0.61 : 0.68, 1.28, 0.59]}
                color="#de777c"
                ghost={tree}
                shape={s === 1 ? 2 : 4}
              />
              <Tube
                glass
                points={[
                  [0, 0.39, 0],
                  [0.38, 0.08, 0],
                  [0.62, -0.18, 0],
                ]}
                r={0.091}
                c={air}
              />
              {tree && <Bronchi />}
            </group>
          ))}
        </>
      )}
      {tab === 2 &&
        [0, 1, 2, 3].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
            <Tissue
              at={[0, i % 2 ? 0.29 : -0.29, 0.71]}
              size={[0.77, 0.81, 0.69]}
              color={i % 2 ? "#aa3050" : "#ef6960"}
            />
            <Tissue at={[0, 0, 1.38]} size={[0.29, 0.28, 0.07]} color={gold} />
            {result > i * 25 && (
              <group
                scale={Math.min(1, Math.sqrt((result - i * 25) / 25))}
                position={[0, 0, 1.54]}
              >
                {[-1, 1].map((d) => (
                  <Tissue
                    key={d}
                    at={[d * 0.105, 0, 0]}
                    size={[0.14, 0.14, 0.14]}
                    color="#79dcff"
                  />
                ))}
              </group>
            )}
          </group>
        ))}
    </group>
  );
}
function Shell({ open }: { open: boolean }) {
  const geo = useMemo(() => {
    const g = new SphereGeometry(
      1,
      112,
      88,
      open ? Math.PI : 0,
      open ? Math.PI : 2 * Math.PI,
    );
    const p = g.attributes.position,
      colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const grain = Math.sin(151 * x + 47 * z) * Math.sin(192 * y - 81 * z);
      const mottling =
        Math.sin(13 * x + 5 * y) * Math.sin(16 * y + 3 * z) +
        0.42 * Math.sin(44 * x - 32 * z) * Math.cos(34 * y);
      const tint = 0.035 * grain + 0.065 * mottling + 0.09 * y;
      colors.push(0.32 + tint, 0.034 + tint * 0.14, 0.038 + tint * 0.16);
      const f = 1 + 0.006 * mottling;
      p.setXYZ(
        i,
        (x + 0.49 * Math.exp(-13 * y * y) * Math.max(0, -x) - 0.24 * y * y) * f,
        y,
        z * (1 - 0.16 * Math.exp(-10 * y * y)) * f,
      );
    }
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [open]);
  return (
    <group scale={[0.61, 0.97, 0.49]}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.44}
          clearcoat={0.33}
          clearcoatRoughness={0.34}
        />
      </mesh>
      {open &&
        [1, 0.953, 0.8].map((r, i) => (
          <mesh key={i} position={[0, 0, 0.006 * i]} scale={[r, r, 1]}>
            <shapeGeometry
              args={[
                new Shape(
                  Array.from({ length: 160 }, (_, j) => {
                    const a = (j * Math.PI) / 80,
                      x = Math.cos(a),
                      y = Math.sin(a);
                    return new Vector2(
                      x +
                        0.49 * Math.exp(-13 * y * y) * Math.max(0, -x) -
                        0.24 * y * y,
                      y,
                    );
                  }),
                ),
              ]}
            />
            <meshStandardMaterial
              color={["#8b2734", "#db7964", "#ffbf91"][i]}
              side={DoubleSide}
            />
          </mesh>
        ))}
    </group>
  );
}
function Renal({
  cut,
  paused,
  result,
}: {
  cut: boolean;
  paused: boolean;
  result: number;
}) {
  const pulse = useRef<Group>(null),
    clock = useRef(0);
  useFrame((_, dt) => {
    if (paused || !pulse.current) return;
    clock.current += Math.min(0.05, dt);
    const t = clock.current;
    pulse.current.position.y = 0.025 * Math.sin(t * 1.35);
    pulse.current.children.forEach((m) => {
      if (m.name === "artery")
        m.scale.x = 1 + 0.07 * Math.max(0, Math.sin(t * 7.5)) ** 4;
    });
  });
  const rate = 0.16 * Math.sqrt(result);
  return (
    <group ref={pulse}>
      {[0, 1].map((i) => (
        <group
          key={i}
          name={i ? "vein" : "artery"}
          position={[i ? -0.135 : 0.135, 0, i ? 0.16 : -0.1]}
        >
          <Tube
            points={[
              [0, i ? -1.22 : 1.47, 0],
              [0, 0.28, 0],
              [0, i ? 1.47 : -1.22, 0],
            ]}
            r={0.112}
            c={i ? blue : red}
            flow={i ? 0.28 : 0.37}
            stopped={paused}
          />
        </group>
      ))}
      {[-1, 1].map((s) => {
        const dy = s * 0.085,
          open = cut && s === 1;
        return (
          <group key={s} scale={[s, 1, 1]} position={[0, dy, 0]}>
            <group position={[1.04, 0.24, 0]}>
              <Shell open={open} />
            </group>
            {open &&
              Array.from({ length: 8 }, (_, i) => {
                const a = (i - 3.5) * 0.57,
                  u = Math.cos(a),
                  v = Math.sin(a);
                const x = 1.01 + 0.38 * u - 0.08 * v * v,
                  y = 0.24 + 0.68 * v;
                const tx = 0.94 + 0.19 * u,
                  ty = 0.24 + 0.31 * v;
                const angle = Math.atan2(y - ty, x - tx);
                const len = Math.hypot(x - tx, y - ty);
                return (
                  <group key={i}>
                    <group
                      position={[(x + tx) / 2, (y + ty) / 2, 0.036]}
                      rotation={[0, 0, angle - Math.PI / 2]}
                    >
                      <mesh>
                        <cylinderGeometry args={[0.115, 0.032, len, 24]} />
                        <meshStandardMaterial color="#a13c39" />
                      </mesh>
                      {[-2, -1, 0, 1, 2].map((j) => (
                        <Tube
                          key={j}
                          points={[
                            [
                              j * 0.034,
                              len * 0.45,
                              0.095 - Math.abs(j) * 0.011,
                            ],
                            [j * 0.009, -len * 0.44, 0.039],
                          ]}
                          c="#ef9877"
                          r={0.005}
                        />
                      ))}
                    </group>
                    <Tube
                      points={[
                        [tx, ty, 0.092],
                        [0.87 + 0.07 * u, 0.24 + 0.19 * v, 0.11],
                        [0.82, 0.22, 0.11],
                      ]}
                      r={0.037}
                      c="#ffda96"
                      flow={rate * 0.82}
                      stopped={paused}
                    />
                  </group>
                );
              })}
            <Tissue
              at={[0.815, 0.23, 0.1]}
              size={[0.147, 0.19, 0.091]}
              color="#ffda96"
            />
            <Tube
              points={[
                [0.84, 0.26, 0.12],
                [0.646, 0.121, 0.09],
                [0.51, -0.18, 0.08],
                [0.51, -0.75, 0.075],
                [0.37, -1.49 - dy, 0.13],
              ]}
              c="#eaa546"
              r={0.048}
              flow={rate}
              stopped={paused}
            />
            {[0, 1].map((i) => {
              const z = i ? 0.22 : -0.11;
              const path: V[] = [
                [(i ? -0.135 : 0.135) * s, 0.45 - i * 0.14 - dy, z],
                [0.44, 0.46 - i * 0.14, z],
                [0.74, 0.44 - i * 0.14, z],
              ];
              return (
                <group key={i}>
                  <Tube
                    points={i ? path.reverse() : path}
                    r={i ? 0.072 : 0.063}
                    c={i ? blue : red}
                    flow={i ? 0.53 : 0.72}
                    stopped={paused}
                  />
                  {[-1, 1].map((d) => (
                    <Tube
                      key={d}
                      points={[
                        [0.72, 0.44 - i * 0.14, z],
                        [0.78, 0.39 + d * 0.11, z],
                        [0.88, 0.39 + d * 0.24, open ? 0.03 : z],
                      ]}
                      r={0.028}
                      c={i ? blue : red}
                    />
                  ))}
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

export default function Organs(p: Props) {
  const [detail, D] = useState(false),
    [slow, S] = useState(false);
  const [tree, setTree] = useState(true);
  const [cut, C] = useState(true);
  const [paused, P] = useState(false),
    [reset, R] = useState(0);
  return (
    <div className="organView">
      <Canvas
        gl={organRenderer}
        key={reset}
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 6], fov: 37 }}
        fallback={<p>Modeli interaktiv 3D</p>}
      >
        <FrameModel />
        <hemisphereLight intensity={1.12} groundColor="#ac8498" />
        <directionalLight
          position={[4, -1, 3]}
          color="#bedbff"
          intensity={0.92}
        />
        <directionalLight position={[-3, 5, 4]} intensity={2.65} />
        <directionalLight
          position={[3, 2, -4]}
          intensity={4.1}
          color="#ffdecb"
        />
        {p.tab === 3 ? (
          <Renal cut={cut} paused={paused} result={p.result} />
        ) : (
          <Anatomy
            {...p}
            paused={paused}
            detail={detail}
            slow={slow}
            tree={tree}
          />
        )}
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={3}
          maxDistance={9}
        />
      </Canvas>
      <div className="organTools">
        {p.tab < 2 && (
          <>
            <button className="btn" onClick={() => D(!detail)}>
              {p.tab === 0
                ? detail
                  ? "Nga jashtë"
                  : "Dhomat"
                : detail
                  ? "Mushkëritë"
                  : "Alveola"}
            </button>
            {p.tab === 1 && !detail && (
              <button
                className="btn"
                aria-pressed={tree}
                onClick={() => setTree(!tree)}
              >
                {tree ? "Nga jashtë" : "Bronket"}
              </button>
            )}
            <button
              className="btn"
              aria-pressed={slow}
              onClick={() => S(!slow)}
            >
              {slow ? "0,35×" : "1×"}
            </button>
          </>
        )}
        {p.tab === 3 && (
          <button className="btn" onClick={() => C(!cut)}>
            {cut ? "Pamja e jashtme" : "Shiko prerjen"}
          </button>
        )}
        <button className="btn" onClick={() => P(!paused)}>
          {paused ? <Play size={14} /> : <Pause size={14} />}
          {paused ? "Vazhdo" : "Pauzë"}
        </button>
        <button
          className="btn"
          aria-label="Rikthe këndin"
          onClick={() => R(reset + 1)}
        >
          <RotateCcw size={14} />
        </button>
      </div>
      <footer>
        {p.tab === 0 ? (
          "E kuqe · gjak i pasur me O₂ / E kaltër · më pak O₂"
        ) : p.tab === 1 ? (
          <>
            <b style={{ color: "var(--accent)" }}>O₂ · e kaltër</b> / CO₂ ·
            portokalli
          </>
        ) : p.tab === 3 ? (
          "Arteria · e kuqe / Vena · e kaltër / Urina · e artë"
        ) : (
          "Model skematik 3D · Tërhiq për ta rrotulluar"
        )}
        <br />
        {
          [
            detail
              ? "Veshëzat → barkushet → arteriet"
              : "Djathtas në zemër → mushkëri · Majtas → trup",
            detail
              ? "O₂ kalon në gjak, CO₂ kalon në alveolë."
              : "Thithja sjell O₂. Nxjerrja largon CO₂.",
            "Pikat e kaltra paraqesin ngopjen mesatare me O₂.",
            cut
              ? "Piramidat → kupëzat → legeni renal → ureteri"
              : "Model skematik · Tërhiq për ta rrotulluar",
          ][p.tab]
        }
      </footer>
    </div>
  );
}
