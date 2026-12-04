import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { ProgressBar } from "@/components/progress-bar";
import { useAuth } from "@/contexts/AuthContext";
import { levelProgress, levelTitle } from "@/features/gamification/level";
import { toDateKey, visibleStreak } from "@/features/gamification/streak";
import { buildTrail } from "@/features/trail/build-trail";
import { signOut } from "@/services/auth/authService";
import { useContentStore } from "@/store/content-store";
import { useProgressStore } from "@/store/progress-store";
import { colors } from "@/theme/colors";

export default function PerfilScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, user } = useAuth();
  const modules = useContentStore((s) => s.modules);

  const storeDisplayName = useProgressStore((s) => s.displayName);
  const displayName =
    profile?.display_name ||
    (user?.user_metadata?.display_name as string | undefined) ||
    storeDisplayName;
  const xp = useProgressStore((s) => s.xp);
  const streakCount = useProgressStore((s) => s.streak);
  const lastActivityDate = useProgressStore((s) => s.lastActivityDate);
  const lessonScores = useProgressStore((s) => s.lessonScores);
  const resetProgress = useProgressStore((s) => s.resetProgress);
  const switchUser = useProgressStore((s) => s.switchUser);

  const progress = levelProgress(xp);
  const streak = visibleStreak(streakCount, lastActivityDate);
  const practicedToday = lastActivityDate === toDateKey(new Date());

  const trail = buildTrail(modules, lessonScores);
  const doneModules = trail.filter((m) => m.status === "done");
  const currentModule = trail.find((m) => m.status === "in_progress");

  let streakMessage = "Faça uma lição hoje para começar uma ofensiva.";
  if (practicedToday) streakMessage = "Mantida! Você já praticou hoje.";
  else if (streak > 0) streakMessage = "Pratique hoje para manter a ofensiva.";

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

  const handleSignOut = async () => {
    try {
      await signOut();
      await switchUser(null);
      router.replace("/login");
    } catch {
      Alert.alert("Erro", "Não foi possível sair da conta. Tente novamente.");
    }
  };

  const confirmSignOut = () => {
    if (Platform.OS === "web") {
      if (globalThis.confirm?.("Deseja realmente sair da sua conta?")) {
        handleSignOut();
      }
      return;
    }
    Alert.alert("Sair da conta?", "Você precisará entrar novamente para acessar sua trilha.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: handleSignOut },
    ]);
  };

  return (
    <ScrollView
      className="flex-1 bg-page"
      contentContainerClassName="gap-5 px-6 pb-6 pt-2"
      contentContainerStyle={{ paddingTop: insets.top + 8 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabeçalho */}
      <View className="flex-row items-center justify-between">
        <Logo />
        <Text className="font-lexend-semi text-[13px] text-ink-soft">
          Meu perfil
        </Text>
      </View>

      {/* Identidade */}
      <View className="flex-row items-center gap-3.5">
        <View className="h-16 w-16 items-center justify-center rounded-3xl bg-ink">
          <Text className="font-lexend-bold text-[28px] text-white">
            {displayName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View className="flex-1 gap-0.5">
          <Text
            className="font-lexend-bold text-[28px] leading-[34px] text-ink"
            accessibilityRole="header"
          >
            {displayName}
          </Text>
          <Text className="font-lexend text-sm text-ink-soft">
            Cada passo no código conta.
          </Text>
        </View>
      </View>

      {/* Nível e experiência */}
      <View className="gap-3 rounded-3xl bg-white p-5">
        <View className="flex-row items-center justify-between">
          <Text className="font-lexend-bold text-[32px] leading-[44px] text-ink">
            Nível {progress.level}
          </Text>
          <View className="rounded-full bg-brand-soft px-3 py-1.5">
            <Text className="font-lexend-semi text-xs text-ink">
              {levelTitle(progress.level)}
            </Text>
          </View>
        </View>
        <View className="flex-row items-start justify-between">
          <Text className="font-lexend-semi text-[13px] text-ink">
            {progress.current} / {progress.needed} XP
          </Text>
          <Text className="font-lexend-semi text-[13px] text-ink-soft">
            Nível {progress.level + 1}
          </Text>
        </View>
        <ProgressBar value={progress.ratio} />
        <Text className="font-lexend text-sm text-ink-soft">
          Faltam só {progress.needed - progress.current} XP para o Nível{" "}
          {progress.level + 1}!
        </Text>
      </View>

      {/* Ofensiva */}
      <View
        className="flex-row items-center gap-3 rounded-3xl bg-brand-soft p-4"
        accessible
        accessibilityLabel={`${streak} dias de ofensiva. ${streakMessage}`}
      >
        <Ionicons name="flame-outline" size={28} color={colors.ink} />
        <View className="flex-1 gap-0.5">
          <Text className="font-lexend-bold text-base text-ink">
            {streak} {streak === 1 ? "dia" : "dias"} de ofensiva
          </Text>
          <Text className="font-lexend text-xs text-ink">{streakMessage}</Text>
        </View>
      </View>

      {/* Módulos concluídos */}
      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="font-lexend-bold text-base text-ink">
            Módulos concluídos
          </Text>
          <Text className="font-lexend-semi text-[13px] text-ink-soft">
            {doneModules.length} {doneModules.length === 1 ? "módulo" : "módulos"}
          </Text>
        </View>

        {doneModules.length === 0 ? (
          <Text className="font-lexend text-sm text-ink-soft">
            Conclua um módulo para ele aparecer aqui.
          </Text>
        ) : (
          doneModules.map((m) => (
            <View
              key={m.id}
              className="flex-row items-center gap-5 rounded-3xl bg-white p-5"
              accessible
              accessibilityLabel={`${m.title}, ${m.doneCount} de ${m.lessons.length} lições, ${m.average}% de acerto`}
            >
              <View className="h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-brand-soft">
                <Ionicons name="sparkles-outline" size={24} color={colors.ink} />
              </View>
              <View className="flex-1 gap-1.5">
                <Text className="font-lexend-bold text-base text-ink">
                  {m.title}
                </Text>
                <Text className="font-lexend text-sm text-ink-soft">
                  {m.doneCount}/{m.lessons.length} lições · {m.average}% de
                  acerto
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Módulo em andamento */}
      {currentModule && (
        <Pressable
          onPress={() => router.navigate("/")}
          accessibilityRole="button"
          accessibilityLabel={`Em andamento: módulo ${currentModule.order}, ${currentModule.title}. Abrir trilha`}
          className="flex-row items-center gap-2.5 rounded-[14px] border border-brand-soft p-4 active:bg-brand-tint"
        >
          <Ionicons name="code-slash-outline" size={20} color={colors.ink} />
          <View className="flex-1 gap-0.5">
            <Text className="font-lexend text-xs uppercase text-ink-soft">
              Em andamento · Módulo {currentModule.order}
            </Text>
            <Text className="font-lexend-semi text-[13px] text-ink">
              {currentModule.title}
            </Text>
          </View>
        </Pressable>
      )}

      {/* Botão de Sair da conta */}
      <Pressable
        onPress={confirmSignOut}
        accessibilityRole="button"
        accessibilityLabel="Sair da conta"
        className="h-[52px] flex-row items-center justify-center gap-2 rounded-[14px] border border-brand-soft bg-white active:bg-brand-tint"
      >
        <Ionicons name="log-out-outline" size={20} color={colors.err} />
        <Text className="font-lexend-bold text-base text-err">
          Sair da conta
        </Text>
      </Pressable>

      {/* Fora do Figma: útil para testes e apresentações */}
      <Pressable
        onPress={confirmReset}
        accessibilityRole="button"
        className="items-center py-2"
      >
        <Text className="font-lexend text-xs text-ink-soft underline">
          Reiniciar progresso
        </Text>
      </Pressable>
    </ScrollView>
  );
}
