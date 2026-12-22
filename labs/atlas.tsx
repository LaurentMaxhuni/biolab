import React from "react";
export const info = [
  [
    "Bërthama",
    "Ruan ADN-në dhe drejton veprimtarinë e qelizës përmes shprehjes së gjeneve.",
    "Mbështjellësi me dy membrana ka pore që rregullojnë shkëmbimin e molekulave. Brenda tij ndodhen kromatina dhe bërthamëza.",
    "Në bërthamëz formohen nënnjësitë e ribozomeve.",
  ],
  [
    "Mitokondria",
    "Prodhon shumicën e ATP-së gjatë frymëmarrjes aerobe.",
    "Dy membrana rrethojnë matricën. Palosjet e membranës së brendshme, kristat, rrisin sipërfaqen për prodhimin e ATP-së.",
    "Mitokondritë kanë edhe ADN-në e tyre.",
  ],
  [
    "Aparati i Golxhit",
    "Modifikon, klasifikon dhe paketon proteina e lipide.",
    "Përbëhet nga cisterna të sheshta të vendosura njëra mbi tjetrën. Faqja cis merr vezikula dhe faqja trans dërgon ngarkesat.",
    "Vezikulat mund të bashkohen me membranën qelizore.",
  ],
  [
    "Retikulumi i ashpër",
    "Ribozomet e lidhura me të sintetizojnë proteina për sekretim, membrana dhe organele të caktuara.",
    "Rrjet cisternash i lidhur me membranën e jashtme të bërthamës. Në lumen fillojnë palosja dhe modifikimi i shumë proteinave.",
    "Pamja e ashpër vjen nga ribozomet në anën citoplazmatike.",
  ],
  [
    "Membrana qelizore",
    "Kontrollon në mënyrë përzgjedhëse kalimin e substancave.",
    "Një shtresë e dyfishtë fosfolipidike me proteina që mund të shërbejnë si kanale, transportues dhe receptorë.",
    "Oksigjeni mund ta përshkojë me difuzion të thjeshtë.",
  ],
  [
    "Lizozomi",
    "Zbërthen makromolekulat dhe riciklon pjesë të dëmtuara të qelizës.",
    "Vezikulë me një membranë dhe enzima hidrolitike që veprojnë në mjedis acid.",
    "Pompat e protoneve ruajnë aciditetin e brendshëm.",
  ],
  [
    "Ribozomet",
    "Lexojnë ARNm-në dhe lidhin aminoacidet sipas rendit të kodoneve.",
    "Dy nënnjësi të përbëra nga ARN ribozomale dhe proteina, pa membranë rrethuese.",
    "Gjenden të lira në citosol ose të lidhura me retikulumin.",
  ],
  [
    "Centrozomi",
    "Organizon mikrotubulat dhe ndihmon në formimin e boshtit të ndarjes.",
    "Në shumë qeliza shtazore përmban dy centriola të vendosura afërsisht pingul dhe material përreth.",
    "Shumica e bimëve të larta e organizojnë boshtin pa centriola.",
  ],
  [
    "Citoplazma",
    "Është mjedisi ku zhvillohen shumë reaksione metabolike.",
    "Përfshin citosolin, organelet dhe përfshirjet qelizore jashtë bërthamës.",
    "Glikoliza zhvillohet në citosol.",
  ],
  [
    "Kloroplasti",
    "Përdor energjinë e dritës për të prodhuar përbërje organike përmes fotosintezës.",
    "Dy membrana rrethojnë stromën. Tilakoidet përmbajnë klorofil dhe shpesh grupohen në grana.",
    "Oksigjeni i çliruar në fotosintezë vjen nga uji.",
  ],
  [
    "Vakuola qendrore",
    "Ruan ujë dhe lëndë të tretura. Ndihmon në ruajtjen e presionit të turgorit.",
    "Membrana e saj quhet tonoplast. Vakuola mund të zërë shumicën e vëllimit të qelizës së pjekur.",
    "Humbja e ujit ul turgorin dhe mund të shkaktojë vyshkje.",
  ],
  [
    "Muri qelizor",
    "I jep qelizës mbështetje mekanike dhe kufizon zgjerimin e tepërt.",
    "Shtresë jashtë membranës, e pasur me mikrofibrile celuloze.",
    "Plazmodezmat lidhin citoplazmat e qelizave bimore fqinje.",
  ],
  [
    "Retikulumi i lëmuar",
    "Merr pjesë në sintezën e lipideve dhe në ruajtjen e joneve të kalciumit.",
    "Rrjet tubash membranorë pa ribozome të lidhura.",
    "Në qelizat e mëlçisë merr pjesë në detoksifikim.",
  ],
];
export const palettes = [
  ["#e5caff", "#9d70e1", "#5437a1"],
  ["#ffdf93", "#ff9255", "#c04627"],
  ["#fff09f", "#f6be48", "#cb6c12"],
  ["#97efff", "#3fafd9", "#1968ad"],
  ["#befbff", "#61c9de", "#267aaf"],
  ["#dcfcc3", "#7ace76", "#187f72"],
  ["#a2beff", "#4563be", "#223f83"],
  ["#fff0ae", "#efad3a", "#9d4b19"],
  ["#ecfeff", "#b8edf6", "#64bfdc"],
  ["#deff88", "#7dcc58", "#287d49"],
  ["#e7ffff", "#94e2eb", "#47b9d7"],
  ["#c2ed87", "#83c363", "#46864b"],
  ["#a4ffed", "#3ed4bb", "#168c99"],
];
const times = (n: number, f: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => (
    <React.Fragment key={i}>{f(i)}</React.Fragment>
  ));
