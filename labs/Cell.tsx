import Projection from "./Projection";
import { useState } from "react";
import {
  Box,
  Tags,
  Plus,
  Minus,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Lightbulb,
  Scan,
  Expand,
  Shrink,
} from "lucide-react";
import { Art, Atlas, info, Defs } from "./atlas";
import dynamic from "next/dynamic";
import "./cell.css";
const Space = dynamic(() => import("./Space"), { ssr: false });
const pins = [
  [
    [0, 363, 238, 115, 152],
    [1, 543, 158, 672, 110],
    [2, 537, 335, 655, 374],
    [3, 324, 346, 124, 403],
    [4, 404, 534, 635, 522],
    [5, 237, 255, 107, 271],
    [6, 324, 439, 162, 503],
    [7, 383, 410, 616, 453],
  ],
  [
    [0, 257, 246, 104, 200],
    [1, 469, 126, 580, 57],
    [9, 647, 232, 675, 154],
    [10, 452, 314, 616, 335],
    [11, 200, 527, 117, 560],
    [3, 236, 328, 113, 390],
    [2, 552, 462, 644, 536],
  ],
];
export default function Cell({
  tab,
  record,
}: {
  tab: number;
  record: (s: string) => void;
}) {
  const [n, set] = useState(0),
    [zoom, Z] = useState(1),
    [labels, L] = useState(true),
    [space, S] = useState(false),
    [big, B] = useState(false),
    [msg, M] = useState(""),
    [reset, R] = useState(0),
    [pan, P] = useState([0, 0]);
  let list = tab
      ? [0, 1, 2, 3, 4, 6, 8, 9, 10, 11, 12]
      : [0, 1, 2, 3, 4, 5, 6, 7, 8, 12],
    k = list.indexOf(n),
    [title, fn, structure, fact] = info[n];
  const home = () => {
    Z(1);
    P([0, 0]);
    R(reset + 1);
  };
  return (
    <div className={"cellview " + (big ? "bigcell" : "")}>
      <div className="cellscene box">
        <div className="ends cellheads">
          <div className="rowx cellseg">
            {[<Scan key="2" size={16} />, <Box key="3" size={16} />].map(
              (icon, i) => (
                <button
                  key={i}
                  aria-pressed={space === !!i}
                  onClick={() => {
                    M(
                      i &&
                        !document.createElement("canvas").getContext("webgl2")
                        ? "Projeksion · Tërhiq për të rrotulluar"
                        : "",
                    );
                    S(!!i);
                    home();
                  }}
                >
                  {icon}
                  {i + 2}D
                </button>
              ),
            )}
          </div>
          <div className="rowx">
            {!space && (
              <button
                className="btn"
                onClick={() => L(!labels)}
                aria-pressed={labels}
              >
                <Tags size={16} />
                Etiketat
                <span className={"switch " + (labels ? "on" : "")} />
              </button>
            )}
            <button
              className="btn"
              aria-label={big ? "Zvogëlo pamjen" : "Zgjero pamjen"}
              onClick={() => B(!big)}
            >
              {big ? <Shrink size={17} /> : <Expand size={17} />}
            </button>
          </div>
        </div>
        {space ? (
          msg ? (
            <Projection key={reset} pick={set} zoom={zoom} green={!!tab} />
          ) : (
            <Space key={reset} pick={set} zoom={zoom} green={!!tab} />
          )
        ) : (
          <div
            className="viewport"
            onPointerDown={(e) => {
              if (zoom > 1 && e.target === e.currentTarget)
                e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.buttons && zoom > 1)
                P(
                  pan.map((v, i) =>
                    Math.min(
                      230,
                      Math.max(-230, v + (i ? e.movementY : e.movementX)),
                    ),
                  ),
                );
            }}
          >
            <div
              className="slide"
              style={{
                transform:
                  "translate(" +
                  pan[0] +
                  "px," +
                  pan[1] +
                  "px) scale(" +
                  zoom +
                  ")",
              }}
            >
              <Atlas green={!!tab} pick={set} selected={n} />
              {labels &&
                pins[tab].map(([j, x, y, u, v]) => (
                  <div key={j}>
                    <svg className="callout" viewBox="0 0 800 600">
                      <path
                        d={`M${x} ${y} L${x + (u < x ? -1 : 1) * Math.abs(v - y) * 0.7} ${v} H${u}`}
                        fill="none"
                        stroke={j === n ? "#215ee7" : "#587697"}
                        strokeWidth="1.5"
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r="5"
                        fill={j === n ? "#215ee7" : "#334966"}
                        stroke="white"
                        strokeWidth="2"
                      />
                    </svg>
                    <button
                      className={"pin " + (n === j ? "active" : "")}
                      style={{ left: u / 8 + "%", top: v / 6 + "%" }}
                      onClick={() => set(j)}
                    >
                      {info[j][0]}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}
        <div className="scenefoot">
          <span>
            {msg ||
              (space
                ? "Tërhiq për të rrotulluar"
                : zoom > 1
                  ? "Tërhiq për të lëvizur"
                  : "Model skematik · Jo në shkallë")}
          </span>
          <div className="rowx cellseg">
            <button
              disabled={zoom <= 0.6}
              aria-label="Largo"
              onClick={() => {
                Z(+(zoom - 0.2).toFixed(1));
                if (zoom <= 1.2) P([0, 0]);
              }}
            >
              <Minus size={16} />
            </button>
            {Math.round(zoom * 100)}%
            <button
              disabled={zoom >= 2}
              aria-label="Afro"
              onClick={() => Z(+(zoom + 0.2).toFixed(1))}
            >
              <Plus size={16} />
            </button>
            <button title="Rivendos pamjen" onClick={home}>
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>
      <section className="box cellinfo">
        <div className="ends">
          <span className="eyebrow">Strukturat</span>
          <div className="rowx">
            <button
              aria-label="E mëparshmja"
              className="iconbtn"
              onClick={() => set(list[(k + list.length - 1) % list.length])}
            >
              <ChevronLeft size={17} />
            </button>
            {k + 1} / {list.length}
            <button
              aria-label="Tjetra"
              className="iconbtn"
              onClick={() => set(list[(k + 1) % list.length])}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
        <div key={n} className="detail">
          <svg viewBox="-117 -117 234 234" width="104">
            <Defs id="b" />
            <g
              filter="url(#bs)"
              transform={
                n === 1
                  ? "rotate(-25) scale(1.6)"
                  : n === 5 || n === 6
                    ? "scale(2.4)"
                    : ""
              }
            >
              <Art id="b" n={n} />
            </g>
          </svg>
          <h2>{title}</h2>
          <h3>Funksioni</h3>
          <p>{fn}</p>
          <h3>Ndërtimi</h3>
          <p>{structure}</p>
          <div className="cellfact">
            <Lightbulb size={17} />
            {fact}
          </div>
        </div>
        <button
          className="btn"
          onClick={() => record(title + " · " + fn + " " + structure)}
        >
          <BookOpen size={16} />
          Shto në fletore
        </button>
      </section>
    </div>
  );
}
