"use client";
import { useState, useEffect, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  NotebookPen,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import "./metabolism.css";

type Step = [string, string, string];
const pathways: Step[][] = [
  [
    [
      "Investimi i energjisë",
      "Glukozë + 2 ATP → F1,6BP + 2 ADP + 2 H⁺",
      "Heksokinaza dhe fosfofruktokinaza shtojnë nga një grup fosfat. Midis dy reaksioneve, glukoza e fosforiluar shndërrohet në një derivat të fruktozës. F1,6BP është fruktozë-1,6-bisfosfati.",
    ],
    [
      "Ndarja në dy trioza",
      "F1,6BP → G3P + DHAP → 2 G3P",
      "Aldolaza ndan molekulën me gjashtë atome karboni. Dihidroksiacetonfosfati (DHAP) izomerizohet në gliceraldehid-3-fosfat (G3P). Prej këtu çdo hap kryhet dy herë për glukozë.",
    ],
    [
      "Oksidimi i G3P-së",
      "2 G3P + 2 Pᵢ + 2 NAD⁺ → 2 × 1,3-BPG + 2 NADH + 2 H⁺",
      "NAD⁺ pranon elektrone. Fosfati inorganik (Pᵢ) lidhet me produktin e oksidimit. Formohen dy molekula 1,3-bisfosfoglicerat, pa konsumuar ATP.",
    ],
    [
      "Rikuperimi i ATP-së",
      "2 × 1,3-BPG + 2 ADP → 2 PEP + 2 ATP + 2 H₂O",
      "Secila molekulë i kalon një fosfat ADP-së. Ky është fosforilim në nivel substrati. Pas riorganizimit dhe largimit të ujit formohet fosfoenolpiruvati (PEP). Bilanci i deritanishëm është zero ATP.",
    ],
    [
      "Formimi i piruvatit",
      "2 PEP + 2 ADP + 2 H⁺ → 2 piruvate + 2 ATP",
      "Piruvat-kinaza prodhon dy ATP të tjera. Nga katër ATP të prodhuara zbriten dy të investuara. Glikoliza nuk kërkon drejtpërdrejt oksigjen, por duhet të rigjenerohet NAD⁺.",
    ],
  ],
  [
    [
      "Formimi i citratit",
      "Oksaloacetat + acetil-CoA + H₂O → citrat + CoA-SH",
      "Grupi acetil me dy atome karboni bashkohet me oksaloacetatin me katër atome karboni. Citrat-sintaza katalizon këtë reaksion.",
    ],
    [
      "Izomerizimi",
      "Citrat ⇄ izocitrat",
      "Akonitaza riorganizon citratin përmes largimit dhe rishtimit të ujit. Numri i atomeve të karbonit mbetet gjashtë.",
    ],
    [
      "Dekarboksilimi i parë",
      "Izocitrat → α-ketoglutarat + CO₂",
      "Izocitrat-dehidrogjenaza katalizon oksidimin dhe largimin e një karboni si CO₂. Një NAD⁺ reduktohet në NADH.",
    ],
    [
      "Dekarboksilimi i dytë",
      "α-ketoglutarat + CoA-SH → sukcinil-CoA + CO₂",
      "Formohet një tjetër NADH. Katër atome karboni mbeten në grupin sukcinil. CO₂ i çliruar në rrotullimin e parë nuk vjen nga dy karbonet e acetilit të sapofutur.",
    ],
    [
      "Fosforilimi në nivel substrati",
      "Sukcinil-CoA + GDP + Pᵢ → sukcinat + GTP + CoA-SH",
      "Energjia e çliruar nga hidroliza e lidhjes tioesterike shfrytëzohet për të formuar GTP, të barasvlershme energjetikisht me një ATP. Disa izoenzima prodhojnë drejtpërdrejt ATP.",
    ],
    [
      "Oksidimi i sukcinatit",
      "Sukcinat + Q → fumarat + QH₂",
      "Sukcinat-dehidrogjenaza është edhe kompleksi II i membranës së brendshme. FAD-i i lidhur me enzimën reduktohet dhe ia kalon elektronet ubikinonit (Q). Në bilanc llogaritet një FADH₂.",
    ],
    [
      "Hidratimi",
      "Fumarat + H₂O → malat",
      "Fumaraza shton ujë në lidhjen dyfishe të fumaratit. Nuk çlirohet CO₂ dhe nuk formohet ATP.",
    ],
    [
      "Rigjenerimi i oksaloacetatit",
      "Malat + NAD⁺ → oksaloacetat + NADH + H⁺",
      "Malat-dehidrogjenaza prodhon NADH-në e tretë. Oksaloacetati i rigjeneruar mund të lidhet me grupin tjetër acetil.",
    ],
  ],
  [
    [
      "Hyrja e elektroneve",
      "NADH → I → Q  •  Sukcinat → II → Q",
      "Kompleksi I pranon dy elektrone nga NADH dhe pompon 4 H⁺. Kompleksi II i kalon elektronet nga sukcinati përmes FAD-it te Q, pa pompuar protone.",
    ],
    [
      "Transporti përmes membranës",
      "QH₂ → III → citokromi c",
      "Ubikinoli (QH₂) transporton elektrone brenda membranës. Cikli Q në kompleksin III sjell zhvendosjen neto të 4 H⁺ për çift elektronesh. Citokromi c bart nga një elektron.",
    ],
    [
      "Pranuesi përfundimtar",
      "½ O₂ + 2 e⁻ + 2 H⁺ → H₂O",
      "Kompleksi IV redukton oksigjenin në ujë. Për çdo çift elektronesh, përveç protoneve të përdorura në reaksion, pompohen edhe 2 H⁺ drejt hapësirës ndërmembranore.",
    ],
    [
      "Kimiosmoza",
      "ADP + Pᵢ → ATP + H₂O",
      "Kthimi i H⁺ në matricë përmes ATP-sintazës nxit rrotullimin e saj dhe sintezën e ATP-së. Duke përfshirë transportin, përdorim vlerat e përafërta 2,5 ATP për NADH mitokondriale dhe 1,5 për FADH₂.",
    ],
  ],
  [
    [
      "Përthithja e yndyrave",
      "Triglicerid + 2 H₂O → monoacilglicerol + 2 acide yndyrore",
      "Kripërat biliare ndihmojnë në emulsifikim. Lipaza pankreatike zbërthen trigliceridet. Micelat sjellin produktet te qelizat e zorrës së hollë (enterocitet).",
    ],
    [
      "Paketimi në hilomikrone",
      "Enterocit → limfë → gjak",
      "Në enterocite, acidet yndyrore me varg të gjatë përdoren për të rindërtuar trigliceride. Ato paketohen në hilomikrone me shtresë të vetme fosfolipidike dhe apolipoproteinën B-48.",
    ],
    [
      "Shpërndarja në inde",
      "Trigliceride → acide yndyrore + glicerinë",
      "Lipoprotein-lipaza në kapilarë hidrolizon trigliceridet. Indet mund t’i ruajnë acidet yndyrore ose t’i oksidojnë. Mbetjet e hilomikroneve merren nga mëlçia.",
    ],
    [
      "Aktivizimi",
      "Acid yndyror + CoA-SH + ATP → acil-CoA + AMP + PPᵢ",
      "Hidroliza pasuese e pirofosfatit e çon koston në dy ekuivalentë ATP. Sistemi i karnitinës kalon grupin acil me varg të gjatë përmes membranës së brendshme mitokondriale.",
    ],
    [
      "β-oksidimi",
      "Oksidim → hidratim → oksidim → tiolizë",
      "Çdo cikël prodhon një FADH₂ dhe një NADH. Vargu shkurtohet me dy karbone duke çliruar acetil-CoA. Nga katër karbonet e fundit formohen dy acetil-CoA.",
    ],
    [
      "Oksidimi i plotë",
      "Acetil-CoA → cikli i Krebsit → CO₂",
      "Çdo acetil-CoA jep afërsisht 10 ekuivalentë ATP përmes ciklit dhe fosforilimit oksidativ. Çdo cikël β-oksidimi shton rreth 4 përmes NADH dhe FADH₂. Zbrit koston e aktivizimit vetëm një herë.",
    ],
  ],
];
const places = [
  "Citosol",
  "Matrica mitokondriale",
  "Membrana e brendshme mitokondriale",
  "Zorra e hollë dhe mitokondria",
];
const names = [
  "Glikoliza",
  "Cikli i Krebsit",
  "Fosforilimi oksidativ",
  "Metabolizmi i lipideve",
];
const blue = "var(--accent)",
  teal = "var(--met-teal)",
  gold = "var(--met-gold)";
function Hot({
  children,
  label,
  active,
  click,
}: {
  children: ReactNode;
  label: string;
  active: boolean;
  click: () => void;
}) {
  return (
    <g
      className="met-hot"
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={label}
      onClick={click}
      onKeyDown={(e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          click();
        }
      }}
    >
      {children}
    </g>
  );
}
function C({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={x + (i - (n - 1) / 2) * 14}
          cy={y}
          r="6.5"
          fill="url(#metC)"
        />
      ))}
    </g>
  );
}
function Diagram({
  tab,
  step,
  pick,
  carbon,
  oxygen,
}: {
  tab: number;
  step: number;
  pick: (n: number) => void;
  carbon: number;
  oxygen: boolean;
}) {
  const hot = (i: number, children: ReactNode) => (
    <Hot
      key={i}
      active={i === step}
      click={() => pick(i)}
      label={pathways[tab][i][0]}
    >
      {children}
    </Hot>
  );
  const line = (d: string, color = "var(--muted)") => (
    <path
      d={d}
      stroke={color}
      fill="none"
      strokeWidth="2"
      markerEnd="url(#metArrow)"
    />
  );
  return (
    <svg className="met-svg" viewBox="0 0 540 486" aria-label={names[tab]}>
      <defs>
        <radialGradient id="metC" cx="32%" cy="25%" r="75%">
          <stop stopColor="#8ec4ff" />
          <stop offset="1" stopColor="#2861c8" />
        </radialGradient>
        <radialGradient id="metFat">
          <stop stopColor="#fff2b1" />
          <stop offset="1" stopColor="#f6b13d" />
        </radialGradient>
        <marker
          id="metArrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10Z" fill="var(--muted)" />
        </marker>
        <pattern
          id="metMem"
          width="14"
          height="60"
          patternUnits="userSpaceOnUse"
          y="180"
        >
          <path
            d="M4 7l2 12 -2 8M9 7l2 12 -2 8M4 53l2 -12 -2 -8M9 53l2 -12 -2 -8"
            fill="none"
            stroke="#82abce"
            strokeWidth="2.8"
          />
          <circle cx="7" cy="6" r="6" fill="#659dd0" />
          <circle cx="7" cy="54" r="6" fill="#659dd0" />
        </pattern>
      </defs>
      {tab === 0 && (
        <>
          <text x="270" y="23">
            Glukozë
          </text>
          <C n={6} x={270} y={40} />
          {["Fruktozë-1,6-bisfosfat", "G3P", "1,3-BPG", "PEP", "Piruvat"].map(
            (name, i) => {
              const y = 107 + i * 82;
              return hot(
                i,
                <g transform={`translate(0 ${y})`}>
                  <rect
                    className="met-hit"
                    x="23"
                    y="-51"
                    width="494"
                    height="80"
                    rx="12"
                  />
                  {i === 1 ? (
                    <>
                      {line("M270 -51V-43H165V-19")}
                      {line("M270 -43H375V-19")}
                    </>
                  ) : i === 0 ? (
                    line("M270 -51V-19")
                  ) : (
                    <>
                      {line("M165 -51V-19")}
                      {line("M375 -51V-19")}
                    </>
                  )}
                  <text
                    x={i === 0 ? 360 : 270}
                    y={i === 0 ? -29 : -30}
                    style={{ fill: i === 0 ? gold : teal }}
                  >
                    {["−2 ATP", "", "+2 NADH", "+2 ATP", "+2 ATP"][i]}
                  </text>
                  {(i ? [165, 375] : [270]).map((x) => (
                    <g key={x}>
                      <text x={x} y="0">
                        {name}
                      </text>
                      <C n={i ? 3 : 6} x={x} y={16} />
                    </g>
                  ))}
                  <text x="49" y="-7" style={{ fill: blue }}>
                    0{i + 1}
                  </text>
                </g>,
              );
            },
          )}
          <text x="270" y="480" className="met-note">
            Çdo sferë tregon një atom karboni.
          </text>
        </>
      )}
      {tab === 1 && (
        <>
          {pathways[1].map((_, i) => (
            <g key={i} className={(i + 1) % 8 === step ? "met-flow" : ""}>
              {line(
                [
                  "M347 46 Q382 47 399 68",
                  "M440 141 Q461 163 463 201",
                  "M463 279 Q461 317 440 339",
                  "M399 412 Q382 433 347 434",
                  "M193 434 Q158 433 141 412",
                  "M100 339 Q79 317 77 279",
                  "M77 201 Q79 163 100 141",
                  "M141 68 Q158 47 193 46",
                ][i],
              )}
            </g>
          ))}
          <circle cx="270" cy="240" r="102" fill="var(--soft)" />
          <text x="270" y="203" style={{ fill: blue }}>
            1 rrotullim
          </text>
          <text x="270" y="233">
            1 acetil-CoA
          </text>
          <C n={2} x={270} y={251} />
          <text x="270" y="283" style={{ fill: teal }}>
            2 CO₂ · 3 NADH
          </text>
          <text x="270" y="305" style={{ fill: teal }}>
            1 FADH₂ · 1 GTP
          </text>
          {[
            "Citrat",
            "Izocitrat",
            "α-ketoglutarat",
            "Sukcinil-CoA",
            "Sukcinat",
            "Fumarat",
            "Malat",
            "Oksaloacetat",
          ].map((n, i) => {
            const a = (i * Math.PI) / 4,
              x = 270 + Math.sin(a) * 193,
              y = 240 - Math.cos(a) * 191;
            return hot(
              i,
              <g transform={`translate(${x} ${y})`}>
                <rect
                  className="met-hit"
                  x="-74"
                  y="-32"
                  width="148"
                  height="64"
                  rx="13"
                />
                <text x="0" y="-3">
                  {n}
                </text>
                <C n={[6, 6, 5, 4, 4, 4, 4, 4][i]} x={0} y={15} />
              </g>,
            );
          })}
        </>
      )}
      {tab === 2 && (
        <>
          <text x="270" y="30">
            Hapësira ndërmembranore
          </text>
          <rect x="0" y="180" width="540" height="60" fill="url(#metMem)" />
          {oxygen &&
            [52, 258, 365, 484].map((x, i) => (
              <g key={x}>
                <text x={x} y="83" style={{ fill: teal }}>
                  {["4 H⁺", "4 H⁺", "2 H⁺", "H⁺"][i]}
                </text>
                {line(i === 3 ? `M${x} 95V139` : `M${x} 139V95`, teal)}
              </g>
            ))}
          {["I", "II", "III", "IV", "V"].map((name, i) => {
            const j = Math.max(0, i - 1),
              x = [52, 135, 258, 365, 484][i];
            return hot(
              j,
              <g transform={`translate(${x} 205)`}>
                <rect
                  className="met-hit"
                  x="-38"
                  y="-65"
                  width="76"
                  height={i === 4 ? 215 : 145}
                  rx="24"
                />
                <rect
                  x="-30"
                  y={i === 1 ? -1 : -51}
                  width="60"
                  height={i === 1 ? 71 : 120}
                  rx="22"
                  fill={j === step ? blue : "#457ea5"}
                />
                {i === 4 && (
                  <>
                    <rect x="-9" y="55" width="18" height="51" fill="#73a7c9" />
                    <ellipse
                      cx="0"
                      cy="113"
                      rx="43"
                      ry="31"
                      fill={j === step ? blue : "#457ea5"}
                    />
                  </>
                )}
                <text
                  x="0"
                  y={i === 1 ? 41 : 14}
                  style={{ fill: "white", fontSize: 22 }}
                >
                  {name}
                </text>
              </g>,
            );
          })}
          <text x="52" y="304">
            NADH
          </text>
          <text x="135" y="304">
            FADH₂
          </text>
          <circle cx="198" cy="211" r="13" fill="var(--panel)" />
          <text x="198" y="216">
            Q
          </text>
          {oxygen && (
            <g className="met-flow">
              {line("M83 192L183 204")}
              {line("M165 231L183 220")}
              {line("M212 211H226")}
              {line("M289 166H333")}
            </g>
          )}
          <text x="312" y="152">
            Cyt c
          </text>
          <text x="363" y="304" style={{ fill: oxygen ? teal : gold }}>
            {oxygen ? "O₂ → H₂O" : "Pa O₂"}
          </text>
          <text x="463" y="381" style={{ fill: teal }}>
            {oxygen ? "ADP + Pᵢ → ATP" : "0 ATP"}
          </text>
          <text x="150" y="381">
            Matrica
          </text>
          <text x="270" y="449" className="met-note">
            {oxygen
              ? "Rrjedha e elektroneve nga I ose II drejt IV"
              : "Pa O₂ ndërpritet rrjedha e qëndrueshme e elektroneve."}
          </text>
        </>
      )}
      {tab === 3 && (
        <>
          {["Zorra", "Hilomikroni", "Indet"].map((name, i) =>
            hot(
              i,
              <g transform={`translate(${89 + 181 * i} 96)`}>
                <rect
                  className="met-hit"
                  x="-80"
                  y="-82"
                  width="160"
                  height="158"
                  rx="18"
                />
                {i === 0 ? (
                  <path
                    d="M-44 26V-35A10 10 0 0 1 -24 -35V8A8 8 0 0 0 -8 8V-43A10 10 0 0 1 12 -43V8A8 8 0 0 0 28 8V-30A10 10 0 0 1 48 -30V26"
                    fill="#ffce9f"
                    stroke="#cf8264"
                    strokeWidth="5"
                  />
                ) : i === 1 ? (
                  <g transform="translate(0 -11)">
                    <circle r="49" fill="url(#metFat)" />
                    {Array.from({ length: 32 }, (_, k) => (
                      <g key={k} transform={`rotate(${11.25 * k})`}>
                        <path
                          d="M-2 -48v11 M2 -48v11"
                          stroke="#b77c2b"
                          strokeWidth="2"
                        />
                        <circle cy="-48" r="4.5" fill="#4185c6" />
                      </g>
                    ))}
                    <path
                      d="M-40 -30Q-57 -4 -41 28"
                      fill="none"
                      stroke="#8b5aa8"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                  </g>
                ) : (
                  <g>
                    {[-1, 0, 1].map((k) => (
                      <g
                        key={k}
                        transform={`translate(0 ${k * 31 - 14}) rotate(-15)`}
                      >
                        <rect
                          x="-52"
                          y="-14"
                          rx="13"
                          width="104"
                          height="28"
                          fill="#d77b77"
                        />
                        <path
                          d="M-42 -4H40 M-42 4H40"
                          stroke="#ffc39e"
                          strokeWidth="4"
                        />
                      </g>
                    ))}
                  </g>
                )}
                <text x="0" y="60">
                  {name}
                </text>
              </g>,
            ),
          )}
          {line("M161 85H192")}
          {line("M342 85H373")}
          {hot(
            3,
            <>
              <rect
                className="met-hit"
                x="15"
                y="195"
                width="510"
                height="79"
                rx="13"
              />
              <text x="270" y="220">
                Acil-CoA · C{carbon} · aktivizimi kushton 2 ATP
              </text>
              <C x={270} y={248} n={carbon} />
            </>,
          )}
          {line("M270 277V299")}
          {hot(
            4,
            <>
              <rect
                className="met-hit"
                x="15"
                y="303"
                width="510"
                height="74"
                rx="13"
              />
              <text x="270" y="330">
                {carbon / 2 - 1} cikle → {carbon / 2} acetil-CoA
              </text>
              {Array.from({ length: carbon / 2 }, (_, i) => (
                <C
                  key={i}
                  x={270 + (i - carbon / 4 + 0.5) * 40}
                  y={354}
                  n={2}
                />
              ))}
            </>,
          )}
          {line("M270 381V403")}
          {hot(
            5,
            <>
              <rect
                className="met-hit"
                x="15"
                y="407"
                width="510"
                height="62"
                rx="13"
              />
              <text x="270" y="445">
                Oksidimi i plotë ≈ {carbon * 7 - 6} ATP neto
              </text>
            </>,
          )}
        </>
      )}
    </svg>
  );
}

