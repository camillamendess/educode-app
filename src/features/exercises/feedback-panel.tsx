import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import Animated, { SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CodeBlock } from "@/components/code-block";
import { PrimaryButton } from "@/components/primary-button";
import { Exercise } from "@/content";
import { colors } from "@/theme/colors";

import { Answer, correctAnswerText } from "./answer";

interface Props {
  exercise: Exercise;
  answer: Answer;
  correct: boolean;
  name: string;
  isLast: boolean;
  onContinue: () => void;
}

/** Painel que sobe da base da tela depois de confirmar a resposta */
export function FeedbackPanel({
  exercise,
  answer,
  correct,
  name,
  isLast,
  onContinue,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={SlideInDown.duration(220)}
      accessibilityLiveRegion="polite"
      className={`absolute bottom-0 left-0 right-0 rounded-t-3xl px-5 pt-5 ${correct ? "bg-brand-soft" : "bg-err-tint"}`}
      style={{ paddingBottom: insets.bottom + 16 }}
    >
      <View className="flex-row items-center">
        <Ionicons
          name={correct ? "checkmark-circle-outline" : "close-circle-outline"}
          size={22}
          color={correct ? colors.ink : colors.err}
        />
        <Text
          className={`ml-2 font-lexend-bold text-lg ${correct ? "text-ink" : "text-err"}`}
        >
          {correct ? `Isso aí, ${name}!` : "Ainda não. Vamos aprender!"}
        </Text>
      </View>

      <Text className="mb-4 mt-2 font-lexend text-sm leading-5 text-ink">
        {correct
          ? exercise.explanation
          : `${correctAnswerText(exercise, answer)} ${exercise.type === "drag_blocks" ? "" : exercise.explanation}`}
      </Text>

      {!correct && exercise.type === "drag_blocks" && (
        <View className="mb-3">
          <CodeBlock code={(exercise.orderedBlocks ?? exercise.blocks).join("\n")} />
          <Text className="mt-2 font-lexend text-sm leading-5 text-ink">
            {exercise.explanation}
          </Text>
        </View>
      )}

      <PrimaryButton
        label={isLast ? "Ver resultado" : "Continuar"}
        onPress={onContinue}
        arrow
      />
    </Animated.View>
  );
}
