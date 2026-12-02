import { Ionicons } from "@expo/vector-icons";
import { ComponentRef, useRef, useState } from "react";
import { Text, View } from "react-native";

import { DragBlocksExercise } from "@/content";
import { colors } from "@/theme/colors";

import { shuffledIndices } from "./answer";
import { BlockSource, DraggableBlock } from "./draggable-block";

interface Props {
  exercise: DragBlocksExercise;
  /** Índice do bloco (em exercise.blocks) encaixado em cada linha */
  slots: (number | null)[];
  onChange: (slots: (number | null)[]) => void;
  checked: boolean;
  /**
   * Linhas erradas da primeira tentativa. Enquanto existir, a tela mostra o
   * estado "posição errada" e o aluno pode reorganizar e tentar de novo.
   */
  mistakes?: number[] | null;
  /** Avisa o player para travar a rolagem enquanto um bloco é arrastado */
  onDraggingChange?: (dragging: boolean) => void;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const contains = (r: Rect, x: number, y: number) =>
  x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;

/** Linhas cujo bloco não é o esperado */
export function wrongSlots(
  exercise: DragBlocksExercise,
  slots: (number | null)[],
): number[] {
  const target = exercise.orderedBlocks ?? exercise.blocks;
  return slots.flatMap((block, i) =>
    block === null || exercise.blocks[block] !== target[i] ? [i] : [],
  );
}

export function DragBlocks({
  exercise,
  slots,
  onChange,
  checked,
  mistakes,
  onDraggingChange,
}: Props) {
  // Ordem embaralhada fixa enquanto o exercício estiver na tela
  const [pool] = useState(() =>
    exercise.preShuffled
      ? Array.from({ length: exercise.blocks.length }, (_, i) => i)
      : shuffledIndices(exercise.blocks.length),
  );
  const [dragSource, setDragSource] = useState<BlockSource | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);

  // No RN 0.88 o tipo da referência é a instância do elemento, não o componente
  const slotRefs = useRef<(ComponentRef<typeof View> | null)[]>([]);
  const slotRects = useRef<(Rect | null)[]>([]);

  const placedCount = slots.filter((s) => s !== null).length;
  const allPlaced = placedCount === slots.length;

  // Linhas em vermelho: na nova tentativa (mistakes) ou depois de conferir
  const wrong = new Set(
    mistakes ?? (checked ? wrongSlots(exercise, slots) : []),
  );

  // Mede as linhas no início do arrasto. Com a rolagem travada,
  // as posições continuam válidas até o bloco ser solto.
  const measureSlots = () => {
    slotRefs.current.forEach((ref, i) => {
      ref?.measureInWindow((x, y, width, height) => {
        slotRects.current[i] = { x, y, width, height };
      });
    });
  };

  const slotAt = (x: number, y: number) =>
    slotRects.current.findIndex((r) => r != null && contains(r, x, y));

  const handleDragStart = (source: BlockSource) => {
    measureSlots();
    setDragSource(source);
    onDraggingChange?.(true);
  };

  const handleDragMove = (x: number, y: number) => {
    const target = slotAt(x, y);
    setHoverSlot(target >= 0 ? target : null);
  };

  const handleDrop = (source: BlockSource, x: number, y: number) => {
    const target = slotAt(x, y);
    setDragSource(null);
    setHoverSlot(null);
    onDraggingChange?.(false);
    if (target < 0) return;

    const next = [...slots];
    if (source.from === "pool") {
      // Se a linha estava ocupada, o bloco antigo volta para a lista
      next[target] = source.block;
    } else if (source.slot !== target) {
      // Arrastar entre linhas troca os dois blocos de lugar
      [next[source.slot], next[target]] = [next[target], next[source.slot]];
    }
    onChange(next);
  };

  const handleDragCancel = () => {
    setDragSource(null);
    setHoverSlot(null);
    onDraggingChange?.(false);
  };

  const handleTap = (source: BlockSource) => {
    const next = [...slots];
    if (source.from === "pool") {
      const free = next.indexOf(null);
      if (free < 0) return;
      next[free] = source.block;
    } else {
      next[source.slot] = null;
    }
    onChange(next);
  };

  const blockProps = {
    disabled: checked,
    onDragStart: handleDragStart,
    onDragMove: handleDragMove,
    onDrop: handleDrop,
    onDragCancel: handleDragCancel,
    onTap: handleTap,
  };

  // A seção de onde o bloco sai fica por cima da outra durante o arrasto
  const lift = (section: BlockSource["from"]) =>
    dragSource?.from === section ? { zIndex: 10, elevation: 10 } : undefined;

  let bankHint = "Segure pela alça e leve cada bloco até uma linha.";
  if (dragSource) bankHint = "Leve o bloco até a área marcada e solte.";
  else if (allPlaced) bankHint = "Você pode arrastar os blocos para mudar a ordem.";

