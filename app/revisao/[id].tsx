import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CodeBlock } from "@/components/code-block";
import { PrimaryButton } from "@/components/primary-button";
import { Exercise } from "@/content";
import {
  correctAnswerToText,
  EXERCISE_TYPE_LABEL,
} from "@/features/exercises/answer";
import { findLessonInModules, useContentStore } from "@/store/content-store";
import { ExerciseResult, useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

/** Revisão da última tentativa: o que o aluno respondeu e a resposta certa */
export default function RevisaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const modules = useContentStore((s) => s.modules);
  const outcome = useProgressStore((s) => s.lastOutcome);
  const location = findLessonInModules(modules, id);

  if (!outcome || outcome.lessonId !== id || !location) {
    return <Redirect href="/" />;
  }

  const { lesson } = location;

  return (
    <View
      className="flex-1 bg-page"
      style={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom }}
    >
      <View className="flex-row items-center gap-3 px-6">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar para o resultado"
          className="h-9 w-9 items-center justify-center rounded-full bg-white active:opacity-70"
        >
          <Ionicons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <View className="flex-1">
          <Text
            className="font-lexend-bold text-xl text-ink"
            accessibilityRole="header"
          >
            Revisar respostas
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">
            {lesson.title} · {outcome.correctCount} de {outcome.total} acertos
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-3 px-6 pb-4 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {lesson.exercises.map((exercise, index) => {
          const result = outcome.results.find(
            (r) => r.exerciseId === exercise.id,
          );
          return (
            <ReviewCard
              key={exercise.id}
              index={index}
              exercise={exercise}
              result={result}
            />
          );
        })}
      </ScrollView>

      <View className="px-6 pb-4 pt-2">
        <PrimaryButton
          label="Refazer lição"
          onPress={() => router.replace(`/licao/${id}`)}
          arrow
        />
      </View>
    </View>
  );
}

function ReviewCard({
  index,
  exercise,
  result,
}: {
  index: number;
  exercise: Exercise;
  result?: ExerciseResult;
}) {
  const correct = result?.correct ?? false;
  // Respostas de lacuna e de blocos são código; múltipla escolha só quando marcada
  const isCode =
    exercise.type !== "multiple_choice" || exercise.codeOptions === true;

  return (
    <View
      className={`gap-3 rounded-3xl border bg-white p-4 ${correct ? "border-brand-soft" : "border-err"}`}
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-lexend-semi text-xs text-ink-soft">
          Questão {index + 1} · {EXERCISE_TYPE_LABEL[exercise.type]}
        </Text>
        <View
          className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${correct ? "bg-brand-soft" : "bg-err-tint"}`}
        >
          <Ionicons
            name={correct ? "checkmark" : "close"}
            size={14}
            color={correct ? colors.ink : colors.err}
          />
          <Text
            className={`font-lexend-semi text-xs ${correct ? "text-ink" : "text-err"}`}
          >
            {correct ? "Acertou" : "Errou"}
          </Text>
        </View>
      </View>

      <Text className="font-lexend-bold text-sm leading-5 text-ink">
        {exercise.prompt}
      </Text>

      <Answer
        label="Sua resposta"
        text={result?.answerText || "Sem resposta"}
        code={isCode}
      />
      {!correct && (
        <Answer
          label="Resposta certa"
          text={result?.correctAnswerText ?? correctAnswerToText(exercise)}
          code={isCode}
        />
      )}

      <Text className="font-lexend text-xs leading-[18px] text-ink-soft">
        {exercise.explanation}
      </Text>
    </View>
  );
}

function Answer({
  label,
  text,
  code,
}: {
  label: string;
  text: string;
  code: boolean;
}) {
  return (
    <View className="gap-1">
      <Text className="font-lexend-semi text-xs text-ink">{label}</Text>
      {code ? (
        <CodeBlock code={text} />
      ) : (
        <Text className="font-lexend text-sm text-ink">{text}</Text>
      )}
    </View>
  );
}
