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

// Sombra "sólida" do botão principal no Figma: 0 4 0 turquesa a 25%
const primaryShadow = { boxShadow: "0px 4px 0px rgba(0, 190, 185, 0.25)" } as const;

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  arrow = false,
  variant = "primary",
}: Props) {
  const isPrimary = variant === "primary";
  const bg = disabled
    ? "bg-line"
    : isPrimary
      ? "bg-brand active:bg-brand-dark"
      : "border border-brand-soft bg-page active:bg-brand-tint";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`h-[52px] w-full flex-row items-center justify-center rounded-[14px] px-[18px] ${bg}`}
      style={isPrimary && !disabled ? primaryShadow : undefined}
    >
      <Text
        className={`font-lexend-bold text-base ${disabled ? "text-ink-soft" : "text-ink"}`}
      >
        {label}
      </Text>
      {arrow && !disabled && (
        <Ionicons
          name="arrow-forward"
          size={19}
          color={colors.ink}
          style={{ marginLeft: 10 }}
        />
      )}
    </Pressable>
  );
}
