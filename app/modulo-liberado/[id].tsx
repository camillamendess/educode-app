import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { PrimaryButton } from "@/components/primary-button";
import { Mascot } from "@/features/auth/mascot";
import {
  isModuleUnlocked,
  moduleAverage,
  UNLOCK_MIN_SCORE,
} from "@/features/trail/unlock";
import { useBackToTrail } from "@/hooks/use-back-to-trail";
import { useContentStore } from "@/store/content-store";
import { useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

/** Comemoração exibida depois do Resultado quando a lição libera um módulo */
export default function ModuloLiberadoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const goBack = useBackToTrail();

  const modules = useContentStore((s) => s.modules);
  const displayName = useProgressStore((s) => s.displayName);
  const lessonScores = useProgressStore((s) => s.lessonScores);

  const index = modules.findIndex((m) => m.id === id);
  if (index <= 0 || !isModuleUnlocked(modules, index, lessonScores)) {
    return <Redirect href="/" />;
  }

  const module = modules[index];
  const previous = modules[index - 1];
  const average = moduleAverage(previous, lessonScores) ?? UNLOCK_MIN_SCORE;
  const firstLesson = module.lessons[0];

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

        {/* Marco alcançado */}
        <View className="w-full items-center gap-2">
          <PartyMascot />
          <Text
            className="text-center font-lexend-bold text-[28px] leading-[34px] text-ink"
            accessibilityRole="header"
          >
            Novo módulo liberado!
          </Text>
          <Text className="text-center font-lexend text-sm leading-[21px] text-ink-soft">
            Mandou bem, {displayName}! Seu aprendizado abriu o próximo passo da
            trilha.
          </Text>
        </View>

        {/* Meta de acerto */}
        <View className="w-full flex-row items-center gap-5 rounded-3xl bg-page p-5">
          <View className="h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-brand-soft">
            <Ionicons name="sparkles-outline" size={24} color={colors.ink} />
          </View>
          <View className="flex-1 gap-1.5">
            <Text className="font-lexend-bold text-base text-ink">
              Meta de acerto atingida
            </Text>
            <Text className="font-lexend text-sm text-ink-soft">
              {average}% no módulo {previous.order} · mínimo de{" "}
              {UNLOCK_MIN_SCORE}%
            </Text>
          </View>
        </View>

        {/* Próximo módulo */}
        <View className="w-full gap-3 rounded-3xl bg-brand-soft p-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-lexend-semi text-[13px] uppercase text-ink">
              Módulo {module.order} · Liberado
            </Text>
            <Ionicons name="lock-open-outline" size={20} color={colors.ink} />
          </View>
          <Text className="font-lexend-bold text-[28px] leading-[34px] text-ink">
            {module.title}
          </Text>
          <Text className="font-lexend text-sm leading-[21px] text-ink">
            {module.description}
          </Text>
          <Text className="font-lexend-semi text-[13px] text-ink">
            {module.lessons.length} lições para explorar
          </Text>
        </View>

        {/* Regra de liberação */}
        <Text className="text-center font-lexend text-xs leading-[18px] text-ink-soft">
          Ao atingir {UNLOCK_MIN_SCORE}% de acerto, você libera o próximo
          módulo. Continue praticando o módulo {previous.order} quando quiser.
        </Text>
      </ScrollView>

      {/* Próximos passos */}
      <View className="gap-3 px-6 pb-4 pt-2">
        <PrimaryButton
          label={`Começar módulo ${module.order}`}
          onPress={() => router.replace(`/licao/${firstLesson.id}`)}
          arrow
        />
        <PrimaryButton
          label="Voltar à trilha"
          variant="secondary"
          onPress={goBack}
        />
      </View>
    </View>
  );
}

/** Mascote com confetes, nas posições do Figma (área de 354 × 154) */
function PartyMascot() {
  return (
    <View
      className="items-center justify-center"
      style={{ width: 354, height: 154 }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Mascot />
      <View
        className="absolute rounded-sm bg-brand"
        style={{
          left: 64,
          top: 39.75,
          width: 6,
          height: 14,
          transform: [{ rotate: "-22deg" }],
        }}
      />
      <View
        className="absolute rounded-sm bg-ink"
        style={{
          left: 275.43,
          top: 105,
          width: 6,
          height: 14,
          transform: [{ rotate: "28deg" }],
        }}
      />
      <View
        className="absolute rounded-full bg-brand-soft"
        style={{ left: 279, top: 31, width: 8, height: 8 }}
      />
    </View>
  );
}