type Props = { tab: number; record: (observation: string) => void };
export default function Metabolism(props: Props) {
  return <Pathway {...props} key={props.tab} />;
}
function Pathway({ tab, record }: Props) {
  const [zoom, setZoom] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [n, setN] = useState(1);
  const [carbon, setCarbon] = useState(16);
  const [oxygen, setOxygen] = useState(true);
  const [shuttle, setShuttle] = useState(0);
  const steps = pathways[tab];
  const last = step === steps.length - 1;
  const [title, equation, description] = steps[step];
  function pick(i: number) {
    setPlaying(false);
    setStep(i);
  }
  useEffect(() => {
    if (!playing) return;
    if (last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((s) => s + 1), 5600);
    return () => clearTimeout(timer);
  }, [step, playing, last]);
  const oxidative = oxygen ? 28 - 2 * shuttle : 0;
  const group = [
    "Glukozë (molekula)",
    "Acetil-CoA (molekula)",
    "Glukozë (molekula)",
    "Karbone në varg",
  ][tab];
  const labels = [
    [`${n} glukozë`, `${2 * n} piruvat`, `${2 * n} NADH`, `+${2 * n} ATP neto`],
    [`${2 * n} CO₂`, `${3 * n} NADH`, `${n} FADH₂`, `${n} GTP`],
    [
      `${n * (oxygen ? 6 : 0)} O₂`,
      `${oxidative * n} ATP oksidative`,
      `${n * (oxygen ? 4 : 2)} ATP të tjera`,
      `≈ ${(oxidative + (oxygen ? 4 : 2)) * n} ATP gjithsej`,
    ],
    [
      `${carbon / 2 - 1} cikle`,
      `${carbon / 2} acetil-CoA`,
      `${carbon / 2 - 1} NADH + ${carbon / 2 - 1} FADH₂*`,
      `≈ ${7 * carbon - 6} ATP neto`,
    ],
  ][tab];
  const summaries = [
    `${4 * n} ATP të formuara − ${2 * n} të shpenzuara = ${2 * n} ATP neto. Formohen edhe ${2 * n} H₂O dhe ${2 * n} H⁺. NADH mbart elektrone, të cilat mund të përdoren për sintezën e mëtejshme të ATP-së.`,
    `Për çdo glukozë, 2 piruvate japin 2 acetil-CoA, 2 NADH dhe 2 CO₂ para ciklit. Këto produkte nuk përfshihen në bilancin e ciklit. Zgjidh 2 molekula acetil-CoA për dy rrotullimet e një glukoze.`,
    oxygen
      ? `Për glukozë, ${10 - shuttle * 2} × 2,5 + ${2 + shuttle * 2} × 1,5 ≈ ${oxidative} ATP nga fosforilimi oksidativ. Shto 2 ATP neto nga glikoliza dhe 2 GTP nga cikli. Dy NADH citosolike transferojnë elektrone nëpërmjet sistemit të zgjedhur. Për çdo glukozë të oksiduar plotësisht konsumohen 6 O₂ dhe formohen 6 CO₂ e 6 H₂O neto. Rendimenti real ndryshon.`
      : "Në mungesë të oksigjenit modelojmë fermentimin laktik. Piruvati reduktohet në laktat dhe NADH rigjeneron NAD⁺. Vetëm glikoliza jep ATP neto. Hapat në skemë shpjegojnë mekanizmin normal me O₂.",
    `* Vetëm nga β-oksidimi. Për një acid yndyror të ngopur me numër çift karbonesh, oksidimi i plotë aerob jep ≈ ${carbon / 2} × 10 + ${carbon / 2 - 1} × 4 − 2 = ${carbon * 7 - 6} ATP. Bilanci fillon me acidin yndyror të lirë, pa glicerinën.`,
  ];
  const value = tab === 3 ? carbon : n;
  const note = [
    names[tab],
    group + " = " + value,
    tab === 2
      ? oxygen
        ? shuttle
          ? "Me O₂, glicerol-3-fosfat"
          : "Me O₂, malat-aspartat"
        : "Pa O₂"
      : "",
    labels.join(" · "),
    summaries[tab],
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <div className="met-lab">
      <section className="met-paper box">
        <div className="met-top">
          <h2>{places[tab]}</h2>
          <button
            className="btn met-zoom"
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
            {zoom ? "Zvogëlo" : "Zmadho"}
          </button>
        </div>
        <div className={zoom ? "met-view met-large" : "met-view"}>
          <Diagram
            tab={tab}
            step={step}
            pick={pick}
            oxygen={oxygen}
            carbon={carbon}
          />
        </div>
        <p className="met-caption">
          Skemë e thjeshtuar. Zgjidh një hap në figurë.
        </p>
        <div className="met-foot">
          <button
            className="btn"
            aria-label="Hapi i mëparshëm"
            disabled={!step}
            onClick={() => pick(step - 1)}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            className="btn primary"
            onClick={() => {
              if (last) setStep(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? (
              <Pause size={16} />
            ) : last ? (
              <RotateCcw size={16} />
            ) : (
              <Play size={16} />
            )}
            {playing ? "Ndalo" : last ? "Përsërit" : "Luaj"}
          </button>
          <button
            className="btn"
            aria-label="Hapi tjetër"
            disabled={last}
            onClick={() => pick(step + 1)}
          >
            <ArrowRight size={17} />
          </button>
          <div className="met-dots">
            {steps.map(([name], i) => (
              <button
                key={name}
                onClick={() => pick(i)}
                aria-label={name}
                title={name}
                aria-current={i === step ? "step" : undefined}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="met-side box">
        <div aria-live="polite" key={step} className="met-phase">
          <small>
            Hapi {step + 1} / {steps.length}
          </small>
          <h2>{title}</h2>
          <strong>{equation}</strong>
          <p>{description}</p>
          {tab === 1 && (
            <p className="met-sub">
              Sferat shënojnë karbonet e ndërmjetësve, pa koenzimën A.
              Reaksionet tregojnë kryesisht skeletin karbonik.
            </p>
          )}
        </div>
        <div className="met-experiment">
          <h3>
            {
              [
                "Bilanci i glikolizës",
                "Bilanci i ciklit",
                "Bilanci i frymëmarrjes",
                "Bilanci i acidit yndyror",
              ][tab]
            }
          </h3>
          <label>
            {group} <output>{value}</output>
            <input
              type="range"
              min={tab === 3 ? 14 : 1}
              max={tab === 3 ? 20 : 10}
              step={tab === 3 ? 2 : 1}
              value={value}
              onChange={(e) => (tab === 3 ? setCarbon : setN)(+e.target.value)}
            />
          </label>
          {tab === 2 && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={oxygen}
                  onChange={(e) => setOxygen(e.target.checked)}
                />{" "}
                Oksigjen i disponueshëm
              </label>
              <label>
                Sistemi i transferimit të elektroneve
                <select
                  disabled={!oxygen}
                  value={shuttle}
                  onChange={(e) => setShuttle(+e.target.value)}
                >
                  <option value="0">Malat-aspartat</option>
                  <option value="1">Glicerol-3-fosfat</option>
                </select>
              </label>
            </>
          )}
          <div className="met-ledger">
            {labels.map((t) => (
              <div key={t}>{t}</div>
            ))}
          </div>
          <p className="met-sub">{summaries[tab]}</p>
          <button className="btn" onClick={() => record(note)}>
            <NotebookPen size={16} />
            Shëno bilancin në fletore
          </button>
        </div>
      </section>
    </div>
  );
}
