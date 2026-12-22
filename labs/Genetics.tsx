"use client";
import { Fragment, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookPlus,
  Info,
  Play,
  RotateCcw,
  Shuffle,
  X,
} from "lucide-react";
import {
  cross,
  gametes,
  parents,
  phenotype,
  simulate,
  symbol,
  type Trait,
} from "./geneticsModel";
import "./genetics.css";

type Props = { tab: number; record: (observation: string) => void };
const modes: Record<Trait, [string, string, string, string, string]> = {
  mono: [
    "Monohibrid",
    "Yy",
    "Yy",
    "Ngjyra e farës",
    "Te bizelja, aleli Y për ngjyrën e verdhë është dominant ndaj alelit y për ngjyrën e gjelbër. YY dhe yy janë homozigote. Yy është heterozigot.",
  ],
  di: [
    "Dihibrid",
    "YyRr",
    "YyRr",
    "Ngjyra dhe forma",
    "Y jep ngjyrë të verdhë, yy të gjelbër. R jep formë të rrumbullakët, rr të rrudhur. Kur gjenet shpërndahen në mënyrë të pavarur, P(yyrr) = P(yy) × P(rr).",
  ],
  test: [
    "Kryqëzim provë",
    "Yy",
    "yy",
    "Si zbulohet gjenotipi?",
    "Kryqëzo një bimë me fara të verdha (YY ose Yy) me një homozigote recesive (yy). Provo të dyja hipotezat. Edhe një farë e gjelbër e përjashton YY në këtë model.",
  ],
  abo: [
    "Grupet e gjakut",
    "Ai",
    "Bi",
    "Alelet e shumëfishta dhe kodominanca",
    "Në popullatë ka tri alele kryesore të sistemit ABO. Çdo individ trashëgon dy. Iᴬ dhe Iᴮ janë kodominante dhe secili dominon ndaj i. Te grupi AB shprehen të dyja antigjenet në eritrocite.",
  ],
  flower: [
    "Dominanca jo e plotë",
    "RW",
    "RW",
    "Ngjyra e luleve",
    "Te gojëluani, heterozigoti CᴿCᵂ ka lule rozë, një fenotip të ndërmjetëm mes së kuqes dhe së bardhës. Alelet mbeten të veçanta dhe mund të rikombinohen në brezin pasues.",
  ],
  poly: [
    "Trashëgimia poligjenike",
    "AaBbCc",
    "AaBbCc",
    "Sasia e pigmentit",
    "Në këtë model hipotetik, tri gjene të pavarura ndikojnë në një tipar. Çdo alel A, B ose C shton nga një njësi pigmenti. Në natyrë, efektet mund të jenë të ndryshme dhe ndikon edhe mjedisi.",
  ],
};
function pct(n: number) {
  return (100 * n).toLocaleString("sq-AL", { maximumFractionDigits: 2 }) + "%";
}
function Sample({ g, t }: { g: string; t: Trait }) {
  if (t === "abo")
    return (
      <span className="gen-rbc" aria-hidden>
        {phenotype(g, t).slice(6)}
      </span>
    );
  if (t === "flower")
    return (
      <svg viewBox="0 0 50 50" width="40" aria-hidden>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse
            key={a}
            cx="25"
            cy="14"
            rx="9"
            ry="12"
            stroke="#8f40483b"
            fill={g === "RW" ? "#ffa1bb" : g === "RR" ? "#e72f55" : "#fff"}
            transform={"rotate(" + a + " 25 25)"}
          />
        ))}
        <circle cx="25" cy="25" r="5" fill="#f6c541" />
      </svg>
    );
  return (
    <span
      aria-hidden
      className={
        "gen-seed " +
        (g.includes("Y") ? "" : "gen-green ") +
        (g.includes("rr") ? " gen-wrinkle" : "")
      }
    />
  );
}
const laws = [
  [
    "Njëtrajtshmëria",
    "Kur kryqëzojmë dy linja të pastra që ndryshojnë për një tipar, të gjithë pasardhësit F₁ kanë të njëjtin gjenotip për këtë gjen. Me dominancë të plotë, shfaqet vetëm fenotipi dominant.",
    "YY",
    "yy",
  ],
  [
    "Ndarja e aleleve",
    "Gjatë mejozës, dy alelet e një gjeni ndahen. Secila gametë e heterozigotit merr Y ose y me probabilitet ½. Bashkimi rastësor i gameteve jep raportin 1 YY : 2 Yy : 1 yy.",
    "Yy",
    "Yy",
  ],
  [
    "Shpërndarja e pavarur",
    "Për dy gjene të palidhura, shpërndarja e njërit çift alelesh është e pavarur nga ajo e çiftit tjetër. Gjenet pranë njëri-tjetrit në të njëjtin kromozom mund ta shkelin këtë parashikim.",
    "YyRr",
    "YyRr",
  ],
];
function Laws({ record }: Pick<Props, "record">) {
  const [step, set] = useState(0);
  const [name, desc, a, b] = laws[step];
  const t = step === 2 ? "di" : "mono";
  const cells = cross(a, b, t);
  const types = Array.from(new Set(cells.map((c) => c.trait)));
  return (
    <div className="gen-lab gen-laws box">
      <div className="gen-strip">
        {laws.map(([n], i) => (
          <button key={n} aria-pressed={step === i} onClick={() => set(i)}>
            {i + 1}. {n}
          </button>
        ))}
      </div>
      <h2>{name}</h2>
      <p>{desc}</p>
      <div className="gen-process" key={step}>
        <b>{step ? "Brezat F₁ → F₂" : "Brezat P → F₁"}</b>
        <div className="gen-line">
          {[a, b].map((v, i) => (
            <Fragment key={i}>
              {i === 1 && <X size={18} />}
              <div>
                <Sample t={t} g={v} />
                <strong>{v}</strong>
              </div>
            </Fragment>
          ))}
        </div>
        <ArrowDown />
        <span>Gametet e secilit prind</span>
        <div className="gen-line">
          <strong>{gametes(a).join(" · ")}</strong>
          <X size={16} />
          <strong>{gametes(b).join(" · ")}</strong>
        </div>
        <ArrowDown />
        <span>Fenotipet e pasardhësve</span>
        <div className="gen-line">
          {types.map((x) => {
            const matches = cells.filter((c) => c.trait === x);
            return (
              <div key={x}>
                <Sample t={t} g={matches[0].gene} />
                <strong>
                  {matches.length}/{cells.length}
                </strong>
                <span>{x}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="gen-bar">
        <button
          className="btn"
          onClick={() => record(name + " · " + a + " × " + b + ". " + desc)}
        >
          <BookPlus size={16} />
          Shëno në fletore
        </button>
        <button className="btn primary" onClick={() => set((step + 1) % 3)}>
          {step === 2 ? "Nga fillimi" : "Ligji pasues"}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
function Experiment({ t, record }: { t: Trait; record: Props["record"] }) {
  const [title, a, b, heading, description] = modes[t];
  const [left, L] = useState(a),
    [top, T] = useState(b),
    [selected, S] = useState(0),
    [group, G] = useState(false),
    [n, N] = useState(1000),
    [observed, O] = useState<number[]>([]);
  const [filter, Filter] = useState("");
  const cells = cross(left, top, t),
    selectedCell = cells[selected],
    options = parents(t),
    width = gametes(top).length;
  const fmt = (g: string) => symbol(g, t);
  const category = group ? "gene" : "trait";
  const outcomes = Array.from(new Set(cells.map((c) => c[category])));
  if (t === "poly") outcomes.sort();
  const rows = outcomes.map((label) => {
    const expected =
      cells.filter((c) => c[category] === label).length / cells.length;
    const count = cells.reduce(
      (s, c, i) => s + (c[category] === label ? observed[i] || 0 : 0),
      0,
    );
    return {
      key: label,
      label: group ? fmt(label) : t === "poly" ? label + " njësi" : label,
      expected,
      count,
    };
  });
  function reset() {
    O([]);
    S(0);
    Filter("");
  }
  const summary =
    title +
    " · " +
    fmt(left) +
    " × " +
    fmt(top) +
    " · " +
    (group ? "Gjenotipet" : "Fenotipet") +
    (observed.length ? " (n = " + n + ")" : "") +
    "\n" +
    rows
      .map(
        (r) =>
          r.label +
          " → teorikisht " +
          pct(r.expected) +
          (observed.length
            ? ", në simulim " + r.count + " (" + pct(r.count / n) + ")"
            : ""),
      )
      .join("\n");
  return (
    <div className="gen-layout">
      <div className="box gen-work">
        <div className="gen-bar">
          <h2>{heading}</h2>
          <button
            className="gen-icon"
            aria-label="Rivendos parametrat"
            title="Rivendos parametrat"
            onClick={() => {
              reset();
              L(a);
              T(b);
              G(false);
              N(1000);
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <div className="gen-parents">
          {[left, top].map((val, i) => (
            <Fragment key={i}>
              {i === 1 && <X size={18} />}
              <label>
                Prindi {i + 1}
                <select
                  value={val}
                  disabled={t === "test" && i === 1}
                  onChange={(e) => {
                    reset();
                    (i ? T : L)(e.target.value);
                  }}
                >
                  {(t === "test" && i ? ["yy"] : options).map((g) => (
                    <option key={g} value={g}>
                      {fmt(g)}
                      {t === "abo" ? " · " + phenotype(g, t) : ""}
                    </option>
                  ))}
                </select>
              </label>
            </Fragment>
          ))}
        </div>
        {t === "poly" ? (
          <div className="gen-hist">
            {Array.from({ length: 7 }, (_, i) => {
              const p = cells.filter((c) => c.trait === String(i)).length / 64;
              return (
                <div key={i} data-dim={!!filter && filter !== String(i)}>
                  <b>{pct(p)}</b>
                  <i
                    style={{
                      height: p * 175,
                      background: "hsl(265 68% " + (85 - i * 9) + "%)",
                    }}
                  />
                  <span>{i}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className={"gen-grid " + (width === 4 ? "gen-wide" : "")}
            style={{
              gridTemplateColumns:
                "minmax(25px,0.45fr) repeat(" + width + ",minmax(0,1fr))",
            }}
          >
            <Shuffle size={15} />
            {gametes(top).map((g, i) => (
              <b key={i}>{fmt(g)}</b>
            ))}
            {cells.map((c, i) => (
              <Fragment key={i}>
                {i % width === 0 && <b>{fmt(c.left)}</b>}
                <button
                  aria-label={
                    fmt(c.left) +
                    " × " +
                    fmt(c.top) +
                    " → " +
                    fmt(c.gene) +
                    ", " +
                    c.trait
                  }
                  aria-pressed={
                    filter ? filter === c[category] : selected === i
                  }
                  onClick={() => {
                    Filter("");
                    S(i);
                  }}
                >
                  <Sample t={t} g={c.gene} />
                  {fmt(c.gene)}
                </button>
              </Fragment>
            ))}
          </div>
        )}
        <div className="gen-detail" aria-live="polite">
          {t === "poly" ? (
            <>
              <b>Njësitë e pigmentit</b>
              <p>
                8 × 8 = 64 kombinime njësoj të mundshme të gameteve. Boshti
                horizontal tregon sasinë e pigmentit.
              </p>
            </>
          ) : (
            <>
              {filter ? (
                <>
                  <b>{group ? fmt(filter) : filter}</b>
                  <p>
                    {cells.filter((c) => c[category] === filter).length} nga{" "}
                    {cells.length} kombinime të gameteve japin këtë{" "}
                    {group ? "gjenotip" : "fenotip"}. Zgjidh një kuti për të
                    parë alelet.
                  </p>
                </>
              ) : (
                <>
                  <b>
                    {fmt(selectedCell.left)} × {fmt(selectedCell.top)} →{" "}
                    {fmt(selectedCell.gene)} · {selectedCell.trait}
                  </b>
                  <p>
                    P({fmt(selectedCell.gene)}) ={" "}
                    {cells.filter((c) => c.gene === selectedCell.gene).length}/
                    {cells.length} ={" "}
                    {pct(
                      cells.filter((c) => c.gene === selectedCell.gene).length /
                        cells.length,
                    )}
                    . Çdo kuti përfaqëson një bashkim gametesh me probabilitet
                    1/{cells.length}.
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>
      <div className="box gen-results">
        <div className="gen-bar">
          <h2>Pasardhësit</h2>
          {t !== "poly" && (
            <div className="gen-strip">
              {["Fenotipi", "Gjenotipi"].map((v, i) => (
                <button
                  key={v}
                  aria-pressed={group === !!i}
                  onClick={() => {
                    Filter("");
                    G(!!i);
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="gen-actions">
          <label>
            Numri i pasardhësve
            <select
              value={n}
              onChange={(e) => {
                N(+e.target.value);
                O([]);
              }}
            >
              {[10, 50, 100, 500, 1000, 5000, 10000, 50000].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <button
            className="btn primary"
            onClick={() => O(simulate(cells.length, n))}
          >
            <Play size={15} fill="currentColor" />
            {observed.length ? "Përsërit" : "Simulo"}
          </button>
        </div>
        <div className="gen-legend">
          <span>Teoria</span>
          <span>Simulimi</span>
        </div>
        <div className="gen-rows" aria-live="polite">
          {rows.map(({ key, label, expected, count }) => (
            <button
              key={label}
              aria-pressed={filter === key}
              title="Thekso kombinimet përkatëse"
              onClick={() => {
                Filter(filter === key ? "" : key);
                S(cells.findIndex((c) => c[category] === key));
              }}
            >
              <div className="gen-bar">
                <b>{label}</b>
                <span>
                  {pct(expected)}
                  {observed.length > 0 && (
                    <em>
                      {pct(count / n)} ({count})
                    </em>
                  )}
                </span>
              </div>
              <div className="gen-track">
                <i style={{ width: 100 * expected + "%" }} />
              </div>
              <div className="gen-track">
                <i style={{ width: (100 * count) / n + "%" }} />
              </div>
            </button>
          ))}
        </div>
        <p>
          Zgjidh një rresht për ta theksuar në figurë. Çdo pasardhës përftohet
          në mënyrë të pavarur. Me rritjen e kampionit, frekuencat zakonisht i
          afrohen probabiliteteve teorike.
        </p>
        <button className="btn" onClick={() => record(summary)}>
          <BookPlus size={16} />
          Shëno në fletore
        </button>
      </div>
      <div className="gen-help">
        <Info size={18} />
        <div>
          <p>{description}</p>
          {t === "test" && (
            <p>
              Nëse prindi është Yy, probabiliteti që të gjithë {n} pasardhësit
              të kenë fara të verdha është (½)<sup>{n}</sup>.
            </p>
          )}
          <p>
            Aleli është një variant i një gjeni. Gjenotipi është kombinimi i
            aleleve, ndërsa fenotipi është tipari i vëzhgueshëm. Modeli supozon
            fekondim të rastësishëm dhe mbijetesë të barabartë.
          </p>
        </div>
      </div>
    </div>
  );
}
export default function Genetics({ tab, record }: Props) {
  const [m, M] = useState<Trait>("mono"),
    [f, F] = useState<Trait>("abo");
  if (tab === 2) return <Laws record={record} />;
  const chosen = tab === 0 ? m : f;
  return (
    <div className="gen-lab">
      <div className="gen-strip">
        {(
          (tab === 0
            ? ["mono", "di", "test"]
            : ["abo", "flower", "poly"]) as Trait[]
        ).map((t) => (
          <button
            key={t}
            aria-pressed={chosen === t}
            onClick={() => (tab === 0 ? M : F)(t)}
          >
            {modes[t][0]}
          </button>
        ))}
      </div>
      <Experiment key={chosen} t={chosen} record={record} />
    </div>
  );
}
