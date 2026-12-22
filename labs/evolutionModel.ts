// One locus, non-overlapping generations. The environmental parameters
// on observation t are those used between t-1 and t.
export type Environment = {
  dark: boolean;
  selection: number;
  mutation: number;
};
export type Genotype = "AA" | "Aa" | "aa";
export type Row = Environment & {
  t: number;
  AA: number;
  Aa: number;
  aa: number;
  p: number;
  q: number;
  changes: number;
};
export type Trial = {
  history: Row[];
  moths: Genotype[];
  seed: number;
  env: Environment;
};
export const maxGeneration = 500;
export const startEnv = { dark: false, selection: 30, mutation: 0 };

// Generate an independent stream per trial so React retries don't resample.
function stream(seed: number) {
  let value = seed >>> 0;
  return {
    random() {
      value = (value + 0x6d2b79f5) >>> 0;
      let z = Math.imul(value ^ (value >>> 15), 1 | value);
      z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    },
    seed: () => value,
  };
}

function observation(
  t: number,
  moths: Genotype[],
  env: Environment,
  changes: number,
) {
  const counts = { AA: 0, Aa: 0, aa: 0 };
  for (const g of moths) counts[g]++;
  const p = (2 * counts.AA + counts.Aa) / 2;
  return { ...counts, ...env, t, changes, p, q: 100 - p };
}

export function startTrial(seed = 32142, env: Environment = startEnv): Trial {
  const rng = stream(seed);
  const moths = Array.from<unknown, Genotype>({ length: 100 }, (_, i) =>
    i < 25 ? "AA" : i < 75 ? "Aa" : "aa",
  );
  for (let i = 99; i > 0; i--) {
    const j = Math.floor(rng.random() * (i + 1));
    [moths[i], moths[j]] = [moths[j], moths[i]];
  }
  return {
    history: [observation(0, moths, env, 0)],
    moths,
    env,
    seed: rng.seed(),
  };
}

export function expectation(r: Row, env: Environment) {
  const wD = env.dark ? 1 : 1 - env.selection / 100;
  const wL = env.dark ? 1 - env.selection / 100 : 1;
  const mu = env.mutation / 100;
  const afterSelection =
    ((2 * r.AA + r.Aa) * wD) / (2 * ((r.AA + r.Aa) * wD + r.aa * wL));
  const afterMutation = mu + (1 - 2 * mu) * afterSelection;
  return { wD, wL, afterSelection, afterMutation };
}

export function nextTrial(trial: Trial): Trial {
  const { env, history } = trial;
  if (history.length > maxGeneration) return trial;
  const rng = stream(trial.seed);
  const { afterSelection } = expectation(history[history.length - 1], env);
  let changes = 0;
  const gamete = () => {
    const dominant = rng.random() < afterSelection;
    if (rng.random() < env.mutation / 100) {
      changes++;
      return !dominant;
    }
    return dominant;
  };
  const moths = Array.from<unknown, Genotype>({ length: 100 }, () => {
    const copies = Number(gamete()) + Number(gamete());
    return copies === 2 ? "AA" : copies ? "Aa" : "aa";
  });
  return {
    history: [...history, observation(history.length, moths, env, changes)],
    moths,
    env,
    seed: rng.seed(),
  };
}
