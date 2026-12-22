"use client";
import { memo, useEffect, useState } from "react";
import {
  Download,
  Pause,
  Play,
  Plus,
  RotateCcw,
  NotebookPen,
  ChevronDown,
} from "lucide-react";
import {
  LineChart,
  ResponsiveContainer,
  Line,
  YAxis,
  XAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  expectation,
  maxGeneration,
  nextTrial,
  startTrial,
  type Environment,
  type Genotype,
  type Row,
  type Trial,
} from "./evolutionModel";
import "./evolution.css";

const key = "biolab:evolucioni:3";
const fmt = (n: number) =>
  n.toLocaleString("sq-AL", { maximumFractionDigits: 3 });
const pct = (n: number) => fmt(n) + "%";
const bark = (d: boolean) => (d ? "E errët" : "E çelët");
const position = (i: number) => {
  const x = 31 + (i % 10) * 62 + Math.sin(i * 11.2) * 10;
  const y = 24 + Math.floor(i / 10) * 31.5 + Math.cos(i * 3.7) * 3;
  return (
    "translate(" +
    x.toFixed(2) +
    " " +
    y.toFixed(2) +
    ") rotate(" +
    (Math.sin(i * 14.6) * 39).toFixed(2) +
    ") scale(" +
    (0.76 + 0.09 * Math.cos(i * 9.1)).toFixed(3) +
    ")"
  );
};

const Bark = memo(function Bark() {
  return (
    <svg
      className="ev-bark"
      viewBox="0 0 620 330"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <filter id="ev-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".15 .035"
            numOctaves={4}
            seed={12}
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope={2} />
          </feComponentTransfer>
        </filter>
        <filter id="ev-warp">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".04 .11"
            numOctaves={2}
            result="t"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="t"
            scale={8}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <path d="M0 0h620v330H0z" filter="url(#ev-grain)" opacity=".42" />
      <g filter="url(#ev-warp)" opacity=".35">
        {Array.from({ length: 180 }, (_, i) => (
          <ellipse
            key={i}
            fill={i % 3 ? "#252721" : "#ffffff"}
            cx={(i * 138.61) % 620}
            cy={(i * 83.51) % 330}
            rx={2 + 19 * Math.abs(Math.sin(i))}
            ry={0.6 + (i % 6) * 0.27}
          />
        ))}
      </g>
    </svg>
  );
});

function MothDefs() {
  return (
    <defs>
      <g id="ev-wing" strokeWidth=".82" strokeLinejoin="round">
        <path d="M1 -4 Q15 -6 14 6 Q13 13 4 9 L1 4Z" />
        <path d="M1 -6 Q10 -14 20 -11 Q23 -8 17 3 Q10 6 1 0Z" />
        <g fill="none">
          <path
            d="M7 -10l1 4 -2 2 3 2 -1 4M16 -11l-2 3 2 3 -3 1 1 3 -2 4M18 -11Q18 -1 15 3M5 3Q9 10 13 6"
            opacity=".85"
          />
          <path d="M1 -4L19 -10M1 -4L19 -4M1 -4L18 1M2 -1L9 9" opacity=".42" />
        </g>
        <path d="M10 -7l1 1m0 5l1 1M4 -6l1 1m13 -8l1 1" strokeWidth={1.75} />
      </g>
      <g id="ev-moth">
        <use href="#ev-wing" />
        <use href="#ev-wing" transform="scale(-1 1)" />
        <path
          d="M-2 -6 Q-2 -10 0 -9 Q3 -10 2 -1 Q2 9 0 12 Q-2 9 -2 -6Z"
          strokeWidth="1.3"
        />
        <path
          d="M0 -8Q-2 -13 -6 -15M0 -8Q2 -13 6 -15"
          stroke="#252523"
          fill="none"
        />
      </g>
    </defs>
  );
}

