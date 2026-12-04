import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { CodeBlock } from "@/components/code-block";
import { BLANK, FillBlankExercise } from "@/content";
import { colors } from "@/theme/colors";

import { shuffledIndices } from "./answer";

interface Props {
  exercise: FillBlankExercise;
  /** Índice da peça colocada em cada lacuna */
  filled: (number | null)[];
  onChange: (filled: (number | null)[]) => void;
  checked: boolean;
}

type Segment = { kind: "text"; text: string } | { kind: "blank"; index: number };

/** Quebra o código em linhas e cada linha em trechos de texto e lacunas */
function parseCode(code: string): Segment[][] {
  let blankIndex = 0;
  return code.split("\n").map((line) => {
    const parts = line.split(BLANK);
    const segments: Segment[] = [];
    parts.forEach((text, i) => {
      if (text) segments.push({ kind: "text", text });
      if (i < parts.length - 1) {
        segments.push({ kind: "blank", index: blankIndex++ });
      }
    });
    return segments;
  });
}

export function FillBlank({ exercise, filled, onChange, checked }: Props) {
  const lines = parseCode(exercise.code);
  const [active, setActive] = useState(0);
  // Peças em ordem sorteada, fixa enquanto o exercício estiver na tela
  const [chipOrder] = useState(() =>
    shuffledIndices(exercise.options.length, { allowSameOrder: true }),
  );

  const filledCount = filled.filter((f) => f !== null).length;
  const used = new Set(filled.filter((f): f is number => f !== null));

  const isBlankCorrect = (blank: number) => {
    const got = filled[blank];
    const expectedIndex = exercise.answers?.[blank];
    return (
      got != null &&
      expectedIndex !== undefined &&
      exercise.options[got] === exercise.options[expectedIndex]
    );
  };

  const nextEmpty = (from: number, next: (number | null)[]) => {
    for (let k = 1; k <= next.length; k++) {
      const i = (from + k) % next.length;
      if (next[i] === null) return i;
    }
    return from;
  };

  const pressBlank = (blank: number) => {
    if (filled[blank] !== null) {
      // Tocar numa lacuna preenchida devolve a peça e foca a lacuna
      const next = [...filled];
      next[blank] = null;
      onChange(next);
    }
    setActive(blank);
  };

  const pressOption = (option: number) => {
    const target = filled[active] === null ? active : filled.indexOf(null);
    if (target < 0) return;
    const next = [...filled];
    next[target] = option;
    onChange(next);
    setActive(nextEmpty(target, next));
  };

  return (
    <View>
      <CodeBlock
        label="JAVASCRIPT"
        meta={`${filledCount} de ${filled.length} ${filled.length === 1 ? "lacuna" : "lacunas"}`}
      >
        {lines.map((segments, li) => (
          <View key={li} className="min-h-[34px] flex-row flex-wrap items-center">
            {segments.map((seg, si) => {
              if (seg.kind === "text") {
                return (
                  <Text key={si} className="font-code text-sm text-code-text">
                    {seg.text}
                  </Text>
                );
              }
              const value = filled[seg.index];
              const isActive = !checked && active === seg.index && value === null;

              let box = "border-2 border-dashed border-code-text/40";
              if (isActive) box = "border-2 border-dashed border-white";
              if (value !== null) {
                box = !checked
                  ? "bg-brand-soft"
                  : isBlankCorrect(seg.index)
                    ? "bg-brand-soft"
                    : "bg-err";
              }

              return (
                <Pressable
                  key={si}
                  onPress={() => pressBlank(seg.index)}
                  disabled={checked}
                  accessibilityRole="button"
                  accessibilityLabel={
                    value === null
                      ? `Lacuna ${seg.index + 1}, vazia`
                      : `Lacuna ${seg.index + 1}: ${exercise.options[value]}. Toque para trocar`
                  }
                  className={`mx-0.5 my-0.5 h-7 min-w-[52px] items-center justify-center rounded-md px-2 ${box}`}
                >
                  <Text
                    className={`font-code text-sm ${value === null ? "text-code-text/60" : checked && !isBlankCorrect(seg.index) ? "text-white" : "text-ink"}`}
                  >
                    {value === null ? "____" : exercise.options[value]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </CodeBlock>

      <Text className="mb-2 mt-4 font-lexend text-xs text-ink-soft">
        Toque na lacuna e escolha a palavra que falta.
      </Text>
      <View className="flex-row flex-wrap">
        {chipOrder.map((index) => {
          const option = exercise.options[index];
          const isUsed = used.has(index);
          return (
            <Pressable
              key={index}
              onPress={() => pressOption(index)}
              disabled={checked || isUsed}
              accessibilityRole="button"
              accessibilityState={{ disabled: checked || isUsed }}
              accessibilityLabel={isUsed ? `${option}, já usada` : option}
              className={`mb-2 mr-2 flex-row items-center rounded-lg border px-4 py-2.5 ${isUsed ? "border-line bg-page" : "border-line bg-white active:bg-brand-tint"}`}
            >
              <Text
                className={`font-code text-sm ${isUsed ? "text-ink-soft" : "text-ink"}`}
              >
                {option}
              </Text>
              {isUsed && (
                <Ionicons
                  name="checkmark"
                  size={14}
                  color={colors.inkSoft}
                  style={{ marginLeft: 6 }}
                />
              )}
            </Pressable>
          );
        })}
      </View>
      {!checked && filledCount > 0 && (
        <Text className="mt-1 font-lexend text-xs text-ink-soft">
          Para trocar uma resposta, toque na lacuna preenchida.
        </Text>
      )}
    </View>
  );
}
