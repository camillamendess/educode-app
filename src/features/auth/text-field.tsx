import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";

import { colors } from "@/theme/colors";

const icons = {
  mail: require("@/../assets/images/auth/icon-mail.svg"),
  lock: require("@/../assets/images/auth/icon-lock.svg"),
  user: require("@/../assets/images/auth/icon-user.svg"),
};
const eyeOff = require("@/../assets/images/auth/icon-eye-off.svg");

interface Props extends Omit<TextInputProps, "style"> {
  label: string;
  icon: keyof typeof icons;
  /** Mostra o botão de mostrar/ocultar senha */
  password?: boolean;
  error?: string;
}

export function TextField({ label, icon, password = false, error, ...input }: Props) {
  const [hidden, setHidden] = useState(password);

  return (
    <View className="w-full gap-[7px]">
      <Text className="font-lexend-bold text-[13px] text-ink">{label}</Text>
      <View
        className={`h-[52px] flex-row items-center gap-[10px] rounded-[13px] border bg-page px-[14px] ${error ? "border-err" : "border-brand-soft"}`}
      >
        <Image source={icons[icon]} style={{ width: 19, height: 19 }} contentFit="contain" />
        <TextInput
          {...input}
          accessibilityLabel={label}
          secureTextEntry={hidden}
          placeholderTextColor={colors.inkSoft}
          className="h-full flex-1 font-lexend text-sm text-ink"
        />
        {password && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Mostrar senha" : "Ocultar senha"}
          >
            <Image source={eyeOff} style={{ width: 19, height: 19, opacity: hidden ? 1 : 0.4 }} contentFit="contain" />
          </Pressable>
        )}
      </View>
      {error ? <Text className="font-lexend text-xs text-err">{error}</Text> : null}
    </View>
  );
}
