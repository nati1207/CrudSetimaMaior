import React from "react";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import VitrineScreen from "../screens/VitrineScreen";
import LoginScreen from "../screens/LoginScreen";
import CadastroScreen from "../screens/CadastroScreen";
import AdminListScreen from "../screens/AdminListScreen";
import AdminFormScreen from "../screens/AdminFormScreen";
import { cores } from "../theme";

const Stack = createNativeStackNavigator();

const temaEscuro = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: cores.bg, card: cores.panelDark, text: cores.texto, border: cores.border }
};

export default function RootNavigator() {
  return (
    <NavigationContainer theme={temaEscuro}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Vitrine" component={VitrineScreen} />
        <Stack.Screen name="AdminList" component={AdminListScreen} />

        <Stack.Group screenOptions={{ presentation: "modal" }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Cadastro" component={CadastroScreen} />
          <Stack.Screen
            name="AdminForm"
            component={AdminFormScreen}
            options={{ headerShown: true, title: "" }}
          />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
