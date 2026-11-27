import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";

import { AuthButton } from "@/features/auth/buttons";
import { Mascot } from "@/features/auth/mascot";
import { AuthScreen } from "@/features/auth/screen";
import { TextField } from "@/features/auth/text-field";

const mail = require("@/../assets/images/auth/icon-mail.svg");
const cardShadow = { boxShadow: "0px 6px 24px 0px rgba(1,17,74,0.08)" } as const;

export default function RecuperarSenhaScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();

  const submit = () => {
    if (!email.includes("@")) {
      setError("Informe um e-mail válido.");
      return;
    }
    setError(undefined);
    // TODO: chamar supabase.auth.resetPasswordForEmail quando o cliente estiver pronto.
    Alert.alert(
      "Verifique seu e-mail",
      "Se houver uma conta com esse e-mail, você receberá as instruções para criar uma nova senha.",
    );
  };

  return (
    <AuthScreen back>
      <View className="w-full items-center gap-2">
        <Mascot />
        <Text className="text-center font-lexend-bold text-[28px] text-ink">
          Esqueceu sua senha?
        </Text>
        <Text className="text-center font-lexend text-sm text-ink-soft">
          Tudo bem! Vamos ajudar você a voltar à sua jornada no código.
        </Text>
      </View>

      <View className="w-full gap-4 rounded-3xl bg-white p-5" style={cardShadow}>
        <Text className="font-lexend text-sm leading-5 text-ink-soft">
          Informe o e-mail da sua conta para solicitar um link de redefinição de senha.
        </Text>
        <TextField
          label="E-mail"
          icon="mail"
          placeholder="Seu e-mail cadastrado"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={error}
        />
        <AuthButton label="Enviar link" onPress={submit} />
        <Text className="font-lexend text-xs leading-[18px] text-ink-soft">
          Se houver uma conta com esse e-mail, você receberá as instruções para criar uma nova senha.
        </Text>
      </View>

      <Pressable
        onPress={() => router.replace("/login")}
        accessibilityRole="button"
        className="h-[52px] w-full items-center justify-center rounded-[14px] border border-brand-soft bg-page active:bg-white"
      >
        <Text className="font-lexend-bold text-base text-ink">Voltar ao login</Text>
      </Pressable>

      <View className="w-full flex-row items-start gap-3 rounded-2xl border border-brand-soft p-[14px]">
        <Image source={mail} style={{ width: 19, height: 19, marginTop: 2 }} contentFit="contain" />
        <View className="flex-1 gap-1">
          <Text className="font-lexend-bold text-[13px] text-ink">Depois de solicitar o link</Text>
          <Text className="font-lexend text-xs leading-[18px] text-ink-soft">
            Confira sua caixa de entrada e a pasta de spam. A redefinição é feita pelo e-mail.
          </Text>
        </View>
      </View>
    </AuthScreen>
  );
}
