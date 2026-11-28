import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { TabBar } from "@/components/tab-bar";
import { colors } from "@/theme/colors";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Trilha",
          tabBarIcon: ({ size }) => (
            <Ionicons name="map-outline" size={size} color={colors.ink} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: ({ size }) => (
            <Ionicons name="person-outline" size={size} color={colors.ink} />
          ),
        }}
      />
    </Tabs>
  );
}
