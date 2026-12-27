import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../features/auth/context/AuthContext';
import LoginScreen from '../features/auth/screens/LoginScreen';
import AdminDashboard from '../features/dashboard/screens/AdminDashboard';
import VolunteerDashboard from '../features/dashboard/screens/VolunteerDashboard';
import JudgeDashboard from '../features/dashboard/screens/JudgeDashboard';
import BottomTabNavigation from './BottomTabNavigator';

const Stack = createNativeStackNavigator();

function AccessDeniedScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Access denied. Please contact the administrator.</Text>
    </View>
  );
}

export default function RootNavigator() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const role = user?.role as string | undefined;

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const hasValidRole =
    role === 'admin' ||
    role === 'volunteer' ||
    role === 'judge';

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : role === 'admin' ? (
          <Stack.Screen name="Admin" component={AdminDashboard} />
        ) : role === 'volunteer' ? (
          <Stack.Screen name="Volunteer" component={VolunteerDashboard} />
        ) : role === 'judge' ? (
          <Stack.Screen name="Judge" component={JudgeDashboard} />
        ) : (
          <Stack.Screen name="AccessDenied" component={AccessDeniedScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}