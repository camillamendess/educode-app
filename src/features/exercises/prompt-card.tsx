import { Text, View } from "react-native";

import { CodeBlock } from "@/components/code-block";
import { Exercise } from "@/content";

/** Linha de apoio abaixo do enunciado, quando faz sentido para o tipo */
function subtitle(exercise: Exercise): string | undefined {
  if (exercise.type !== "drag_blocks") return undefined;
  const n = exercise.blocks.length;
  const output = exercise.expectedOutput?.split("\n").join(" · ");
  return `Arraste os ${n} blocos na ordem certa.${output ? ` Saída: ${output}.` : ""}`;
}

export function PromptCard({ exercise }: { exercise: Exercise }) {
  const sub = subtitle(exercise);
  const code = exercise.type === "multiple_choice" ? exercise.code : undefined;

  return (
    <View className="gap-1.5 rounded-3xl bg-white p-4">
      <Text className="font-lexend-bold text-base leading-6 text-ink">
        {exercise.prompt}
      </Text>
      {sub && (
        <Text className="font-lexend text-xs leading-[18px] text-ink-soft">
          {sub}
        </Text>
      )}
      {code && (
        <View className="mt-1.5">
          <CodeBlock code={code} />
        </View>
      )}
    </View>
  );
}
