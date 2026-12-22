import { useState, useRef } from "react";
import { Art, Defs, animal, plant, info } from "./atlas";
export default function Projection({
  green,
  pick,
  zoom,
}: {
  green: boolean;
  pick: (n: number) => void;
  zoom: number;
}) {
  const [[a, b], turn] = useState([-0.16, 0.12]),
    drag = useRef(0);
  function project(x: number, y: number, z: number) {
    const u = x * Math.cos(a) + z * Math.sin(a),
      v = z * Math.cos(a) - x * Math.sin(a);
    return [
      u,
      y * Math.cos(b) + v * Math.sin(b),
      v * Math.cos(b) - y * Math.sin(b),
    ];
  }
  let objects = (green ? plant : animal)
    .map(([n, x, y, s = 1, t = 0], i) => {
      const [u, v, w] = project(
        x - 400,
        y - 300,
        n === 0 || n === 10 ? 0 : Math.sin(i * 9) * 88,
      );
      return { n, u, v, w, s, t, i };
    })
    .filter(({ n }) => ![4, 8, 11].includes(n))
    .sort((x, y) => x.w - y.w);
  const corners = Array.from({ length: 8 }, (_, i) =>
    project(i & 1 ? 280 : -280, i & 2 ? 206 : -206, i & 4 ? 146 : -146),
  );
  return (
    <svg
      className="cellart"
      viewBox="-400 -315 800 630"
      style={{ touchAction: "none", cursor: "grab" }}
      onPointerDown={(e) => {
        drag.current = 0;
        (e.target as Element).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.buttons) {
          drag.current += Math.abs(e.movementX) + Math.abs(e.movementY);
          turn([a + e.movementX * 0.012, b + e.movementY * 0.012]);
        }
      }}
      onKeyDown={(e) => {
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          turn([
            a +
              Number(e.key === "ArrowRight") * 0.16 -
              Number(e.key === "ArrowLeft") * 0.16,
            b +
              Number(e.key === "ArrowDown") * 0.16 -
              Number(e.key === "ArrowUp") * 0.16,
          ]);
        }
      }}
      tabIndex={0}
      aria-label="Projeksioni i qelizës. Rrotullo me shigjeta."
    >
      <Defs id="p" />
      <g transform={"scale(" + zoom * (green ? 0.8 : 1) + ")"}>
        {green ? (
          [
            [0, 1, 3, 2],
            [4, 5, 7, 6],
            [0, 2, 6, 4],
            [1, 3, 7, 5],
            [0, 1, 5, 4],
            [2, 3, 7, 6],
          ].map((face, i) => (
            <polygon
              key={i}
              onClick={() => pick(11)}
              points={face
                .map((j) => corners[j].slice(0, 2).join(","))
                .join(" ")}
              fill="#5cdccd"
              fillOpacity=".1"
              stroke="#85bf68"
              strokeLinejoin="round"
              strokeWidth="6"
            />
          ))
        ) : (
          <circle
            r="245"
            fill="url(#p8)"
            fillOpacity=".62"
            stroke="#59bcd5"
            strokeWidth="6"
            onClick={() => pick(4)}
          />
        )}
        {Array.from({ length: 120 }, (_, i) => {
          const [x, y, z] = project(
            205 * Math.cos(i) * Math.sin(i * 87),
            205 * Math.sin(i) * Math.sin(i * 87),
            205 * Math.cos(i * 87),
          );
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={3 + z / 100}
              fill="url(#p4)"
              opacity=".65"
            />
          );
        })}
        {objects.map(({ n, u, v, w, s, t, i }) => (
          <g
            key={i}
            transform={`translate(${u} ${v}) scale(${s * (1 + w / 900)}) rotate(${t + 18 * Math.sin(a)})`}
            opacity={n === 10 ? 0.62 : Math.min(1, 0.94 + w / 580)}
            onClick={() => {
              if (drag.current < 5) pick(n);
            }}
            style={{ cursor: "pointer" }}
          >
            <title>{info[n][0]}</title>
            <Art n={n} id="p" />
          </g>
        ))}
      </g>
    </svg>
  );
}
