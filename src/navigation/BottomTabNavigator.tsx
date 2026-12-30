
import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "../features/auth/context/AuthContext";
import { useTheme } from "../providers/ThemeProvider";

import AdminDashboard from "../features/dashboard/screens/AdminDashboard";
import VolunteerDashboard from "../features/dashboard/screens/VolunteerDashboard";
import JudgeDashboard from "../features/dashboard/screens/JudgeDashboard";
import ProfileScreen from "../shared/screens/ProfileScreen";
import RegistrationScreen from "../features/dashboard/screens/RegistrationScreen";

export type BottomTabParamList = {
  Home: undefined;
  Registration: undefined;
  LiveScoreboard: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

export default function BottomTabNavigation() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  // Select dashboard based on the backend role
  const Dashboard =
    user?.role === "admin"
      ? AdminDashboard
      : user?.role === "user"
      ? VolunteerDashboard
      : user?.role === "judge"
      ? JudgeDashboard
      : null;

  // Prevent users with unknown roles from accessing dashboards
  if (!Dashboard) {
    return (
      <View
        style={[
          styles.accessDenied,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Ionicons
          name="lock-closed-outline"
          size={48}
          color={theme.colors.primary}
        />

        <Text
          style={[
            styles.accessDeniedTitle,
            { color: theme.colors.text },
          ]}
        >
          Access Denied
        </Text>

        <Text
          style={[
            styles.accessDeniedMessage,
            { color: theme.colors.textSecondary },
          ]}
        >
          Your account does not have a valid role.
          Please contact the administrator.
        </Text>
      </View>
    );
  }

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,

        // Active and inactive icon/label colors
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,

        // Responsive bottom tab bar
        tabBarStyle: {
          height: 58 + insets.bottom,
          paddingTop: 7,
          paddingBottom: Math.max(insets.bottom, 6),

          backgroundColor: theme.colors.surface,

          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.border,

          elevation: 8,
        },

        // Hide tab bar when keyboard opens
        tabBarHideOnKeyboard: true,

        // Label styling
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },

        tabBarItemStyle: {
          paddingVertical: 2,
        },

        // Tab icons
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case "Home":
              iconName = focused ? "home" : "home-outline";
              break;

            case "Registration":
              iconName = focused
                ? "document-text"
                : "document-text-outline";
              break;

            case "LiveScoreboard":
              iconName = focused ? "trophy" : "trophy-outline";
              break;

            case "Profile":
              iconName = focused ? "person" : "person-outline";
              break;

            default:
              iconName = "home-outline";
          }

          return (
            <Ionicons
              name={iconName}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={Dashboard}
        options={{ title: "Home" }}
      />

      <Tab.Screen
        name="Registration"
        component={RegistrationScreen}
        options={{ title: "Registration" }}
      />

      <Tab.Screen
        name="LiveScoreboard"
        component={AdminDashboard}
        options={{ title: "Leaderboard" }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  accessDenied: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  accessDeniedTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 16,
  },

  accessDeniedMessage: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 8,
  },
});
