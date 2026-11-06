import { ReactNode } from "react";
import { Text, View } from "react-native";

interface Props {
  /** Código simples. Para código com partes interativas, use children */
  code?: string;
  children?: ReactNode;
  /** Rótulo opcional no topo (ex.: "JAVASCRIPT") */
  label?: string;
  /** Texto opcional à direita do rótulo (ex.: "1 de 2 lacunas") */
  meta?: string;
}

export function CodeBlock({ code, children, label, meta }: Props) {
  return (
    <View className="rounded-xl bg-code px-4 py-3">
      {label && (
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="font-lexend-bold text-xs tracking-wider text-white">
            {label}
          </Text>
          {meta && (
            <Text className="font-lexend text-xs text-code-text">{meta}</Text>
          )}
        </View>
      )}
      {children ?? (
        <Text className="font-code text-sm leading-6 text-code-text">
          {code}
        </Text>
      )}
    </View>
  );
}
