import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";

import { colors } from "@/theme/colors";

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Mostra a seta à direita do texto */
  arrow?: boolean;
  variant?: "primary" | "secondary";
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  arrow = false,
  variant = "primary",
}: Props) {
  const bg = disabled
    ? "bg-line"
    : variant === "primary"
      ? "bg-brand active:bg-brand-dark"
      : "border-2 border-line bg-white active:bg-page";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`h-14 flex-row items-center justify-center rounded-2xl px-5 ${bg}`}
    >
      <Text
        className={`font-lexend-bold text-base ${disabled ? "text-ink-soft" : "text-ink"}`}
      >
        {label}
      </Text>
      {arrow && !disabled && (
        <Ionicons
          name="arrow-forward"
          size={18}
          color={colors.ink}
          style={{ marginLeft: 8 }}
        />
      )}
    </Pressable>
  );
}
