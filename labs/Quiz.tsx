"use client";
import { useState, useEffect } from "react";
import { ArrowRight, BookPlus, Check, RotateCcw, X } from "lucide-react";
import { cross, parents, symbol, type Trait } from "./geneticsModel";
import "./quiz.css";

const topics = [
  "Gjenetika",
  "Biologjia molekulare",
  "Biologjia qelizore",
  "Metabolizmi",
  "Mikroskopia",
  "Evolucioni",
];
const levels = ["Bazë", "I avancuar"];
type Question = [string, string, string, string, string];
const bank: Question[][] = [
  [],
  [
    [
      "Cila bazë çiftohet me adeninën në ADN?",
      "Timina",
      "Uracili",
      "Citozina",
      "A dhe T lidhen me dy lidhje hidrogjenore. Citozina çiftohet me guaninën, kurse në ARN uracili zë vendin e timinës.",
    ],
    [
      "Cili proces prodhon ARN nga një varg model i ADN-së?",
      "Transkriptimi",
      "Translacioni",
      "Replikimi",
      "ARN-polimeraza sintetizon ARN gjatë transkriptimit. Replikimi kopjon ADN-në, ndërsa translacioni përdor informacionin e ARNm-së për të ndërtuar një polipeptid.",
    ],
    [
      "Cila strukturë lexon kodonet e ARNm-së?",
      "Ribozomi",
      "Centriola",
      "Lizozomi",
      "Ribozomi bashkërendon leximin e kodoneve me sjelljen e aminoacideve nga ARNt-ja. Centriolat lidhen me mikrotubulat dhe lizozomet me tretjen qelizore.",
    ],
    [
      "Vargu model i ADN-së është 3′–TAC GGA–5′. Cili është transkripti?",
      "5′–AUG CCU–3′",
      "5′–UAC GGA–3′",
      "5′–ATG CCT–3′",
      "ARN-polimeraza lexon modelin në drejtimin 3′ → 5′. Vargu i ri është komplementar dhe përmban U në vend të T.",
    ],
    [
      "Cili ndryshim e zhvendos kornizën e leximit brenda një sekuence koduese?",
      "Shtimi i dy nukleotideve",
      "Heqja e tre nukleotideve",
      "Zëvendësimi i një baze",
      "Kodonet lexohen në treshe. Shtimi ose heqja e një numri që nuk është shumëfish i treshit ndryshon grupimin e kodoneve pas mutacionit.",
    ],
    [
      "Pse njëri varg sintetizohet me fragmente të Okazakit?",
      "ADN-polimeraza zgjat vargun vetëm në drejtimin 5′ → 3′",
      "Të dy vargjet janë paralele",
      "Vetëm njëri varg ka timinë",
      "Vargjet janë antiparalele. Përballë lëvizjes së pirunit të replikimit, njëri varg kopjohet pjesë-pjesë dhe ligaza bashkon fragmentet.",
    ],
  ],
  [
    [
      "Cila strukturë gjendet zakonisht në qelizën bimore dhe mungon te ajo shtazore?",
      "Muri prej celuloze",
      "Membrana plazmatike",
      "Mitokondria",
      "Muri prej celuloze i jep mbështetje qelizës bimore. Të dy llojet e qelizave zakonisht kanë membranë plazmatike dhe mitokondri.",
    ],
    [
      "Ku ndodh fotosinteza te qelizat e gjelbra të gjethes?",
      "Në kloroplaste",
      "Në mitokondri",
      "Në bërthamë",
      "Kloroplastet kanë klorofil në membranat e tilakoideve. Mitokondritë kryejnë frymëmarrjen qelizore, ndërsa bërthama ruan shumicën e ADN-së.",
    ],
    [
      "Sa bashkësi kromozomesh ka një qelizë haploide?",
      "Një (n)",
      "Dy (2n)",
      "Katër (4n)",
      "Haploidia n tregon një bashkësi kromozomesh. Diploidia 2n tregon dy. Numri i kromatideve nuk e përcakton ploidinë.",
    ],
    [
      "Një qelizë ka 2n = 8. Sa kromozome dhe kromatide ka secila qelizë pas mejozës I?",
      "4 kromozome, 8 kromatide",
      "8 kromozome, 8 kromatide",
      "4 kromozome, 4 kromatide",
      "Ndarja e parë ndan homologët. Secili nga katër kromozomet ende ka dy kromatide motra, të cilat ndahen në mejozën II.",
    ],
    [
      "Mes cilave struktura ndodh zakonisht krosingoveri mejotik?",
      "Kromatideve jomotra të kromozomeve homologe",
      "Dy centromereve",
      "Kromozomeve johomologe",
      "Në profazën I çiftëzohen homologët. Shkëmbimi i segmenteve përkatëse midis kromatideve jomotra krijon kombinime të reja alelesh.",
    ],
    [
      "Çfarë i ndodh një qelize diploide gjatë fazës S?",
      "Dyfishohet ADN-ja, ploidia mbetet 2n",
      "Ploidia bëhet 4n",
      "Ploidia bëhet n",
      "Çdo kromozom krijon dy kromatide motra. Sasia e ADN-së rritet nga 2C në 4C, por numri i bashkësive homologe nuk ndryshon.",
    ],
  ],
  [
    [
      "Ku zhvillohet glikoliza?",
      "Në citosol",
      "Në matricën mitokondriale",
      "Në aparatin e Golxhit",
      "Glikoliza ndodh në citosol. Cikli i Krebsit zhvillohet kryesisht në matricën mitokondriale, kurse aparati i Golxhit përpunon dhe shpërndan produkte qelizore.",
    ],
    [
      "Kush i pranon elektronet në fund të zinxhirit të frymëmarrjes aerobe?",
      "Oksigjeni",
      "Dioksidi i karbonit",
      "ATP-ja",
      "Oksigjeni merr elektrone dhe protone për të formuar ujë. CO₂ çlirohet gjatë dekarboksilimit, ndërsa ATP-ja formohet nga ADP-ja dhe fosfati.",
    ],
    [
      "Çfarë transportojnë kryesisht hilomikronet e sapoformuara?",
      "Trigliceride nga ushqimi",
      "Oksigjen",
      "ADN",
      "Hilomikronet janë lipoproteina që formohen në qelizat e zorrës së hollë dhe kalojnë përmes limfës në gjak. Oksigjenin e transporton kryesisht hemoglobina.",
    ],
    [
      "Sa ATP fitohen neto nga glikoliza e tri molekulave të glukozës?",
      "6 ATP",
      "12 ATP",
      "3 ATP",
      "Për çdo glukozë prodhohen 4 ATP, por shpenzohen 2 ATP. Fitimi neto është 3 × (4 − 2) = 6 ATP.",
    ],
    [
      "Sa cikle të β-oksidimit nevojiten për një acid yndyror të ngopur me 16 atome C?",
      "7 cikle",
      "8 cikle",
      "16 cikle",
      "Zinxhiri ndahet në 16/2 = 8 njësi acetil-CoA. Cikli i fundit jep dy njësi, prandaj duhen 8 − 1 = 7 cikle.",
    ],
    [
      "Sa NADH jep vetëm cikli i Krebsit për dy acetil-CoA?",
      "6 NADH",
      "3 NADH",
      "8 NADH",
      "Një rrotullim jep 3 NADH, 1 FADH₂ dhe 1 GTP ose ATP. Dy rrotullime japin 6 NADH. NADH nga oksidimi i piruvatit llogaritet veçmas.",
    ],
  ],
  [
    [
      "Cili rregullim e bën më të qartë një pamje të turbullt?",
      "Fokusi",
      "Vetëm ndriçimi",
      "Vetëm zmadhimi",
      "Fokusi sjell preparatin në planin e duhur optik. Ndriçimi ndryshon dritën, ndërsa zmadhimi vetëm mund ta zmadhojë turbullirën.",
    ],
    [
      "Çfarë forme kanë zakonisht bakteret e gjinisë Lactobacillus?",
      "Shkopinj",
      "Sfera",
      "Disqe bikonkave",
      "Laktobacilet janë zakonisht në formë shkopi. Bakteret sferike quhen koke. Eritrocitet e njeriut kanë formë disku bikonkav.",
    ],
    [
      "Cila njësi është e përshtatshme për madhësinë e një qelize epiteliale?",
      "Mikrometri",
      "Metri",
      "Kilometri",
      "Shumë qeliza epiteliale kanë përmasa prej dhjetëra mikrometrash. Një mikrometër është një e milionta e metrit.",
    ],
    [
      "Okulari zmadhon 10× dhe objektivi 40×. Sa është zmadhimi i përgjithshëm?",
      "400×",
      "50×",
      "4×",
      "Zmadhimet shumëzohen. Objektivi formon figurën e parë dhe okulari e zmadhon atë edhe 10 herë.",
    ],
    [
      "Në zmadhim 100× fusha ka diametër 2 mm. Sa bëhet në 400× me të njëjtin okular?",
      "0,5 mm",
      "8 mm",
      "2 mm",
      "Diametri i fushës është në përpjesëtim të zhdrejtë me zmadhimin. 2 × 100/400 = 0,5 mm.",
    ],
    [
      "Dy pika janë më afër se kufiri i rezolucionit. Çfarë sjell vetëm zmadhimi digjital?",
      "Një figurë më të madhe pa ndarje të pikave",
      "Dy pika të dallueshme",
      "Rezolucion optik më të lartë",
      "Zmadhimi digjital nuk shton informacion optik. Fuqia ndarëse varet ndër të tjera nga gjatësia e valës dhe apertura numerike.",
    ],
  ],
  [
    [
      "Çfarë ndryshon kur një popullatë evoluon gjenetikisht?",
      "Frekuencat e aleleve gjatë brezave",
      "Ushqimi i një individi",
      "Mosha e një individi",
      "Evolucioni gjenetik përshkruan ndryshime të trashëgueshme në popullatë. Një ndryshim i përkohshëm i individit nuk mjafton.",
    ],
    [
      "Çfarë krijon alele të reja?",
      "Mutacioni",
      "Përzgjedhja e aleleve ekzistuese",
      "Zhvendosja rastësore e frekuencave",
      "Mutacioni ndryshon sekuencën e ADN-së. Përzgjedhja dhe drifti gjenetik ndryshojnë frekuencat e varianteve ekzistuese.",
    ],
    [
      "Çfarë favorizon përzgjedhja natyrore?",
      "Tipare të trashëgueshme që rrisin suksesin riprodhues",
      "Gjithmonë trupin më të madh",
      "Gjithmonë alelet dominante",
      "Rëndësi ka numri relativ i pasardhësve që kontribuojnë në brezin tjetër. Dobishmëria e tiparit varet nga mjedisi.",
    ],
    [
      "Në 100 individë diploidë ka 30 AA, 40 Aa dhe 30 aa. Sa është frekuenca e A?",
      "0,50",
      "0,30",
      "0,70",
      "Numëro kopjet e alelit. p = (2 × 30 + 40)/(2 × 100) = 0,50. Vlera 0,70 është pjesa e individëve me të paktën një A.",
    ],
    [
      "Në ekuilibrin Hardy–Weinberg, q = 0,2. Sa pritet të jetë frekuenca e heterozigotëve?",
      "0,32",
      "0,04",
      "0,64",
      "p = 1 − q = 0,8. Heterozigotët shfaqen me frekuencë 2pq = 0,32. Vlerat q² dhe p² u përkasin homozigotëve.",
    ],
    [
      "Në cilën popullatë pritet drift gjenetik më i fortë, me kushte të tjera të njëjta?",
      "Në atë me 20 individë riprodhues",
      "Në atë me 2 000 individë riprodhues",
      "Në të dyja njësoj",
      "Në popullata të vogla, rastësia në transmetimin e aleleve mund të ndryshojë më shumë frekuencat nga një brez në tjetrin.",
    ],
  ],
];
function shuffle<T>(values: T[]) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function genetics(difficulty: number): Question[] {
  const kinds: Trait[] = difficulty
    ? ["di", "abo", "poly"]
    : ["mono", "flower", "test"];
  return kinds.map((kind): Question => {
    const opts = parents(kind);
    const a = shuffle(opts)[0];
    const b = kind === "test" ? "yy" : shuffle(opts)[0];
    const cells = cross(a, b, kind);
    const key = kind === "poly" || kind === "abo" ? "trait" : "gene";
    const fmt = (g: string) => symbol(g, kind);
    const target = shuffle(cells)[0][key];
    const count = cells.filter((c) => c[key] === target).length;
    const targetText =
      kind === "poly"
        ? target + " njësi pigmenti"
        : kind === "abo"
          ? target
          : fmt(target);
    const wrong = shuffle(
      [0, 1, 2, 3, 4, 6, 8, 9, 12, 16, 20, 32, 48, 64].filter(
        (x) => x <= cells.length && x !== count,
      ),
    );
    const value = (x: number) => x + "/" + cells.length;
    const lead =
      kind === "poly"
        ? "Çdo shkronjë e madhe shton një njësi pigmenti. "
        : kind === "flower"
          ? "Cᴿ jep ngjyrë të kuqe dhe Cᵂ të bardhë. "
          : "";
    const independent =
      kind === "poly" || kind === "di" ? " Supozo shpërndarje të pavarur." : "";
    const detail =
      kind === "abo"
        ? "Iᴬ dhe Iᴮ shprehen së bashku, ndërsa grupi O kërkon dy alele i."
        : kind === "poly"
          ? "Numëro shkronjat e mëdha në çdo kombinim të tri çifteve të aleleve."
          : "Secili prind jep një alel për çdo gjen. Numëro të gjitha kutitë që japin gjenotipin e kërkuar, edhe kur gametet përsëriten.";
    const examples = Array.from(
      new Set(
        cells
          .filter((c) => c[key] === target)
          .map((c) => fmt(c.left) + " × " + fmt(c.top)),
      ),
    ).slice(0, 3);
    return [
      lead +
        fmt(a) +
        " × " +
        fmt(b) +
        ". Sa është P(" +
        targetText +
        ")?" +
        independent,
      value(count),
      value(wrong[0]),
      value(wrong[1]),
      detail +
        " Nga " +
        cells.length +
        " kutitë e barasmundshme, " +
        count +
        " japin rezultatin e kërkuar. P = " +
        value(count) +
        ". Bashkime të mundshme të gameteve — " +
        examples.join(", ") +
        ".",
    ];
  });
}
type Score = { topic: number; level: number; points: number; date: string };
const store = "biolab.quiz.v1";
function round(topic: number, level: number) {
  const qs =
    topic === 0 ? genetics(level) : bank[topic].slice(level * 3, level * 3 + 3);
  return shuffle(qs).map(([text, answer, b, c, reason]) => ({
    text,
    answer,
    options: shuffle([answer, b, c]),
    reason,
  }));
}
export default function Quiz({
  tab,
  record,
}: {
  tab: number;
  record: (s: string) => void;
}) {
  const [topic, T] = useState(0),
    [level, L] = useState(0);
  const [history, H] = useState<Score[]>([]);
  const [qs, Q] = useState<ReturnType<typeof round>>([]);
  const [index, I] = useState(0),
    [picked, P] = useState(""),
    [points, S] = useState(0);
  const [error, E] = useState(false);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(store) || "[]");
      if (Array.isArray(data))
        H(
          data.filter(
            (x) =>
              x &&
              topics[x.topic] &&
              levels[x.level] &&
              Number.isInteger(x.points) &&
              x.points >= 0 &&
              x.points <= 3,
          ),
        );
    } catch {
      E(true);
    }
  }, []);
  function start(t = topic, l = level) {
    Q(round(t, l));
    T(t);
    L(l);
    I(0);
    P("");
    S(0);
  }
  const q = qs[index];
  function choose(choice: string) {
    if (!q || picked) return;
    const pointsNow = points + Number(choice === q.answer);
    P(choice);
    S(pointsNow);
    if (index === qs.length - 1) {
      const next = [
        {
          topic,
          level,
          points: pointsNow,
          date: new Date().toLocaleDateString("sq-AL"),
        },
        ...history,
      ];
      H(next);
      try {
        localStorage.setItem(store, JSON.stringify(next));
        E(false);
      } catch {
        E(true);
      }
    }
  }
  const correct = history.reduce((s, x) => s + x.points, 0);
  const result = topics[topic] + " · " + levels[level] + " · " + points + "/3";
  return (
    <div className="bquiz">
      {error && (
        <p role="alert">
          Nuk u arrit të përdorej ruajtja lokale. Rezultatet e reja mund të
          humbasin pas rifreskimit.
        </p>
      )}
      {tab === 1 ? (
        <section className="box">
          <h2>Rezultatet e mia</h2>
          <p>
            {history.length
              ? history.length +
                " kuize të përfunduara · " +
                correct +
                " përgjigje të sakta nga " +
                history.length * 3
              : "Përfundo një kuiz që të regjistrohet rezultati i parë në këtë pajisje."}
          </p>
          <div className="bq-stat">
            <strong>Moduli</strong>
            {levels.map((x) => (
              <b key={x}>{x}</b>
            ))}
          </div>
          {topics.map((name, i) => (
            <div className="bq-stat" key={name}>
              <b>{name}</b>
              {levels.map((l, j) => {
                const list = history.filter(
                  (x) => x.topic === i && x.level === j,
                );
                const percent = list.length
                  ? Math.round(
                      (100 * list.reduce((sum, x) => sum + x.points, 0)) /
                        (3 * list.length),
                    )
                  : 0;
                return (
                  <div key={l}>
                    {list.length ? percent + "%" : "—"}
                    <progress
                      aria-label={name + " · " + l}
                      value={percent}
                      max={100}
                    />
                  </div>
                );
              })}
            </div>
          ))}
          {history.length > 0 && (
            <>
              <h3>Dhjetë përpjekjet e fundit</h3>
              {history.slice(0, 10).map((s, i) => (
                <div className="bq-row" key={i}>
                  <span>
                    {topics[s.topic]} · {levels[s.level]}
                  </span>
                  <span>
                    {s.date} · <b>{s.points}/3</b>
                  </span>
                </div>
              ))}
            </>
          )}
        </section>
      ) : (
        <>
          <section className="box bq-controls">
            <label>
              Moduli
              <select
                value={topic}
                onChange={(e) => {
                  T(+e.target.value);
                  Q([]);
                }}
              >
                {topics.map((t, i) => (
                  <option key={t} value={i}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Niveli
              <select
                value={level}
                onChange={(e) => {
                  L(+e.target.value);
                  Q([]);
                }}
              >
                {levels.map((t, i) => (
                  <option key={t} value={i}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn primary" onClick={() => start()}>
              {qs.length ? (
                <>
                  <RotateCcw size={16} />
                  Rifillo
                </>
              ) : (
                <>
                  Fillo kuizin
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </section>
          {!qs.length ? (
            <section className="box">
              <h2>{topics[topic]}</h2>
              <p>
                {
                  [
                    "Zbato rregullat e trashëgimisë në kryqëzime të gjeneruara rastësisht.",
                    "Ndiq kalimin e informacionit nga ADN-ja te proteina.",
                    "Dallo organelet dhe ndiq kromozomet gjatë ndarjes qelizore.",
                    "Lidh proceset biokimike me shndërrimet e energjisë.",
                    "Interpreto pamjet dhe matjet mikroskopike.",
                    "Shpjego si ndryshojnë popullatat gjatë brezave.",
                  ][topic]
                }
              </p>
              <div className="bq-row">
                <b>3 pyetje · Pa kufi kohor</b>
                <span>Për çdo përgjigje do të marrësh një shpjegim.</span>
              </div>
            </section>
          ) : q ? (
            <section className="box">
              <div className="bq-row">
                <b>Pyetja {index + 1} nga 3</b>
                <span>{points} / 3 pikë</span>
              </div>
              <progress
                value={index + Number(!!picked)}
                max={3}
                aria-label="Pyetjet e zgjidhura"
              />
              <h2>{q.text}</h2>
              <div className="bq-answers">
                {q.options.map((opt, i) => (
                  <button
                    key={opt}
                    className={
                      picked
                        ? opt === q.answer
                          ? "right"
                          : opt === picked
                            ? "wrong"
                            : ""
                        : ""
                    }
                    disabled={!!picked}
                    onClick={() => choose(opt)}
                  >
                    <span>{"ABC"[i]}</span>
                    {opt}
                    {picked &&
                      (opt === q.answer ? (
                        <Check size={18} />
                      ) : opt === picked ? (
                        <X size={18} />
                      ) : null)}
                  </button>
                ))}
              </div>
              {picked && (
                <div className="bq-feedback" role="status">
                  <b>
                    {picked === q.answer
                      ? "Saktë!"
                      : "Përgjigjja e saktë është " + q.answer + "."}
                  </b>
                  <p>{q.reason}</p>
                </div>
              )}
              {picked && (
                <button
                  className="btn primary"
                  onClick={() => {
                    P("");
                    I(index + 1);
                  }}
                >
                  {index === 2 ? "Shih rezultatin" : "Pyetja tjetër"}
                  <ArrowRight size={16} />
                </button>
              )}
            </section>
          ) : (
            <section className="box">
              <h2>{result}</h2>
              <p>
                {points === 3
                  ? "I zgjidhe saktë të tria pyetjet."
                  : "Rishiko shpjegimet në laborator dhe provo përsëri."}
              </p>
              <div className="bq-row">
                <button
                  className="btn"
                  onClick={() =>
                    record(
                      "Kuizi · " +
                        result +
                        "\n" +
                        qs.map((x) => x.text + " → " + x.answer).join("\n"),
                    )
                  }
                >
                  <BookPlus size={16} />
                  Shëno në fletore
                </button>
                <button
                  className="btn primary"
                  onClick={() => start(topic, level ? 1 : points === 3 ? 1 : 0)}
                >
                  {points === 3 && !level
                    ? "Kalo në nivelin e avancuar"
                    : "Provo përsëri"}
                  <ArrowRight size={16} />
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
