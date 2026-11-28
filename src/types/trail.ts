// Modelos de exibição da Trilha.
// São montados em tempo de execução juntando o conteúdo (src/content)
// com o progresso do aluno (src/store). Nada aqui é salvo.

export type LessonStatus = "done" | "current" | "locked";

export type ModuleStatus = "done" | "in_progress" | "locked";

export interface TrailLesson {
  id: string;
  title: string;
  estimatedMinutes: number;
  status: LessonStatus;
  /** Melhor percentual de acerto, só existe em lições feitas */
  score?: number;
}

export interface TrailModule {
  id: string;
  order: number;
  title: string;
  status: ModuleStatus;
  doneCount: number;
  /** Média de acerto das lições feitas, ou null se nenhuma foi feita */
  average: number | null;
  /** Título do módulo anterior, usado na mensagem de bloqueio */
  previousTitle?: string;
  /** Situação do módulo anterior, para mostrar quanto falta para liberar */
  previous?: { average: number | null; doneCount: number; total: number };
  lessons: TrailLesson[];
}
