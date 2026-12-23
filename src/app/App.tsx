// import React from 'react';
// import { SafeAreaProvider } from "react-native-safe-area-context";

// import AppProviders from './providers/AppProviders';
// import LoginScreen from '../features/auth/screens/LoginScreen';
// import { AuthProvider } from '../features/auth/context/AuthContext';
// import RootNavigator from 'src/navigation/RootNavigator';

// export default function App() {
//   return (
//     <SafeAreaProvider>
//       <AppProviders>
//         <AuthProvider>
//           <RootNavigator />
//         </AuthProvider>
//       </AppProviders>
//     </SafeAreaProvider>
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import BottomTabNavigation from "../navigation/BottomTabNavigator";
import { ThemeProvider } from "../providers/ThemeProvider";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "../features/auth/context/AuthContext";
import AppProviders from './providers/AppProviders';
import RootNavigator from "../navigation/RootNavigator";
export default function App() {
  return (
    <ThemeProvider>
    <NavigationContainer>
      <SafeAreaProvider>
      <AppProviders>
        <AuthProvider>
          <RootNavigator />
      <BottomTabNavigation />
      </AuthProvider>
      </AppProviders>
    </SafeAreaProvider>
    </NavigationContainer>
    </ThemeProvider>
  );
}