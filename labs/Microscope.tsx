"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  BookPlus,
  Focus,
  Move,
  Ruler,
  RotateCcw,
  ScanLine,
  Sun,
  Tags,
  ZoomIn,
} from "lucide-react";
import { slides, prepare, type Point, type Mark } from "./microSlide";
import "./microscope.css";

type Props = { tab: number; record: (observation: string) => void };
const origin = { x: 0, y: 0 };
const diameter = (obj: number, crop: number) => 18000 / (obj * crop);
const focusTarget = [50, 46, 54, 48, 52];
const dec = (n: number) =>
  n.toLocaleString("sq-AL", { maximumFractionDigits: 1 });
const clamp = (n: number) => Math.max(-4800, Math.min(4800, n));
function SlideSelector({
  id,
  choose,
  title,
}: {
  id: number;
  choose: (id: number) => void;
  title: string;
}) {
  return (
    <label className="mic-select">
      {title}
      <select value={id} onChange={(e) => choose(+e.target.value)}>
        {slides.map((s, i) => (
          <option value={i} key={s.name}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}
type Rule = { a: Point; b: Point };
const lengthOf = (rule: Rule, diam: number) =>
  (Math.hypot(rule.a.x - rule.b.x, rule.a.y - rule.b.y) * diam) / 100;
function inLens(x: number, y: number) {
  const ratio = Math.max(1, Math.hypot(x - 50, y - 50) / 49.8);
  return { x: 50 + (x - 50) / ratio, y: 50 + (y - 50) / ratio };
}
function pointer(e: React.PointerEvent<HTMLDivElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  return inLens(
    (100 * (e.clientX - box.left)) / box.width,
    (100 * (e.clientY - box.top)) / box.height,
  );
}
function View({
  id,
  objective,
  crop,
  illum = 100,
  focus = focusTarget[id],
  labels = false,
  pos = origin,
  move,
  rule,
  setRule,
}: {
  rule?: Rule | null;
  setRule?: (r: Rule | null) => void;
  id: number;
  objective: number;
  crop: number;
  illum?: number;
  focus?: number;
  labels?: boolean;
  pos?: Point;
  move?: (p: Point) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ pos: Point; start: Point } | null>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const diam = diameter(objective, crop);
  const scale = [500, 200, 100, 50, 20, 10, 5, 2].find(
    (v) => v <= diam * 0.25,
  )!;
  const blur = Math.min(
    14,
    Math.abs(focus - focusTarget[id]) *
      (0.13 + objective * 0.0025) *
      Math.sqrt(crop),
  );
  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      if (canvas.current) setMarks(prepare(canvas.current, id, diam, pos));
    });
    return () => cancelAnimationFrame(handle);
  }, [id, diam, pos]);
  return (
    <section className="mic-stage" aria-label={slides[id].name}>
      <div className="mic-top">
        <span>{objective * 10}×</span>
        {setRule && (
          <button
            className="mic-measure"
            aria-pressed={!!rule}
            onClick={() =>
              setRule(
                rule ? null : { a: { x: 50, y: 50 }, b: { x: 50, y: 50 } },
              )
            }
          >
            <Ruler size={15} />
            Matja
          </button>
        )}
        <span>Ø {dec(diam)} µm</span>
      </div>
      <div
        className={
          "mic-rim" +
          (move ? " mic-draggable" : "") +
          (rule ? " mic-measuring" : "")
        }
        tabIndex={move ? 0 : undefined}
        aria-label={
          rule
            ? "Lëviz skajin fundor me shigjeta ose skajin fillestar me tastin Shift dhe shigjetat"
            : move
              ? "Zhvendos preparatin me tërheqje ose me shigjetat e tastierës"
              : undefined
        }
        onKeyDown={(e) => {
          if (!move) return;
          const d = diam * 0.08;
          const delta: Record<string, number[]> = {
            ArrowLeft: [d, 0],
            ArrowRight: [-d, 0],
            ArrowUp: [0, d],
            ArrowDown: [0, -d],
          };
          if (delta[e.key]) {
            e.preventDefault();
            if (rule && setRule) {
              const key = e.shiftKey ? "a" : "b";
              setRule({
                ...rule,
                [key]: inLens(
                  rule[key].x - (delta[e.key][0] * 0.5) / d,
                  rule[key].y - (delta[e.key][1] * 0.5) / d,
                ),
              });
              return;
            }
            move({
              x: clamp(pos.x + delta[e.key][0]),
              y: clamp(pos.y + delta[e.key][1]),
            });
          }
        }}
        onPointerDown={(e) => {
          if (!move) return;
          if (rule && setRule) setRule({ a: pointer(e), b: pointer(e) });
          drag.current = { pos, start: { x: e.clientX, y: e.clientY } };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!move || !drag.current) return;
          if (rule && setRule) {
            setRule({ ...rule, b: pointer(e) });
            return;
          }
          const { start, pos: p } = drag.current,
            d = diam / e.currentTarget.clientWidth;
          move({
            x: clamp(p.x - (e.clientX - start.x) * d),
            y: clamp(p.y - (e.clientY - start.y) * d),
          });
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div className="mic-film">
          <canvas
            width={920}
            height={920}
            ref={canvas}
            aria-label={"Pamje e simuluar e preparatit " + slides[id].name}
            style={{
              filter: "brightness(" + illum + "%) blur(" + blur + "px)",
            }}
          />
          <div className="mic-optics" />
        </div>
        {rule && (
          <div className="mic-pointer">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <line
                x1={rule.a.x}
                y1={rule.a.y}
                x2={rule.b.x}
                y2={rule.b.y}
                stroke="#163878"
                strokeWidth=".65"
              />
              {[rule.a, rule.b].map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r="1.05"
                  fill="#1a58dc"
                  stroke="#fff"
                  strokeWidth=".4"
                />
              ))}
            </svg>
          </div>
        )}
        {!rule &&
          labels &&
          blur < 3 &&
          marks.map(({ x, y, name }, i) => (
            <div className="mic-pointer" key={name}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path
                  d={
                    "M " +
                    x +
                    " " +
                    y +
                    " L " +
                    (i ? "74 78 H 85" : "26 22 H 15")
                  }
                  fill="none"
                  stroke="#15253c"
                  strokeWidth=".46"
                />
                <circle
                  cx={x}
                  cy={y}
                  r={1.1}
                  fill="#255ed6"
                  stroke="#fff"
                  strokeWidth=".38"
                />
              </svg>
              <span className={i ? "mic-label-b" : "mic-label-a"}>{name}</span>
            </div>
          ))}
      </div>
      <div className="mic-bottom">
        <div>
          <span style={{ width: (scale / diam) * 100 + "%" }} />
          {scale} µm
        </div>
        {move && (
          <small>
            {rule ? (
              <>
                <Ruler size={14} />
                Tërhiq për të matur · {dec(lengthOf(rule, diam))} µm
              </>
            ) : blur >= 3 ? (
              <>
                <Focus size={14} /> Rregullo fokusin
              </>
            ) : labels && !marks.length ? (
              <>
                <ZoomIn size={14} /> Ndrysho fushën
              </>
            ) : (
              <>
                <Move size={14} /> Tërhiq preparatin
              </>
            )}
          </small>
        )}
      </div>
    </section>
  );
}
function Compare({
  record,
  current,
}: {
  record: Props["record"];
  current: number;
}) {
  const [a, setA] = useState(current),
    [b, setB] = useState(current === 1 ? 0 : 1);
  const [common, setCommon] = useState(true);
  const obj = common ? Math.max(slides[a].objective, slides[b].objective) : 0;
  const cell = (index: number, set: (v: number) => void, name: string) => (
    <div className="mic-comp-cell">
      <SlideSelector id={index} choose={set} title={"Preparati " + name} />
      <View
        id={index}
        objective={obj || slides[index].objective}
        crop={common ? 1 : slides[index].crop}
      />
    </div>
  );
  const rows = [
    ["Lloji", "kind"],
    ["Forma", "form"],
    ["Përmasat", "size"],
    ["Bërthama", "nucleus"],
    ["Muri qelizor", "wall"],
  ] as const;
  return (
    <div className="mic-compare box">
      <div className="mic-row">
        <label>
          <input
            type="checkbox"
            checked={common}
            onChange={() => setCommon(!common)}
          />{" "}
          E njëjta shkallë
        </label>
        <button
          className="btn"
          onClick={() => {
            setA(b);
            setB(a);
          }}
        >
          <ArrowLeftRight size={16} />
          Ndërro vendet
        </button>
      </div>
      <div className="mic-comp">
        {cell(
          a,
          (v) => {
            if (v === b) setB(a);
            setA(v);
          },
          "A",
        )}
        {cell(
          b,
          (v) => {
            if (v === a) setA(b);
            setB(v);
          },
          "B",
        )}
      </div>
      <p>
        {common
          ? "Të dyja fushat tregojnë të njëjtin diametër real."
          : "Çdo preparat ka zmadhimin e vet. Përdor shiritat e shkallës për të krahasuar madhësitë."}
      </p>
      <div className="mic-table">
        {rows.map(([name, key]) => (
          <div key={key}>
            <strong>{name}</strong>
            <span>{slides[a][key]}</span>
            <span>{slides[b][key]}</span>
          </div>
        ))}
      </div>
      <button
        className="btn primary"
        onClick={() =>
          record(
            "Krahasimi në mikroskop • " +
              [a, b]
                .map(
                  (i) =>
                    slides[i].name +
                    " (" +
                    slides[i].size +
                    ") — " +
                    slides[i].form +
                    ". Muri qelizor — " +
                    slides[i].wall +
                    ".",
                )
                .join(" "),
          )
        }
      >
        <BookPlus size={16} />
        Ruaj krahasimin
      </button>
    </div>
  );
}
export default function Microscope({ tab, record }: Props) {
  const [id, setId] = useState(0);
  const [objective, setObjective] = useState(40),
    [crop, setCrop] = useState(1);
  const [illum, setIllum] = useState(100),
    [focus, setFocus] = useState(focusTarget[0]);
  const [labels, setLabels] = useState(true);
  const [pos, setPos] = useState(origin);
  const [rule, setRule] = useState<Rule | null>(null);
  function choose(i: number) {
    setRule(null);
    setId(i);
    setObjective(slides[i].objective);
    setCrop(slides[i].crop);
    setIllum(100);
    setFocus(focusTarget[i]);
    setPos(origin);
    setLabels(true);
  }
  const spec = slides[id],
    diam = diameter(objective, crop);
  if (tab === 1) return <Compare current={id} record={record} />;
  const options = (
    items: number[],
    value: number,
    onClick: (v: number) => void,
  ) => (
    <div
      className="mic-seg"
      role="group"
      aria-label={items[0] === 1 ? "Zmadhimi digjital" : "Objektivi"}
    >
      {items.map((v) => (
        <button key={v} aria-pressed={value === v} onClick={() => onClick(v)}>
          {v}×
        </button>
      ))}
    </div>
  );
  return (
    <div className="microscope">
      <div className="mic-layout">
        <View
          {...{ id, objective, crop, illum, focus, labels, pos, rule, setRule }}
          move={setPos}
        />
        <div className="mic-controls box">
          <div className="mic-row">
            <h2>Kontrollet</h2>
            <button
              className="mic-reset"
              title="Rivendos parametrat"
              aria-label="Rivendos parametrat"
              onClick={() => choose(id)}
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <SlideSelector id={id} choose={choose} title="Preparati" />
          <div>
            <div className="mic-row">
              <strong>Objektivi</strong>
              <small>Okulari 10×</small>
            </div>
            {options([10, 40, 100], objective, (v) => {
              setRule(null);
              setObjective(v);
            })}
          </div>
          <div>
            <div className="mic-row">
              <strong>Zmadhimi digjital</strong>
              <ZoomIn size={16} />
            </div>
            {options([1, 2, 4], crop, (v) => {
              setRule(null);
              setCrop(v);
            })}
          </div>
          <label>
            <span className="mic-row">
              <strong>
                <Focus size={16} />
                Fokusi
              </strong>
              <output>{focus}</output>
            </span>
            <input
              aria-label="Fokusi"
              type="range"
              min="0"
              max="100"
              value={focus}
              onChange={(e) => setFocus(+e.target.value)}
            />
          </label>
          <label>
            <span className="mic-row">
              <strong>
                <Sun size={16} />
                Ndriçimi
              </strong>
              <output>{illum}%</output>
            </span>
            <input
              aria-label="Ndriçimi"
              type="range"
              min="10"
              max="150"
              value={illum}
              onChange={(e) => setIllum(+e.target.value)}
            />
          </label>
          <div className="mic-row">
            <button
              className="btn"
              aria-pressed={labels && !rule}
              onClick={() => {
                setRule(null);
                setLabels(rule ? true : !labels);
              }}
            >
              <Tags size={15} />
              Etiketat
            </button>
            <button
              className="btn"
              onClick={() => {
                setRule(null);
                setPos(origin);
              }}
            >
              <ScanLine size={15} />
              Në qendër
            </button>
          </div>
          <button
            className="btn primary"
            onClick={() =>
              record(
                "Mikroskopi • " +
                  spec.name +
                  " — " +
                  objective * 10 +
                  "× optik, " +
                  crop +
                  "× digjital, Ø " +
                  dec(diam) +
                  " µm. Fokusi " +
                  focus +
                  ", ndriçimi " +
                  illum +
                  "%. " +
                  spec.form +
                  ", " +
                  spec.size +
                  "." +
                  (rule && lengthOf(rule, diam) > 0.05
                    ? " Matja me vizore ≈ " + dec(lengthOf(rule, diam)) + " µm."
                    : ""),
              )
            }
          >
            <BookPlus size={17} />
            Ruaj vëzhgimin
          </button>
        </div>
      </div>
      <div className="mic-guide box">
        <div>
          <h3>{spec.name}</h3>
          <p>{spec.note}</p>
        </div>
        <div>
          <h3>Si lexohet shkalla?</h3>
          <p>
            {objective} × 10 = {objective * 10}× optik
            {objective === 100 ? " me imersion në vaj" : ""}. Diametri i pamjes
            është 18 000 µm ÷ ({objective} × {crop}) = {dec(diam)} µm. Zmadhimi
            digjital e zgjeron një pjesë të pamjes pa e rritur aftësinë ndarëse.
          </p>
          <p>
            Për të matur një qelizë, zgjidh «Matja» dhe tërhiq vijën nga njëri
            skaj i qelizës te tjetri.
          </p>
        </div>
      </div>
      <p className="mic-info">
        Model i mikroskopit optik me fushë të ndritshme dhe numër fushe 18 mm.
        Pamjet janë ilustrime të simuluara në shkallë. Ngjyrat, dendësia dhe
        fokusi janë të thjeshtuara.
      </p>
    </div>
  );
}
