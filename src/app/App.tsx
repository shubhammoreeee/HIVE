import { NavigationContainer } from "@react-navigation/native";
import { ThemeProvider } from "../providers/ThemeProvider";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "../features/auth/context/AuthContext";
import AppProviders from "./providers/AppProviders";
import RootNavigator from "../navigation/RootNavigator";
export default function App() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <AppProviders>
          <AuthProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </AuthProvider>
        </AppProviders>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}