import "../global.css";

import { JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono";
import {
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  Lexend_700Bold,
  useFonts,
} from "@expo-google-fonts/lexend";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Lexend_400Regular,
    Lexend_500Medium,
    Lexend_600SemiBold,
    Lexend_700Bold,
    JetBrainsMono_500Medium,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    // Necessário para os gestos de arrastar do drag-and-drop
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="licao/[id]"
          options={{ presentation: "fullScreenModal", gestureEnabled: false }}
        />
        <Stack.Screen
          name="resultado/[id]"
          options={{ presentation: "fullScreenModal", gestureEnabled: false }}
        />
        <Stack.Screen
          name="modulo-liberado/[id]"
          options={{ presentation: "fullScreenModal", gestureEnabled: false }}
        />
        {/* Também modal: no iOS, uma tela comum aberta sobre um modal fica escondida atrás dele */}
        <Stack.Screen
          name="revisao/[id]"
          options={{ presentation: "fullScreenModal" }}
        />

      </Stack>
    </GestureHandlerRootView>
  );
}
