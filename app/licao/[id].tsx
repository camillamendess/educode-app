import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { PrimaryButton } from "@/components/primary-button";
import { ProgressBar } from "@/components/progress-bar";
import { findLesson, LessonLocation } from "@/content";
import {
  Answer,
  CONFIRM_LABEL,
  emptyAnswer,
  EXERCISE_TYPE_LABEL,
  footerHint,
  isAnswerComplete,
  isAnswerCorrect,
} from "@/features/exercises/answer";
import { ExerciseView } from "@/features/exercises/exercise-view";
import { FeedbackPanel } from "@/features/exercises/feedback-panel";
import { PromptCard } from "@/features/exercises/prompt-card";
import { useBackToTrail } from "@/hooks/use-back-to-trail";
import { visibleStreak } from "@/features/gamification/streak";
import { ExerciseResult, useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

export default function LicaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const location = findLesson(id);

  if (!location) return <LessonNotFound />;
  // key: reinicia o player do zero quando a rota muda de lição
  return <LessonPlayer key={location.lesson.id} location={location} />;
}

function LessonPlayer({ location }: { location: LessonLocation }) {
  const { module, lesson } = location;
  const router = useRouter();
  const goBack = useBackToTrail();
  const insets = useSafeAreaInsets();

  const displayName = useProgressStore((s) => s.displayName);
  const streak = useProgressStore((s) =>
    visibleStreak(s.streak, s.lastActivityDate),
  );
  const completeLesson = useProgressStore((s) => s.completeLesson);

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(() =>
    emptyAnswer(lesson.exercises[0]),
  );
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [dragging, setDragging] = useState(false);

  const exercise = lesson.exercises[index];
  const total = lesson.exercises.length;
  const isLast = index === total - 1;
  const correct = checked && isAnswerCorrect(exercise, answer);

  const confirm = () => {
    setResults((prev) => [
      ...prev,
      {
        exerciseId: exercise.id,
        type: exercise.type,
        correct: isAnswerCorrect(exercise, answer),
      },
    ]);
    setChecked(true);
  };

  const next = () => {
    if (isLast) {
      const outcome = completeLesson(lesson.id, results);
      router.replace({
        pathname: "/resultado/[id]",
        params: {
          id: lesson.id,
          score: String(outcome.score),
          correct: String(outcome.correctCount),
          total: String(outcome.total),
          xp: String(outcome.xpGained),
          level: String(outcome.level),
          previousLevel: String(outcome.previousLevel),
          unlocked: outcome.unlockedModuleId ?? "",
        },
      });
      return;
    }
    const nextExercise = lesson.exercises[index + 1];
    setIndex(index + 1);
    setAnswer(emptyAnswer(nextExercise));
    setChecked(false);
  };

  return (
    <View className="flex-1 bg-page" style={{ paddingTop: insets.top + 8 }}>
      {/* Cabeçalho: fechar, logo e ofensiva */}
      <View className="flex-row items-center justify-between px-5">
        <Pressable
          onPress={() => goBack()}
          accessibilityRole="button"
          accessibilityLabel="Sair da lição"
          className="h-9 w-9 items-center justify-center rounded-full bg-white active:opacity-70"
        >
          <Ionicons name="close" size={20} color={colors.ink} />
        </Pressable>
        <Logo size="sm" />
        <View
          className="w-9 flex-row items-center justify-end"
          accessible
          accessibilityLabel={`${streak} dias de ofensiva`}
        >
          <Ionicons name="flame-outline" size={16} color={colors.ink} />
          <Text className="ml-0.5 font-lexend-semi text-xs text-ink">
            {streak}
          </Text>
        </View>
      </View>

      {/* Progresso da lição */}
      <View className="mt-4 px-5">
        <View className="mb-1.5 flex-row justify-between">
          <Text className="font-lexend-bold text-xs text-ink">
            Questão {index + 1} de {total}
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">
            {EXERCISE_TYPE_LABEL[exercise.type]}
          </Text>
        </View>
        <ProgressBar value={(index + (checked ? 1 : 0)) / total} />
      </View>

      {/* ScrollView do gesture-handler (convive com o arrasto dos blocos).
          Ele não recebe className do NativeWind, por isso usa style + View interna. */}
      <ScrollView
        style={{ flex: 1 }}
        scrollEnabled={!dragging}
        contentContainerStyle={{ paddingBottom: checked ? 360 : 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-5">
          <Text className="font-lexend text-xs uppercase tracking-wider text-ink-soft">
            Módulo {module.order} · {module.title}
          </Text>
          <Text className="mb-4 mt-1 font-lexend-bold text-3xl text-ink">
            {lesson.title}
          </Text>

          <PromptCard exercise={exercise} />

          <ExerciseView
            key={exercise.id}
            exercise={exercise}
            answer={answer}
            onChange={setAnswer}
            checked={checked}
            onDraggingChange={setDragging}
          />
        </View>
      </ScrollView>

      {/* Rodapé: confirmar, ou painel de feedback depois de confirmar */}
      {!checked ? (
        <View className="px-5 pt-3" style={{ paddingBottom: insets.bottom + 16 }}>
          <Text className="mb-3 text-center font-lexend text-xs text-ink-soft">
            {footerHint(answer)}
          </Text>
          <PrimaryButton
            label={CONFIRM_LABEL[exercise.type]}
            onPress={confirm}
            disabled={!isAnswerComplete(answer)}
            arrow
          />
        </View>
      ) : (
        <FeedbackPanel
          exercise={exercise}
          answer={answer}
          correct={correct}
          name={displayName}
          isLast={isLast}
          onContinue={next}
        />
      )}
    </View>
  );
}

function LessonNotFound() {
  const goBack = useBackToTrail();
  return (
    <View className="flex-1 items-center justify-center bg-page px-8">
      <Text className="font-lexend-bold text-xl text-ink">
        Lição não encontrada
      </Text>
      <Text className="mb-6 mt-2 text-center font-lexend text-base text-ink-soft">
        Essa lição não existe ou foi removida.
      </Text>
      <PrimaryButton label="Voltar para a trilha" onPress={goBack} />
    </View>
  );
}
