
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";

import { useTheme } from "../../../shared/theme/ThemeProvider";
import { useAuth, type UserRole } from "../context/AuthContext";
import { loginUser } from "../services/authService";

export default function LoginScreen() {
  const { theme } = useTheme();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const styles = getStyles(theme);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        "Missing Fields",
        "Please enter your email and password."
      );
      return;
    }

    try {
      Keyboard.dismiss();
      setIsLoading(true);

      const response = await loginUser({
        email: email.trim().toLowerCase(),
        password,
      });

      const { user, accessToken, refreshToken } = response.data;

      const roleMap: Record<string, UserRole> = {
        admin: "admin",
        volunteer: "volunteer",
        judge: "judge",
      };

      const role = roleMap[user.role.toLowerCase()];

      if (!role) {
        throw new Error("Invalid user role.");
      }

      await login(
        {
          id: user.id,
          name: user.name,
          email: user.email,
          role,
        },
        accessToken,
        refreshToken
      );
    } catch (error) {
      Alert.alert(
        "Login Failed",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
          >
            {/* Logo */}
            <View style={styles.logo}>
              <Text style={styles.logoText}>H</Text>
            </View>

            {/* Heading */}
            <Text style={styles.heading}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Sign in to continue to HMS
            </Text>

            {/* Email */}
            <Text style={styles.label}>Email Address</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor={theme.colors.text.secondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />

            {/* Password */}
            <Text style={styles.label}>Password</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor={theme.colors.text.secondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

              <Pressable
                style={styles.showPassword}
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={21}
                  color={theme.colors.text.secondary}
                />
              </Pressable>
            </View>

            {/* Login Button */}
            <Pressable
              style={[
                styles.loginButton,
                isLoading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginButtonText}>
                  Sign In
                </Text>
              )}
            </Pressable>

            {/* Footer */}
            <Text style={styles.footer}>
              Hackathon Management System
            </Text>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const getStyles = (theme: any) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },

    container: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },

    content: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: 28,
      paddingVertical: 40,
    },

    logo: {
      width: 58,
      height: 58,
      borderRadius: 16,
      backgroundColor: theme.colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 32,
    },

    logoText: {
      color: "#FFFFFF",
      fontSize: 26,
      fontWeight: "bold",
    },

    heading: {
      fontSize: 30,
      fontWeight: "bold",
      color: theme.colors.text.primary,
      marginBottom: 8,
    },

    subtitle: {
      fontSize: 15,
      color: theme.colors.text.secondary,
      marginBottom: 36,
    },

    label: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text.primary,
      marginBottom: 9,
    },

    input: {
      height: 54,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: 12,
      paddingHorizontal: 16,
      color: theme.colors.text.primary,
      backgroundColor: theme.colors.background.secondary,
      fontSize: 15,
      marginBottom: 22,
    },

    passwordContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: 12,
      backgroundColor: theme.colors.background.secondary,
      marginBottom: 28,
    },

    passwordInput: {
      flex: 1,
      height: 54,
      paddingHorizontal: 16,
      color: theme.colors.text.primary,
      fontSize: 15,
    },

    showPassword: {
      paddingHorizontal: 16,
      paddingVertical: 12,
    },

    loginButton: {
      height: 54,
      backgroundColor: theme.colors.primary,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },

    disabledButton: {
      opacity: 0.7,
    },

    loginButtonText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "bold",
    },

    footer: {
      textAlign: "center",
      color: theme.colors.text.secondary,
      fontSize: 12,
      marginTop: 40,
    },
  });