const Habitat = memo(function Habitat({
  moths,
  dark,
}: {
  moths: Genotype[];
  dark: boolean;
}) {
  return (
    <div className={"ev-wood" + (dark ? " ev-wood-dark" : "")}>
      <Bark />
      <svg
        viewBox="0 0 620 330"
        role="img"
        aria-label={
          "100 flutura nate mbi lëvore të " + (dark ? "errët" : "çelët")
        }
      >
        <MothDefs />
        {moths.map((g, i) => (
          <use
            key={i}
            href="#ev-moth"
            fill={g === "aa" ? "#f6f2db" : "#25272c"}
            stroke={g === "aa" ? "#898778" : "#535661"}
            transform={position(i)}
          >
            <title>{g + " · " + bark(g !== "aa")}</title>
          </use>
        ))}
      </svg>
    </div>
  );
});

function HistoryChart({ data, expected }: { data: Row[]; expected: number }) {
  const row = data[data.length - 1];
  return (
    <div className="box ev-chart">
      <div className="ev-row">
        <h3>Frekuenca e aleleve</h3>
        <div className="ev-legend">
          <b>A · {pct(row.p)}</b>
          <b>a · {pct(row.q)}</b>
        </div>
      </div>
      <div style={{ height: 170 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart
            data={data}
            margin={{ top: 10, right: 16, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <CartesianGrid
              stroke="var(--line)"
              vertical={false}
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              dataKey="t"
              domain={[0, Math.max(10, row.t)]}
              allowDecimals={false}
              stroke="var(--muted)"
              tickLine={false}
              axisLine={false}
              fontSize={11}
            />
            <YAxis
              width={39}
              domain={[0, 100]}
              stroke="var(--muted)"
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={pct}
              tickLine={false}
              axisLine={false}
              fontSize={11}
            />
            <Tooltip
              content={({ payload }) => {
                const r: Row = payload?.[0]?.payload;
                return r ? (
                  <div className="ev-tooltip box">
                    <b>Brezi {r.t}</b>
                    <div>
                      A = {pct(r.p)} · a = {pct(r.q)}
                    </div>
                    {r.t > 0 && (
                      <div>
                        {bark(r.dark)} · s = {pct(r.selection)}
                      </div>
                    )}
                  </div>
                ) : null;
              }}
            />
            <Line
              dataKey="p"
              stroke="var(--accent)"
              isAnimationActive={false}
              strokeWidth={2.4}
              dot={row.t < 16 ? { r: 3 } : false}
            />
            <Line
              dataKey="q"
              stroke="var(--ev-teal)"
              isAnimationActive={false}
              strokeWidth={2.4}
              dot={row.t < 16 ? { r: 2 } : false}
              strokeDasharray="6 3"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="ev-axis">Brezi</div>
      {row.t < maxGeneration && (
        <p className="ev-prediction">
          Për brezin {row.t + 1} pritet{" "}
          <strong>A = {pct(expected * 100)}</strong>. Kampionimi i rastësishëm
          mund ta ndryshojë rezultatin.
        </p>
      )}
    </div>
  );
}

function download(history: Row[]) {
  const data = history.map((r) =>
    [
      r.t,
      r.AA,
      r.Aa,
      r.aa,
      r.p,
      r.q,
      ...(r.t
        ? [bark(r.dark), r.selection, r.mutation, r.changes]
        : ["", "", "", ""]),
    ].join(","),
  );
  const url = URL.createObjectURL(
    new Blob(
      [
        "\uFEFFBrezi,AA,Aa,aa,A (%),a (%),Lëvorja,s (%),μ (%),Mutacione\r\n" +
          data.join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8;" },
    ),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "BioLab-Evolucioni.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function Measurements({ history }: { history: Row[] }) {
  return (
    <section className="box ev-measures">
      <div className="ev-row">
        <h3>Regjistri i brezave</h3>
        <button className="btn" onClick={() => download(history)}>
          <Download size={15} /> Shkarko CSV
        </button>
      </div>
      <p>
        Kushtet në çdo rresht janë ato që prodhuan atë brez. Brezi 0 është
        popullata fillestare.
      </p>
      <div className="ev-scroll">
        <table>
          <thead>
            <tr>
              {[
                "Brezi",
                "AA",
                "Aa",
                "aa",
                "A",
                "a",
                "Lëvorja",
                "Seleksioni (s)",
                "Mutacioni (μ)",
                "Mutacione",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history
              .slice()
              .reverse()
              .map((r) => (
                <tr key={r.t}>
                  <th>{r.t}</th>
                  <td>{r.AA}</td>
                  <td>{r.Aa}</td>
                  <td>{r.aa}</td>
                  <td>{pct(r.p)}</td>
                  <td>{pct(r.q)}</td>
                  <td>{r.t ? bark(r.dark) : "—"}</td>
                  <td>{r.t ? pct(r.selection) : "—"}</td>
                  <td>{r.t ? pct(r.mutation) : "—"}</td>
                  <td>{r.t ? r.changes : "—"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Evolution({
  tab,
  record,
}: {
  tab: number;
  record: (observation: string) => void;
}) {
  const [trial, setTrial] = useState(() => startTrial());
  const [ready, setReady] = useState(false);
  const [play, setPlay] = useState(false);
  const { env, history, moths } = trial;
  const row = history[history.length - 1];
  const { afterMutation, wD, wL } = expectation(row, env);
  const finished = row.t >= maxGeneration;
  useEffect(() => {
    try {
      const value = localStorage.getItem(key);
      if (value) {
        const saved = JSON.parse(value);
        if (saved?.history?.length && saved?.moths?.length === 100 && saved.env)
          setTrial(saved);
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(trial));
      } catch {}
  }, [ready, trial]);
  useEffect(() => {
    if (finished || tab !== 0) {
      setPlay(false);
      return;
    }
    if (!play) return;
    const id = setInterval(() => setTrial(nextTrial), 640);
    return () => clearInterval(id);
  }, [play, finished, tab]);
  const adjust = (patch: Partial<Environment>) =>
    setTrial((t) => ({ ...t, env: { ...t.env, ...patch } }));
  const save = () => {
    setPlay(false);
    const conditions = row.t
      ? " Lëvorja për këtë brez ishte " +
        bark(row.dark).toLowerCase() +
        ", s = " +
        pct(row.selection) +
        ", μ = " +
        pct(row.mutation) +
        ". Mutacione të vërejtura në këtë brez: " +
        row.changes +
        "."
      : "";
    record(
      "Seleksioni natyror · Brezi " +
        row.t +
        " · 100 flutura nate. AA = " +
        row.AA +
        ", Aa = " +
        row.Aa +
        ", aa = " +
        row.aa +
        ". Frekuencat: A = " +
        pct(row.p) +
        ", a = " +
        pct(row.q) +
        ". Në fillim A = 50%." +
        conditions,
    );
  };
  return (
    <div className="ev-root">
      {!tab && (
        <div className="ev-sim">
          <section className="box ev-scene">
            <div className="ev-row">
              <h3>Brezi {row.t}</h3>
              <div className="ev-buttons">
                <button
                  className="btn primary"
                  disabled={finished}
                  onClick={() => setPlay(!play)}
                >
                  {play ? <Pause size={15} /> : <Play size={15} />}
                  {play ? "Pauzë" : row.t ? "Vazhdo" : "Nis"}
                </button>
                <button
                  className="btn"
                  disabled={finished || play}
                  onClick={() => setTrial(nextTrial)}
                >
                  <Plus size={15} />1 brez
                </button>
                <button
                  className="btn"
                  title="Nis një provë të re me të njëjtat kushte"
                  aria-label="Nis një provë të re me të njëjtat kushte"
                  onClick={() => {
                    setPlay(false);
                    setTrial(
                      startTrial(Math.floor(Math.random() * 4294967296), env),
                    );
                  }}
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>
            <Habitat moths={moths} dark={env.dark} />
            <div className="ev-counts">
              {(["AA", "Aa", "aa"] as Genotype[]).map((g) => (
                <div key={g}>
                  <svg
                    viewBox="-23 -16 46 30"
                    width={34}
                    height={26}
                    aria-hidden
                  >
                    <use
                      href="#ev-moth"
                      fill={g === "aa" ? "#f6f2db" : "#25272c"}
                      stroke={g === "aa" ? "#898778" : "#70737b"}
                    />
                  </svg>
                  {g} <b>{row[g]}</b>
                </div>
              ))}
            </div>
            {finished && (
              <p>
                U arritën 500 breza. Ruaj rezultatet dhe nis një provë të re.
              </p>
            )}
          </section>
          <section className="box ev-controls">
            <h3>Kushtet e mjedisit</h3>
            <fieldset>
              <legend>Ngjyra e lëvores</legend>
              <div className="ev-options">
                {[false, true].map((d) => (
                  <button
                    key={Number(d)}
                    aria-pressed={d === env.dark}
                    onClick={() => adjust({ dark: d })}
                  >
                    <span style={{ background: d ? "#484947" : "#d9d7c9" }} />
                    {bark(d)}
                  </button>
                ))}
              </div>
            </fieldset>
            <label>
              Presioni i seleksionit <b>{pct(env.selection)}</b>
              <input
                type="range"
                min="0"
                max="90"
                step="5"
                value={env.selection}
                onChange={(e) => adjust({ selection: +e.target.value })}
              />
            </label>
            <label>
              Shkalla e mutacionit <b>{pct(env.mutation)}</b>
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={env.mutation}
                onChange={(e) => adjust({ mutation: +e.target.value })}
              />
            </label>
            <p>
              {env.selection
                ? "Fluturat e " +
                  (env.dark ? "çelëta" : "errëta") +
                  " dallohen më lehtë. Suksesi i tyre riprodhues është " +
                  pct(env.selection) +
                  " më i ulët."
                : "Pa seleksion, të dy fenotipet kanë sukses riprodhues të barabartë."}{" "}
              Ndryshimet vlejnë për brezin vijues.
            </p>
            <button className="btn" onClick={save}>
              <NotebookPen size={16} /> Ruaj vëzhgimin
            </button>
          </section>
        </div>
      )}
      <HistoryChart data={history} expected={afterMutation} />
      {!!tab && <Measurements history={history} />}
      <details className="box ev-notes" open={!!tab} key={tab}>
        <summary>
          Si funksionon modeli? <ChevronDown size={17} />
        </summary>
        <p>
          Një popullatë e thjeshtuar ka 100 flutura nate diploide. Aleli A është
          dominant. Si AA ashtu edhe Aa kanë krahë të errët, kurse aa ka krahë
          të çelët. Këtu ka {100 - row.aa} flutura të errëta dhe {row.aa} të
          çelëta. Numri i individëve mbetet i njëjtë në çdo brez.
        </p>
        <p>
          <strong>Frekuencat.</strong> Çdo individ mbart dy kopje të gjenit.
          Prandaj p = (2N<sub>AA</sub> + N<sub>Aa</sub>) / (2N) ={" "}
          {fmt(row.p / 100)} dhe q = 1 − p = {fmt(row.q / 100)}.
        </p>
        <p>
          <strong>Seleksioni.</strong> Suksesi riprodhues relativ i fenotipit të
          kamufluar është 1, kurse ai i dukshëm ka vlerën 1 − s. Për kushtet e
          zgjedhura, w₁ = {fmt(wD)} për të errëtat dhe w₂ = {fmt(wL)} për të
          çelëtat. Frekuenca e A në gamete para mutacionit është
        </p>
        <div className="ev-formula">
          pₛ = (2N<sub>AA</sub> + N<sub>Aa</sub>)w₁ / [2((N<sub>AA</sub> + N
          <sub>Aa</sub>)w₁ + N<sub>aa</sub>w₂)]
        </div>
        <p>
          <strong>Mutacioni.</strong> Çdo alel ka probabilitet μ të ndryshojë në
          tjetrin, pavarësisht nga mjedisi. Vlerat e larta përdoren për
          demonstrim. Frekuenca e pritur e A në brezin vijues është p′ = pₛ(1 −
          μ) + (1 − pₛ)μ = {pct(afterMutation * 100)}.
        </p>
        <p>
          <strong>Riprodhimi dhe zhvendosja gjenetike.</strong> Bashkojmë
          rastësisht 200 gamete në 100 çifte. Frekuencat e pritshme për AA, Aa
          dhe aa janë përkatësisht p′², 2p′(1 − p′) dhe (1 − p′)². Për shkak të
          kampionimit të rastësishëm, rezultatet e vëzhguara mund të ndryshojnë
          edhe kur s = μ = 0.
        </p>
      </details>
    </div>
  );
}
