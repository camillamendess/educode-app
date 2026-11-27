import { Image } from "expo-image";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";

const arrowLeft = require("@/../assets/images/auth/icon-arrow-left.svg");

export function BackButton() {
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/login"))}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Voltar"
      className="h-[37px] w-[37px] items-center justify-center"
    >
      <Image source={arrowLeft} style={{ width: 20, height: 20 }} contentFit="contain" />
    </Pressable>
  );
}

/** Estrutura comum das telas de autenticação: logo no topo, rolagem e teclado. */
export function AuthScreen({ children, back = false }: { children: ReactNode; back?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-page"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 22,
          paddingHorizontal: 24,
          gap: 20,
          alignItems: "center",
        }}
      >
        <View className="h-[37px] w-full flex-row items-center justify-center">
          {back && (
            <View className="absolute left-0">
              <BackButton />
            </View>
          )}
          <Logo />
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
