import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

const arrowRight = require("@/../assets/images/auth/icon-arrow-right.svg");

/** Botão turquesa com sombra "3D" e seta, como no Figma. */
export function AuthButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="h-[52px] w-full flex-row items-center justify-center gap-[10px] rounded-[14px] bg-brand px-[18px] active:bg-brand-dark"
      style={{ boxShadow: "0px 4px 0px 0px rgba(0,190,185,0.4)" }}
    >
      <Text className="font-lexend-bold text-base text-ink">{label}</Text>
      <Image source={arrowRight} style={{ width: 19, height: 19 }} contentFit="contain" />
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
