import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { PrimaryButton } from "@/components/primary-button";
import { ProgressBar } from "@/components/progress-bar";
import { Mascot } from "@/features/auth/mascot";
import { levelProgress, levelTitle } from "@/features/gamification/level";
import { useBackToTrail } from "@/hooks/use-back-to-trail";
import { findLessonInModules, useContentStore } from "@/store/content-store";
import { useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

export default function ResultadoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const goBack = useBackToTrail();

  const modules = useContentStore((s) => s.modules);
  const outcome = useProgressStore((s) => s.lastOutcome);
  const location = findLessonInModules(modules, id);

  // Sem resultado na memória (ex.: página recarregada na web): volta para a Trilha
  if (!outcome || outcome.lessonId !== id || !location) {
    return <Redirect href="/" />;
  }

  const { lesson, module } = location;
  const progress = levelProgress(outcome.xp);
  const leveledUp = outcome.level > outcome.previousLevel;
  const missing = progress.needed - progress.current;

  // XP do nível antes desta lição (só faz sentido se continuou no mesmo nível)
  const previousInLevel = progress.current - outcome.xpGained;

  let streakMessage = "Mantida! Você já praticou hoje.";
  if (outcome.streak > outcome.previousStreak) {
    streakMessage =
      outcome.streak === 1
        ? "Ofensiva iniciada! Volte amanhã para manter."
        : "Mais um dia na conta! Volte amanhã para continuar.";
  }

  return (
    <View
      className="flex-1 bg-page"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="items-center gap-4 px-6 pb-4 pt-2"
        showsVerticalScrollIndicator={false}
      >
        <Logo />

        {/* Celebração */}
        <View className="w-full items-center gap-1">
          <Mascot />
          <Text
            className="text-center font-lexend-bold text-[28px] leading-[34px] text-ink"
            accessibilityRole="header"
          >
            Lição concluída!
          </Text>
          <Text className="text-center font-lexend text-sm text-ink-soft">
            {lesson.title} · Módulo {module.order}
          </Text>
        </View>

        {/* Desempenho */}
        <View className="w-full flex-row gap-3">
          <View
            className="flex-1 items-center gap-0.5 rounded-3xl bg-white p-4"
            accessible
            accessibilityLabel={`${outcome.score}% de acerto, ${outcome.correctCount} de ${outcome.total} acertos`}
          >
            <Text className="font-lexend-bold text-[32px] leading-[35px] text-ink">
              {outcome.score}%
            </Text>
            <Text className="font-lexend-semi text-[13px] text-ink-soft">
              {outcome.correctCount} de {outcome.total} acertos
            </Text>
          </View>
          <View
            className="flex-1 items-center gap-0.5 rounded-3xl bg-brand-soft p-4"
            accessible
            accessibilityLabel={`Mais ${outcome.xpGained} XP nesta lição`}
          >
            <Text className="font-lexend-bold text-[32px] leading-[35px] text-ink">
              +{outcome.xpGained} XP
            </Text>
            <Text className="font-lexend-semi text-[13px] text-ink">
              Nesta lição
            </Text>
          </View>
        </View>

        {/* Progresso de nível */}
        <View className="w-full gap-2.5 rounded-3xl bg-white p-5">
          <View className="flex-row items-center justify-between">
            <View className="rounded-full bg-brand-soft px-3 py-1.5">
              <Text className="font-lexend-semi text-xs text-ink">
                Nível {progress.level} · {levelTitle(progress.level)}
              </Text>
            </View>
            <Text className="font-lexend-semi text-[13px] text-ink-soft">
              Nível {progress.level + 1}
            </Text>
          </View>
          <View className="flex-row items-start justify-between">
            <Text className="font-lexend-semi text-[13px] text-ink">
              {progress.current} / {progress.needed} XP
            </Text>
            <Text className="font-lexend text-xs text-ink-soft">
              {leveledUp
                ? `+${outcome.xpGained} XP`
                : `${previousInLevel} + ${outcome.xpGained} XP`}
            </Text>
          </View>
          <ProgressBar value={progress.ratio} />
          <Text className="font-lexend text-xs text-ink-soft">
            {leveledUp
              ? `Você subiu para o Nível ${progress.level}!`
              : `Faltam ${missing} XP para o próximo nível!`}
          </Text>
        </View>

        {/* Estado da ofensiva */}
        <View
          className="w-full flex-row items-start gap-3 rounded-3xl border border-brand-soft p-4"
          accessible
          accessibilityLabel={`${outcome.streak} dias de ofensiva. ${streakMessage}`}
        >
          <View className="h-[42px] w-[42px] items-center justify-center rounded-[14px] bg-brand-soft">
            <Ionicons name="flame-outline" size={24} color={colors.ink} />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="font-lexend-bold text-base text-ink">
              {outcome.streak} {outcome.streak === 1 ? "dia" : "dias"} de
              ofensiva
            </Text>
            <Text className="font-lexend text-xs text-ink-soft">
              {streakMessage}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Próximos passos */}
      <View className="gap-3 px-6 pb-4 pt-2">
        <PrimaryButton
          label="Continuar na trilha"
          onPress={() =>
            // Se a lição liberou um módulo, a comemoração vem antes da Trilha
            outcome.unlockedModuleId
              ? router.replace({
                  pathname: "/modulo-liberado/[id]",
                  params: { id: outcome.unlockedModuleId },
                })
              : goBack()
          }
          arrow
        />
        <PrimaryButton
          label="Revisar respostas"
          variant="secondary"
          onPress={() =>
            router.push({ pathname: "/revisao/[id]", params: { id } })
          }
        />
      </View>
    </View>
  );
}
