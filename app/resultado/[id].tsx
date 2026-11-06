import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrimaryButton } from "@/components/primary-button";
import { findLesson, modules } from "@/content";
import { levelTitle } from "@/features/gamification/level";
import { UNLOCK_MIN_SCORE } from "@/features/trail/unlock";
import { useBackToTrail } from "@/hooks/use-back-to-trail";
import { colors } from "@/theme/colors";

type Params = {
  id: string;
  score: string;
  correct: string;
  total: string;
  xp: string;
  level: string;
  previousLevel: string;
  unlocked: string;
};

export default function ResultadoScreen() {
  const params = useLocalSearchParams<Params>();
  const router = useRouter();
  const goBack = useBackToTrail();
  const insets = useSafeAreaInsets();

  const lesson = findLesson(params.id)?.lesson;
  const score = Number(params.score);
  const level = Number(params.level);
  const leveledUp = level > Number(params.previousLevel);
  const unlockedModule = modules.find((m) => m.id === params.unlocked);
  const passed = score >= UNLOCK_MIN_SCORE;

  return (
    <View
      className="flex-1 bg-page"
      style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center">
          <View
            className={`h-20 w-20 items-center justify-center rounded-full ${passed ? "bg-brand-soft" : "bg-white"}`}
          >
            <Ionicons
              name={passed ? "trophy-outline" : "refresh"}
              size={36}
              color={colors.ink}
            />
          </View>
          <Text className="mt-4 text-center font-lexend-bold text-3xl text-ink">
            {passed ? "Lição concluída!" : "Lição concluída"}
          </Text>
          <Text className="mt-1 text-center font-lexend text-base text-ink-soft">
            {lesson?.title}
          </Text>
          {!passed && (
            <Text className="mt-3 text-center font-lexend text-sm leading-5 text-ink-soft">
              Refaça a lição para chegar a {UNLOCK_MIN_SCORE}% de acerto. Cada
              tentativa conta como reforço.
            </Text>
          )}
        </View>

        {/* Números da lição */}
        <View className="mt-6 flex-row">
          <Stat label="Acerto" value={`${score}%`} />
          <Stat label="XP ganho" value={`+${params.xp}`} />
          <Stat label="Questões" value={`${params.correct}/${params.total}`} />
        </View>

        {/* Variação: subiu de nível */}
        {leveledUp && (
          <View className="mt-4 flex-row items-center rounded-2xl bg-brand-soft p-4">
            <Ionicons name="arrow-up-circle-outline" size={32} color={colors.ink} />
            <View className="ml-3 flex-1">
              <Text className="font-lexend-bold text-base text-ink">
                Você subiu de nível!
              </Text>
              <Text className="font-lexend text-sm text-ink">
                Agora você está no Nível {level} · {levelTitle(level)}
              </Text>
            </View>
          </View>
        )}

        {/* Variação: módulo liberado */}
        {unlockedModule && (
          <View className="mt-4 flex-row items-center rounded-2xl border-2 border-brand bg-white p-4">
            <Ionicons name="lock-open-outline" size={28} color={colors.ink} />
            <View className="ml-3 flex-1">
              <Text className="font-lexend-bold text-base text-ink">
                Módulo liberado
              </Text>
              <Text className="font-lexend text-sm text-ink-soft">
                Módulo {unlockedModule.order} · {unlockedModule.title}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View className="px-5">
        <PrimaryButton label="Continuar" onPress={goBack} arrow />
        <View className="h-3" />
        <PrimaryButton
          label="Refazer lição"
          variant="secondary"
          onPress={() => router.replace(`/licao/${params.id}`)}
        />
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="mx-1 flex-1 items-center rounded-2xl bg-white py-4">
      <Text className="font-lexend-bold text-2xl text-ink">{value}</Text>
      <Text className="mt-1 font-lexend text-xs text-ink-soft">{label}</Text>
    </View>
  );
}
