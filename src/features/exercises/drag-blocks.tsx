import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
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

export function DragBlocks({
  exercise,
  slots,
  onChange,
  checked,
  onDraggingChange,
}: Props) {
  // Ordem embaralhada fixa enquanto o exercício estiver na tela
  const [pool] = useState(() => shuffledIndices(exercise.blocks.length));
  const [dragFrom, setDragFrom] = useState<BlockSource["from"] | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);

  const slotRefs = useRef<(View | null)[]>([]);
  const slotRects = useRef<(Rect | null)[]>([]);

  const placedCount = slots.filter((s) => s !== null).length;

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
    slotRects.current.findIndex((r) => r !== null && contains(r, x, y));

  const handleDragStart = (source: BlockSource) => {
    measureSlots();
    setDragFrom(source.from);
    onDraggingChange?.(true);
  };

  const handleDragMove = (x: number, y: number) => {
    const target = slotAt(x, y);
    setHoverSlot(target >= 0 ? target : null);
  };

  const handleDrop = (source: BlockSource, x: number, y: number) => {
    const target = slotAt(x, y);
    setDragFrom(null);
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
    onTap: handleTap,
  };

  // A seção de onde o bloco sai fica por cima da outra durante o arrasto
  const lift = (section: BlockSource["from"]) =>
    dragFrom === section ? { zIndex: 10, elevation: 10 } : undefined;

  return (
    <View>
      {/* Linhas do código montado */}
      <View className="rounded-2xl bg-white p-4" style={lift("slot")}>
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="font-lexend-bold text-xs uppercase tracking-wider text-ink">
            Seu código
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">
            {placedCount} de {slots.length} blocos
          </Text>
        </View>

        {slots.map((block, i) => {
          const isHover = hoverSlot === i;
          const tone = !checked
            ? "default"
            : block !== null && exercise.blocks[block] === exercise.blocks[i]
              ? "right"
              : "wrong";

          return (
            <View key={i} className="mb-2 flex-row items-center">
              <Text className="w-6 font-code text-sm text-ink-soft">
                {i + 1}
              </Text>
              <View
                ref={(el) => {
                  slotRefs.current[i] = el;
                }}
                collapsable={false}
                className="flex-1"
              >
                {block === null ? (
                  <View
                    className={`min-h-[48px] justify-center rounded-xl px-3 ${isHover ? "border-2 border-dashed border-brand bg-brand-soft" : "bg-page"}`}
                  >
                    <Text
                      className={`font-lexend text-xs ${isHover ? "text-ink" : "text-ink-faint"}`}
                    >
                      {isHover ? "Solte aqui" : "Arraste um bloco para cá"}
                    </Text>
                  </View>
                ) : (
                  <View
                    className={
                      isHover ? "rounded-xl border-2 border-dashed border-brand" : ""
                    }
                  >
                    <DraggableBlock
                      {...blockProps}
                      text={exercise.blocks[block]}
                      source={{ from: "slot", slot: i }}
                      tone={tone}
                    />
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>

      {/* Blocos disponíveis */}
      <View style={lift("pool")}>
        <View className="mb-2 mt-4 flex-row items-center justify-between">
          <Text className="font-lexend text-xs text-ink-soft">
            Blocos disponíveis
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">JavaScript</Text>
        </View>

        {pool.map((block) => {
          const slotIndex = slots.indexOf(block);
          return (
            <View key={block} className="mb-2">
              {slotIndex >= 0 ? (
                <View className="min-h-[48px] flex-row items-center rounded-xl bg-page px-3">
                  <Ionicons name="checkmark" size={16} color={colors.inkSoft} />
                  <Text className="ml-2 font-lexend text-xs text-ink-soft">
                    Bloco na linha {slotIndex + 1}
                  </Text>
                </View>
              ) : (
                <DraggableBlock
                  {...blockProps}
                  text={exercise.blocks[block]}
                  source={{ from: "pool", block }}
                />
              )}
            </View>
          );
        })}

        {!checked && (
          <Text className="mt-1 font-lexend text-xs text-ink-soft">
            {placedCount < slots.length
              ? "Segure um bloco e leve até uma linha, ou toque para encaixar."
              : "Arraste os blocos para mudar a ordem, ou toque para tirar."}
          </Text>
        )}
      </View>
    </View>
  );
}
