import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { ProgressBar } from "@/components/progress-bar";
import { colors } from "@/theme/colors";
import { TrailLesson, TrailModule } from "@/types/trail";

import { UNLOCK_MIN_SCORE } from "./unlock";

interface Props {
  module: TrailModule;
  onOpenLesson: (lessonId: string) => void;
}

export function ModuleCard({ module, onOpenLesson }: Props) {
  if (module.status === "done") {
    return <DoneModule module={module} onOpenLesson={onOpenLesson} />;
  }
  if (module.status === "locked") return <LockedModule module={module} />;
  return <InProgressModule module={module} onOpenLesson={onOpenLesson} />;
}

function ModuleLabel({ text }: { text: string }) {
  return (
    <Text className="font-lexend-bold text-xs uppercase tracking-wider text-ink">
      {text}
    </Text>
  );
}

/** Módulo concluído: cartão turquesa com resumo e lista compacta */
function DoneModule({ module, onOpenLesson }: Props) {
  return (
    <View className="mb-4 rounded-3xl bg-brand-soft p-4">
      <View className="mb-3 flex-row items-center justify-between">
        <ModuleLabel text={`Módulo ${module.order}`} />
        <View className="flex-row items-center">
          <Ionicons
            name="checkmark-circle-outline"
            size={16}
            color={colors.ink}
          />
          <Text className="ml-1 font-lexend-semi text-xs text-ink">
            Concluído
          </Text>
        </View>
      </View>

      <View className="flex-row items-center rounded-2xl bg-white p-4">
        <View className="h-12 w-12 items-center justify-center rounded-xl bg-brand-tint">
          <Ionicons name="sparkles-outline" size={22} color={colors.ink} />
        </View>
        <View className="ml-4 flex-1">
          <Text className="font-lexend-bold text-base text-ink">
            {module.title}
          </Text>
          <Text className="mt-0.5 font-lexend text-sm text-ink-soft">
            {module.doneCount}/{module.lessons.length} lições ·{" "}
            {module.average}% de acerto
          </Text>
        </View>
      </View>

      <View className="mt-3">
        {module.lessons.map((lesson) => (
          <Pressable
            key={lesson.id}
            onPress={() => onOpenLesson(lesson.id)}
            accessibilityRole="button"
            accessibilityLabel={`${lesson.title}, ${lesson.score}% de acerto`}
            accessibilityHint="Toque para refazer a lição"
            className="flex-row items-center py-1 active:opacity-60"
          >
            <Ionicons name="checkmark" size={16} color={colors.ink} />
            <Text className="ml-2 font-lexend text-sm text-ink">
              {lesson.title} · {lesson.score}%
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Módulo liberado: cartão branco com borda turquesa e a lição atual em destaque */
function InProgressModule({ module, onOpenLesson }: Props) {
  const allDone = module.doneCount === module.lessons.length;

  return (
    <View className="mb-4 rounded-3xl border-2 border-brand bg-white p-4">
      <View className="flex-row items-center justify-between">
        <ModuleLabel text={`Módulo ${module.order} · Em andamento`} />
        <Text className="font-lexend-bold text-xs text-ink">
          {module.doneCount}/{module.lessons.length}
        </Text>
      </View>
      <Text className="mb-2 mt-1 font-lexend-bold text-lg text-ink">
        {module.title}
      </Text>

      {module.lessons.map((lesson) => (
        <LessonItem key={lesson.id} lesson={lesson} onOpen={onOpenLesson} />
      ))}

      {allDone && (
        <View className="mt-2 rounded-xl bg-brand-tint p-3">
          <Text className="font-lexend text-sm leading-5 text-ink">
            Sua média está em {module.average}%. Refaça as lições com menor
            acerto para chegar a {UNLOCK_MIN_SCORE}% e liberar o próximo módulo.
          </Text>
        </View>
      )}
    </View>
  );
}

function LessonItem({
  lesson,
  onOpen,
}: {
  lesson: TrailLesson;
  onOpen: (id: string) => void;
}) {
  if (lesson.status === "current") {
    return (
      <Pressable
        onPress={() => onOpen(lesson.id)}
        accessibilityRole="button"
        accessibilityLabel={`Começar ${lesson.title}, sua lição atual, ${lesson.estimatedMinutes} minutos`}
        className="my-1.5 flex-row items-center rounded-2xl bg-brand p-4 active:bg-brand-dark"
      >
        <Ionicons name="play-circle-outline" size={30} color={colors.white} />
        <View className="ml-3 flex-1">
          <Text className="font-lexend-bold text-base text-white">
            {lesson.title}
          </Text>
          <Text className="font-lexend text-xs text-white">
            Sua lição atual · {lesson.estimatedMinutes} min
          </Text>
        </View>
        <Ionicons name="arrow-forward" size={20} color={colors.white} />
      </Pressable>
    );
  }

  if (lesson.status === "done") {
    return (
      <Pressable
        onPress={() => onOpen(lesson.id)}
        accessibilityRole="button"
        accessibilityLabel={`${lesson.title}, concluída com ${lesson.score}% de acerto`}
        accessibilityHint="Toque para refazer a lição"
        className="flex-row items-center py-2.5 active:opacity-60"
      >
        <View className="h-9 w-9 items-center justify-center rounded-full bg-brand-soft">
          <Ionicons name="checkmark" size={18} color={colors.ink} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="font-lexend-semi text-sm text-ink">
            {lesson.title}
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">
            Concluída · {lesson.score}% de acerto
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <View
      className="flex-row items-center py-2.5"
      accessible
      accessibilityLabel={`${lesson.title}, bloqueada`}
    >
      <View className="h-9 w-9 items-center justify-center rounded-full bg-page">
        <Ionicons name="lock-closed-outline" size={16} color={colors.ink} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="font-lexend-semi text-sm text-ink">
          {lesson.title}
        </Text>
        <Text className="font-lexend text-xs text-ink-soft">
          Bloqueada · {lesson.estimatedMinutes} min
        </Text>
      </View>
    </View>
  );
}

/** Módulo bloqueado: cartão neutro com a regra de desbloqueio */
function LockedModule({ module }: { module: TrailModule }) {
  const prev = module.previous;
  const average = prev?.average ?? 0;
  // Barra: lições feitas no módulo anterior (a média aparece no texto)
  const ratio = prev ? prev.doneCount / prev.total : 0;

  let status = "Nenhuma lição feita ainda.";
  if (prev && prev.doneCount > 0) {
    status =
      prev.doneCount < prev.total
        ? `${prev.doneCount} de ${prev.total} lições feitas · média de ${average}%`
        : `Média de ${average}%. Refaça lições para chegar a ${UNLOCK_MIN_SCORE}%.`;
  }

  return (
    <View
      className="mb-4 gap-3 rounded-3xl border border-dashed border-line bg-white p-4"
      accessible
      accessibilityLabel={`Módulo ${module.order}, ${module.title}, bloqueado. Conclua ${module.previousTitle} com ${UNLOCK_MIN_SCORE}% de acerto para liberar. ${status}`}
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-lexend-bold text-xs uppercase text-ink-soft">
          Módulo {module.order} · Bloqueado
        </Text>
        <Ionicons name="lock-closed-outline" size={18} color={colors.inkSoft} />
      </View>

      <View className="gap-0.5">
        <Text className="font-lexend-bold text-lg text-ink-soft">
          {module.title}
        </Text>
        <Text className="font-lexend text-xs text-ink-soft">
          {module.lessons.length} lições
        </Text>
      </View>

      {/* Meta para liberar */}
      <View className="gap-2.5 rounded-2xl bg-page p-3">
        <View className="flex-row items-start gap-3">
          <View className="h-9 w-9 items-center justify-center rounded-xl bg-white">
            <Ionicons name="flag-outline" size={18} color={colors.ink} />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="font-lexend-semi text-[13px] text-ink">
              Meta para liberar
            </Text>
            <Text className="font-lexend text-xs leading-[18px] text-ink-soft">
              Conclua {module.previousTitle} com {UNLOCK_MIN_SCORE}% de acerto.
            </Text>
          </View>
        </View>
        <ProgressBar value={ratio} />
        <Text className="font-lexend text-xs text-ink-soft">{status}</Text>
      </View>
    </View>
  );
}
