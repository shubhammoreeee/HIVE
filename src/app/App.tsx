import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import BottomTabNavigation from "../navigation/BottomTabNavigator";
import { ThemeProvider } from "../providers/ThemeProvider";
export default function App() {
  return (
    <ThemeProvider>
    <NavigationContainer>
      <BottomTabNavigation />
    </NavigationContainer>
    </ThemeProvider>
  );
}