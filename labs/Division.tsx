"use client";
import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
} from "lucide-react";
import "./division.css";

type Props = { tab: number; record: (observation: string) => void };
type Step = [string, string, string];
function stages(m: boolean, exchange: boolean): Step[] {
  const first = m ? " I" : "";
  const result: Step[] = [
    [
      "Interfaza · G₁",
      "Nisim me një qelizë diploide me dy çifte kromozomesh homologe. Homologët kanë të njëjtat gjene në të njëjtat vende, por mund të mbartin alele të ndryshme.",
      "1 qelizë · 2n = 4 · 2C",
    ],
    [
      "Interfaza · pas fazës S",
      "ADN-ja është dyfishuar. Çdo kromozom ka tani dy kromatide motra. Numri i kromozomeve mbetet katër, edhe pse kemi tetë kromatide.",
      "1 qelizë · 2n = 4 · 4C",
    ],
    [
      "Profaza" + first,
      m
        ? "Homologët çiftëzohen duke formuar tetrada. " +
          (exchange
            ? "Në çiftin e gjatë, dy kromatide jomotra shkëmbejnë segmente përkatëse të ADN-së. Ky është krosingoveri."
            : "Këtu e kemi çaktivizuar shkëmbimin për krahasim. Në natyrë, krosingoveri ndihmon edhe në ndarjen e saktë të homologëve.")
        : "Kromatina kondensohet. Boshti i ndarjes fillon të formohet. Në prometafazë mbështjellësi bërthamor shpërbëhet dhe mikrotubulat lidhen me kinetokoret.",
      "1 qelizë · 2n = 4 · 4C",
    ],
    [
      "Metafaza" + first,
      m
        ? "Çiftet homologe rreshtohen në ekuatorin e qelizës. Orientimi i secilit çift është i pavarur. Ndrysho orientimin e çiftit të shkurtër dhe ndiq ngjyrat."
        : "Kromozomet e dyfishuara rreshtohen një nga një në ekuatorin e qelizës. Kinetokoret e dy motrave lidhen me polet e kundërta të boshtit.",
      "1 qelizë · 2n = 4 · 4C",
    ],
    [
      "Anafaza" + first,
      m
        ? "Homologët ndahen. Dy kromatidet motra të secilit kromozom mbeten të bashkuara në centromer. Secili pol merr vetëm një homolog nga çdo çift."
        : "Kromatidet motra ndahen dhe secila bëhet kromozom më vete. Para ndarjes së citoplazmës ka përkohësisht tetë kromozome në qelizë.",
      m ? "Për pol · n = 2 · 2C" : "Për pol · 2n = 4 · 2C",
    ],
    [
      "Telofaza" + first,
      m
        ? "Në secilin pol ndodhen dy kromozome të dyfishuara. Në këtë model mbështjellësi bërthamor riformohet. Kjo fazë mund të jetë e shkurtër ose të mungojë."
        : "Rreth secilit grup kromozomesh formohet një mbështjellës bërthamor. Kromozomet nisin të çkondensohen. Në qelizën shtazore shfaqet një brazdë ndarëse.",
      m ? "Për bërthamë · n = 2 · 2C" : "Për bërthamë · 2n = 4 · 2C",
    ],
    [
      "Citokineza" + first,
      m
        ? "Citoplazma ndahet. Të dyja qelizat janë haploide, por kromozomet ende kanë nga dy kromatide. Nuk ka fazë S ndërmjet dy ndarjeve."
        : "Nga ndarja e citoplazmës formohen dy qeliza bija diploide. Në mungesë të mutacioneve, ato kanë të njëjtin informacion gjenetik bërthamor si qeliza mëmë.",
      m ? "2 qeliza · secila n = 2 · 2C" : "2 qeliza · secila 2n = 4 · 2C",
    ],
  ];
  if (m)
    result.push(
      [
        "Profaza II",
        "Në secilën qelizë formohet një bosht i ri ndarjeje. Kromozomet janë ende të dyfishuara. Këtu nuk çiftëzohen homologët.",
        "Për qelizë · n = 2 · 2C",
      ],
      [
        "Metafaza II",
        "Kromozomet rreshtohen veçmas në ekuatorin e secilës qelizë. Kinetokoret e kromatideve motra lidhen me pole të kundërta.",
        "Për qelizë · n = 2 · 2C",
      ],
      [
        "Anafaza II",
        "Kromatidet motra ndahen dhe lëvizin si kromozome të pavarura drejt poleve të kundërta. Çdo pol merr një kromozom të gjatë dhe një të shkurtër.",
        "Për pol · n = 2 · 1C",
      ],
      [
        "Telofaza II",
        "Formohen katër bërthama haploide. Çdo bërthamë ka vetëm nga një kopje të secilit lloj kromozomi.",
        "Për bërthamë · n = 2 · 1C",
      ],
      [
        "Citokineza II",
        exchange
          ? "Formohen katër qeliza haploide. Në këtë shembull, dy prej tyre kanë nga një kromozom të rikombinuar. Vëre segmentin me ngjyrë tjetër."
          : "Formohen katër qeliza haploide. Pa krosingover dhe pa mutacione, produktet e secilës ndarje të dytë kanë të njëjtin kombinim alelesh.",
        "4 qeliza · secila n = 2 · 1C",
      ],
    );
  return result;
}
const colors = ["#2871e7", "#e24e72"];
const sides = [-1, 1];
const indices = [0, 1];
function mix(a: number, b: number, f: number) {
  return a + (b - a) * f;
}
function ramp(x: number) {
  return Math.min(1, Math.max(0, x));
}
function interp(t: number, values: number[]) {
  const i = Math.floor(t);
  return mix(values[i], values[i + 1] ?? values[i], t - i);
}
function Defs() {
  return (
    <defs>
      <radialGradient id="divcyto" fx="35%" fy="26%" r="74%">
        <stop stopColor="#82d9ed" stopOpacity=".035" />
        <stop offset=".7" stopColor="#46bbd0" stopOpacity=".13" />
        <stop offset="1" stopColor="#159bb5" stopOpacity=".29" />
      </radialGradient>
      <radialGradient id="divnuc">
        <stop stopColor="#968efc" stopOpacity=".07" />
        <stop offset="1" stopColor="#9384f7" stopOpacity=".18" />
      </radialGradient>
      <pattern
        id="divgrain"
        width="41"
        height="33"
        patternUnits="userSpaceOnUse"
      >
        <circle cx="15" cy="17" r="1.9" fill="#249faf" opacity=".15" />
        <circle cx="36" cy="27" r="1.3" fill="#39b09d" opacity=".2" />
        <circle cx="5" cy="4" r="1.1" fill="#2998b8" opacity=".2" />
      </pattern>
    </defs>
  );
}
function Cell({
  r,
  w = r,
  pinch = 0,
}: {
  r: number;
  w?: number;
  pinch?: number;
}) {
  const neck = r * (1 - pinch);
  const d = `M 0 ${-neck} C ${w * pinch * 0.33} ${-r * (1 + pinch * 0.4)} ${w} ${-r} ${w} 0 C ${w} ${r} ${w * pinch * 0.33} ${r * (1 + pinch * 0.4)} 0 ${neck} C ${-w * pinch * 0.33} ${r * (1 + pinch * 0.4)} ${-w} ${r} ${-w} 0 C ${-w} ${-r} ${-w * pinch * 0.33} ${-r * (1 + pinch * 0.4)} 0 ${-neck}Z`;
  return (
    <g>
      <path d={d} fill="url(#divcyto)" stroke="#2795aa" strokeWidth={2.5} />
      <path
        d={d}
        transform="scale(.977)"
        fill="url(#divgrain)"
        stroke="#39b5bb"
        strokeOpacity=".55"
      />
    </g>
  );
}
function Nucleus({ r, opacity = 1 }: { r: number; opacity?: number }) {
  return (
    <circle
      r={r}
      fill="url(#divnuc)"
      stroke="#9181d2"
      strokeWidth="1.5"
      opacity={opacity}
    />
  );
}
function Strand({
  side,
  c,
  exchange = 0,
  bend = 1,
  join = 0,
}: {
  side: number;
  c: number;
  exchange?: number;
  bend?: number;
  join?: number;
}) {
  const b = side * bend * 10;
  const u = b * 0.8 + side * join * 19;
  const d = `M ${-b} -23 Q ${-b * 0.8} -9 0 0 Q ${u} 10 ${b} 25`;
  // Exact distal half of the quadratic lower arm (de Casteljau subdivision).
  const distal = `M ${u * 0.5 + b * 0.25} 11.25 Q ${(u + b) * 0.5} 17.5 ${b} 25`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={colors[c]} strokeWidth="9" />
      {exchange > 0 && (
        <path
          d={distal}
          stroke={colors[1 - c]}
          opacity={exchange}
          strokeWidth="9"
          strokeLinecap="butt"
        />
      )}
      {exchange > 0 && (
        <circle
          cx={b}
          cy={25}
          r={4.5}
          fill={colors[1 - c]}
          opacity={exchange}
        />
      )}
      <path
        d={d}
        stroke="white"
        strokeOpacity=".29"
        strokeWidth="2"
        transform="translate(-1.6 -1)"
      />
      <circle r="3.3" fill="#ffde84" stroke="#906322" strokeWidth="1" />
    </g>
  );
}
function Pole({ x }: { x: number }) {
  return (
    <g transform={`translate(${x},0)`}>
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 30})`}
          d="M 0 0 V 15"
          stroke="#e1a542"
          strokeWidth="1.7"
        />
      ))}
      <circle r="6" fill="#f7bf59" stroke="#b97f2b" />
    </g>
  );
}
function Scene({
  time: t,
  mei,
  exchange,
  flip,
}: {
  time: number;
  mei: boolean;
  exchange: boolean;
  flip: boolean;
}) {
  // Each array stores one coordinate per stage. One strand retains the same
  // parental identity through S, the first split and the second spindle rotation.
  const v = (...nums: number[]) => interp(t, nums);
  const firstDist = v(0, 0, 0, 0, 111, 124, 146, 146, 146, 146, 146, 146);
  const secondDist = v(0, 0, 0, 0, 0, 0, 0, 0, 0, 61, 75, 94);
  const turn = v(0, 0, 0, 0, 0, 0, 0, 90, 90, 90, 90, 90);
  const spindle = v(0, 0, 0.35, 1, 1, 0, 0, 0.35, 1, 1, 0, 0);
  const pole = v(0, 0, 132, 144, 195, 190, 95, 95, 100, 131, 130, 130);
  const scale = v(1.2, 1.2, 1.15, 1.08, 0.95, 1, 1, 1, 1, 0.95, 0.95, 0.95);
  const split = ramp(t - 3),
    split2 = ramp(t - 8);
  const strands = indices.flatMap((pair) =>
    indices.flatMap((h) =>
      sides.map((s) => {
        const side = (2 * h - 1) * (mei && pair === 1 && flip ? -1 : 1);
        const dy = pair === 0 ? -39 : 45;
        const row = [-97, -23, 44, 99][2 * pair + h];
        const x = mei
          ? v(
              side * 49,
              side * 49,
              side * 17,
              side * 20,
              0,
              0,
              0,
              side * 20,
              0,
              0,
              0,
              0,
            ) +
            side * firstDist +
            s * secondDist
          : v(side * 49, side * 49, side * (pair ? 33 : 54), 0, 0, 0, 0) +
            s * firstDist;
        const y = mei
          ? v(
              dy,
              dy,
              dy,
              dy,
              dy,
              dy * 0.72,
              dy * 0.72,
              dy * 0.72,
              dy * 0.72,
              dy * 0.72,
              dy * 0.72,
              dy * 0.72,
            )
          : v(dy, dy, dy + side * 14, row, row * 0.81, dy * 0.72, dy * 0.72);
        const offset = mei ? 0 : v(0, 0, 0, 0, 0, side * 22, side * 22);
        const posX =
          turn === 0
            ? x + offset
            : side * firstDist +
              Math.cos((turn * Math.PI) / 180) * (x - side * firstDist) -
              Math.sin((turn * Math.PI) / 180) * y;
        const posY =
          turn === 0
            ? y
            : Math.sin((turn * Math.PI) / 180) * (x - side * firstDist) +
              Math.cos((turn * Math.PI) / 180) * y;
        return { pair, h, side, s, x: posX, y: posY };
      }),
    ),
  );
  const labels: [number, number, number, number, string][][] = [
    [
      [-49, -39, -201, -89, "Centromeri"],
      [107, 30, 205, 69, "Bërthama"],
    ],
    [
      [-61, -64, -200, -106, "Kromatidet"],
      [163, 48, 207, 87, "Membrana"],
    ],
    mei
      ? [
          [0, -25, -198, -95, exchange ? "Krosingoveri" : "Homologët"],
          [132, 0, 215, 48, "Poli"],
        ]
      : [
          [-54, -53, -198, -90, "Kromozomi"],
          [132, 0, 215, 48, "Poli"],
        ],
    [
      [-144, 0, -225, -61, "Poli"],
      [57, -103, 184, -119, "Mikrotubulat"],
    ],
    [[-111, -(mei ? 39 : 78), -176, -151, mei ? "Homologu" : "Kromozomi"]],
    [[0, -61, 0, -155, "Brazda ndarëse"]],
    [[-146, -77, -146, -153, "Bërthama"]],
    [[146, -95, 146, -151, "Poli"]],
    [[146, 0, 50, -150, "Ekuatori"]],
    [[-116, -61, -43, -151, "Kromozomi"]],
    [[101, 0, 0, -163, "Brazda ndarëse"]],
    [[91, 94, 0, 20, "Bërthama"]],
  ];
  return (
    <svg
      viewBox="-300 -192 600 384"
      className="dv-scene"
      role="img"
      aria-label={
        mei
          ? "Ndarja mejotike e dy çifteve kromozomesh"
          : "Ndarja mitotike e katër kromozomeve"
      }
    >
      <Defs />
      {t < 6 ? (
        <Cell
          w={v(169, 169, 169, 176, 224, 242, 250)}
          r={v(165, 165, 165, 165, 145, 123, 108)}
          pinch={ramp((t - 4) / 2)}
        />
      ) : (
        sides.map((i) => (
          <g key={i} transform={`translate(${i * firstDist},0) rotate(90)`}>
            {t < 11 ? (
              <Cell
                w={v(0, 0, 0, 0, 0, 0, 117, 117, 117, 155, 170, 175)}
                r={v(0, 0, 0, 0, 0, 0, 117, 117, 117, 103, 90, 81)}
                pinch={ramp((t - 9) / 2)}
              />
            ) : (
              sides.map((j) => (
                <g key={j} transform={`translate(${secondDist * j},0)`}>
                  <Cell r={79} />
                </g>
              ))
            )}
          </g>
        ))
      )}
      {t < 3 && <Nucleus r={112} opacity={ramp(2.5 - t)} />}
      {t > 4 &&
        t < 8 &&
        sides.map((i) => (
          <g key={i} transform={`translate(${firstDist * i},0)`}>
            <Nucleus r={76} opacity={Math.min(ramp(t - 4), ramp(7.5 - t))} />
          </g>
        ))}
      {t > 9 &&
        sides.map((i) =>
          sides.map((j) => (
            <g
              key={i + "." + j}
              transform={`translate(${firstDist * i},${secondDist * j})`}
            >
              <Nucleus r={55} opacity={ramp(t - 9)} />
            </g>
          )),
        )}
      {spindle > 0 && (
        <g opacity={spindle}>
          {(t < 6 ? [0] : sides).map((i) => (
            <g
              key={i}
              transform={`translate(${firstDist * i},0) rotate(${i ? 90 : 0})`}
            >
              {sides.map((j) => (
                <Pole key={j} x={pole * j} />
              ))}
              {sides.map((j) => (
                <path
                  key={j}
                  d={`M ${-pole} 0 Q 0 ${(t < 6 ? 244 : 152) * j} ${pole} 0`}
                  fill="none"
                  stroke="#50a3ae"
                  strokeWidth="1.5"
                  opacity=".6"
                />
              ))}
              {(t < 6 ? 3 : 8) === t && (
                <path
                  d={t < 6 ? "M0 -137 V137" : "M0 -83 V83"}
                  stroke="var(--muted)"
                  strokeDasharray="5 5"
                />
              )}
            </g>
          ))}
          {((t > 2.2 && t < 6) || t > 7.2) &&
            strands.map(({ x, y, s, side }, i) => (
              <line
                key={i}
                x1={t < 6 ? (mei ? side : s) * pole : side * firstDist}
                y1={t < 6 ? 0 : s * pole}
                x2={x}
                y2={y}
                stroke="#3a9cac"
                strokeWidth="1.65"
                opacity={t < 6 && mei ? 0.55 : 0.87}
              />
            ))}
        </g>
      )}
      {strands.map(({ pair, h, s, x, y }, i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(${turn + v((h ? 1 : -1) * 17, (h ? 1 : -1) * 17, mei ? 0 : (h ? 1 : -1) * 19, 0, 0, 0, 0, 0, 0, 0, 0, 0)}) scale(${scale * (pair ? 0.72 : 1)})`}
          opacity={s === -1 ? 1 : ramp(t)}
        >
          <Strand
            c={h}
            side={s}
            bend={ramp(t) * (1 - (mei ? split2 : split) * 0.72)}
            join={
              mei && exchange && pair === 0 && s === (h === 0 ? 1 : -1)
                ? ramp(1 - Math.abs(t - 2) * 2)
                : 0
            }
            exchange={
              mei && exchange && pair === 0 && s === (h === 0 ? 1 : -1)
                ? ramp((t - 1.7) / 0.3)
                : 0
            }
          />
        </g>
      ))}
      {labels[Math.round(t)].map(([x, y, a, b, name]) => (
        <g key={name} opacity={ramp(1 - Math.abs(Math.round(t) - t) * 5)}>
          <path
            d={`M${x} ${y} L${a} ${b}`}
            fill="none"
            stroke="var(--muted)"
            strokeWidth="1.25"
          />
          <circle
            cx={x}
            cy={y}
            r="3"
            stroke="var(--panel)"
            fill="var(--muted)"
          />
          <text
            x={a}
            y={b + (b < 0 ? -10 : 22)}
            textAnchor="middle"
            fontSize="16"
            fontWeight="540"
            fill="var(--ink)"
          >
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}
function Legend() {
  return (
    <div className="dv-legend">
      <span>
        <i style={{ background: colors[0] }} />
        Nga nëna
      </span>
      <span>
        <i style={{ background: colors[1] }} />
        Nga babai
      </span>
      <span>
        <i style={{ background: "#ffcf73" }} />
        Centromeri
      </span>
    </div>
  );
}
function Save({ save }: { save: () => void }) {
  return (
    <button className="btn dv-save" onClick={save}>
      <NotebookPen size={16} />
      Shëno në fletore
    </button>
  );
}
function Animate({ record, tab }: Props) {
  const mei = tab === 3;
  const [step, setStep] = useState(0);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [exchange, setExchange] = useState(true);
  const [flip, setFlip] = useState(false);
  const clock = useRef({ t: 0 });
  const motion = useRef<gsap.core.Tween | null>(null);
  const list = stages(mei, exchange);
  const last = list.length - 1;
  const [title, explain, stat] = list[step];
  const goto = (n: number) => {
    if (n === step) motion.current?.progress(1);
    setPlaying(false);
    setStep(n);
  };
  useEffect(() => {
    const obj = clock.current;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const tween = (motion.current = gsap.to(obj, {
      t: step,
      duration: reduced || Math.abs(step - obj.t) > 1.05 ? 0 : 0.85 / speed,
      ease: "power2.inOut",
      onUpdate: () => setTime(obj.t),
    }));
    return () => {
      tween.kill();
    };
  }, [step, speed]);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => {
        if (step === last) setPlaying(false);
        else setStep(step + 1);
      },
      (step === last ? 1000 : 3600) / speed,
    );
    return () => clearTimeout(timer);
  }, [step, speed, last, playing]);
  function play() {
    if (playing) {
      motion.current?.pause();
      setPlaying(false);
      return;
    }
    if (motion.current?.paused() && time !== step) motion.current.resume();
    else if (step === last && !playing) setStep(0);
    else if (!playing && time === step && step < last) setStep(step + 1);
    setPlaying(!playing);
  }
  function save() {
    record(
      `${mei ? "Mejoza" : "Mitoza"} · ${title}. ${stat}. ${explain}` +
        (mei
          ? ` Krosingoveri ${exchange ? "në çiftin e gjatë" : "i çaktivizuar"}. Homologët amësorë ${flip ? "në pole të kundërta" : "në të njëjtin pol"} gjatë anafazës I.`
          : ""),
    );
  }
  return (
    <div className="dv-wrap">
      <div className="box dv-lab">
        <div className="dv-canvas">
          <div className="dv-head">
            <strong>{title}</strong>
            <span>
              {step + 1} / {list.length}
            </span>
          </div>
          <Scene time={time} mei={mei} exchange={exchange} flip={flip} />
          <Legend />
        </div>
        <div className="dv-controls">
          <div className="dv-track">
            {list.map(([name], i) => (
              <button
                key={i}
                aria-label={name}
                title={name}
                aria-current={i === step ? "step" : undefined}
                onClick={() => goto(i)}
                className={i <= step ? "dv-reached" : ""}
              >
                <i />
              </button>
            ))}
          </div>
          <div className="dv-buttons">
            <button
              className="iconbtn"
              title="Nga fillimi"
              aria-label="Nga fillimi"
              onClick={() => goto(0)}
            >
              <RotateCcw size={17} />
            </button>
            <button
              className="btn"
              title="Hapi i mëparshëm"
              aria-label="Hapi i mëparshëm"
              disabled={!step}
              onClick={() => goto(step - 1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="btn primary"
              onClick={play}
              aria-label={playing ? "Ndalo" : "Luaj"}
            >
              {playing ? (
                <Pause size={17} fill="currentColor" />
              ) : (
                <Play size={17} fill="currentColor" />
              )}
              <span>{playing ? "Ndalo" : "Luaj"}</span>
            </button>
            <button
              className="btn"
              title="Hapi tjetër"
              aria-label="Hapi tjetër"
              disabled={step === last}
              onClick={() => goto(step + 1)}
            >
              <ChevronRight size={18} />
            </button>
            <select
              value={speed}
              aria-label="Shpejtësia"
              onChange={(e) => setSpeed(+e.target.value)}
            >
              {[0.5, 1, 1.5, 2].map((n) => (
                <option key={n} value={n}>
                  {String(n).replace(".", ",")}×
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="dv-info">
        <div className="eyebrow">
          Hapi {step + 1} nga {list.length}
        </div>
        <select
          aria-label="Zgjidh fazën"
          value={step}
          onChange={(e) => goto(+e.target.value)}
        >
          {list.map(([name], i) => (
            <option key={i} value={i}>
              {name}
            </option>
          ))}
        </select>
        <p aria-live="polite">{explain}</p>
        <strong className="dv-count">{stat}</strong>
        {mei && (
          <div className="dv-options">
            <h3>Rikombinimi gjenetik</h3>
            <label>
              <input
                type="checkbox"
                checked={exchange}
                onChange={(e) => {
                  setExchange(e.target.checked);
                  if (step < 2) goto(2);
                }}
              />
              Krosingover në çiftin e gjatë
            </label>
            <label>
              <input
                type="checkbox"
                checked={flip}
                onChange={(e) => {
                  setFlip(e.target.checked);
                  if (step < 3) goto(3);
                }}
              />
              Përmbys çiftin e shkurtër në metafazën I
            </label>
            <small>
              Pa krosingover, në një numër të madh mejozash mund të shfaqen 2ⁿ =
              2² = 4 kombinime të homologëve në gamete.
            </small>
          </div>
        )}
        {!mei && (
          <div className="dv-options">
            <h3>Si numërohen?</h3>
            <p>
              Dy kromatide motra të bashkuara në centromer përbëjnë një kromozom
              të dyfishuar. Pasi ndahen, secila numërohet si kromozom i veçantë.
            </p>
          </div>
        )}
        <Save save={save} />
      </div>
      <p className="dv-note">
        <b>Model i thjeshtuar i qelizës shtazore.</b> Për qartësi, kromozomet
        paraqiten të dallueshme edhe gjatë interfazës, kur kromatina është e
        shpërndarë. Kohëzgjatjet nuk janë në shkallë reale. Citokineza mund të
        fillojë para përfundimit të telofazës. 1C është sasia e ADN-së
        bërthamore në një komplet haploid të pareplikuar.
      </p>
    </div>
  );
}
function Ploidy({ record }: Props) {
  const [n, setN] = useState(2);
  const [doubled, setDoubled] = useState(false);
  const copies = doubled ? 2 : 1;
  return (
    <div className="dv-wrap">
      <div className="box dv-canvas dv-compare">
        <div className="dv-figures">
          {[1, 2].map((k) => (
            <figure key={k}>
              <h3>{k === 1 ? "Qeliza haploide" : "Qeliza diploide"}</h3>
              <svg
                viewBox="-128 -128 256 256"
                role="img"
                aria-label={k * n === 1 ? "1 kromozom" : k * n + " kromozome"}
              >
                {k === 1 && <Defs />}
                <Cell r={121} />
                <Nucleus r={100} />
                {Array.from({ length: n }, (_, j) => {
                  const row = n > 3 ? Math.floor(j / 3) : 0;
                  const col = j % 3;
                  const columns = Math.min(n - row * 3, 3);
                  const x = (col - (columns - 1) / 2) * 49;
                  const y = n > 3 ? row * 78 - 39 : 0;
                  return Array.from({ length: k }, (_, h) => (
                    <g
                      key={j + "_" + h}
                      transform={`translate(${x + (k === 2 ? (h === 0 ? -11 : 11) : 0)} ${y}) scale(.68 ${1.15 - 0.112 * j})`}
                    >
                      <Strand c={h} side={-1} bend={doubled ? 1 : 0} />
                      {doubled && <Strand c={h} side={1} />}
                    </g>
                  ));
                })}
              </svg>
              <figcaption>
                <strong>
                  {k === 1 ? "n" : "2n"} = {k * n} · {k * copies}C
                </strong>
                <span>{k * n === 1 ? "1 kromozom" : k * n + " kromozome"}</span>
                <span>
                  {k * n * copies === 1
                    ? "1 molekulë ADN-je"
                    : k * n * copies + " molekula ADN-je"}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <Legend />
      </div>
      <div className="dv-info">
        <h2>Kompletet kromozomike</h2>
        <p>
          Një qelizë haploide ka nga një kromozom të secilit lloj. Një qelizë
          diploide ka dy komplete, zakonisht një nga secili prind.
        </p>
        <label className="dv-range">
          Kromozome për komplet <b>n = {n}</b>
          <input
            type="range"
            min="1"
            max="6"
            value={n}
            onChange={(e) => setN(+e.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={doubled}
            onChange={(e) => setDoubled(e.target.checked)}
          />
          Pas replikimit të ADN-së
        </label>
        <p>
          {doubled
            ? "Replikimi dyfishon sasinë e ADN-së, por nuk ndryshon ploidinë. Çdo kromozom ka dy kromatide motra."
            : "Para replikimit çdo kromozom ka një molekulë ADN-je. Vëzhgo çfarë ndryshon pas fazës S."}
        </p>
        <Save
          save={() =>
            record(
              `Ploidia · ${doubled ? "Pas" : "Para"} replikimit. Qeliza haploide ka n = ${n} kromozome dhe ${copies}C ADN. Qeliza diploide ka 2n = ${n * 2} kromozome dhe ${copies * 2}C ADN.`,
            )
          }
        />
      </div>
      <p className="dv-note">
        <b>Shembull te njeriu.</b> Gametet zakonisht kanë n = 23 kromozome. Pas
        fekondimit, zigota ka 2n = 46. Për thjeshtësi këtu paraqiten deri në
        gjashtë lloje kromozomesh. Qeliza haploide ilustron një kombinim të
        mundshëm me origjinë amësore. 1C tregon sasinë e ADN-së në një komplet
        haploid të pareplikuar.
      </p>
    </div>
  );
}
export default function Division(props: Props) {
  return props.tab === 4 ? (
    <Ploidy {...props} />
  ) : (
    <Animate key={props.tab} {...props} />
  );
}
