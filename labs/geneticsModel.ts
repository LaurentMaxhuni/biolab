export type Trait = "mono" | "di" | "test" | "abo" | "flower" | "poly";
export function parents(t: Trait) {
  if (t === "abo") return ["AA", "Ai", "BB", "Bi", "AB", "ii"];
  if (t === "flower") return ["RR", "RW", "WW"];
  if (t === "test") return ["YY", "Yy"];
  return (
    t === "poly" ? ["A", "B", "C"] : t === "di" ? ["Y", "R"] : ["Y"]
  ).reduce(
    (pairs, x) =>
      pairs.flatMap((p) => [
        p + x + x,
        p + x + x.toLowerCase(),
        p + x.toLowerCase().repeat(2),
      ]),
    [""],
  );
}
// Keep duplicate gametes so that every cell of a square has the same probability.
export function gametes(parent: string): string[] {
  return parent
    ? Array.from(parent.slice(0, 2)).flatMap((a) =>
        gametes(parent.slice(2)).map((g) => a + g),
      )
    : [""];
}
export function symbol(g: string, t: Trait) {
  return t === "abo"
    ? g.replace(/A/g, "Iᴬ").replace(/B/g, "Iᴮ")
    : t === "flower"
      ? g.replace(/R/g, "Cᴿ").replace(/W/g, "Cᵂ")
      : g;
}
export function phenotype(g: string, t: Trait) {
  if (t === "abo")
    return "Grupi " + (g.replace(/i/g, "").replace(/(.)\1/, "$1") || "O");
  if (t === "flower")
    return g === "RR" ? "E kuqe" : g === "WW" ? "E bardhë" : "Rozë";
  if (t === "poly") return String(g.replace(/[a-z]/g, "").length);
  return (
    (g.includes("Y") ? "E verdhë" : "E gjelbër") +
    (t === "di" ? (g.includes("R") ? ", e rrumbullakët" : ", e rrudhur") : "")
  );
}
export function cross(a: string, b: string, t: Trait) {
  return gametes(a).flatMap((left) =>
    gametes(b).map((top) => {
      const gene = Array.from(left, (x, i) => [x, top[i]].sort().join("")).join(
        "",
      );
      return { left, top, gene, trait: phenotype(gene, t) };
    }),
  );
}
export function simulate(length: number, n: number) {
  const counts = Array<number>(length).fill(0);
  for (let i = 0; i < n; i++) counts[Math.floor(Math.random() * length)]++;
  return counts;
}
