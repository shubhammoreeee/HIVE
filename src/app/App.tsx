import React from 'react';

import AppProviders from './providers/AppProviders';
import LoginScreen from '../features/auth/screens/LoginScreen';
import { AuthProvider } from '../features/auth/context/AuthContext';
import RootNavigator from 'src/navigation/RootNavigator';

export default function App() {
  return (
    <AppProviders>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </AppProviders>
  );
}
