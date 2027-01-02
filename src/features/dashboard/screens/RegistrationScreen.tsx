
import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../auth/context/AuthContext";
import type { RegistrationRole } from "../../auth/services/authService";
import { useTheme } from "../../../providers/ThemeProvider";

const RegistrationScreen = ({ navigation }: any) => {
  const { register } = useAuth();
  const { theme } = useTheme();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegistrationRole | "none">("none");

  // Other states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const styles = getStyles(theme);

  // Registration function
  const handleRegister = async () => {
    if (
      !name.trim() ||
      !email.trim() ||
      !password.trim() ||
      role === "none"
    ) {
      Alert.alert("Validation Error", "Please fill all fields");
      return;
    }

    // Email validation
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address"
      );
      return;
    }

    // Password validation
    if (password.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must be at least 6 characters"
      );
      return;
    }

    try {
      setLoading(true);

      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      Alert.alert(
        "Registration Successful",
        "Volunteer has been registered successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Volunteers"),
          },
        ]
      );

      // Clear form
      setName("");
      setEmail("");
      setPassword("");
      setRole("none");
      setShowPassword(false);

    } catch (error) {
      Alert.alert(
        "Registration Failed",
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );

      console.log("Registration Error:", error);

    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Heading */}
        <Text style={styles.heading}>
          Create Account
        </Text>

        <Text style={styles.subtitle}>
          Register for Hackathon Management System
        </Text>

        {/* Name */}
        <Text style={styles.label}>Full Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          placeholderTextColor={theme.colors.textSecondary}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          editable={!loading}
        />

        {/* Email */}
        <Text style={styles.label}>Email Address</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor={theme.colors.textSecondary}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
{/* PASSWORD */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter password"
              placeholderTextColor={theme.colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? "eye-off" : "eye"}
                size={24}
                color={theme.colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>
        {/* ROLE DROPDOWN */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Select Role</Text>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={role}
              onValueChange={(itemValue) => setRole(itemValue)}
              mode="dropdown"
              style={styles.picker}
              dropdownIconColor={theme.colors.text}
            >
              <Picker.Item
                label="Select Role"
                value=""
                color={theme.colors.textSecondary}
              />

              <Picker.Item
                label="Admin"
                value="admin"
                color={theme.colors.text}
              />

              <Picker.Item
                label="Judge"
                value="judge"
                color={theme.colors.text}
              />

              <Picker.Item
                label="Volunteer"
                value="volunteer"
                color={theme.colors.text}
              />
            </Picker>
          </View>
        </View>
        {/* Register Button */}
        <TouchableOpacity
          style={[
            styles.button,
            loading && styles.disabledButton,
          ]}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Create Account
            </Text>
          )}
        </TouchableOpacity>

        
      </ScrollView>
    </SafeAreaView>
  );
};

export default RegistrationScreen;

// =====================================
// STYLES
// =====================================

const getStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    content: {
      padding: 24,
      paddingTop: 35,
      paddingBottom: 40,
    },

    heading: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.colors.text,
      marginBottom: 8,
    },

    subtitle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: 30,
    },

    label: {
      fontSize: 14,
      fontWeight: "600",
      marginBottom: 8,
      color: theme.colors.text,
    },

    input: {
      height: 52,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 10,
      paddingHorizontal: 15,
      marginBottom: 18,
      color: theme.colors.text,
    },

    inputGroup: {
      marginBottom: 18,
    },

    passwordContainer: {
      height: 52,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 10,
    },

    passwordInput: {
      flex: 1,
      height: "100%",
      paddingHorizontal: 15,
      color: theme.colors.text,
    },

    eyeButton: {
      height: "100%",
      width: 52,
      justifyContent: "center",
      alignItems: "center",
    },

    pickerContainer: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 10,
      marginBottom: 25,
      overflow: "hidden",
    },

    picker: {
      color: theme.colors.text,
    },

    showPassword: {
      color: theme.colors.primary,
      textAlign: "right",
      marginTop: -10,
      marginBottom: 20,
      fontWeight: "600",
    },

    button: {
      height: 52,
      backgroundColor: theme.colors.primary,
      borderRadius: 10,
      justifyContent: "center",
      alignItems: "center",
    },

    disabledButton: {
      opacity: 0.6,
    },

    buttonText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "bold",
    },

    loginText: {
      textAlign: "center",
      color: theme.colors.primary,
      marginTop: 22,
      fontWeight: "600",
    },
  });
