"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as T from "three";
import {
  ChevronLeft,
  ChevronRight,
  NotebookPen,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  RotateCcw,
  Rotate3d,
} from "lucide-react";
import "./molecular.css";

type Props = { tab: number; record: (observation: string) => void };
const sequence = "ATGGCATTTGAGCCGTAA";
const pair: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const bases: Record<string, string> = {
  A: "Adenina",
  T: "Timina",
  G: "Guanina",
  C: "Citozina",
  U: "Uracili",
};
const colors: Record<string, string> = {
  A: "#009a81",
  T: "#dc593f",
  G: "#8057da",
  C: "#247bf2",
  U: "#ce7200",
};
const template = [...sequence].map((x) => pair[x]).join("");
const hydrogen = (x: string) => ("AT".includes(x) ? 2 : 3);
type View = { sel: number; pick: (i: number) => void; turn: boolean };
const strands = ["#3061c1", "#0799b4"];
const point = (i: number, s: number) => {
  const angle = (-i * 2 * Math.PI) / 10.5 + s * 2.44;
  return new T.Vector3(
    Math.cos(angle),
    ((sequence.length - 1) / 2 - i) * 0.34,
    -Math.sin(angle),
  );
};
function Rod({
  a,
  b,
  color,
  width,
}: {
  a: T.Vector3;
  b: T.Vector3;
  color: string;
  width: number;
}) {
  const q = new T.Quaternion().setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    b.clone().sub(a).normalize(),
  );
  return (
    <mesh position={a.clone().lerp(b, 0.5)} quaternion={q}>
      <cylinderGeometry args={[width, width, a.distanceTo(b), 12]} />
      <meshStandardMaterial color={color} roughness={0.36} />
    </mesh>
  );
}
function DoubleHelix({ sel, pick, turn }: View) {
  const ref = useRef<T.Group>(null);
  const { size, camera, invalidate } = useThree();
  const tilt = size.width < size.height ? 0.51 : 0.97;
  useEffect(() => {
    camera.zoom = Math.min(
      size.width / (6.4 * Math.sin(tilt) + 2.8),
      size.height / (6.4 * Math.cos(tilt) + 2.8),
    );
    camera.updateProjectionMatrix();
    invalidate();
  }, [size, camera, tilt, invalidate]);
  useFrame((_, dt) => {
    if (turn && ref.current)
      ref.current.rotation.y += Math.min(dt, 0.06) * 0.55;
  });
  const rails = useMemo(
    () =>
      strands.map(
        (_, s) =>
          new T.CatmullRomCurve3(
            Array.from({ length: sequence.length * 2 - 1 }, (_, i) =>
              point(i / 2, s),
            ),
          ),
      ),
    [],
  );
  return (
    <>
      <ambientLight intensity={1.05} />
      <directionalLight intensity={2.2} position={[4, 6, 6]} />
      <directionalLight position={[-5, 0, 1]} intensity={1.2} />
      <group rotation={[0, 0, -tilt]}>
        <group ref={ref}>
          {rails.map((rail, s) => (
            <mesh key={s}>
              <tubeGeometry args={[rail, 160, 0.082, 10, false]} />
              <meshStandardMaterial color={strands[s]} roughness={0.36} />
            </mesh>
          ))}
          {[...sequence].map((base, i) => {
            const a = point(i, 0),
              b = point(i, 1);
            return (
              <group
                key={i}
                onClick={(e) => {
                  if (e.delta < 5) {
                    e.stopPropagation();
                    pick(i);
                  }
                }}
              >
                {[a, b].map((v, s) => (
                  <group key={s}>
                    <mesh position={v}>
                      <sphereGeometry
                        args={[sel === i ? 0.205 : 0.143, 16, 12]}
                      />
                      <meshStandardMaterial
                        color={sel === i ? "#ffc552" : strands[s]}
                      />
                    </mesh>
                    {i > 0 && (
                      <mesh position={point(i - 0.5, s)}>
                        <sphereGeometry args={[0.112, 12, 10]} />
                        <meshStandardMaterial color="#95cbea" />
                      </mesh>
                    )}
                    <Rod
                      a={v}
                      b={v.clone().lerp(s ? a : b, 0.436)}
                      width={sel === i ? 0.133 : 0.094}
                      color={colors[s ? pair[base] : base]}
                    />
                  </group>
                ))}
                {Array.from({ length: hydrogen(base) }, (_, j) => {
                  const dy = (j - (hydrogen(base) - 1) / 2) * 0.064;
                  return (
                    <Rod
                      key={j}
                      a={a
                        .clone()
                        .lerp(b, 0.43)
                        .add(new T.Vector3(0, dy, 0))}
                      b={a
                        .clone()
                        .lerp(b, 0.57)
                        .add(new T.Vector3(0, dy, 0))}
                      width={0.017}
                      color={i === sel ? "#f8b22e" : "#92a1b7"}
                    />
                  );
                })}
              </group>
            );
          })}
        </group>
      </group>
      <OrbitControls
        enablePan={false}
        enableDamping={false}
        minZoom={12}
        maxZoom={460}
      />
    </>
  );
}
function Projection({ sel, pick, turn }: View) {
  const [angle, set] = useState(0.9);
  useEffect(() => {
    if (turn) {
      const t = setInterval(() => set((v) => v + 0.04), 55);
      return () => clearInterval(t);
    }
  }, [turn]);
  const map = (i: number, s: number) => {
    const v = point(i, s)
      .applyAxisAngle(new T.Vector3(0, 1, 0), angle)
      .applyAxisAngle(new T.Vector3(0, 0, 1), -0.92);
    return [320 + v.x * 76, 220 - v.y * 76, v.z];
  };
  return (
    <div className="mol-proj">
      <svg viewBox="0 0 640 440" aria-label="Projeksion i spirales së dyfishtë">
        <defs>
          {[...strands, "#ffc552", "#9fc6ee"].map((c, i) => (
            <radialGradient
              id={"mol-orb-" + i}
              key={i}
              cx=".35"
              cy=".24"
              r=".8"
            >
              <stop offset="0" stopColor="white" />
              <stop offset=".34" stopColor={c} />
              <stop
                offset="1"
                stopColor={new T.Color(c).multiplyScalar(0.36).getStyle()}
              />
            </radialGradient>
          ))}
        </defs>
        {[...sequence]
          .flatMap((x, i) => {
            const a = map(i, 0),
              b = map(i, 1);
            return [a, b].map(([cx, cy, z], s) => {
              const [ex, ey] = s ? a : b;
              const [px, py] = map(i - 1, s);
              const [mx, my] = map(i - 0.5, s);
              const path =
                "M" +
                px +
                " " +
                py +
                "Q" +
                (2 * mx - (cx + px) / 2) +
                " " +
                (2 * my - (cy + py) / 2) +
                " " +
                cx +
                " " +
                cy;
              const endpoint = [cx + (ex - cx) * 0.44, cy + (ey - cy) * 0.44];
              return {
                z,
                node: (
                  <g
                    key={i + "-" + s}
                    onClick={() => pick(i)}
                    style={{ cursor: "pointer" }}
                    opacity={0.83 + z * 0.17}
                  >
                    <line
                      x1={cx}
                      y1={cy}
                      x2={(cx + ex) / 2}
                      y2={(cy + ey) / 2}
                      stroke="#8399b9"
                      strokeWidth="4"
                    />
                    <line
                      x1={cx}
                      y1={cy}
                      x2={endpoint[0]}
                      y2={endpoint[1]}
                      stroke={colors[s ? pair[x] : x]}
                      strokeWidth={i === sel ? 19 : 14}
                      strokeLinecap="round"
                    />
                    <line
                      x1={cx}
                      y1={cy - 3}
                      x2={endpoint[0]}
                      y2={endpoint[1] - 3}
                      stroke="white"
                      opacity=".3"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    {i > 0 && (
                      <>
                        <path
                          d={path}
                          stroke={strands[s]}
                          strokeWidth={12 + z}
                          fill="none"
                          strokeLinecap="round"
                        />
                        <path
                          d={path}
                          stroke="white"
                          opacity=".28"
                          strokeWidth="3"
                          transform="translate(0 -2)"
                          fill="none"
                        />
                        <circle
                          cx={mx}
                          cy={my}
                          r={7 + z}
                          fill="url(#mol-orb-3)"
                        />
                      </>
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={i === sel ? 14 : 10 + z}
                      fill={"url(#mol-orb-" + (i === sel ? 2 : s) + ")"}
                    />
                  </g>
                ),
              };
            });
          })
          .sort((a, b) => a.z - b.z)
          .map((v) => v.node)}
      </svg>
      <label>
        Projeksion 2D{" "}
        <input
          aria-label="Këndi i rrotullimit"
          type="range"
          min={0}
          max={6.29}
          step={0.01}
          value={angle % 6.29}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
    </div>
  );
}
function Save({ record, text }: { record: Props["record"]; text: string }) {
  return (
    <button className="btn" onClick={() => record(text)}>
      <NotebookPen size={16} /> Shëno në fletore
    </button>
  );
}
function Helix({ record }: Pick<Props, "record">) {
  const [web, setWeb] = useState(false),
    [sel, pick] = useState(7),
    [turn, setTurn] = useState(false),
    [reset, setReset] = useState(0);
  useEffect(() => {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (gl) {
        setWeb(true);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    } catch {}
  }, []);
  const x = sequence[sel],
    y = pair[x];
  const view = { sel, pick, turn };
  return (
    <div className="mol-grid">
      <section className="box mol-scene">
        <div className="mol-tools">
          <strong>ADN-ja e formës B</strong>
          <button
            className="btn"
            aria-pressed={turn}
            onClick={() => setTurn(!turn)}
          >
            {turn ? <Pause size={16} /> : <Rotate3d size={16} />}
            {turn ? "Ndalo" : "Rrotullo"}
          </button>
          <button
            className="btn"
            aria-label="Rikthe pamjen"
            title="Rikthe pamjen"
            onClick={() => {
              setReset(reset + 1);
              pick(7);
              setTurn(false);
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <div className="mol-canvas">
          {web ? (
            <Canvas
              key={reset}
              orthographic
              camera={{ position: [0, 0, 10], zoom: 58 }}
              dpr={[1, 1.7]}
              frameloop={turn ? "always" : "demand"}
              fallback={<Projection {...view} />}
            >
              <DoubleHelix {...view} />
            </Canvas>
          ) : (
            <Projection key={reset} {...view} />
          )}
        </div>
        <div className="mol-caption">
          {web
            ? "Tërhiq për ta rrotulluar. Përdor dy gishta ose rrotën e miut për zmadhim."
            : "Përdor rrëshqitësin për të rrotulluar modelin."}
        </div>
        <div className="mol-seq">
          {[sequence, template].map((row, s) => (
            <div key={row}>
              <span>{s ? "3′" : "5′"}</span>
              {[...row].map((b, i) => (
                <button
                  key={i}
                  title={bases[b] + " · " + (i + 1)}
                  aria-label={bases[b] + " në pozicionin " + (i + 1)}
                  aria-pressed={sel === i}
                  style={{ color: colors[b] }}
                  onClick={() => pick(i)}
                >
                  {b}
                </button>
              ))}
              <span>{s ? "5′" : "3′"}</span>
            </div>
          ))}
        </div>
      </section>
      <aside className="box mol-detail">
        <div className="mol-tools">
          <h3>
            Çifti {sel + 1} / {sequence.length}
          </h3>
          <button
            className="btn"
            aria-label="Çifti i mëparshëm"
            disabled={!sel}
            onClick={() => pick(sel - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="btn"
            aria-label="Çifti tjetër"
            disabled={sel === sequence.length - 1}
            onClick={() => pick(sel + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <svg
          viewBox="0 0 300 128"
          aria-label="Dy nukleotide përballë njëri-tjetrit"
        >
          {[x, y].map((b, i) => (
            <g
              key={i}
              transform={i ? "translate(300 128) rotate(180)" : undefined}
            >
              <path
                d="M22 24L38 64H95"
                stroke={strands[i]}
                strokeWidth="4"
                fill="none"
              />
              <circle cx="22" cy="24" r="13" fill={strands[i]} />
              <text x="22" y="29" fill="white" textAnchor="middle">
                P
              </text>
              <path
                d="M16 58L36 40L58 51L55 79L26 83Z"
                fill="#9fc6ee"
                stroke={strands[i]}
                strokeWidth="2"
              />
              <rect
                x="64"
                y="43"
                width="63"
                height="42"
                rx="10"
                fill={colors[b]}
              />
              <text
                x="95"
                y="71"
                fontWeight={700}
                fontSize="20"
                textAnchor="middle"
                transform={i ? "rotate(180 95 64)" : undefined}
                fill="white"
              >
                {b}
              </text>
            </g>
          ))}
          {Array.from({ length: hydrogen(x) }, (_, j) => (
            <path
              key={j}
              d={"M133 " + (64 + 10 * (j - (hydrogen(x) - 1) / 2)) + "H167"}
              stroke="var(--muted)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          ))}
        </svg>
        <h2>
          {bases[x]} dhe {bases[y].toLowerCase()}
        </h2>
        <p>
          Këto baza plotësuese lidhen me{" "}
          <b>{hydrogen(x)} lidhje hidrogjenore</b>. Secila i përket njërit prej
          dy vargjeve antiparalele.
        </p>
        <hr />
        <h3>Struktura e nukleotidit</h3>
        <p>
          Çdo nukleotid i ADN-së përmban një grup fosfat (P), një sheqer me pesë
          atome karboni (dezoksiribozë) dhe një bazë azotike. Sheqeri dhe
          fosfati formojnë skeletin e vargut.
        </p>
        <div className="mol-key">
          {Object.keys(pair).map((b) => (
            <span key={b}>
              <i style={{ background: colors[b] }} />
              {bases[b]}
            </span>
          ))}
        </div>
        <Save
          record={record}
          text={
            "ADN-ja · Çifti " +
            (sel + 1) +
            ": " +
            x +
            "–" +
            y +
            ", " +
            hydrogen(x) +
            " lidhje hidrogjenore."
          }
        />
      </aside>
      <p className="mol-note">
        Model i thjeshtuar i një fragmenti të sajuar. Spiralja është e djathtë,
        me rreth 10,5 çifte për rrotullim dhe largësi boshtore 0,34 nm midis
        çifteve. Format dhe ngjyrat janë skematike.
      </p>
    </div>
  );
}

type Lesson = [string, string][];
function useSteps(n: number) {
  const [step, go] = useState(0),
    [playing, set] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (step >= n - 1) {
      set(false);
      return;
    }
    const timer = setTimeout(() => go(step + 1), 2500);
    return () => clearTimeout(timer);
  }, [step, playing, n]);
  const nav = (i: number) => {
    go(i);
    set(false);
  };
  const controls = (
    <div className="mol-steps">
      <input
        type="range"
        aria-label="Hapi"
        value={step}
        min={0}
        max={n - 1}
        onChange={(e) => nav(+e.target.value)}
      />
      <div className="mol-tools">
        <span>
          Hapi {step + 1} / {n}
        </span>
        <button
          className="btn"
          disabled={!step}
          aria-label="Hapi i mëparshëm"
          onClick={() => nav(step - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className="btn primary"
          onClick={() => {
            if (step === n - 1) go(0);
            set(!playing);
          }}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? "Ndalo" : step === n - 1 ? "Përsërit" : "Nis"}
        </button>
        <button
          className="btn"
          disabled={step === n - 1}
          aria-label="Hapi tjetër"
          onClick={() => nav(step + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
  const [zoom, setZoom] = useState(false);
  const toggle = (
    <button
      type="button"
      className="btn mol-zoom"
      aria-pressed={zoom}
      aria-label={zoom ? "Zvogëlo skemën" : "Zmadho skemën"}
      onClick={() => setZoom(!zoom)}
    >
      {zoom ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
    </button>
  );
  return { step, controls, zoom, toggle };
}
const replication: Lesson = [
  [
    "ADN-ja prindërore",
    "Dy vargjet kanë drejtime të kundërta. Secili do të shërbejë si kallëp për një varg të ri plotësues.",
  ],
  [
    "Hapja e spirales",
    "Helikaza ndan vargjet duke prishur lidhjet hidrogjenore midis bazave. Piruni i replikimit lëviz djathtas.",
  ],
  [
    "Vendosja e primerëve",
    "Primaza sintetizon segmente të shkurtra ARN-je. Këto segmente, të quajtura primerë, sigurojnë skajin 3′ të lirë ku ADN-polimeraza mund të shtojë nukleotide.",
  ],
  [
    "Zgjatja e vargjeve",
    "ADN-polimeraza e lexon kallëpin në drejtimin 3′ → 5′. Vargu i ri zgjatet vetëm në drejtimin 5′ → 3′. Sipër sinteza ndjek pirunin, ndërsa poshtë ajo largohet prej tij.",
  ],
  [
    "Fragmentet e Okazakit",
    "Vargu udhëheqës sintetizohet pa ndërprerje. Në vargun tjetër nevojiten primerë të rinj sa herë që hapet një pjesë e kallëpit. Krijohen fragmente të shkurtra të ADN-së.",
  ],
  [
    "Zëvendësimi i primerëve",
    "Primerët e ARN-së hiqen dhe boshllëqet plotësohen me ADN. Mbeten ndërprerje në skeletin sheqer-fosfat.",
  ],
  [
    "Bashkimi i fragmenteve",
    "ADN-ligaza mbyll ndërprerjet duke formuar lidhje fosfodiesterike. Replikimi është gjysmëruajtës. Secila molekulë përmban një varg prindëror dhe një varg të ri.",
  ],
];
function Replication({ record }: Pick<Props, "record">) {
  const { step, controls, zoom, toggle } = useSteps(replication.length);
  const k = [0, 7, 7, 12, 18, 18, 18][step];
  const old = "#3d70cb",
    fresh = "#009b88",
    primer = "#e4881a";
  const runs =
    step < 2
      ? []
      : step === 2
        ? [
            [0, 2, 0],
            [4, 6, 1],
          ]
        : step === 3
          ? [
              [0, 10, 0],
              [0, 6, 1],
              [9, 11, 1],
            ]
          : step === 6
            ? [
                [0, 17, 0],
                [0, 17, 1],
              ]
            : [
                [0, 17, 0],
                [0, 6, 1],
                [7, 11, 1],
                [12, 17, 1],
              ];
  const x = (i: number) => 68 + 32 * i;
  const y = (i: number, s: number) =>
    200 + (s ? 1 : -1) * (30 + (i < k ? 1 : 0) * 86);
  return (
    <div className="mol-grid">
      <section className="box mol-scene">
        <div className="mol-tools">
          <strong>Piruni i replikimit</strong>
          <span>5′ → 3′</span>
          {toggle}
        </div>
        <div className={zoom ? "mol-diagram mol-expanded" : "mol-diagram"}>
          <svg
            viewBox="0 0 680 400"
            aria-label="Sinteza e vazhdueshme dhe me ndërprerje"
          >
            {[template, sequence].map((row, s) => (
              <g key={s}>
                <polyline
                  points={[...row]
                    .map((_, i) => x(i) + "," + y(i, s))
                    .join(" ")}
                  stroke={old}
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <text x="38" y={y(0, s) + 6} fill={old}>
                  {s ? "5′" : "3′"}
                </text>
                <text x="642" y={y(17, s) + 6} fill={old}>
                  {s ? "3′" : "5′"}
                </text>
                {[...row].map((b, i) => (
                  <g
                    key={i}
                    style={{
                      transform: "translate(" + x(i) + "px," + y(i, s) + "px)",
                      transition: "transform .45s",
                    }}
                  >
                    <rect
                      x="-13"
                      y="-14"
                      width="26"
                      height="28"
                      rx={6}
                      fill={old}
                    />
                    <text fill="white" y={6}>
                      {b}
                    </text>
                    {!s && i >= k && (
                      <line
                        y1="18"
                        y2="42"
                        stroke="var(--muted)"
                        strokeWidth={2}
                        strokeDasharray="4 3"
                      />
                    )}
                  </g>
                ))}
              </g>
            ))}
            {k > 0 && k < 18 && (
              <g
                style={{
                  transform: "translate(" + x(k - 1) + "px,200px)",
                  transition: "transform .45s",
                }}
              >
                <path
                  d="M-17 -30L21 0L-17 30Z"
                  fill="#9262d3"
                  strokeLinejoin="round"
                  stroke="#9262d3"
                  strokeWidth="5"
                />
                <text x="0" y="6" fill="white" transform="translate(-5 0)">
                  H
                </text>
              </g>
            )}
            {runs.map(([a, b, s], index) => {
              const yy = s ? 266 : 134;
              const from = x(s ? b : a),
                to = x(s ? a : b);
              return (
                <g key={index} className="mol-fade">
                  <line
                    x1={x(a)}
                    x2={x(b)}
                    y1={yy}
                    y2={yy}
                    stroke={fresh}
                    strokeWidth="5"
                  />
                  <text x={from} y={yy + (s ? -25 : 36)} fill="var(--ink)">
                    5′
                  </text>
                  <text x={to} y={yy + (s ? -25 : 36)} fill="var(--ink)">
                    3′
                  </text>
                  {step < 5 && (
                    <path
                      d={
                        "M" +
                        (from + (s ? -12 : 12)) +
                        " " +
                        (yy + (s ? -31 : 30)) +
                        "H" +
                        (to + (s ? 12 : -12)) +
                        "l" +
                        (s ? 8 : -8) +
                        " -6m" +
                        (s ? -8 : 8) +
                        " 6l" +
                        (s ? 8 : -8) +
                        " 6"
                      }
                      stroke={fresh}
                      strokeWidth="3"
                      fill="none"
                    />
                  )}
                  {Array.from({ length: b - a + 1 }, (_, j) => {
                    const i = a + j,
                      base = (s ? template : sequence)[i],
                      isRNA = step < 5 && (s ? i > b - 3 : i < a + 3);
                    return (
                      <g
                        key={j}
                        transform={"translate(" + x(i) + " " + yy + ")"}
                      >
                        <line
                          y1={s ? 17 : -17}
                          y2={s ? 32 : -32}
                          stroke="var(--muted)"
                          strokeDasharray="3 2"
                          strokeWidth={2}
                        />
                        <rect
                          x="-13"
                          y="-14"
                          width="26"
                          height="28"
                          rx={6}
                          fill={isRNA ? primer : fresh}
                        />
                        <text fill="white" y={6}>
                          {isRNA && base === "T" ? "U" : base}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {step >= 3 && step < 6 && (
              <>
                <text x="340" y="40" fill="var(--ink)">
                  Vargu udhëheqës
                </text>
                <text x="340" y="372" fill="var(--ink)">
                  Vargu i vonuar
                </text>
              </>
            )}
          </svg>
        </div>
        <div className="mol-key">
          {[
            [old, "ADN prindërore"],
            [fresh, "ADN e re"],
            [primer, "Primer ARN-je"],
            ["#9262d3", "Helikaza"],
          ].map(([c, t]) => (
            <span key={c}>
              <i style={{ background: c }} />
              {t}
            </span>
          ))}
        </div>
        {controls}
      </section>
      <aside className="box mol-detail">
        <h2>{replication[step][0]}</h2>
        <p>{replication[step][1]}</p>
        <hr />
        <h3>Ndiq drejtimin e sintezës</h3>
        <p>
          Shigjetat tregojnë si zgjaten vargjet. Çfarë do të ndodhte nëse ligaza
          do të mungonte?
        </p>
        <details>
          <summary>Kontrollo përgjigjen</summary>
          <p>
            Fragmentet e Okazakit do të mbeteshin të palidhura edhe pas
            zëvendësimit të primerëve.
          </p>
        </details>
        <Save
          record={record}
          text={"Replikimi · " + replication[step].join(". ")}
        />
      </aside>
      <p className="mol-note">
        Pamje skematike e një piruni brenda një molekule më të gjatë. Gjatësitë
        e primerëve e të fragmenteve dhe koha e sintezës janë thjeshtuar. Nuk
        paraqiten të gjitha enzimat.
      </p>
    </div>
  );
}

// Standard code in U,C,A,G order for each successive codon position.
const code = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const names: Record<string, string> = {
  F: "Phe",
  L: "Leu",
  S: "Ser",
  Y: "Tyr",
  "*": "STOP",
  C: "Cys",
  W: "Trp",
  P: "Pro",
  H: "His",
  Q: "Gln",
  R: "Arg",
  I: "Ile",
  M: "Met",
  T: "Thr",
  N: "Asn",
  K: "Lys",
  V: "Val",
  A: "Ala",
  D: "Asp",
  E: "Glu",
  G: "Gly",
};
const toRNA = (dna: string) => dna.replaceAll("T", "U");
const chunks = (s: string) => s.match(/.{1,3}/g) || [];
const translate = (c: string) =>
  c.length !== 3
    ? ""
    : names[code[[...c].reduce((a, b) => a * 4 + "UCAG".indexOf(b), 0)]];
const rna = toRNA(sequence);
const codons = chunks(rna);
const meanings = [
  "Metionina",
  "Alanina",
  "Fenilalanina",
  "Acidi glutamik",
  "Prolina",
];
function Synthesis({ record }: Pick<Props, "record">) {
  const n = codons.length;
  const { step, controls, zoom, toggle } = useSteps(n * 2 + 1);
  const p = Math.max(0, step - n),
    index = p - 1,
    done = p === n;
  const description = !step
    ? "ARN-polimeraza lexon vargun kallëp të ADN-së në drejtimin 3′ → 5′. Vargu kodues ka të njëjtën renditje si ARN-ja e krijuar, përveç zëvendësimit të T me U."
    : step < n
      ? "ARN-polimeraza zgjat ARN-në mesazhere në drejtimin 5′ → 3′. Baza A në kallëp çiftohet me U në ARN, ndërsa G me C."
      : step === n
        ? "Në këtë model të një qelize eukariote, ARN-ja mesazhere e përpunuar kalon nga bërthama në citoplazmë. Aty ribozomi njeh kodonin fillestar AUG."
        : done
          ? "Kodoni UAA sinjalizon përfundimin. Një faktor çlirimi ndihmon shkëputjen e peptidit nga ribozomi. Kodoni ndalues nuk kodon aminoacid."
          : meanings[index] +
            " (" +
            translate(codons[index]) +
            ") " +
            (p === 1
              ? "është aminoacidi i parë."
              : "i shtohet zinxhirit me anë të një lidhjeje peptidike.") +
            " Antikodoni 3′–" +
            toRNA(
              [...codons[index]]
                .map((b) => (b === "U" ? "A" : pair[b]))
                .join(""),
            ) +
            "–5′ i ARN-së transportuese çiftohet me kodonin 5′–" +
            codons[index] +
            "–3′.";
  return (
    <div className="mol-grid">
      <section className="box mol-scene">
        <div className="mol-tools">
          <strong>{p ? "Citoplazma" : "Bërthama"}</strong>
          <span>{p ? "Ribozomi" : "ARN-polimeraza"}</span>
          {toggle}
        </div>
        <div className={zoom ? "mol-diagram mol-expanded" : "mol-diagram"}>
          <svg
            viewBox="0 0 680 406"
            aria-label="Kalimi i informacionit nga ADN-ja në peptid"
          >
            {["ADN · Vargu kodues", "ADN · Vargu kallëp", "ARN mesazhere"].map(
              (label, s) => (
                <g key={label} opacity={p && s !== 2 ? 0.45 : 1}>
                  <text
                    x={44}
                    y={24 + 92 * s}
                    fill="var(--muted)"
                    style={{ textAnchor: "start" }}
                  >
                    {label}
                  </text>
                  <text x="28" y={64 + 92 * s} fill="var(--ink)">
                    {s === 1 ? "3′" : "5′"}
                  </text>
                  {(s !== 2 || step >= n) && (
                    <text x="651" y={64 + 92 * s} fill="var(--ink)">
                      {s === 1 ? "5′" : "3′"}
                    </text>
                  )}
                  {chunks([sequence, template, rna][s]).map((triplet, j) => (
                    <g
                      key={j}
                      transform={
                        "translate(" + (95 + 98 * j) + " " + (58 + s * 92) + ")"
                      }
                    >
                      <rect
                        x="-45"
                        y="-22"
                        width={90}
                        height={44}
                        rx={8}
                        fill={s === 2 && j === index ? "#009b88" : "var(--bg)"}
                        stroke="var(--line)"
                      />
                      {(s < 2 || j < step) &&
                        [...triplet].map((b, t) => (
                          <text
                            key={t}
                            x={26 * (t - 1)}
                            y={7}
                            fill={s === 2 && index === j ? "white" : colors[b]}
                            fontSize={22}
                          >
                            {b}
                          </text>
                        ))}
                    </g>
                  ))}
                </g>
              ),
            )}
            {step > 0 && (
              <rect
                style={{
                  transition: "transform .4s",
                  transform:
                    "translate(" +
                    (95 + (p ? index : step - 1) * 98) +
                    "px," +
                    (p ? 240 : 148) +
                    "px)",
                }}
                x="-47"
                y="-25"
                width="94"
                height={p ? 50 : 146}
                rx="10"
                fill="none"
                stroke={p ? "#009b88" : "#9069de"}
                strokeWidth="4"
              />
            )}
            <text
              x="44"
              y="310"
              fill="var(--muted)"
              style={{ textAnchor: "start" }}
            >
              Zinxhiri peptidik · N → C
            </text>
            {codons.slice(0, p).map((c, j) => (
              <g key={j} className="mol-fade">
                {j > 0 && j < n - 1 && (
                  <line
                    x1={126 + (j - 1) * 98}
                    x2={64 + j * 98}
                    y1={360}
                    y2={360}
                    stroke="#8b76bd"
                    strokeWidth={5}
                  />
                )}
                {j < n - 1 && (
                  <circle cx={95 + j * 98} cy={360} r="32" fill="#7655be" />
                )}
                <text
                  x={95 + j * 98}
                  y="366"
                  fill={j < n - 1 ? "white" : "var(--ink)"}
                >
                  {translate(c)}
                </text>
              </g>
            ))}
          </svg>
        </div>
        {controls}
      </section>
      <aside className="box mol-detail">
        <h2>
          {p
            ? done
              ? "Përfundimi i translacionit"
              : "Translacioni"
            : step === n
              ? "Kalimi në citoplazmë"
              : "Transkriptimi"}
        </h2>
        <p>{description}</p>
        <hr />
        <h3>Kodi gjenetik standard</h3>
        <p>
          Një kodon përbëhet nga tri baza. Ka 4³ = 64 kodone të mundshme, 61 për
          aminoacide dhe 3 për ndalim (UAA, UAG, UGA).
        </p>
        <Save
          record={record}
          text={
            "Sinteza e proteinave · Hapi " + (step + 1) + ". " + description
          }
        />
      </aside>
      <p className="mol-note">
        Shembull i sajuar me pesë aminoacide. Transkriptimi tregohet në grupe
        prej tri bazash për lexim më të lehtë, por ARN-polimeraza shton nga një
        nukleotid. Përpunimi i ARN-së dhe palosja e proteinës nuk paraqiten.
      </p>
    </div>
  );
}
const types = ["Zëvendësim", "Shtim (insercion)", "Fshirje (delecion)"];
function Peptide({ dna, pos }: { dna: string; pos?: number }) {
  const parts = chunks(dna);
  const amino = parts.map((c) => translate(toRNA(c)));
  const stop = amino.indexOf("STOP");
  return (
    <div
      className="mol-codons"
      style={{ gridTemplateColumns: "repeat(" + parts.length + ",1fr)" }}
    >
      {parts.map((triplet, j) => (
        <div
          key={j}
          className={
            pos !== undefined && j === Math.floor(pos / 3) ? "mol-affected" : ""
          }
        >
          <div>
            {[...triplet].map((b, i) => (
              <b key={i} style={{ color: colors[b] }}>
                {b}
              </b>
            ))}
          </div>
          <div>{toRNA(triplet)}</div>
          <span
            style={{
              opacity:
                amino[0] !== "Met" || (stop >= 0 && j > stop) || !amino[j]
                  ? 0.5
                  : 1,
            }}
          >
            {amino[0] !== "Met" || (stop >= 0 && j > stop) || !amino[j]
              ? "—"
              : amino[j]}
          </span>
        </div>
      ))}
    </div>
  );
}
function Mutations({ record }: Pick<Props, "record">) {
  const [type, choose] = useState(0),
    [pos, locate] = useState(4),
    [base, setBase] = useState("T");
  const alt = base === sequence[pos] && type === 0 ? pair[base] : base;
  const result =
    sequence.slice(0, pos) +
    (type === 2 ? "" : alt) +
    sequence.slice(pos + (type === 1 ? 0 : 1));
  const amino = chunks(toRNA(result)).map(translate);
  const stop = amino.indexOf("STOP");
  const unchanged = amino.join() === codons.map(translate).join();
  const impact = !result.startsWith("ATG")
    ? [
        "Humbja e fillimit",
        "Kodoni fillestar AUG ka ndryshuar. Në këtë model translacioni nuk nis. Në qelizë mund të përdoret një vend tjetër fillimi.",
      ]
    : type !== 0
      ? [
          "Zhvendosje e kornizës",
          "Një nukleotid " +
            (type === 1 ? "shtohet" : "hiqet") +
            " dhe ndryshon grupimin në treshe nga vendi i mutacionit e tutje. " +
            (stop < 0
              ? "Në këtë fragment mungon një kodon ndalues në kornizën e re."
              : "Përkthimi ndalet te kodoni " + (stop + 1) + "."),
        ]
      : unchanged
        ? [
            "Mutacion sinonim",
            "Kodoni ka ndryshuar, por zinxhiri i aminoacideve mbetet i njëjtë. Disa kodone mund të kodojnë të njëjtin aminoacid.",
          ]
        : stop < 0
          ? [
              "Humbja e ndalimit",
              "Kodoni ndalues është zëvendësuar nga një kodon për aminoacid. Ribozomi mund të vazhdojë përtej këtij fragmenti.",
            ]
          : stop < codons.length - 1
            ? [
                "Ndalim i parakohshëm",
                "Ndryshimi krijoi një kodon ndalues më herët. Si pasojë, zinxhiri peptidik është më i shkurtër.",
              ]
            : [
                "Ndryshim i aminoacidit",
                "Kodoni i ri përcakton një aminoacid tjetër. Ndikimi në funksionin e proteinës varet nga roli i atij aminoacidi.",
              ];
  return (
    <div className="mol-grid">
      <section className="box mol-scene">
        <div className="mol-tools">
          <strong>Vargu kodues · 5′ → 3′</strong>
          <button
            className="btn"
            title="Rikthe shembullin"
            aria-label="Rikthe shembullin"
            onClick={() => {
              choose(0);
              locate(4);
              setBase("T");
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <div className="mol-seq">
          <div>
            {[...sequence].map((b, i) => (
              <button
                key={i}
                title={"Pozicioni " + (i + 1)}
                aria-label={b + ", pozicioni " + (i + 1)}
                aria-pressed={i === pos}
                onClick={() => locate(i)}
                style={{ color: colors[b] }}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
        <div className="mol-form">
          <label>
            Mutacioni
            <select value={type} onChange={(e) => choose(+e.target.value)}>
              {types.map((label, i) => (
                <option key={label} value={i}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {type === 1 ? "Para bazës" : "Pozicioni"}
            <select value={pos} onChange={(e) => locate(+e.target.value)}>
              {[...sequence].map((b, i) => (
                <option key={i} value={i}>
                  {i + 1} · {b}
                </option>
              ))}
            </select>
          </label>
          {type !== 2 && (
            <label>
              Baza e re
              <select value={alt} onChange={(e) => setBase(e.target.value)}>
                {Object.keys(pair)
                  .filter((x) => type !== 0 || x !== sequence[pos])
                  .map((b) => (
                    <option key={b} value={b}>
                      {b} · {bases[b]}
                    </option>
                  ))}
              </select>
            </label>
          )}
        </div>
        <h3>Para mutacionit</h3>
        <Peptide dna={sequence} />
        <h3>Pas mutacionit</h3>
        <Peptide dna={result} pos={pos} />
        <div className="mol-caption">
          Nga lart poshtë lexohen ADN-ja, ARN-ja mesazhere dhe aminoacidet. Viza
          shënon mungesën e përkthimit.
        </div>
      </section>
      <aside className="box mol-detail">
        <h2>{impact[0]}</h2>
        <p>{impact[1]}</p>
        <hr />
        <h3>Provo edhe vetë</h3>
        <p>
          Çfarë ndryshon kur në pozicionin 6 zëvendëson A me G? Krahasoje me
          fshirjen e së njëjtës bazë.
        </p>
        <button
          className="btn primary"
          onClick={() => {
            choose(0);
            locate(5);
            setBase("G");
          }}
        >
          Provo A → G në pozicionin 6
        </button>
        <Save
          record={record}
          text={
            types[type] +
            " në pozicionin " +
            (pos + 1) +
            " · " +
            sequence +
            " → " +
            result +
            ". " +
            impact.join(". ")
          }
        />
      </aside>
      <p className="mol-note">
        Model me një mutacion për provë dhe me një vend të vetëm fillimi. Vetëm
        treshet e plota përpara sinjalit të parë të ndalimit japin aminoacide.
        Nuk parashikohet ndikimi në organizëm.
      </p>
    </div>
  );
}
export default function Molecular({ tab, record }: Props) {
  return (
    <div className="mol">
      {tab === 0 ? (
        <Helix record={record} />
      ) : tab === 1 ? (
        <Replication record={record} />
      ) : tab === 2 ? (
        <Synthesis record={record} />
      ) : (
        <Mutations record={record} />
      )}
    </div>
  );
}
