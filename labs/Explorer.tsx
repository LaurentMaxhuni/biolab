"use client";
import dynamic from "next/dynamic";
const Organs = dynamic(() => import("./Organs"), { ssr: false });
import { useState } from "react";
import { groups } from "./topics";
import { NotebookPen, RotateCcw } from "lucide-react";
import "./explorer.css";
const fmt = (n: number) => Number(n.toFixed(3)).toString().replace(".", ",");
export default function Explorer({
  tab,
  record,
}: {
  tab: number;
  record: (s: string) => void;
}) {
  const [name, a, b, title, unit, f, body, extra] = groups[1][tab];
  const [x, X] = useState(a[3]),
    [y, Y] = useState(b[3]);
  const result = f(x, y);
  return (
    <div className="explore">
      <section>
        <Organs {...{ tab, x, y, result }} />
      </section>
      <section>
        <small className="eyebrow">{title}</small>
        <h2 aria-live="polite">
          {fmt(result)} <span>{unit}</span>
        </h2>
        {[a, b].map(([label, min, max, , u], i) => (
          <label key={label}>
            {label}{" "}
            <b>
              {fmt(i ? y : x)} {u}
            </b>
            <input
              type="range"
              min={min}
              max={max}
              step={name === "Veshkat" && !i ? 0.1 : 1}
              value={i ? y : x}
              onChange={(e) => (i ? Y : X)(+e.target.value)}
            />
          </label>
        ))}
        <div className="flex flex-wrap gap-2">
          <button
            className="btn"
            onClick={() =>
              record(
                [
                  name,
                  a[0] + " " + fmt(x) + " " + a[4],
                  b[0] + " " + fmt(y) + " " + b[4],
                  title + " " + fmt(result) + " " + unit,
                ].join(" · "),
              )
            }
          >
            <NotebookPen size={16} />
            Ruaj vëzhgimin
          </button>
          <button
            className="btn"
            onClick={() => {
              X(a[3]);
              Y(b[3]);
            }}
          >
            <RotateCcw size={16} />
            Rivendos
          </button>
        </div>
        <p>{body}</p>
        <details>
          <summary>Niveli i avancuar</summary>
          <p>{extra}</p>
        </details>
      </section>
    </div>
  );
}
