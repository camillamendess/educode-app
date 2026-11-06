// Cada nível exige 100 XP a mais que o anterior:
// Nível 1: 0 XP | Nível 2: 100 | Nível 3: 300 | Nível 4: 600 | Nível 5: 1000
// Fórmula: XP total para chegar ao nível n = 50 * n * (n - 1)

export function xpToReachLevel(level: number): number {
  return 50 * level * (level - 1);
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xpToReachLevel(level + 1) <= xp) level++;
  return level;
}

const LEVEL_TITLES = [
  "Primeiro contato",
  "Iniciante",
  "Aprendiz",
  "Praticante",
  "Dev em formação",
];

/** Nome do nível exibido junto ao número (ex.: "Nível 2 · Iniciante") */
export function levelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1];
}

export interface LevelProgress {
  level: number;
  /** XP acumulado dentro do nível atual */
  current: number;
  /** XP necessário para passar do nível atual para o próximo */
  needed: number;
  /** Fração de 0 a 1, para barras de progresso */
  ratio: number;
}

export function levelProgress(xp: number): LevelProgress {
  const level = levelFromXp(xp);
  const start = xpToReachLevel(level);
  const needed = xpToReachLevel(level + 1) - start;
  const current = xp - start;
  return { level, current, needed, ratio: current / needed };
}
