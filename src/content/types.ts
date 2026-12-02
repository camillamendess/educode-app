// Tipos do conteúdo didático.
// O conteúdo é estático e igual para todos os alunos: nunca guarda status,
// percentual ou qualquer dado de progresso. O progresso fica em src/store.

export type ExerciseType = "multiple_choice" | "fill_blank" | "drag_blocks";

interface BaseExercise {
  /** Id estável, usado para registrar o progresso (ex.: "m1-l1-e1") */
  id: string;
  /** UUID primário em public.exercises quando carregado do Supabase */
  dbId?: string;
  /** Enunciado mostrado ao aluno */
  prompt: string;
  /** Explicação mostrada no feedback, certo ou errado */
  explanation: string;
}

/** Reconhecer: escolher uma alternativa */
export interface MultipleChoiceExercise extends BaseExercise {
  type: "multiple_choice";
  /** Trecho de código opcional exibido acima das alternativas */
  code?: string;
  /** O app sorteia a ordem na tela, então a correta pode vir em qualquer posição aqui */
  options: string[];
  /**
   * Índice da alternativa correta em `options`.
   * Quando carregado do Supabase, permanece indefinido até a resposta ser validada no servidor.
   */
  answer?: number;
  /** Quando true, as alternativas são exibidas com fonte de código */
  codeOptions?: boolean;
}

/** Completar: preencher as lacunas (___) do código */
export interface FillBlankExercise extends BaseExercise {
  type: "fill_blank";
  /** Código com uma ou mais lacunas marcadas por ___ */
  code: string;
  /**
   * Peças disponíveis. Cada peça só pode ser usada uma vez; se a resposta
   * repete uma palavra (ex.: duas aspas), repita a peça aqui.
   */
  options: string[];
  /**
   * Índices de `options`, na ordem em que as lacunas aparecem no código.
   * Quando carregado do Supabase, permanece indefinido até a resposta ser validada no servidor.
   */
  answers?: number[];
}

/** Montar: ordenar os blocos de código */
export interface DragBlocksExercise extends BaseExercise {
  type: "drag_blocks";
  /** Blocos exibidos ao aluno (embaralhados quando vindos do Supabase) */
  blocks: string[];
  /** Saída esperada no console, exibida como dica do objetivo */
  expectedOutput?: string;
  /** Indica que `blocks` já veio embaralhado do Supabase */
  preShuffled?: boolean;
  /** Ordem correta dos blocos, revelada apenas após finalizar o exercício no servidor */
  orderedBlocks?: string[];
  /** Dica da primeira linha errada retornada pelo servidor na 1ª tentativa */
  correctionHint?: {
    text: string;
    rightLine: number;
  };
}

export type Exercise =
  | MultipleChoiceExercise
  | FillBlankExercise
  | DragBlocksExercise;

export interface Lesson {
  id: string;
  /** UUID primário em public.lessons quando carregado do Supabase */
  dbId?: string;
  title: string;
  /** O que o aluno vai aprender, em uma frase */
  objective: string;
  estimatedMinutes: number;
  /** 5 exercícios, na ordem reconhecer → completar → montar */
  exercises: Exercise[];
}

export interface ContentModule {
  id: string;
  /** UUID primário em public.modules quando carregado do Supabase */
  dbId?: string;
  order: number;
  title: string;
  /** Uma frase sobre o que o módulo ensina (tela de módulo liberado) */
  description: string;
  lessons: Lesson[];
}

/** Marcador de lacuna usado em FillBlankExercise.code */
export const BLANK = "___";
