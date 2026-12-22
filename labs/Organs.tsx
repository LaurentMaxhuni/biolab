"use client";
import { organRenderer } from "./software";
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Shape,
  BufferGeometry,
  ShapeGeometry,
  Vector2,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Vector3,
  CatmullRomCurve3,
  SphereGeometry,
} from "three";
import {
  Pause,
  Play,
  RotateCcw,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  Tags,
  X,
} from "lucide-react";
type V = [number, number, number];
const red = "#db4353",
  blue = "#417acc",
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
        x = x * (1 - 0.37 * y) - 0.09 * y + 0.08 * y * y;
        z *= 1 - 0.32 * y;
        y +=
          0.025 * x * x +
          0.18 * Math.max(0, -y) ** 6 -
          0.1 * x * Math.max(0, -y);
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
        opacity={ghost ? (shape === 2 || shape === 4 ? 0.35 : 0.14) : 1}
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
          opacity={
            glass
              ? c === air || c === "#cd927b" || c === "#fff1d1"
                ? 0.38
                : 0.55
              : 1
          }
          depthWrite={!glass}
          color={c}
          roughness={0.4}
        />
      </mesh>
      <group ref={dots}>
        {!!flow &&
          [0, 1, 2, 3].map((i) => (
            <mesh key={i}>
              <sphereGeometry args={[r * 1.075, 12, 10]} />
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
    [0.73, 0.32, -0.02],
    [0.81, 0.52, -0.02],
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
              [0.053, 1.56, 0],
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
                  count={5 + i}
                  rad={0.062}
                />
                <Stream
                  clock={clock}
                  path={[...path].reverse()}
                  color={carbon}
                  mode="out"
                  count={5 + i}
                  rad={0.062}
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
          len = 0.06 * n + 0.034;
        split(
          end,
          [
            Math.min(
              Math.max(0.46 + 0.15 * Math.max(0, y), x + len * Math.cos(a)),
              1.29 - 0.53 * Math.max(0, y + len * Math.sin(a)),
            ),
            y + len * Math.sin(a),
            z + d * 0.046,
          ],
          r * 0.63,
          n - 1,
          a,
        );
      }
    }
    split([0.38, 0.08, 0], airRoutes[0][0], 0.059, 3, 1.47);
    split([0.62, -0.18, 0], airRoutes[1][1], 0.051, 2, -0.14);
    split([0.62, -0.18, 0], airRoutes[2][1], 0.061, 2, -1.42);
    split(airRoutes[2][1], airRoutes[2][2], 0.042, 2, -1.7);
    return paths;
  }, []);
  return (
    <>
      {branches.map((b, i) => (
        <Tube glass={b.r > 0.044} key={i} {...b} c="#fff1d1" />
      ))}
    </>
  );
}
// Curved sectional contours in the frontal plane. The cavity floors sit
// behind the muscular rim so the wall thickness is visible on rotation.
function contour(start: number[], ...segments: number[][]) {
  const path = new Shape();
  path.moveTo(start[0], start[1]);
  for (const [x, y, u, v, a, b] of segments)
    path.bezierCurveTo(x, y, u, v, a, b);
  path.closePath();
  return path;
}
const chambers = [
  contour(
    [-0.95, 0.29],
    [-0.94, 0.61, -0.53, 0.69, -0.35, 0.45],
    [-0.24, 0.3, -0.31, 0.04, -0.36, -0.03],
    [-0.66, -0.16, -1, -0.06, -0.95, 0.29],
  ),
  contour(
    [-0.83, -0.22],
    [-0.63, -0.13, -0.39, -0.18, -0.22, -0.07],
    [-0.04, -0.05, -0.14, -0.51, 0.11, -1.03],
    [-0.26, -0.92, -0.77, -0.57, -0.83, -0.22],
  ),
  contour(
    [0.2, 0.33],
    [0.22, 0.72, 0.82, 0.67, 0.91, 0.37],
    [1.02, 0.03, 0.7, 0.01, 0.42, 0.04],
    [0.22, 0.04, 0.18, 0.15, 0.2, 0.33],
  ),
  contour(
    [0.14, -0.17],
    [0.25, -0.03, 0.59, -0.03, 0.79, -0.15],
    [0.89, -0.43, 0.6, -1.12, 0.42, -1.23],
    [0.2, -1.06, 0.02, -0.47, 0.14, -0.17],
  ),
];
const myocardium = contour(
  [-1.1, 0.35],
  [-1.03, 0.85, -0.61, 0.91, -0.16, 0.66],
  [0.34, 0.8, 0.94, 0.88, 1.07, 0.31],
  [1.21, -0.23, 0.85, -1.21, 0.46, -1.5],
  [0.14, -1.56, -0.44, -0.99, -0.8, -0.61],
  [-1.02, -0.35, -1.2, 0.02, -1.1, 0.35],
);
myocardium.holes.push(...chambers);
const arch: V[] = [
  [0.22, -0.29, 0.18],
  [0.035, 0.09, 0.18],
  [0.025, 0.94, 0.14],
  [0.39, 1.24, 0.03],
  [0.78, 1, -0.23],
  [0.78, -0.6, -0.44],
];
const pulmonary: V[] = [
  [-0.33, -0.42, 0.24],
  [-0.18, 0.16, 0.29],
  [-0.14, 0.73, 0.32],
  [0.31, 0.84, 0.25],
  [1.28, 0.76, 0.13],
];
const fork: V[] = [
  [-0.14, 0.73, 0.32],
  [-0.46, 0.87, 0.26],
  [-1.26, 0.8, 0.18],
];
function Valves({ clock }: { clock: Clock }) {
  const leaves = useRef<Group>(null);
  useFrame(() => {
    const t = clock.current;
    const angle =
      0.1 +
      1.02 * Math.min(1, Math.max(0, Math.min((t - 0.42) * 15, (1 - t) * 15)));
    leaves.current?.children.forEach(
      (m, i) => (m.rotation.z = i % 2 ? Math.PI + angle : -angle),
    );
  });
  return (
    <group ref={leaves}>
      {[-0.73, -0.39, 0.35, 0.71].map((x, i) => (
        <group key={i} position={[x, i < 2 ? -0.12 : 0, 0.165]}>
          <Tissue
            at={[0.086, 0, 0]}
            size={[0.093, 0.025, 0.056]}
            color="#ffeac5"
          />
        </group>
      ))}
    </group>
  );
}
// Triangulate the cut face finely enough for tissue shading and recessed cavities.
function CutFace({ outline, index }: { outline: Shape; index: number }) {
  const geometry = useMemo(() => {
    const source = new ShapeGeometry(outline, 20).toNonIndexed();
    const p = source.getAttribute("position");
    const vertices: number[] = [],
      colors: number[] = [];
    const edges = [outline, ...outline.holes].flatMap((path) =>
      path.getSpacedPoints(100),
    );
    const wall = index < 0;
    function sample(a: Vector2) {
      const { x, y } = a;
      let d = 1;
      for (const edge of edges) d = Math.min(d, a.distanceToSquared(edge));
      const depth = Math.min(1, Math.sqrt(d) * (wall ? 13 : 5));
      const striae =
        Math.sin(145 * (x + 0.28 * y * y) + 3 * Math.sin(y * 11)) * 0.038 +
        0.035 * Math.sin(x * 45) * Math.cos(y * 55);
      const v = 0.55 + 0.45 * depth + striae;
      vertices.push(
        x,
        y,
        wall ? 0.114 + 0.023 * depth : -0.012 + 0.045 * (1 - depth),
      );
      if (wall) colors.push(0.98 * v, 0.21 * v * v, 0.155 * v * v);
      else if (index < 2) colors.push(0.016, 0.19 * v * v, 0.46 * v);
      else colors.push(0.65 * v * v, 0.029 * v, 0.064 * v);
    }
    function face(a: Vector2, b: Vector2, c: Vector2): void {
      const ab = a.distanceToSquared(b),
        bc = b.distanceToSquared(c),
        ca = c.distanceToSquared(a);
      const max = Math.max(ab, bc, ca);
      if (max < 0.003) {
        sample(a);
        sample(b);
        sample(c);
        return;
      }
      if (max === bc && max !== ab) return face(b, c, a);
      if (max === ca && max !== ab) return face(c, a, b);
      const m = a.clone().lerp(b, 0.5);
      face(a, m, c);
      face(m, b, c);
    }
    for (let i = 0; i < p.count; i += 3)
      face(
        new Vector2(p.getX(i), p.getY(i)),
        new Vector2(p.getX(i + 1), p.getY(i + 1)),
        new Vector2(p.getX(i + 2), p.getY(i + 2)),
      );
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    source.dispose();
    return geo;
  }, [outline, index]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial roughness={0.55} vertexColors />
    </mesh>
  );
}

