import React from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SessaoProvider } from "./src/context/SessaoContext";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessaoProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </SessaoProvider>
    </GestureHandlerRootView>
  );
}
