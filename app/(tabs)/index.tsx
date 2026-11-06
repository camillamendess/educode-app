import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { modules } from "@/content";
import { levelFromXp, levelTitle } from "@/features/gamification/level";
import { visibleStreak } from "@/features/gamification/streak";
import { buildTrail } from "@/features/trail/build-trail";
import { ModuleCard } from "@/features/trail/module-card";
import { useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

export default function TrilhaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const displayName = useProgressStore((s) => s.displayName);
  const xp = useProgressStore((s) => s.xp);
  const streakCount = useProgressStore((s) => s.streak);
  const lastActivityDate = useProgressStore((s) => s.lastActivityDate);
  const lessonScores = useProgressStore((s) => s.lessonScores);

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

        {trail.map((module) => (
          <ModuleCard
            key={module.id}
            module={module}
            onOpenLesson={openLesson}
          />
        ))}
      </ScrollView>
    </View>
  );
}
