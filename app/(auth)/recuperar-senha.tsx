import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { AuthButton } from "@/features/auth/buttons";
import { Mascot } from "@/features/auth/mascot";
import { AuthScreen } from "@/features/auth/screen";
import { TextField } from "@/features/auth/text-field";
import { getAuthErrorMessage, resetPassword } from "@/services/auth/authService";
import { colors } from "@/theme/colors";

const mail = require("@/../assets/images/auth/icon-mail.svg");
const cardShadow = { boxShadow: "0px 6px 24px 0px rgba(1,17,74,0.08)" } as const;

/** Espera entre reenvios do link, para evitar vários e-mails seguidos */
const RESEND_SECONDS = 30;

export default function RecuperarSenhaScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);

  // Contagem regressiva do botão "Reenviar link"
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendLink = async () => {
    setLoading(true);
    setError(undefined);
    try {
      await resetPassword(email);
      setSent(true);
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const submit = () => {
    if (!email.includes("@")) {
      setError("Informe um e-mail válido.");
      return;
    }
    setError(undefined);
    sendLink();
  };

  const changeEmail = () => {
    setSent(false);
    setCooldown(0);
  };

  return (
    <AuthScreen back>
      <View className="w-full items-center gap-2">
        <Mascot />
        <Text
          className="text-center font-lexend-bold text-[28px] text-ink"
          accessibilityRole="header"
        >
          {sent ? "Link enviado!" : "Esqueceu sua senha?"}
        </Text>
        <Text className="text-center font-lexend text-sm text-ink-soft">
          {sent
            ? "Agora é só abrir seu e-mail e seguir as instruções."
            : "Tudo bem! Vamos ajudar você a voltar à sua jornada no código."}
        </Text>
      </View>

      {sent ? (
        <View
          className="w-full items-center gap-4 rounded-3xl bg-white p-5"
          style={cardShadow}
          accessibilityLiveRegion="polite"
        >
          <View className="h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-brand-soft">
            <Ionicons name="mail-open-outline" size={24} color={colors.ink} />
          </View>
          <View className="w-full items-center gap-1">
            <Text className="text-center font-lexend-bold text-base text-ink">
              Confira sua caixa de entrada
            </Text>
            <Text className="text-center font-lexend text-sm leading-5 text-ink-soft">
              Se houver uma conta com{" "}
              <Text className="font-lexend-bold text-ink">{email.trim()}</Text>,
              você vai receber um link para criar uma nova senha.
            </Text>
          </View>

          <Pressable
            onPress={sendLink}
            disabled={cooldown > 0}
            accessibilityRole="button"
            accessibilityState={{ disabled: cooldown > 0 }}
            className={`h-[52px] w-full items-center justify-center rounded-[14px] border ${
              cooldown > 0
                ? "border-line bg-line"
                : "border-brand-soft bg-page active:bg-brand-tint"
            }`}
          >
            <Text
              className={`font-lexend-bold text-base ${cooldown > 0 ? "text-ink-soft" : "text-ink"}`}
            >
              {cooldown > 0 ? `Reenviar em ${cooldown}s` : "Reenviar link"}
            </Text>
          </Pressable>

          <Pressable onPress={changeEmail} accessibilityRole="button" hitSlop={8}>
            <Text className="font-lexend-bold text-[13px] text-brand">
              Usar outro e-mail
            </Text>
          </Pressable>
        </View>
      ) : (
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
          <AuthButton label="Enviar link" onPress={submit} loading={loading} />
          <Text className="font-lexend text-xs leading-[18px] text-ink-soft">
            Se houver uma conta com esse e-mail, você receberá as instruções para criar uma nova senha.
          </Text>
        </View>
      )}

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
