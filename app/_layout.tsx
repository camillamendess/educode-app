import "../global.css";

import { JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono";
import {
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  Lexend_700Bold,
  useFonts,
} from "@expo-google-fonts/lexend";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { user, loading: authLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const [loaded, error] = useFonts({
    Lexend_400Regular,
    Lexend_500Medium,
    Lexend_600SemiBold,
    Lexend_700Bold,
    JetBrainsMono_500Medium,
  });

  const fontsReady = loaded || Boolean(error);

  useEffect(() => {
    if (fontsReady && !authLoading) {
      SplashScreen.hideAsync();
    }
  }, [fontsReady, authLoading]);

  useEffect(() => {
    if (!fontsReady || authLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/login");
    } else if (user && inAuthGroup) {
      router.replace("/");
    }
  }, [user, authLoading, fontsReady, segments, router]);

  if (!fontsReady || authLoading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)/login" />
      <Stack.Screen name="(auth)/cadastro" />
      <Stack.Screen name="(auth)/recuperar-senha" />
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
  );
}

export default function RootLayout() {
  return (
    // Necessário para os gestos de arrastar do drag-and-drop
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
