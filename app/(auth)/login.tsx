import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, Text, View } from "react-native";

import { AuthButton, GoogleAccess } from "@/features/auth/buttons";
import { Mascot } from "@/features/auth/mascot";
import { AuthScreen } from "@/features/auth/screen";
import { TextField } from "@/features/auth/text-field";
import { getAuthErrorMessage, signIn } from "@/services/auth/authService";

const cardShadow = { boxShadow: "0px 6px 24px 0px rgba(1,17,74,0.08)" } as const;

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.includes("@") || !password) {
      setError("Informe um e-mail válido e sua senha.");
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace("/");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen>
      <View className="w-full items-center gap-2">
        <Mascot />
        <Text className="text-center font-lexend-bold text-[28px] text-ink">
          Bora pro próximo nível?
        </Text>
        <Text className="text-center font-lexend text-sm text-ink-soft">
          Entre e continue sua jornada no código.
        </Text>
      </View>

      <View className="w-full gap-4 rounded-3xl bg-page p-5" style={cardShadow}>
        <View className="gap-3">
          <TextField
            label="E-mail"
            icon="mail"
            placeholder="Seu e-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
          />
          <TextField
            label="Senha"
            icon="lock"
            password
            placeholder="Sua senha"
            value={password}
            onChangeText={setPassword}
            autoComplete="password"
            textContentType="password"
            error={error}
          />
        </View>
        <View className="items-end">
          <Link href="/recuperar-senha" className="font-lexend-bold text-[13px] text-brand">
            Esqueci minha senha
          </Link>
        </View>
        <AuthButton label="Entrar" onPress={submit} loading={loading} />
        <GoogleAccess onPress={() => Alert.alert("Em breve", "Login com Google ainda não está disponível.")} />
      </View>

      <Text className="text-center font-lexend text-sm text-ink">
        Novo por aqui?{" "}
        <Link href="/cadastro" className="font-lexend-bold text-brand">
          Crie sua conta
        </Link>
      </Text>
    </AuthScreen>
  );
}
