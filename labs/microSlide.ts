// Coordinates are in micrometres. A seeded lattice keeps each preparation
// stationary when the stage is moved or the objective changes.
export const slides = [
  {
    name: "Gjethja e elodesë",
    kind: "Ind bimor",
    form: "Qeliza drejtkëndore",
    size: "rreth 90 × 35 µm",
    nucleus: "Po, shpesh vështirë të dallohet",
    wall: "Celulozë",
    note: "Kloroplastet e gjelbra përmbajnë klorofil. Vakuola qendrore e shtyn pjesën më të madhe të citoplazmës drejt murit qelizor.",
    objective: 40,
    crop: 1,
    base: "#f4f8ca",
    step: [90, 35],
  },
  {
    name: "Epiteli i gojës",
    kind: "Ind shtazor",
    form: "Qeliza të sheshta, shumëkëndore",
    size: "rreth 50 µm",
    nucleus: "Po, e ngjyrosur në blu",
    wall: "Mungon",
    note: "Në këtë preparat të ngjyrosur, bërthama dallohet më qartë se citoplazma. Vija e hollë tregon kufirin e qelizës, ndërsa vetë membrana është tepër e hollë për t’u dalluar.",
    objective: 40,
    crop: 2,
    base: "#ecf6fa",
    step: [76, 66],
  },
  {
    name: "Gjaku i njeriut",
    kind: "Ind lidhor i lëngshëm",
    form: "Eritrocite në formë disku bikonkav",
    size: "eritrociti rreth 7–8 µm",
    nucleus: "Jo te eritrocitet e pjekura, po te leukocitet",
    wall: "Mungon",
    note: "Qendra më e zbehtë e eritrocitit pasqyron trashësinë më të vogël të diskut në mes. Neutrofilet kanë bërthamë me disa lobe. Pikat më të vogla vjollcë janë trombocite.",
    objective: 100,
    crop: 2,
    base: "#fff5ef",
    step: [10.8, 9.5],
  },
  {
    name: "Lactobacillus",
    kind: "Bakter prokariot",
    form: "Shkopinj të veçuar ose në vargje",
    size: "rreth 0,8 × 4 µm në model",
    nucleus: "Mungon, ADN-ja ndodhet në nukleoid",
    wall: "Peptidoglikan",
    note: "Këto baktere Gram-pozitive duken vjollcë pas ngjyrosjes sipas Gramit. Dallohet forma e jashtme, por jo ribozomet apo ADN-ja. Përmasat ndryshojnë sipas llojit.",
    objective: 100,
    crop: 4,
    base: "#faf5ef",
    step: [14, 12],
  },
  {
    name: "Epiderma e qepës",
    kind: "Ind bimor i bulbit",
    form: "Qeliza të zgjatura",
    size: "rreth 230 × 65 µm",
    nucleus: "Po, pranë periferisë",
    wall: "Celulozë",
    note: "Epiderma e brendshme e bulbit ka mure të dallueshme dhe zakonisht nuk ka kloroplaste. Në preparatin e ngjyrosur, bërthama shihet pranë murit.",
    objective: 10,
    crop: 2,
    base: "#fff2d4",
    step: [230, 65],
  },
];
export type Point = { x: number; y: number };
export type Mark = Point & { name: string };
const tau = 2 * Math.PI;
function seed(x: number, y: number) {
  let h = (Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801) ^ 1184564) >>> 0;
  return () => {
    h = (Math.imul(h ^ (h >>> 16), 0x21f0aaad) + 0x12345) | 0;
    return (h >>> 0) / 4294967296;
  };
}
export function prepare(
  canvas: HTMLCanvasElement,
  id: number,
  diam: number,
  offset: Point,
) {
  const c = canvas.getContext("2d")!;
  const s = canvas.width / diam,
    mid = canvas.width / 2;
  const spec = slides[id],
    [w, h] = spec.step;
  let marks: Mark[] = [];
  const best = [Infinity, Infinity];
  const mark = (k: number, name: string, x = 0, y = 0) => {
    const pt = c.getTransform().transformPoint({ x, y });
    const u = (pt.x / canvas.width) * 100,
      v = (pt.y / canvas.height) * 100;
    const distance = Math.hypot(u - (k ? 61 : 39), v - (k ? 59 : 41));
    if (distance < best[k] && Math.hypot(u - 50, v - 50) < 35) {
      marks[k] = { name, x: u, y: v };
      best[k] = distance;
    }
  };
  c.resetTransform();
  c.fillStyle = spec.base;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.translate(mid - offset.x * s, mid - offset.y * s);
  c.scale(s, s);
  c.rotate(-0.21);
  const ox = offset.x * Math.cos(0.21) - offset.y * Math.sin(0.21);
  const oy = offset.x * Math.sin(0.21) + offset.y * Math.cos(0.21);
  const ellipse = (
    x: number,
    y: number,
    a: number,
    b: number,
    color: string | CanvasGradient,
    ang = 0,
  ) => {
    c.beginPath();
    c.ellipse(x, y, a, b, ang, 0, tau);
    c.fillStyle = color;
    c.fill();
  };
  const outline = (color: string, line: number) => {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.stroke();
  };
  const shade = (radius: number, ...colors: string[]) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, radius);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    return g;
  };
  const rand = seed(id, 5);
  for (let i = 0; i < 1250; i++)
    ellipse(
      ox + (rand() - 0.5) * diam,
      oy + (rand() - 0.5) * diam,
      rand() * diam * 0.002,
      rand() * diam * 0.002,
      "#6d54370e",
    );
  for (
    let j = Math.floor((oy - diam / 2) / h) - 2;
    j <= Math.ceil((oy + diam / 2) / h) + 2;
    j++
  ) {
    const shift = id === 1 && j === 0 ? 0 : (seed(37, j)() - 0.5) * w;
    for (
      let i = Math.floor((ox - diam / 2) / w) - 2;
      i <= Math.ceil((ox + diam / 2) / w) + 2;
      i++
    ) {
      const r = seed(i, j),
        a = i * w + shift,
        b = j * h;
      if (Math.hypot(a - ox, b - oy) > diam * 0.51 + w * 1.3) continue;
      if (
        (id === 2 && r() < 0.22) ||
        (id === 3 && r() < 0.45) ||
        (id === 1 && r() < 0.18 && (i !== 0 || j !== 0))
      )
        continue;
      c.save();
      c.translate(a, b);
      if (id === 0 || id === 4) {
        const onion = id === 4;
        const left = (col: number) =>
          w * col + shift + (seed(col + 73, j)() - 0.5) * w * 0.29 - w / 2;
        const x = left(i) - a,
          dx = left(i + 1) - left(i);
        c.translate(x + dx / 2, 0);
        const wall = onion ? 1.35 : 0.72;
        const path = (d: number) => {
          c.beginPath();
          c.roundRect(
            -dx / 2 + d,
            -h / 2 + d,
            dx - 2 * d,
            h - 2 * d,
            [3, 1.8, 3.7, 2.8],
          );
        };
        path(0.12);
        c.fillStyle = onion
          ? shade(dx * 0.54, "#ffedc8", "#ffdf98", "#e7a250")
          : shade(dx * 0.54, "#f9ffd5", "#d9ef92", "#9dc765");
        c.fill();
        outline(onion ? "#885324" : "#4f7221", wall);
        path(wall * 1.35);
        outline("#ffffffd0", wall);
        path(wall * 2);
        outline(onion ? "#9e641d8a" : "#668527aa", wall * 0.63);
        mark(0, "Muri qelizor", -dx / 2, 0);
        mark(0, "Muri qelizor", 0, -h / 2);
        if (onion) {
          const xx = (r() - 0.5) * dx * 0.73,
            yy = (r() > 0.5 ? 1 : -1) * 19;
          ellipse(xx, yy, 9, 6, "#b36b29c9", 0.24);
          outline("#9e5617", 0.7);
          ellipse(xx - 1, yy, 2.1, 1.7, "#6e4624");
          mark(1, "Bërthama", xx, yy);
          for (let n = 0; n < 100; n++)
            ellipse(
              (r() - 0.5) * (dx - 5),
              (r() - 0.5) * 57,
              r() * 1.1,
              0.57,
              "#91551a32",
            );
        } else {
          for (let k = 0; k < Math.floor(dx * 0.5); k++) {
            const side = k % 4;
            const xx =
              side === 0
                ? (r() > 0.5 ? 1 : -1) * (dx / 2 - 4 - r() * 3)
                : (r() - 0.5) * (dx - 12);
            const yy =
              side === 0 || side === 3
                ? (r() - 0.5) * 25
                : (side === 1 ? 1 : -1) * (13 - r() * 4);
            const angle = r() * tau;
            ellipse(
              xx,
              yy,
              2.4,
              1.7,
              r() > 0.4 ? "#579d10db" : "#3c8311cd",
              angle,
            );
            if (s > 1) {
              outline("#326e0db0", 0.37);
              ellipse(xx - 0.44, yy - 0.55, 0.95, 0.56, "#ecff82a1", angle);
              if (k % 5 === 1) mark(1, "Kloroplasti", xx, yy);
            }
          }
        }
      } else if (id === 1) {
        if (i !== 0 || j !== 0) c.translate((r() - 0.5) * 49, (r() - 0.5) * 40);
        c.rotate(tau * r());
        const corners = Array.from({ length: 8 }, (_, k) => {
          const t = (tau * k) / 8,
            d = 21 + r() * 12;
          return [d * Math.cos(t), d * Math.sin(t) * 0.87];
        });
        c.beginPath();
        corners.forEach(([x, y], k) => {
          const [nx, ny] = corners[(k + 1) % 8];
          if (k === 0) c.moveTo(x, y);
          c.quadraticCurveTo(
            (x + nx) / 2 + 5 * (r() - 0.5),
            (y + ny) / 2 + 6 * (r() - 0.5),
            nx,
            ny,
          );
        });
        c.closePath();
        c.fillStyle = shade(29, "#468bd478", "#62afdb52", "#3c78b88c");
        c.fill();
        outline("#3678a5ad", 0.5);
        mark(1, "Kufiri qelizor", ...(corners[0] as [number, number]));
        c.clip();
        const nucleusX = (r() - 0.5) * 16,
          nucleusY = (r() - 0.5) * 13;
        if (s > 1)
          for (let n = 0; n < 240; n++)
            ellipse(
              (r() - 0.5) * 54,
              (r() - 0.5) * 49,
              0.42,
              0.31,
              "#183e812e",
            );
        c.translate(nucleusX, nucleusY);
        ellipse(0, 0, 4.5, 3.75, shade(5, "#303884", "#254b99", "#4b82c7"));
        ellipse(1.3, -1.2, 1, 1, "#12244eb5");
        mark(0, "Bërthama");
      } else if (id === 2) {
        c.translate((r() - 0.5) * 4, (r() - 0.5) * 3.2);
        if (i % 24 === 0 && j % 24 === 0) {
          ellipse(0, 0, 6.5, 6.4, "#d8c5d8");
          outline("#a590b6", 0.12);
          for (let l = 0; l < 3; l++) {
            ellipse(2.34, 0, 1.7, 2.32, "#553774");
            c.rotate(tau / 3);
          }
          if (s > 2) mark(1, "Neutrofili");
        } else {
          if (r() < 0.05 && s > 1.5)
            ellipse(4.4, 4.6, 1.12, 0.84, "#8c5887", 0.22);
          const d = 3.49 + r() * 0.56;
          ellipse(
            0,
            0,
            d,
            d * 0.94,
            s > 1.5
              ? shade(d, "#fff1e6", "#ffdad6", "#de7b89", "#dc7886", "#e69a92")
              : "#da7684",
          );
          if (s > 1.5) {
            outline("#913c508a", 0.12);
            if (s > 5 || i % 4 === 0) mark(0, "Eritrociti");
          }
        }
      } else {
        c.translate((r() - 0.5) * 8, (r() - 0.5) * 6);
        c.rotate(tau * r());
        const count = r() < 0.68 ? 1 : 2;
        for (let k = 0; k < count; k++) {
          const d = 3.35 + r() * 1.1;
          c.beginPath();
          c.roundRect(-d / 2, -0.4, d, 0.8, 0.39);
          c.fillStyle = r() > 0.5 ? "#693a98" : "#503488";
          c.fill();
          if (s > 3) {
            outline("#582367", 0.05);
            c.fillStyle = "#b79cc57a";
            c.fillRect(-d / 2 + 0.44, -0.24, d - 0.88, 0.11);
            if (!k)
              mark(
                count - 1,
                count === 1 ? "Bakteri" : "Çift bakteresh",
                count === 1 ? 0 : d * 0.5,
              );
          }
          c.translate(d / 2, 0);
          c.rotate((r() - 0.5) * 0.45);
          c.translate(2.28, 0);
        }
      }
      c.restore();
    }
  }
  c.resetTransform();
  return marks;
}
