import { Tabs } from "expo-router";
import { ComponentProps } from "react";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/theme/colors";

type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0];

/**
 * Barra de abas do Figma: fundo branco, abas lado a lado com ícone e rótulo,
 * e a aba ativa destacada em ciano suave com cantos arredondados.
 */
export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: TabBarProps) {
  return (
    <View
      className="flex-row gap-2 bg-white px-6 pt-3"
      style={{ paddingBottom: 8 + insets.bottom }}
      accessibilityRole="tablist"
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = options.title ?? route.name;

        const onPress = () => {
          // Mesmo fluxo da barra padrão do expo-router 58
          const event = emitter.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            className={`flex-1 items-center gap-1 rounded-[14px] p-1.5 ${focused ? "bg-brand-soft" : "bg-white active:bg-page"}`}
          >
            {options.tabBarIcon?.({ focused, color: colors.ink, size: 20 })}
            <Text className="font-lexend text-xs text-ink">{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
