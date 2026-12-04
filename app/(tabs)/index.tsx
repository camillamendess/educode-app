import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { PrimaryButton } from "@/components/primary-button";
import { levelFromXp, levelTitle } from "@/features/gamification/level";
import { visibleStreak } from "@/features/gamification/streak";
import { buildTrail } from "@/features/trail/build-trail";
import { ModuleCard } from "@/features/trail/module-card";
import { useContentStore } from "@/store/content-store";
import { useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

export default function TrilhaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const modules = useContentStore((s) => s.modules);
  const contentLoading = useContentStore((s) => s.loading);
  const contentError = useContentStore((s) => s.error);
  const hasLoaded = useContentStore((s) => s.hasLoaded);
  const loadCatalog = useContentStore((s) => s.loadCatalog);

  const displayName = useProgressStore((s) => s.displayName);
  const xp = useProgressStore((s) => s.xp);
  const streakCount = useProgressStore((s) => s.streak);
  const lastActivityDate = useProgressStore((s) => s.lastActivityDate);
  const lessonScores = useProgressStore((s) => s.lessonScores);

  // Só tenta sozinho uma vez: depois de um erro, o aluno usa "Tentar novamente"
  useEffect(() => {
    if (!hasLoaded && !contentLoading && !contentError) {
      void loadCatalog();
    }
  }, [hasLoaded, contentLoading, contentError, loadCatalog]);

  const level = levelFromXp(xp);
  const streak = visibleStreak(streakCount, lastActivityDate);
  const trail = buildTrail(modules, lessonScores);

  const openLesson = (lessonId: string) => router.push(`/licao/${lessonId}`);

  return (
    <View className="flex-1 bg-page" style={{ paddingTop: insets.top }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10 pt-3"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo + avatar */}
        <View className="flex-row items-center justify-between">
          <Logo />
          <Pressable
            onPress={() => router.push("/perfil")}
            accessibilityRole="button"
            accessibilityLabel="Abrir perfil"
            className="h-10 w-10 items-center justify-center rounded-xl bg-ink active:opacity-80"
          >
            <Text className="font-lexend-bold text-base text-white">
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* Nível + ofensiva */}
        <View className="mt-5 flex-row items-center justify-between">
          <View className="rounded-full bg-brand-soft px-3 py-1">
            <Text className="font-lexend-semi text-xs text-ink">
              Nível {level} · {levelTitle(level)}
            </Text>
          </View>
          <View
            className="flex-row items-center"
            accessible
            accessibilityLabel={`${streak} dias de ofensiva`}
          >
            <Ionicons name="flame-outline" size={16} color={colors.ink} />
            <Text className="ml-1 font-lexend-semi text-xs text-ink">
              {streak} {streak === 1 ? "dia" : "dias"} de ofensiva
            </Text>
          </View>
        </View>

        <Text className="mt-5 font-lexend-bold text-3xl text-ink">
          Sua trilha, {displayName}
        </Text>
        <Text className="mb-5 mt-1 font-lexend text-sm text-ink-soft">
          Um novo passo no código a cada dia.
        </Text>

        {contentLoading && modules.length === 0 ? (
          <View className="items-center justify-center gap-3 rounded-3xl bg-white p-8">
            <ActivityIndicator size="large" color={colors.brand} />
            <Text className="text-center font-lexend text-sm text-ink-soft">
              Carregando sua trilha...
            </Text>
          </View>
        ) : contentError && modules.length === 0 ? (
          <View className="items-center gap-4 rounded-3xl bg-white p-6">
            <Ionicons
              name="cloud-offline-outline"
              size={32}
              color={colors.err}
            />
            <View className="items-center gap-1">
              <Text className="text-center font-lexend-bold text-base text-ink">
                Não foi possível carregar os módulos
              </Text>
              <Text className="text-center font-lexend text-sm text-ink-soft">
                {contentError}
              </Text>
            </View>
            <PrimaryButton
              label="Tentar novamente"
              onPress={() => void loadCatalog({ force: true })}
            />
          </View>
        ) : (
          trail.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              onOpenLesson={openLesson}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
