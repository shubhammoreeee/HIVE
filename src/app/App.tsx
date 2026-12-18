import React from 'react';
import { SafeAreaProvider } from "react-native-safe-area-context";

import AppProviders from './providers/AppProviders';
import LoginScreen from '../features/auth/screens/LoginScreen';
import { AuthProvider } from '../features/auth/context/AuthContext';
import RootNavigator from 'src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </AppProviders>
    </SafeAreaProvider>
  );
}