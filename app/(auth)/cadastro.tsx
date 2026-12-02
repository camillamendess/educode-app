import { Image } from "expo-image";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, Text, View } from "react-native";

import { AuthButton, GoogleAccess } from "@/features/auth/buttons";
import { Checkbox } from "@/features/auth/checkbox";
import { AuthScreen } from "@/features/auth/screen";
import { TextField } from "@/features/auth/text-field";
import { getAuthErrorMessage, signUp } from "@/services/auth/authService";
import { useProgressStore } from "@/store/progress-store";

const sparkles = require("@/../assets/images/auth/badge-sparkles.svg");
const cardShadow = { boxShadow: "0px 6px 24px 0px rgba(1,17,74,0.08)" } as const;

export default function CadastroScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const switchUser = useProgressStore((s) => s.switchUser);
  const syncFromProfile = useProgressStore((s) => s.syncFromProfile);

  const submit = async () => {
    if (!name.trim() || !email.includes("@")) {
      setError("Preencha seu nome e um e-mail válido.");
      return;
    }
    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    setError(undefined);
    // LGPD: o aceite precisa ser uma ação do aluno, não um texto passivo
    if (!acceptedTerms) {
      setTermsError(true);
      return;
    }
    setTermsError(false);
    setLoading(true);
    try {
      const { user: createdUser } = await signUp(
        name,
        email,
        password,
        acceptedTerms,
      );
      if (createdUser) {
        await switchUser(createdUser.id);
        syncFromProfile({ id: createdUser.id, display_name: name.trim() });
      }
      router.replace("/");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen back>
      <View className="w-full items-center gap-[10px]">
        <View className="flex-row items-center gap-[6px] rounded-full bg-brand-soft px-3 py-[6px]">
          <Image source={sparkles} style={{ width: 14, height: 14 }} contentFit="contain" />
          <Text className="font-lexend-semi text-xs text-ink">
            Pequenos passos. Grandes conquistas.
          </Text>
        </View>
        <Text className="text-center font-lexend-bold text-[28px] text-ink">
          Comece sua jornada!
        </Text>
        <Text className="text-center font-lexend text-sm text-ink-soft">
          Crie sua conta grátis e aprenda a programar, uma conquista por vez.
        </Text>
      </View>

      <View className="w-full gap-4 rounded-3xl bg-white p-5" style={cardShadow}>
        <View className="gap-3">
          <TextField
            label="Nome"
            icon="user"
            placeholder="Como podemos te chamar?"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            textContentType="name"
          />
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
          <View className="gap-[6px]">
            <TextField
              label="Senha"
              icon="lock"
              password
              placeholder="Crie uma senha"
              value={password}
              onChangeText={setPassword}
              autoComplete="new-password"
              textContentType="newPassword"
              error={error}
            />
            <Text className="font-lexend text-xs text-ink-soft">Use pelo menos 8 caracteres.</Text>
          </View>
        </View>
        <View className="gap-[6px]">
          <Checkbox
            checked={acceptedTerms}
            onChange={(value) => {
              setAcceptedTerms(value);
              if (value) setTermsError(false);
            }}
            error={termsError}
            accessibilityLabel="Li e aceito os Termos de Uso e a Política de Privacidade"
          >
            <Text className="font-lexend text-xs leading-[18px] text-ink-soft">
              Li e aceito os{" "}
              <Text className="font-lexend-bold text-ink underline">Termos de Uso</Text> e a{" "}
              <Text className="font-lexend-bold text-ink underline">Política de Privacidade</Text>.
            </Text>
          </Checkbox>
          {termsError && (
            <Text className="font-lexend text-xs text-err">
              Aceite os termos para criar sua conta.
            </Text>
          )}
        </View>
        <AuthButton label="Criar minha conta" onPress={submit} loading={loading} />
        <GoogleAccess onPress={() => Alert.alert("Em breve", "Cadastro com Google ainda não está disponível.")} />
      </View>

      <Text className="text-center font-lexend text-sm text-ink">
        Já tem uma conta?{" "}
        <Link href="/login" className="font-lexend-bold text-brand">
          Entrar
        </Link>
      </Text>
    </AuthScreen>
  );
}
