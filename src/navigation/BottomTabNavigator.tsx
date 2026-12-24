import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../features/auth/context/AuthContext";

import AdminDashboard from "../features/dashboard/screens/AdminDashboard";
import VolunteerDashboard from "../features/dashboard/screens/VolunteerDashboard";
import JudgeDashboard from "../features/dashboard/screens/JudgeDashboard";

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

  const Dashboard =
    user?.role === "admin"
      ? AdminDashboard
      : user?.role === "volunteer"
      ? VolunteerDashboard
      : JudgeDashboard;

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: "#fe4d00",
        tabBarInactiveTintColor: "#999999",

        tabBarStyle: {
          height: 65,
          paddingTop: 8,
          paddingBottom: 8,
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e4e4e4",
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },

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
        component={AdminDashboard}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}