const r = (i: number) =>
  Math.round((Math.abs(Math.sin(i * 102.9 + 33) * 856.42) % 1) * 1e6) / 1e6;
export function Defs({ id }: { id: string }) {
  return (
    <defs>
      {palettes.map(([a, b, c], i) => (
        <radialGradient key={i} id={id + i} cx=".35" cy=".26" r=".8">
          <stop stopColor={a} />
          <stop offset=".68" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </radialGradient>
      ))}
      <filter id={id + "s"} x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow
          dx="1"
          dy="5"
          stdDeviation="4"
          floodColor="#284576"
          floodOpacity=".23"
        />
      </filter>
    </defs>
  );
}
export function Art({ n, id }: { n: number; id: string }) {
  const g = "url(#" + id + n + ")",
    [a, b, c] = palettes[n];
  if (n === 0)
    return (
      <>
        <circle r="81" fill={g} stroke={c} strokeWidth="3" />
        <circle r="76" fill="none" stroke={a} strokeWidth="3" />
        {times(75, (i) => (
          <path
            d={`M${(r(i) - 0.5) * 95} ${(r(i + 9) - 0.5) * 88}q-18 -14 -7 6t18 0t-6 -20`}
            stroke={i % 2 ? c : a}
            opacity=".33"
            fill="none"
            strokeWidth="1.8"
          />
        ))}
        {times(23, (i) => (
          <ellipse
            transform={`rotate(${i * 137}) translate(0 ${i % 3 === 0 ? 42 : 68})`}
            rx="5"
            ry="3.4"
            fill={c}
            stroke={a}
            strokeWidth="1.7"
          />
        ))}
        <circle r="29" cx="3" cy="5" fill={c} opacity=".4" />
        <circle r="26" cx="3" cy="2" fill={g} stroke={c} />
        <circle r="24" cx="3" cy="2" fill="#50108f" opacity=".46" />
        <ellipse cx="-7" cy="-9" rx="9" ry="5" fill="white" opacity=".23" />
      </>
    );
  if (n === 1)
    return (
      <>
        <path
          d="M-57 4C-53 -27 8 -31 38 -17C76 1 49 40 21 24Q-6 9 -31 25Q-59 34 -57 4Z"
          stroke={c}
          strokeWidth="2"
          fill={g}
        />
        <path
          d="M-49 6C-43 -17 5 -27 35 -11C60 4 43 29 23 17Q0 4 -30 18Q-54 26 -49 6Z"
          fill="#d75331"
          stroke={a}
          strokeWidth="2"
        />
        {times(7, (i) => (
          <path
            transform={`translate(${i * 12 - 38} ${i % 2 === 0 ? 10 : -12}) scale(1 ${i % 2 === 0 ? 1 : -1}) rotate(${(i - 3) * -5})`}
            d="M0 0 Q-7 -18 0 -17T5 -5"
            stroke="#ffc479"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </>
    );
  if (n === 2 || n === 3 || n === 12)
    return (
      <>
        {times(n === 2 ? 6 : 5, (i) => (
          <g
            transform={`translate(0 ${i * 13 - 28}) scale(${1 - Math.abs(i - 2) * 0.07} 1)`}
          >
            <path
              d={
                n === 2
                  ? "M-66 -11 C-69 14 -26 -12 35 8 Q80 24 62 -4 C40 10 -20 -25 -53 -14Z"
                  : "M-88 -20 Q-90 2 -56 0 Q10 26 66 -4 Q104 -12 86 -26 Q15 15 -64 -17Z"
              }
              fill={g}
              stroke={c}
              strokeWidth="1.5"
            />
            {n === 3 &&
              times(15, (j) => (
                <circle
                  cx={j * 11 - 78}
                  cy={4 - (j - 7) ** 2 * 0.35 + r(i * 15 + j) * 6}
                  r="2.6"
                  fill="#305294"
                />
              ))}
            {n === 2 && (
              <circle
                cx={i % 2 ? 77 : -78}
                cy={r(i) * 15 - 7}
                r={4 + r(i + 7) * 6}
                fill={g}
              />
            )}
          </g>
        ))}
      </>
    );
  if (n === 7)
    return (
      <>
        {[0, 1].map((i) => (
          <g
            key={i}
            transform={
              i
                ? "translate(14 8) rotate(-60)"
                : "translate(-20 -10) rotate(30)"
            }
          >
            {times(6, (j) => (
              <rect
                x={j * 5 - 15}
                y="-26"
                width="6"
                height="52"
                rx="3"
                fill={g}
                stroke={c}
              />
            ))}
            <ellipse
              cy="-24"
              rx="14"
              ry="6"
              fill={c}
              stroke={a}
              strokeWidth="3"
            />
          </g>
        ))}
      </>
    );
  if (n === 9)
    return (
      <>
        <ellipse rx="59" ry="32" fill={g} stroke={c} strokeWidth="3" />
        {times(4, (j) => (
          <g transform={`translate(${j * 24 - 36} 0)`}>
            {times(6, (k) => (
              <ellipse
                cy={k * 5 - 12}
                rx="11"
                ry="4"
                fill={b}
                stroke={c}
                strokeWidth="2"
              />
            ))}
          </g>
        ))}
      </>
    );
  if (n === 4 || n === 11)
    return (
      <>
        {times(16, (i) => (
          <g transform={`translate(${i * 9 - 68} ${Math.sin(i * 0.4) * 10})`}>
            <path d="M-2 -19V18M2 -19V18" stroke={b} strokeWidth="2" />
            <circle cy="-20" r="5" fill={g} />
            <circle cy="20" r="5" fill={g} />
          </g>
        ))}
      </>
    );
  return (
    <>
      {n !== 6 && (
        <circle r={n === 10 ? 106 : 29} fill={g} stroke={c} strokeWidth="2" />
      )}
      {times(18, (i) => (
        <circle
          cx={r(i) * 34 - 17}
          cy={r(i + 16) * 34 - 17}
          fill={g}
          r={n === 6 ? 3.9 : 3}
        />
      ))}
    </>
  );
}
export const animal = [
  [8, 400, 300],
  [3, 330, 345, 0.87, 32],
  [3, 475, 247, 0.77, -100],
  [12, 290, 230, 0.52, 94],
  [12, 456, 393, 0.62, -20],
  [0, 379, 267],
  [1, 536, 167, 0.84, 39],
  [1, 249, 366, 0.89, 59],
  [1, 440, 473, 0.84, -13],
  [1, 325, 136, 0.65, -26],
  [2, 534, 336, 0.78, -60],
  [6, 322, 435],
  [5, 449, 135, 0.76],
  [5, 542, 421, 0.68],
  [5, 235, 258, 0.59],
  [7, 374, 408, 0.88, -9],
  [4, 400, 300],
];
export const plant = [
  [8, 400, 300],
  [10, 452, 314, 1.41],
  [3, 254, 323, 0.7, 43],
  [0, 257, 247, 0.8],
  [1, 473, 124, 0.8, 10],
  [1, 268, 433, 0.74, 39],
  [2, 540, 464, 0.64, -20],
  [9, 201, 145, 0.75, 19],
  [9, 349, 142, 0.77, -15],
  [9, 645, 230, 0.79, 76],
  [9, 648, 410, 0.78, -67],
  [9, 392, 473, 0.77, 4],
  [6, 196, 355],
  [12, 585, 155, 0.5, 38],
  [4, 400, 300],
  [11, 400, 300],
];
export function Atlas({
  green,
  pick,
  selected,
}: {
  green: boolean;
  pick: (n: number) => void;
  selected: number;
}) {
  let shape = green
    ? "M182 79H612Q709 79 704 176L697 461Q697 525 606 521L190 514Q100 512 103 427L108 162Q109 79 182 79Z"
    : "M400 65C518 60 613 144 638 255C666 386 562 519 428 533C286 554 148 459 158 298C166 159 273 71 400 65Z";
  return (
    <svg
      viewBox="0 0 800 600"
      className="cellart"
      aria-label="Modeli i qelizës"
    >
      <Defs id="a" />
      <defs>
        <clipPath id="clip">
          <path d={shape} />
        </clipPath>
      </defs>
      {(green ? plant : animal).map(([n, x, y, s = 1, t = 0], i) => (
        <g
          key={i}
          onClick={() => pick(n)}
          className="piece"
          style={{ cursor: "pointer" }}
        >
          <title>{info[n][0]}</title>
          {n === 8 ? (
            <>
              <path d={shape} fill="url(#a8)" filter="url(#as)" />
              <g clipPath="url(#clip)">
                {times(1350, (j) => (
                  <circle
                    cx={140 + r(j) * 540}
                    cy={74 + r(j + 512) * 460}
                    r={0.6 + r(j + 78) ** 4 * 2.2}
                    fill={j % 3 === 1 ? "white" : j % 4 ? "#126da5" : "#44268e"}
                    opacity={r(j + 7) * 0.51}
                  />
                ))}
                {times(78, (j) => (
                  <circle
                    cx={152 + r(j + 220) * 495}
                    cy={89 + r(j + 377) * 425}
                    r={3 + 10 * r(j)}
                    fill={"url(#a" + [4, 5, 0, 4, 2, 4][j % 6] + ")"}
                    opacity=".78"
                    stroke="white"
                    strokeWidth=".7"
                  />
                ))}
              </g>
            </>
          ) : n === 4 || n === 11 ? (
            <g stroke={n === 11 ? "#6ca34e" : "#278fb7"} fill="none">
              <path
                d={shape}
                strokeWidth={n === 11 ? 18 : 13}
                transform={n === 11 ? "translate(-20 -15) scale(1.05)" : ""}
              />
              <path
                d={shape}
                strokeWidth="8"
                stroke={n === 11 ? "#b7e584" : "#96ebfa"}
                transform={n === 11 ? "translate(-20 -15) scale(1.05)" : ""}
              />
              <path d={shape} strokeWidth="5" strokeDasharray="1 4" />
            </g>
          ) : (
            <g
              transform={`translate(${x} ${y}) rotate(${t}) scale(${s})`}
              filter="url(#as)"
              style={{ opacity: n === 10 ? 0.82 : 1 }}
            >
              <Art n={n} id="a" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
