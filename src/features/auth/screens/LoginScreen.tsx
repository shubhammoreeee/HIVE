import React, { useState } from "react";
import {View,Text,TextInput,Pressable,StyleSheet,KeyboardAvoidingView,Platform,ScrollView,Alert,} from "react-native";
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
      Alert.alert("Missing Fields", "Please enter your email and password.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await loginUser({
        email: email.trim().toLowerCase(),
        password,
      });

      const { user, accessToken } = response.data;

      const roleMap: Record<string, UserRole> = {
        admin: "admin",
        user: "user",
        judge: "judge",
      };

      const role = roleMap[user.role.toLowerCase()];

      if (!role) {
        throw new Error("Invalid user role.");
      }

      login(
        {
          id: user.id,
          name: user.name,
          email: user.email,
          role,
        },
        accessToken,
      );

      console.log("Logged in successfully:", {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      });
    } catch (error) {
      Alert.alert(
        "Login Failed",
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}>
          <Text style={styles.logoText}>H</Text>
        </View>

        <Text style={styles.heading}>Welcome back</Text>

        <Text style={styles.subtitle}>
          Sign in to access your HMS dashboard.
        </Text>

        <Text style={styles.label}>Email address</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor={theme.colors.text.secondary}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>

        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Enter your password"
            placeholderTextColor={theme.colors.text.secondary}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
          />

          <Pressable
            style={styles.showPassword}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={22}
              color={theme.colors.text.secondary}
            />
          </Pressable>
        </View>

        <Pressable
          style={[styles.loginButton, isLoading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Text style={styles.loginButtonText}>
            {isLoading ? "Signing in..." : "Sign In"}
          </Text>
        </Pressable>

        <Text style={styles.footer}>Hackathon Management System</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (theme: any) =>
  StyleSheet.create({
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
    },
    showPasswordText: {
      color: theme.colors.primary,
      fontWeight: "600",
    },
    loginButton: {
      height: 54,
      backgroundColor: theme.colors.primary,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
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
