
import React, { useState } from "react";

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

import { useAuth } from "../../auth/context/AuthContext";
import type { UserRole } from "../../auth/services/authService";

const RegistrationScreen = ({ navigation }: any) => {
  const { register } = useAuth();

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole | "none">("none");

  // Other states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Registration function
  const handleRegister = async () => {
    // Empty field validation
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
      Alert.alert("Invalid Email", "Please enter a valid email address");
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

      const response = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      Alert.alert(
        "Registration Successful",
        response.message || "Your account has been created successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Login"),
          },
        ]
      );

      // Clear form
      setName("");
      setEmail("");
      setPassword("");
      setRole("none");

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
        <Text style={styles.heading}>Create Account</Text>

        <Text style={styles.subtitle}>
          Register for Hackathon Management System
        </Text>

        {/* Name */}
        <Text style={styles.label}>Full Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          placeholderTextColor="#999"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        {/* Email */}
        <Text style={styles.label}>Email Address</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Password */}
        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter password"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
        />

        {/* Show / Hide Password */}
        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
        >
          <Text style={styles.showPassword}>
            {showPassword ? "Hide Password" : "Show Password"}
          </Text>
        </TouchableOpacity>

        {/* Role */}
        <Text style={styles.label}>Select Role</Text>

        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={role}
            onValueChange={(value: UserRole | "none") =>
              setRole(value)
            }
          >
            <Picker.Item label="Select Role" value="none" />
            <Picker.Item label="Admin" value="admin" />
            <Picker.Item label="Judge" value="judge" />
            <Picker.Item label="Volunteer" value="volunteer" />
          </Picker>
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
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              Create Account
            </Text>
          )}
        </TouchableOpacity>

        {/* Login Navigation */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.loginText}>
            Already have an account? Login
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

export default RegistrationScreen;

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },

  content: {
    padding: 24,
    paddingTop: 35,
    paddingBottom: 40,
  },

  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#151515",
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    color: "#777",
    marginBottom: 30,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#222",
  },

  input: {
    height: 52,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 18,
    color: "#111",
  },

  pickerContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 25,
  },

  showPassword: {
    color: "#fe4d00",
    textAlign: "right",
    marginTop: -10,
    marginBottom: 20,
    fontWeight: "600",
  },

  button: {
    height: 52,
    backgroundColor: "#fe4d00",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  loginText: {
    textAlign: "center",
    color: "#fe4d00",
    marginTop: 22,
    fontWeight: "600",
  },
});
