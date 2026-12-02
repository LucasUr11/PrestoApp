import { Tabs } from "expo-router";
import { ColorValue, Text } from "react-native";

import { Colors, FontSize, FontWeight } from "@/constants/theme";

const icono = ({ color }: { color: ColorValue }) => (
  <Text style={{ color, fontSize: FontSize.xl }}>○</Text>
);

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.textMuted,
                tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border },
                tabBarLabelStyle: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },
            }}
        >
            <Tabs.Screen name="index" options={{ title: 'Nuevo', tabBarIcon: icono }} />
            <Tabs.Screen name="historial" options={{ title: 'Historial', tabBarIcon: icono }} />
            <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icono }} />
        </Tabs>
    )
}