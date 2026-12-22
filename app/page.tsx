"use client";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  ChevronRight,
  Sun,
  Moon,
  Menu,
  NotebookPen,
  Presentation,
  BookOpen,
  X,
  ChevronLeft,
  House,
  Download,
  Plus,
  Trash2,
  PanelLeft,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { icons, names, tabs, lessons } from "./content";
import Cell from "../labs/Cell";
const Division = dynamic(() => import("../labs/Division"));
const Explorer = dynamic(() => import("../labs/Explorer"));
// Keep the original lab IDs so previously saved notes retain their titles.
const labs = {
  0: Cell,
  2: dynamic(() => import("../labs/Molecular")),
  3: dynamic(() => import("../labs/Metabolism")),
  4: dynamic(() => import("../labs/Microscope")),
};
type LabId = keyof typeof labs | 9;
const visible: LabId[] = [0, 9, 2, 3, 4];
type Note = { date: string; lab: number; text: string };
type Data = {
  notes: Note[];
  reports: string[];
  dark: boolean;
  exp: number;
  hyp: string;
  obs: string[];
  end: string;
  draft: string;
};
const init: Data = {
  notes: [],
  reports: [],
  dark: false,
  exp: 1,
  hyp: "",
  obs: [],
  end: "",
  draft: "",
};
export default function App() {
  const [m, A] = useState<LabId>(0),
    [t, T] = useState(0),
    [data, D] = useState(init),
    [ready, Q] = useState(false),
    [drawer, U] = useState(""),
    [menu, H] = useState(false),
    [show, V] = useState(false),
    [toast, F] = useState(""),
    [compact, C] = useState(false);
  const timer = useRef(0),
    notify = (s: string) => {
      F(s);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => F(""), 3000);
    };
  const edit = (v: Partial<Data>) => D((d) => ({ ...d, ...v }));
  useEffect(() => {
    try {
      D({ ...init, ...JSON.parse(localStorage.biolabXI || "{}") });
    } catch {}
    Q(true);
    let esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        H(false);
        V(false);
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", data.dark);
    try {
      localStorage.biolabXI = JSON.stringify(data);
    } catch {
      notify("Ruajtja lokale nuk është e mundur. Eksporto shënimet.");
    }
  }, [ready, data]);
  const { notes, reports, draft } = data;
  function go(i: LabId) {
    A(i);
    T(0);
    H(false);

    scrollTo(0, 0);
  }
  const navigate = (j: number) => {
    T(j);
    scrollTo(0, 0);
    document
      .querySelectorAll(".labtabs button")
      [j]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const present = () => {
    if (show) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } else document.documentElement.requestFullscreen?.().catch(() => {});
    V(!show);
  };
  const record = (text: string) => {
    edit({
      notes: [
        { date: new Date().toLocaleString("sq-AL"), lab: m, text },
        ...notes,
      ],
    });
    notify("Shënimi u ruajt në fletore.");
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "BioLab · Fletore laboratorike\n\n" +
            [
              ...reports,
              ...notes.map(
                (n) => n.date + " · " + names[n.lab] + "\n" + n.text,
              ),
            ].join("\n\n"),
        ],
        { type: "text/plain;charset=utf-8" },
      ),
    );
    a.download = "BioLab-fletore.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  };
  const Lab = m === 0 && t >= 2 ? Division : m === 9 ? Cell : labs[m],
    summary = t === tabs[m].length;
  return (
    <div className={show ? "present" : ""}>
      {menu && (
        <button
          aria-label="Mbyll menynë"
          className="dim"
          onClick={() => H(false)}
        />
      )}
      {!show && (!compact || menu) && (
        <aside className={"rail " + (menu ? "open" : "")}>
          <button className="brand" onClick={() => go(0)}>
            <svg width="35" height="37" viewBox="0 0 40 40" fill="none">
              {[0, 60, 120].map((v, i) => (
                <ellipse
                  key={v}
                  cx="20"
                  cy="20"
                  rx="8"
                  ry="17.5"
                  transform={"rotate(" + v + " 20 20)"}
                  stroke={["#1d64ef", "#488cf9", "#224eca"][i]}
                  strokeWidth="3.3"
                />
              ))}
              <circle cx="20" cy="20" r="3.6" fill="#2463eb" />
            </svg>
            BioLab
          </button>
          <nav>
            {visible.map((i) => {
              const Icon = icons[i];
              return (
                <div key={i}>
                  {i === 0 && <small>Laboratorët</small>}
                  <button
                    className={"navitem " + (i === m ? "sel" : "")}
                    onClick={() => go(i)}
                  >
                    <Icon size={19} />
                    {names[i]}
                  </button>
                </div>
              );
            })}
          </nav>
          <div className="railfoot">
            <div>
              <button
                className="navitem"
                onClick={() => {
                  U("Burimet shkencore");
                  H(false);
                }}
              >
                <BookOpen size={18} />
                Burimet
              </button>
              <button
                className="navitem"
                onClick={() => edit({ dark: !data.dark })}
              >
                {data.dark ? <Sun size={18} /> : <Moon size={18} />}
                {data.dark ? "Tema e çelët" : "Tema e errët"}
              </button>
            </div>
          </div>
        </aside>
      )}
      <main className="stage" style={compact ? { margin: 0 } : {}}>
        <header className="mast">
          <div className="rowx">
            <button
              aria-label="Menuja"
              className="iconbtn"
              onClick={() => (innerWidth <= 1120 ? H(true) : C(!compact))}
              style={show ? { display: "none" } : {}}
            >
              <PanelLeft size={18} />
            </button>
            <span className="wide muted">Biologji XI</span>
            <ChevronRight className="wide muted" size={14} />
            <span>Laboratori virtual</span>
          </div>
          <div className="rowx">
            <button
              className="btn"
              aria-label="Fletorja"
              onClick={() => U("Fletorja")}
            >
              <NotebookPen size={16} />
              <span className="wide">
                Fletorja{notes.length ? " (" + notes.length + ")" : ""}
              </span>
            </button>
            <button className="btn primary" onClick={present}>
              {show ? <X size={16} /> : <Presentation size={16} />}
              {show ? "Përfundo" : "Prezanto"}
            </button>
          </div>
        </header>
        {show && (
          <div className="ends guide">
            <button
              className="btn"
              disabled={!t}
              onClick={() => navigate(t - 1)}
            >
              <ChevronLeft size={18} />
              Prapa
            </button>
            <div>
              <b>
                {summary
                  ? "Përmbledhje"
                  : t + 1 + " / " + tabs[m].length + " · " + tabs[m][t]}
              </b>
              <div>{lessons[m][t]}</div>
            </div>
            <button
              className="btn"
              onClick={() => (summary ? present() : navigate(t + 1))}
            >
              {summary ? "Mbyll" : "Hapi tjetër"}
              <ChevronRight size={18} />
            </button>
          </div>
        )}
        <div className="bodylab">
          <h1>{names[m]}</h1>
          <div className="labtabs" role="tablist">
            {tabs[m].map((name, i) => (
              <button
                role="tab"
                key={name}
                aria-selected={t === i}
                onClick={() => navigate(i)}
              >
                {name}
              </button>
            ))}
          </div>
          {summary ? (
            <section className="study">
              <h2>Përmbledhje</h2>
              {tabs[m].map((a, i) => (
                <button
                  className="box answer"
                  key={a}
                  onClick={() => navigate(i)}
                >
                  <b>{a}</b>
                  {lessons[m][i]}
                </button>
              ))}
              <h3>{lessons[m][t]}</h3>
              <button className="btn primary" onClick={() => navigate(0)}>
                Përsërit prezantimin
              </button>
            </section>
          ) : m === 9 ? (
            <Explorer key={t} tab={t} record={record} />
          ) : (
            <Lab key={m === 0 ? t : m} tab={t} record={record} />
          )}
        </div>
      </main>
      <Dialog.Root open={!!drawer} onOpenChange={(o) => !o && U("")}>
        <Dialog.Portal>
          <Dialog.Overlay className="dim" style={{ zIndex: 50 }} />
          <Dialog.Content className="drawer" aria-describedby={undefined}>
            <div className="ends mb-5">
              <Dialog.Title>{drawer}</Dialog.Title>
              <Dialog.Close aria-label="Mbyll" className="iconbtn">
                <X size={19} />
              </Dialog.Close>
            </div>
            {drawer === "Fletorja" ? (
              <>
                <p className="muted">
                  Shënimet dhe raportet ruhen në këtë shfletues.
                </p>
                <label htmlFor="draft">Shënim i ri · {names[m]}</label>
                <textarea
                  id="draft"
                  value={draft}
                  onChange={(e) => edit({ draft: e.target.value })}
                />
                <div className="ends mt-2 mb-5">
                  <button
                    className="btn"
                    disabled={!notes.length && !reports.length}
                    onClick={download}
                  >
                    <Download size={16} />
                    Eksporto
                  </button>
                  <button
                    className="btn primary"
                    disabled={!draft.trim()}
                    onClick={() => {
                      record(draft);
                      edit({ draft: "" });
                    }}
                  >
                    <Plus size={16} />
                    Shto shënim
                  </button>
                </div>
                {notes.map((v, i) => (
                  <div key={i} className="py-4 border-t border-[var(--line)]">
                    <div className="ends">
                      <small className="muted">
                        {names[v.lab]} · {v.date}
                      </small>
                      <button
                        aria-label="Fshi shënimin"
                        className="iconbtn"
                        onClick={() =>
                          confirm("Ta fshish këtë shënim?") &&
                          edit({ notes: notes.filter((_, j) => i !== j) })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <p className="whitespace-pre-wrap break-words">{v.text}</p>
                  </div>
                ))}
              </>
            ) : (
              <>
                <p>
                  Modelet thjeshtojnë përmasat, kohën dhe numrin e molekulave.
                  Ngjyrat dallojnë strukturat. Për hollësi, lexo kapitujt
                  përkatës në anglisht.
                </p>
                <h3 className="mt-5">OpenStax · Biology 2e</h3>
                {[
                  "4-3-eukaryotic-cells",
                  "12-3-laws-of-inheritance",
                  "15-5-ribosomes-and-protein-synthesis",
                  "7-4-oxidative-phosphorylation",
                  "4-1-studying-cells",
                  "19-1-population-evolution",
                  "11-1-the-process-of-meiosis",
                  "14-3-basics-of-dna-replication",
                ].map(
                  (v, i) =>
                    i !== 1 &&
                    i !== 5 && (
                      <a
                        key={v}
                        target="_blank"
                        rel="noreferrer"
                        href={
                          "https://openstax.org/books/biology-2e/pages/" + v
                        }
                      >
                        {i < 6
                          ? names[i]
                          : i === 6
                            ? "Mejoza"
                            : "Replikimi i ADN-së"}{" "}
                        ↗
                      </a>
                    ),
                )}
                <h3>Biblioteka Kombëtare e Mjekësisë</h3>
                <a
                  href="https://www.ncbi.nlm.nih.gov/books/NBK545157/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Hilomikronet ↗
                </a>
                <a
                  href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7545035/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Metabolizmi energjetik ↗
                </a>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {toast && (
        <div role="status" className="notice">
          {toast}
        </div>
      )}
    </div>
  );
}
