// Ofensiva: dias seguidos com pelo menos uma lição concluída.
// As datas são guardadas como "AAAA-MM-DD" no fuso do aparelho.

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function yesterdayKey(today: Date): string {
  const d = new Date(today);
  d.setDate(d.getDate() - 1);
  return toDateKey(d);
}

/** Nova ofensiva depois de concluir uma lição hoje */
export function nextStreak(
  streak: number,
  lastActivityDate: string | null,
  today: Date = new Date(),
): number {
  if (lastActivityDate === toDateKey(today)) return streak;
  if (lastActivityDate === yesterdayKey(today)) return streak + 1;
  return 1;
}

/** Ofensiva para exibir: zera se o aluno pulou um dia */
export function visibleStreak(
  streak: number,
  lastActivityDate: string | null,
  today: Date = new Date(),
): number {
  if (
    lastActivityDate === toDateKey(today) ||
    lastActivityDate === yesterdayKey(today)
  ) {
    return streak;
  }
  return 0;
}