const OpenHeart = memo(function OpenHeart({ clock }: { clock: Clock }) {
  return (
    <>
      <Tissue
        at={[0, -0.28, -0.53]}
        size={[1.03, 1.14, 0.44]}
        shape={1}
        color="#a43242"
      />
      <mesh position={[0, 0, -0.36]}>
        <extrudeGeometry
          args={[
            myocardium,
            {
              depth: 0.42,
              bevelSize: 0.027,
              bevelThickness: 0.05,
              bevelSegments: 5,
              curveSegments: 22,
            },
          ]}
        />
        <meshStandardMaterial color="#ac3940" roughness={0.48} />
      </mesh>
      <CutFace outline={myocardium} index={-1} />
      {chambers.map((shape, i) => (
        <CutFace key={i} outline={shape} index={i} />
      ))}
      <Valves clock={clock} />
      {[-1, 1].map((s) => (
        <group key={s}>
          {[0, 1, 2, 3].map((i) => (
            <Tube
              key={i}
              points={
                s < 0
                  ? [
                      [-0.73 + i * 0.09, -0.29, 0.013],
                      [-0.54 + i * 0.08, -0.52 - i * 0.04, 0.022],
                      [-0.34 + i * 0.09, -0.68 - i * 0.064, 0.02],
                    ]
                  : [
                      [0.37 + i * 0.1, -0.35, 0.012],
                      [0.36 + i * 0.09, -0.61, 0.011],
                      [0.44 + i * 0.025, -0.94 + i * 0.06, 0.015],
                    ]
              }
              r={0.012}
              c={s < 0 ? "#4285ac" : "#d95b5c"}
            />
          ))}
        </group>
      ))}
      {[
        arch,
        pulmonary,
        fork,
        [
          [-0.78, 1.4, -0.04],
          [-0.78, 0.38, -0.04],
        ] as V[],
        [
          [1.38, 0.32, 0],
          [0.73, 0.32, 0],
        ] as V[],
        [
          [-0.93, -0.97, -0.18],
          [-0.92, -0.31, -0.18],
          [-0.85, 0.18, -0.06],
        ] as V[],
      ].map((path, i) => (
        <group key={i}>
          <Tube
            points={path}
            c={i === 0 || i === 4 ? red : blue}
            r={[0.146, 0.112, 0.103, 0.132, 0.102, 0.102][i]}
            glass
          />
          <Stream
            clock={clock}
            path={path}
            mode={i < 3 ? "pump" : "fill"}
            rad={0.061}
            count={[10, 8, 4, 4, 3, 4][i]}
            color={i === 0 || i === 4 ? "#ffb093" : "#75edff"}
          />
        </group>
      ))}
      {[0.15, 0.38, 0.57].map((x, i) => (
        <Tube
          key={i}
          points={[
            [x, 1.15, 0.01],
            [x + 0.05 * i, 1.51 - i * 0.036, -0.04],
          ]}
          r={0.062}
          c={red}
        />
      ))}
      {(
        [
          [
            [-0.78, 0.49, 0.12],
            [-0.61, 0.26, 0.13],
            [-0.56, -0.12, 0.14],
            [-0.42, -0.44, 0.13],
            [-0.18, -0.72, 0.13],
          ],
          [
            [0.84, 0.34, 0.11],
            [0.58, 0.24, 0.12],
            [0.53, 0, 0.14],
            [0.53, -0.46, 0.15],
            [0.42, -0.86, 0.16],
          ],
        ] as V[][]
      ).map((path, i) => (
        <Stream
          key={i}
          path={path}
          clock={clock}
          color={i ? "#ffb195" : "#61eaff"}
          mode="fill"
          rad={0.065}
          count={5}
        />
      ))}
    </>
  );
});

