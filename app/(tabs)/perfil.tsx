import { Ionicons } from "@expo/vector-icons";
import { Alert, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrimaryButton } from "@/components/primary-button";
import { ProgressBar } from "@/components/progress-bar";
import { levelProgress, levelTitle } from "@/features/gamification/level";
import { visibleStreak } from "@/features/gamification/streak";
import { useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();

  const displayName = useProgressStore((s) => s.displayName);
  const xp = useProgressStore((s) => s.xp);
  const streakCount = useProgressStore((s) => s.streak);
  const lastActivityDate = useProgressStore((s) => s.lastActivityDate);
  const lessonScores = useProgressStore((s) => s.lessonScores);
  const completedExercises = useProgressStore(
    (s) => s.completedExerciseIds.length,
  );
  const resetProgress = useProgressStore((s) => s.resetProgress);

  const progress = levelProgress(xp);
  const streak = visibleStreak(streakCount, lastActivityDate);
  const lessonsDone = Object.keys(lessonScores).length;

  const confirmReset = () => {
    const message = "Isso apaga XP, ofensiva e lições feitas neste aparelho.";
    if (Platform.OS === "web") {
      if (globalThis.confirm?.(message)) resetProgress();
      return;
    }
    Alert.alert("Reiniciar progresso?", message, [
      { text: "Cancelar", style: "cancel" },
      { text: "Reiniciar", style: "destructive", onPress: resetProgress },
    ]);
  };

  return (
    <ScrollView
      className="flex-1 bg-page"
      contentContainerClassName="px-5 pb-10"
      contentContainerStyle={{ paddingTop: insets.top + 16 }}
    >
      <View className="items-center">
        <View className="h-20 w-20 items-center justify-center rounded-3xl bg-ink">
          <Text className="font-lexend-bold text-3xl text-white">
            {displayName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text className="mt-3 font-lexend-bold text-2xl text-ink">
          {displayName}
        </Text>
        <View className="mt-2 rounded-full bg-brand-soft px-3 py-1">
          <Text className="font-lexend-semi text-xs text-ink">
            Nível {progress.level} · {levelTitle(progress.level)}
          </Text>
        </View>
      </View>

      {/* Progresso de nível */}
      <View className="mt-6 rounded-2xl bg-white p-4">
        <View className="mb-2 flex-row items-baseline justify-between">
          <Text className="font-lexend-bold text-base text-ink">
            {xp} XP no total
          </Text>
          <Text className="font-lexend text-xs text-ink-soft">
            {progress.current}/{progress.needed} para o Nível{" "}
            {progress.level + 1}
          </Text>
        </View>
        <ProgressBar value={progress.ratio} />
      </View>

      {/* Números */}
      <View className="mt-4 flex-row">
        <Stat icon="flame-outline" value={streak} label="dias de ofensiva" />
        <Stat icon="book-outline" value={lessonsDone} label="lições feitas" />
        <Stat
          icon="checkmark-done-outline"
          value={completedExercises}
          label="exercícios certos"
        />
      </View>

      <View className="mt-8">
        <PrimaryButton
          label="Reiniciar progresso"
          variant="secondary"
          onPress={confirmReset}
        />
      </View>
    </ScrollView>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
}) {
  return (
    <View
      className="mx-1 flex-1 items-center rounded-2xl bg-white px-2 py-4"
      accessible
      accessibilityLabel={`${value} ${label}`}
    >
      <Ionicons name={icon} size={20} color={colors.ink} />
      <Text className="mt-1 font-lexend-bold text-xl text-ink">{value}</Text>
      <Text className="text-center font-lexend text-xs text-ink-soft">
        {label}
      </Text>
    </View>
  );
}
