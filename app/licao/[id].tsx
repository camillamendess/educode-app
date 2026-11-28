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
  answerToText,
  CONFIRM_LABEL,
  emptyAnswer,
  EXERCISE_TYPE_LABEL,
  footerHint,
  isAnswerComplete,
  isAnswerCorrect,
} from "@/features/exercises/answer";
import { wrongSlots } from "@/features/exercises/drag-blocks";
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
  // Drag-and-drop: a 1ª resposta errada abre uma nova tentativa (estado
  // "posição errada"). A nota usa sempre a 1ª tentativa.
  const [retrying, setRetrying] = useState(false);
  const [mistakes, setMistakes] = useState<number[] | null>(null);

  const exercise = lesson.exercises[index];
  const total = lesson.exercises.length;
  const isLast = index === total - 1;
  const correct = checked && isAnswerCorrect(exercise, answer);

  const confirm = () => {
    const isCorrect = isAnswerCorrect(exercise, answer);

    // Só a 1ª tentativa entra na nota e no XP
    if (!retrying) {
      setResults((prev) => [
        ...prev,
        {
          exerciseId: exercise.id,
          type: exercise.type,
          correct: isCorrect,
          answerText: answerToText(exercise, answer),
        },
      ]);
    }

    if (
      exercise.type === "drag_blocks" &&
      answer.type === "drag_blocks" &&
      !isCorrect &&
      !retrying
    ) {
      setRetrying(true);
      setMistakes(wrongSlots(exercise, answer.slots));
      return;
    }
    setChecked(true);
  };

  const changeAnswer = (next: Answer) => {
    setAnswer(next);
    // Mexeu nos blocos: sai do estado "posição errada" e libera o botão
    setMistakes(null);
  };

  const next = () => {
    if (isLast) {
      completeLesson(lesson.id, results);
      router.replace(`/resultado/${lesson.id}`);
      return;
    }
    const nextExercise = lesson.exercises[index + 1];
    setIndex(index + 1);
    setAnswer(emptyAnswer(nextExercise));
    setChecked(false);
    setRetrying(false);
    setMistakes(null);
  };

  return (
    <View className="flex-1 bg-page" style={{ paddingTop: insets.top + 8 }}>
      {/* Cabeçalho: fechar, logo e ofensiva */}
      <View className="flex-row items-center justify-between px-6">
        <Pressable
          onPress={() => goBack()}
          accessibilityRole="button"
          accessibilityLabel="Sair da lição"
          className="h-[37px] w-[37px] items-center justify-center rounded-[14px] bg-white active:opacity-70"
        >
          <Ionicons name="close" size={20} color={colors.ink} />
        </Pressable>
        <Logo />
        <View
          className="w-[37px] flex-row items-center justify-end gap-1"
          accessible
          accessibilityLabel={`${streak} dias de ofensiva`}
        >
          <Ionicons name="flame-outline" size={18} color={colors.ink} />
          <Text className="font-lexend-semi text-[13px] text-ink">
            {streak}
          </Text>
        </View>
      </View>

      {/* Progresso da lição */}
      <View className="mt-3.5 gap-2 px-6">
        <View className="flex-row items-start justify-between">
          <Text className="font-lexend-semi text-[13px] text-ink">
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
        <View className="gap-3.5 px-6 pt-3.5">
          <View className="gap-0.5">
            <Text className="font-lexend text-xs uppercase text-ink-soft">
              Módulo {module.order} · {module.title}
            </Text>
            <Text className="font-lexend-bold text-[28px] leading-[34px] text-ink">
              {lesson.title}
            </Text>
          </View>

          <PromptCard exercise={exercise} />

          <ExerciseView
            key={exercise.id}
            exercise={exercise}
            answer={answer}
            onChange={changeAnswer}
            checked={checked}
            mistakes={mistakes}
            onDraggingChange={setDragging}
          />
        </View>
      </ScrollView>

      {/* Rodapé: confirmar, ou painel de feedback depois de confirmar */}
      {!checked ? (
        <View
          className="gap-3 px-6 pt-4"
          style={{ paddingBottom: insets.bottom + 20 }}
        >
          <Text className="text-center font-lexend text-xs text-ink-soft">
            {mistakes
              ? "Ajuste a ordem dos blocos para tentar novamente."
              : footerHint(answer)}
          </Text>
          <PrimaryButton
            label={CONFIRM_LABEL[exercise.type]}
            onPress={confirm}
            disabled={!!mistakes || !isAnswerComplete(answer)}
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
