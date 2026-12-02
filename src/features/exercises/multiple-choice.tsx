import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { MultipleChoiceExercise } from "@/content";
import { colors } from "@/theme/colors";

import { letter } from "./answer";

interface Props {
  exercise: MultipleChoiceExercise;
  /** Índice da alternativa escolhida, em exercise.options */
  choice: number | null;
  /** Ordem de exibição: order[posição na tela] = índice em exercise.options */
  order: number[];
  onChange: (choice: number) => void;
  /** true depois que o aluno confirmou: trava a escolha e mostra a correção */
  checked: boolean;
}

export function MultipleChoice({
  exercise,
  choice,
  order,
  onChange,
  checked,
}: Props) {
  const letterOf = (optionIndex: number) => letter(order.indexOf(optionIndex));

  let caption = "Escolha uma alternativa";
  if (checked && choice !== null && exercise.answer !== undefined) {
    caption =
      choice === exercise.answer
        ? `Sua resposta: ${letterOf(choice)} · Correta!`
        : `Sua resposta: ${letterOf(choice)} · Resposta correta: ${letterOf(exercise.answer)}`;
  }

  return (
    <View>
      <Text className="mb-2 font-lexend text-xs text-ink-soft">{caption}</Text>
      <View accessibilityRole="radiogroup">
        {order.map((optionIndex, position) => {
          const option = exercise.options[optionIndex];
          const isSelected = choice === optionIndex;
          const isAnswer =
            exercise.answer !== undefined && optionIndex === exercise.answer;

          let state: "idle" | "selected" | "right" | "wrong" = "idle";
          if (checked) {
            if (isAnswer) state = "right";
            else if (isSelected) state = "wrong";
          } else if (isSelected) {
            state = "selected";
          }

          const box = {
            idle: "border-line bg-white",
            selected: "border-brand bg-brand-soft",
            right: "border-brand bg-brand-soft",
            wrong: "border-err bg-white",
          }[state];
          const badge = {
            idle: "bg-page",
            selected: "bg-ink",
            right: "bg-ink",
            wrong: "bg-err",
          }[state];

          return (
            <Pressable
              key={optionIndex}
              onPress={() => onChange(optionIndex)}
              disabled={checked}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected, disabled: checked }}
              accessibilityLabel={`Alternativa ${letter(position)}: ${option}`}
              className={`mb-2 min-h-[52px] flex-row items-center rounded-xl border px-3 py-2.5 ${box}`}
            >
              <View
                className={`h-7 w-7 items-center justify-center rounded-full ${badge}`}
              >
                <Text
                  className={`font-lexend-bold text-xs ${state === "idle" ? "text-ink" : "text-white"}`}
                >
                  {letter(position)}
                </Text>
              </View>
              <Text
                className={`ml-3 flex-1 text-sm text-ink ${exercise.codeOptions ? "font-code" : "font-lexend-semi"}`}
              >
                {option}
              </Text>
              {(state === "selected" || state === "right") && (
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color={colors.ink}
                />
              )}
              {state === "wrong" && (
                <Ionicons
                  name="close-circle-outline"
                  size={20}
                  color={colors.err}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