function FrameModel({ zoom, reset }: { zoom: number; reset: number }) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }, [camera, reset]);
  useLayoutEffect(() => {
    camera.zoom = zoom * Math.min(1.09, (1.08 * size.width) / size.height);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, zoom]);
  return null;
}

function Anatomy({
  body,
  tab,
  x,
  y,
  paused,
  detail,
  slow,
  tree,
}: Props & {
  body: React.RefObject<Group | null>;
  paused: boolean;
  detail: boolean;
  slow: boolean;
  tree: boolean;
}) {
  const organ = body,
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
      g.scale.set(1 + 0.65 * s, 1 + s, 1 + s);
      g.position.y = -s * 0.85;
    }
  });
  return (
    <group ref={organ} key={String(detail)}>
      {tab === 0 && detail && <OpenHeart clock={phase} />}
      {tab === 0 && !detail && (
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
                color="#f38988"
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
  body,
  slow,
  cut,
  paused,
  result,
}: {
  body: React.RefObject<Group | null>;
  slow: boolean;
  cut: boolean;
  paused: boolean;
  result: number;
}) {
  const pulse = body,
    clock = useRef(0);
  useFrame((_, dt) => {
    if (paused || !pulse.current) return;
    clock.current += Math.min(0.05, dt) * (slow ? 0.35 : 1);
    const t = clock.current;
    pulse.current.position.y = 0.025 * Math.sin(t * 1.35);
    pulse.current.children.forEach((m) => {
      if (m.name === "artery")
        m.scale.x = 1 + 0.07 * Math.max(0, Math.sin(t * 7.5)) ** 4;
    });
  });
  const rate = 0.25 * Math.sqrt(result) * (slow ? 0.35 : 1);
  return (
    <group ref={pulse}>
      {!cut &&
        [0, 1].map((i) => (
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
              flow={(i ? 0.28 : 0.37) * (slow ? 0.35 : 1)}
              stopped={paused}
            />
          </group>
        ))}
      {[-1, 1].map((s) => {
        if (cut && s < 0) return null;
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
                              0.127 - Math.abs(j) * 0.011,
                            ],
                            [j * 0.009, -len * 0.44, 0.043],
                          ]}
                          c="#ef9877"
                          r={0.008}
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
                [0.37, cut ? -1.02 : -1.49 - dy, 0.13],
              ]}
              c="#eaa546"
              r={0.048}
              flow={rate}
              stopped={paused}
            />
            {[0, 1].map((i) => {
              const z = i ? 0.22 : -0.11;
              const path: V[] = [
                [
                  cut ? 0.17 : (i ? -0.135 : 0.135) * s,
                  0.45 - i * 0.14 - dy,
                  z,
                ],
                [0.44, 0.46 - i * 0.14, z],
                [0.74, 0.44 - i * 0.14, z],
              ];
              return (
                <group key={i}>
                  <Tube
                    points={i ? path.reverse() : path}
                    r={i ? 0.072 : 0.063}
                    c={i ? blue : red}
                    flow={(i ? 0.53 : 0.72) * (slow ? 0.35 : 1)}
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

type PointInfo = [string, V, string];
const atlas: Record<string, PointInfo[]> = {
  heart: [
    [
      "Veshëza e djathtë",
      [-0.72, 0.28, 0.17],
      "Pranon gjakun me pak oksigjen që kthehet nga trupi.",
    ],
    [
      "Barkushja e djathtë",
      [-0.43, -0.47, 0.19],
      "Pompon gjakun drejt mushkërive përmes arteries pulmonare.",
    ],
    [
      "Veshëza e majtë",
      [0.66, 0.34, 0.2],
      "Pranon gjakun e pasur me oksigjen nga mushkëritë.",
    ],
    [
      "Barkushja e majtë",
      [0.48, -0.61, 0.17],
      "Muri i trashë muskulor shtyn gjakun në aortë.",
    ],
    [
      "Aorta",
      [0.4, 1.21, 0.23],
      "Shpërndan gjakun e pasur me oksigjen në trup.",
    ],
  ],
  outer: [
    [
      "Vena kava",
      [-0.76, 1.08, 0.2],
      "Kthen gjakun nga trupi në veshëzën e djathtë.",
    ],
    ["Aorta", [0.4, 1.23, 0.17], "Përcjell gjakun nga zemra në trup."],
    [
      "Arteria pulmonare",
      [0.87, 0.72, 0.26],
      "Dërgon gjakun nga barkushja e djathtë në mushkëri.",
    ],
    [
      "Enët koronare",
      [0.26, -0.48, 0.76],
      "Furnizojnë muskulin e zemrës dhe largojnë gjakun prej tij.",
    ],
  ],
  lungs: [
    [
      "Trakeja",
      [0, 1.09, 0.16],
      "Ajri kalon nëpër këtë tub të përforcuar me unaza kërcore.",
    ],
    [
      "Bronket",
      [-0.37, 0.09, 0.13],
      "Dy degët kryesore shpërndajnë ajrin në mushkëri.",
    ],
    [
      "Bronkiolet",
      [0.93, -0.65, 0.08],
      "Degëzimet e imëta e përcjellin ajrin drejt alveolave.",
    ],
  ],
  surface: [
    ["Trakeja", [0, 1.09, 0.16], "Përcjell ajrin drejt bronkeve."],
    [
      "Mushkëria e djathtë",
      [-0.86, -0.02, 0.53],
      "Ka tre lobe dhe ndodhet në anën e djathtë të trupit.",
    ],
    [
      "Mushkëria e majtë",
      [0.85, -0.47, 0.51],
      "Ka dy lobe dhe një zgavër ku vendoset zemra.",
    ],
  ],
  sac: [
    ["Alveola", [0, 0.21, 0.93], "Qeska e vogël me ajër ku shkëmbehen gazrat."],
    [
      "Kapilari",
      [-0.73, -0.97, 0.24],
      "Gjaku lëshon CO₂ dhe merr O₂ përmes murit të hollë të alveolës.",
    ],
  ],
  kidney: [
    [
      "Korja",
      [1.56, 0.27, 0.035],
      "Shtresa e jashtme ku nis filtrimi i plazmës.",
    ],
    [
      "Piramidat",
      [1.28, 0.66, 0.11],
      "Përmbajnë kanalet që çojnë urinën drejt kupëzave.",
    ],
    [
      "Legeni renal",
      [0.81, 0.26, 0.22],
      "Mbledh urinën nga kupëzat dhe e drejton në ureter.",
    ],
    [
      "Ureteri",
      [0.51, -0.48, 0.15],
      "Përcjell urinën nga veshka në fshikëzën urinare.",
    ],
  ],
  pair: [
    [
      "Veshka e djathtë",
      [-1.05, 0.21, 0.5],
      "Filtron plazmën dhe rregullon sasinë e ujit dhe të kripërave.",
    ],
    [
      "Veshka e majtë",
      [1.1, 0.42, 0.5],
      "Zakonisht qëndron pak më lart se veshka e djathtë.",
    ],
    ["Aorta", [0.135, 1.06, 0], "Arteriet renale marrin gjak nga aorta."],
    [
      "Ureteri",
      [0.51, -0.58, 0.14],
      "Përcjell urinën drejt fshikëzës urinare.",
    ],
  ],
};
function Markers({
  points,
  layer,
  body,
}: {
  points: PointInfo[];
  layer: React.RefObject<HTMLDivElement | null>;
  body: React.RefObject<Group | null>;
}) {
  const pos = useMemo(() => new Vector3(), []);
  useFrame(({ camera, size }) => {
    if (!body.current || !layer.current) return;
    body.current.updateWorldMatrix(true, false);
    points.forEach(([, coords], i) => {
      const el = layer.current?.children[i] as HTMLElement | undefined;
      if (!el) return;
      pos
        .set(...coords)
        .applyMatrix4(body.current!.matrixWorld)
        .project(camera);
      el.style.transform =
        "translate3d(" +
        ((pos.x + 1) * size.width) / 2 +
        "px," +
        ((1 - pos.y) * size.height) / 2 +
        "px,0) translate(-50%,-50%)";
      el.style.visibility =
        Math.abs(pos.x) > 0.97 || Math.abs(pos.y) > 0.97 || pos.z > 1
          ? "hidden"
          : "visible";
    });
  });
  return null;
}
export default function Organs(p: Props) {
  const [view, setView] = useState(0),
    [slow, S] = useState(false),
    [paused, P] = useState(false),
    [reset, R] = useState(0),
    [wide, W] = useState(false),
    [pins, L] = useState(true),
    [active, A] = useState(-1),
    [zoom, Z] = useState(1);
  const layer = useRef<HTMLDivElement>(null),
    body = useRef<Group>(null);
  const views = [
    ["Prerja", "Nga jashtë"],
    ["Bronket", "Nga jashtë", "Alveola"],
    ["Prerja", "Të dyja"],
  ][p.tab];
  const scene = [
    ["heart", "outer"],
    ["lungs", "surface", "sac"],
    ["kidney", "pair"],
  ][p.tab][view];
  const points = atlas[scene],
    focus = scene === "kidney";
  useLayoutEffect(() => {
    if (!wide) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        W(false);
      }
    };
    window.addEventListener("keydown", close, true);
    return () => {
      window.removeEventListener("keydown", close, true);
      document.body.style.overflow = old;
    };
  }, [wide]);
  function home() {
    R((v) => v + 1);
    Z(1);
    A(-1);
  }
  return (
    <div className={"organView" + (wide ? " organWide" : "")}>
      <div className="organHeader">
        <div className="organTabs">
          {views.map((v, i) => (
            <button
              key={v}
              aria-pressed={view === i}
              onClick={() => {
                setView(i);
                home();
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <button
          aria-label={wide ? "Zvogëlo pamjen" : "Zgjero pamjen"}
          title={wide ? "Zvogëlo" : "Zgjero"}
          onClick={() => W(!wide)}
        >
          {wide ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      <div className="organStage">
        <Canvas
          gl={organRenderer}
          dpr={[1, 2]}
          camera={{ position: [0, 0, 6], fov: 37 }}
          fallback={<p>Modeli interaktiv 3D</p>}
        >
          <FrameModel zoom={zoom} reset={reset} />
          <hemisphereLight intensity={1.42} groundColor="#e7c1cc" />
          <directionalLight
            position={[4, -1, 3]}
            color="#bedbff"
            intensity={1.15}
          />
          <directionalLight position={[-3, 5, 4]} intensity={2.65} />
          <directionalLight
            position={[3, 2, -4]}
            intensity={4.1}
            color="#ffdecb"
          />
          <group scale={focus ? 1.39 : 1}>
            <group key={scene} position={focus ? [-0.91, -0.15, 0] : [0, 0, 0]}>
              {p.tab === 2 ? (
                <Renal
                  body={body}
                  cut={focus}
                  paused={paused}
                  result={p.result}
                  slow={slow}
                />
              ) : (
                <Anatomy
                  body={body}
                  {...p}
                  paused={paused}
                  detail={scene === "heart" || scene === "sac"}
                  slow={slow}
                  tree={scene === "lungs"}
                />
              )}
            </group>
          </group>
          <Markers points={points} layer={layer} body={body} />
          <OrbitControls
            key={reset}
            makeDefault
            enablePan={zoom > 1}
            minDistance={4}
            maxDistance={9}
            enableZoom={wide}
          />
        </Canvas>
        {pins && (
          <div className="organPins" ref={layer}>
            {points.map(([name], i) => (
              <button
                onPointerDown={(e) => e.stopPropagation()}
                key={name}
                aria-pressed={active === i}
                aria-label={name}
                title={name}
                onClick={() => A(active === i ? -1 : i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="organReadout" aria-live="polite">
        {active >= 0 ? (
          <button onClick={() => A(-1)}>
            <strong>{points[active][0]}</strong> {points[active][2]}{" "}
            <X size={14} />
          </button>
        ) : (
          <>
            <div className="organKey">
              {[
                [
                  ["#58ceff", "Pak O₂"],
                  ["#ff8178", "Shumë O₂"],
                ],
                [
                  ["#48edff", "O₂"],
                  ["#ffb23a", "CO₂"],
                ],
                [
                  ["#ff716b", "Arteria"],
                  ["#57baf8", "Vena"],
                  ["#ffd164", "Urina"],
                ],
              ][p.tab].map(([c, label]) => (
                <span key={label}>
                  <i style={{ background: c }} />
                  {label}
                </span>
              ))}
            </div>
            {pins
              ? "Prek një numër për të zbuluar pjesën."
              : "Tërhiq modelin për ta rrotulluar."}
          </>
        )}
      </div>
      <div className="organTools">
        <button
          aria-label={paused ? "Vazhdo" : "Pauzë"}
          onClick={() => P(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <button
          aria-label="Lëvizje e ngadalësuar"
          aria-pressed={slow}
          onClick={() => S(!slow)}
        >
          {slow ? "0,35×" : "1×"}
        </button>
        <button
          aria-label="Etiketat"
          aria-pressed={pins}
          onClick={() => {
            L(!pins);
            A(-1);
          }}
        >
          <Tags />
        </button>
        <button
          aria-label="Largo"
          disabled={zoom <= 0.8}
          onClick={() => Z(Math.max(0.8, zoom - 0.2))}
        >
          <Minus />
        </button>
        <button
          aria-label="Afro"
          disabled={zoom >= 2.4}
          onClick={() => Z(Math.min(2.4, zoom + 0.2))}
        >
          <Plus />
        </button>
        <button aria-label="Rikthe këndin" onClick={home}>
          <RotateCcw />
        </button>
      </div>
    </div>
  );
}
