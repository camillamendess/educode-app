import { Image } from "expo-image";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { colors } from "@/theme/colors";

const arrowRight = require("@/../assets/images/auth/icon-arrow-right.svg");

/** Botão turquesa com sombra "3D" e seta, como no Figma. */
export function AuthButton({
  label,
  onPress,
  loading = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      className={`h-[52px] w-full flex-row items-center justify-center gap-[10px] rounded-[14px] bg-brand px-[18px] ${
        isDisabled ? "opacity-70" : "active:bg-brand-dark"
      }`}
      style={{ boxShadow: "0px 4px 0px 0px rgba(0,190,185,0.4)" }}
    >
      {loading ? (
        <ActivityIndicator color={colors.ink} />
      ) : (
        <>
          <Text className="font-lexend-bold text-base text-ink">{label}</Text>
          <Image source={arrowRight} style={{ width: 19, height: 19 }} contentFit="contain" />
        </>
      )}
    </Pressable>
  );
}

/** Separador "ou continue com" + botão do Google. */
export function GoogleAccess({ onPress }: { onPress: () => void }) {
  return (
    <View className="w-full gap-4">
      <View className="w-full flex-row items-center gap-3">
        <View className="h-px flex-1 bg-brand-soft" />
        <Text className="font-lexend text-xs text-ink-soft">ou continue com</Text>
        <View className="h-px flex-1 bg-brand-soft" />
      </View>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        className="h-[50px] w-full flex-row items-center justify-center gap-[10px] rounded-[13px] border border-brand-soft bg-page active:bg-white"
      >
        <Text className="font-lexend-bold text-xl text-[#4285f4]">G</Text>
        <Text className="font-lexend-semi text-sm text-ink">Continuar com Google</Text>
      </Pressable>
    </View>
  );
}