  return (
    <View className="gap-3.5">
      {/* Área de montagem */}
      <View className="gap-2 rounded-3xl bg-white p-3" style={lift("slot")}>
        <View className="flex-row items-center justify-between">
          <Text className="font-lexend-semi text-[13px] uppercase text-ink">
            Seu código
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">
            {placedCount} de {slots.length} blocos
          </Text>
        </View>

        {slots.map((block, i) => {
          const isHover = hoverSlot === i;
          return (
            <View
              key={i}
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
              collapsable={false}
            >
              {block === null ? (
                <EmptySlot
                  line={i + 1}
                  hover={isHover}
                  first={placedCount === 0}
                />
              ) : (
                <View className="flex-row items-center gap-2">
                  <Text className="w-3 font-lexend text-xs text-ink-soft">
                    {i + 1}
                  </Text>
                  <View
                    className={`flex-1 ${isHover ? "rounded-xl border-2 border-dashed border-ink" : ""}`}
                  >
                    <DraggableBlock
                      {...blockProps}
                      text={exercise.blocks[block]}
                      source={{ from: "slot", slot: i }}
                      tone={wrong.has(i) ? "wrong" : "default"}
                    />
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* Orientação de correção (estado "posição errada") */}
      {mistakes && mistakes.length > 0 && (
        <CorrectionHint exercise={exercise} slots={slots} mistakes={mistakes} />
      )}

      {/* Banco de blocos */}
      <View className="gap-2" style={lift("pool")}>
        <View className="flex-row items-start justify-between">
          <Text className="font-lexend text-xs text-ink-soft">
            Blocos disponíveis
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">JavaScript</Text>
        </View>

        {pool.map((block) => {
          const slotIndex = slots.indexOf(block);
          if (slotIndex >= 0) {
            return (
              <View
                key={block}
                className="h-7 flex-row items-center gap-2 rounded-[10px] border border-dashed border-line px-3"
              >
                <Ionicons name="checkmark" size={14} color={colors.ink} />
                <Text className="font-lexend text-xs text-ink-soft">
                  Bloco na linha {slotIndex + 1}
                </Text>
              </View>
            );
          }

          const moving =
            dragSource?.from === "pool" && dragSource.block === block;
          return (
            <View key={block}>
              {/* Origem do bloco: aparece por baixo enquanto ele é arrastado.
                  Fica sempre montada (só muda a opacidade): inserir uma view
                  antes do bloco durante o gesto muda a posição dele na árvore
                  e a Gesture Handler 3 cancela o arrasto. */}
              <View
                pointerEvents="none"
                className="absolute inset-0 flex-row items-center gap-2 rounded-[10px] border border-dashed border-line px-3"
                style={{ opacity: moving ? 1 : 0 }}
                // Invisível também para leitores de tela quando não está em uso
                aria-hidden={!moving}
                importantForAccessibility={moving ? "auto" : "no-hide-descendants"}
              >
                <Ionicons name="arrow-up" size={14} color={colors.ink} />
                <Text className="font-lexend text-xs text-ink-soft">
                  Bloco em movimento
                </Text>
              </View>
              <DraggableBlock
                {...blockProps}
                text={exercise.blocks[block]}
                source={{ from: "pool", block }}
              />
            </View>
          );
        })}

        {!checked && !mistakes && (
          <Text className="font-lexend text-xs text-ink-soft">{bankHint}</Text>
        )}
      </View>
    </View>
  );
}

/** Linha vazia: tracejada, com o número dentro. Vira alvo ao arrastar por cima */
function EmptySlot({
  line,
  hover,
  first,
}: {
  line: number;
  hover: boolean;
  first: boolean;
}) {
  return (
    <View
      className={`h-[44px] flex-row items-center gap-2.5 rounded-[10px] px-3 ${hover ? "border-2 border-dashed border-ink bg-brand-soft" : "border border-dashed border-line bg-page"}`}
    >
      <Text className="font-lexend-semi text-[13px] text-ink-soft">{line}</Text>
      <Text className="flex-1 font-lexend text-xs text-ink-soft">
        {hover
          ? first
            ? "Solte aqui para começar"
            : "Solte aqui"
          : "Arraste um bloco para cá"}
      </Text>
      {hover && <Ionicons name="download-outline" size={16} color={colors.ink} />}
    </View>
  );
}

/** Caixa rosada que explica o primeiro erro e como corrigir */
function CorrectionHint({
  exercise,
  slots,
  mistakes,
}: {
  exercise: DragBlocksExercise;
  slots: (number | null)[];
  mistakes: number[];
}) {
  const firstWrong = mistakes[0];
  const block = slots[firstWrong];
  const fallbackText = block === null ? "" : exercise.blocks[block];
  const targetBlocks = exercise.orderedBlocks ?? exercise.blocks;
  const text = exercise.correctionHint?.text ?? fallbackText;
  const rightLine =
    exercise.correctionHint?.rightLine ?? targetBlocks.indexOf(fallbackText) + 1;

  return (
    <View
      className="flex-row items-start gap-2 rounded-[14px] bg-err-tint p-2.5"
      accessibilityLiveRegion="polite"
    >
      <Ionicons name="alert-circle-outline" size={18} color={colors.err} />
      <View className="flex-1 gap-0.5">
        <Text className="font-lexend-semi text-[13px] text-err">
          {mistakes.length === 1
            ? "Um bloco está na linha errada"
            : `${mistakes.length} blocos estão fora de ordem`}
        </Text>
        <Text className="font-lexend text-xs leading-[18px] text-ink">
          Mova {text} para a linha {rightLine}.
        </Text>
      </View>
    </View>
  );
}
