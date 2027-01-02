
import React from "react";
import {
  View,
  Text,
  ActivityIndicator,  
} from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAuth } from "../features/auth/context/AuthContext";
import LoginScreen from "../features/auth/screens/LoginScreen";
import BottomTabNavigation from "../navigation/BottomTabNavigator";
import EventsScreen from "src/features/dashboard/screens/EventsScreen";
import VolunteersScreen from "src/features/dashboard/screens/VolunteersScreen";

import TeamsScreen from "src/features/dashboard/screens/TeamsScreen";


const Stack = createNativeStackNavigator();

function AccessDeniedScreen() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Access denied. Please contact the administrator.</Text>
    </View>
  );
}

export default function RootNavigator() {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const validRole =
    user?.role === "admin" ||
    user?.role === "user" ||
    user?.role === "judge";

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
  <Stack.Screen
    name="Login"
    component={LoginScreen}
  />
) : validRole ? (
  <>
    <Stack.Screen
      name="MainTabs"
      component={BottomTabNavigation}
    />

    <Stack.Screen
      name="Events"
      component={EventsScreen}
    />

    <Stack.Screen
      name="Volunteers"
      component={VolunteersScreen}
    />
    
    <Stack.Screen
      name="Teams"
      component={TeamsScreen}
    />
  </>
) : (
  <Stack.Screen
    name="AccessDenied"
    component={AccessDeniedScreen}
  />
)
  
   }
</Stack.Navigator>
  )}