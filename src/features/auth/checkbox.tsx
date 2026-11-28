import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { colors } from "@/theme/colors";

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Texto ao lado da caixa */
  children: ReactNode;
  /** Rótulo para leitores de tela */
  accessibilityLabel: string;
  error?: boolean;
}

/** Caixa de seleção no estilo dos campos de autenticação (cantos e cores do Figma). */
export function Checkbox({
  checked,
  onChange,
  children,
  accessibilityLabel,
  error = false,
}: Props) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      // Na web, o estado só chega ao leitor de tela por aria-checked
      aria-checked={checked}
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      className="flex-row items-start gap-3"
    >
      <View
        className={`mt-px h-[22px] w-[22px] items-center justify-center rounded-[7px] border ${
          checked
            ? "border-brand bg-brand"
            : error
              ? "border-err bg-page"
              : "border-brand-soft bg-page"
        }`}
      >
        {checked && <Ionicons name="checkmark" size={16} color={colors.ink} />}
      </View>
      <View className="flex-1">{children}</View>
    </Pressable>
  );
}
