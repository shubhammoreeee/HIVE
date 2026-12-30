import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../features/auth/context/AuthContext";
import { useTheme } from "../../providers/ThemeProvider";
import type { Theme } from "../../providers/ThemeProvider";

export default function ProfileScreen() {
  const {
    user,
    logout,
    updateProfile,
    deleteAccount,
  } = useAuth();

  const { theme, mode } = useTheme();
  const styles = getStyles(theme);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isBusy = isSaving || isDeleting || isLoggingOut;

  useEffect(() => {
    setName(user?.name ?? "");
    setEmail(user?.email ?? "");
  }, [user]);

  const getRoleName = () => {
    switch (user?.role) {
      case "admin":
        return "Admin";
      case "user":
        return "Volunteer";
      case "judge":
        return "Judge";
      default:
        return "Unknown";
    }
  };

  const clearPasswordFields = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // EDIT PROFILE
  const handleEdit = () => {
    setName(user?.name ?? "");
    setEmail(user?.email ?? "");
    clearPasswordFields();
    setIsEditing(true);
  };

  // CANCEL EDITING
  const handleCancel = () => {
    Keyboard.dismiss();
    setName(user?.name ?? "");
    setEmail(user?.email ?? "");
    clearPasswordFields();
    setIsEditing(false);
  };

  // SAVE PROFILE
  const handleSave = async () => {
    Keyboard.dismiss();

    if (!name.trim() || !email.trim()) {
      Alert.alert("Invalid details", "Name and email are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert("Invalid email", "Enter a valid email address.");
      return;
    }

    const isChangingPassword =
      currentPassword.length > 0 ||
      newPassword.length > 0 ||
      confirmPassword.length > 0;

    if (isChangingPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        Alert.alert(
          "Missing details",
          "Fill in all three password fields."
        );
        return;
      }

      if (newPassword.length < 6) {
        Alert.alert(
          "Weak password",
          "New password must contain at least 6 characters."
        );
        return;
      }

      if (newPassword !== confirmPassword) {
        Alert.alert(
          "Password mismatch",
          "New password and confirm password do not match."
        );
        return;
      }
    }

    const profileData = {
      name: name.trim(),
      email: email.trim(),
      ...(isChangingPassword
        ? {
            currentPassword,
            newPassword,
            confirmPassword,
          }
        : {}),
    };

    try {
      setIsSaving(true);

      await updateProfile(profileData);

      Alert.alert(
        "Success",
        "Your profile has been updated successfully."
      );

      clearPasswordFields();
      setIsEditing(false);
    } catch (error) {
      Alert.alert(
        "Update failed",
        error instanceof Error
          ? error.message
          : "Unable to update your profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    if (isBusy) return;

    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              await logout();
            } catch (error) {
              Alert.alert(
                "Logout failed",
                error instanceof Error
                  ? error.message
                  : "Unable to logout."
              );
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  // DELETE ACCOUNT
  const handleDeleteAccount = () => {
    if (isBusy) return;

    Alert.alert(
      "Delete Account",
      "Your account will be permanently deleted. This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete Account",
          style: "destructive",
          onPress: async () => {
            try {
              setIsDeleting(true);
              await deleteAccount();
            } catch (error) {
              Alert.alert(
                "Deletion failed",
                error instanceof Error
                  ? error.message
                  : "Unable to delete your account."
              );
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  // PASSWORD INPUT
  const renderPasswordInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    visible: boolean,
    toggleVisible: () => void
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          placeholderTextColor={theme.colors.textSecondary}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
        />

        <Pressable
          onPress={toggleVisible}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            visible ? "Hide password" : "Show password"
          }
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={21}
            color={theme.colors.textSecondary}
          />
        </Pressable>
      </View>
    </View>
  );

  if (!user) {
    return (
      <SafeAreaView
        style={styles.loadingContainer}
        edges={["top", "bottom"]}
      >
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "bottom"]}
    >
      <StatusBar
        barStyle={mode === "dark" ? "light-content" : "dark-content"}
      />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === "ios" ? "interactive" : "on-drag"
            }
          >
            {/* HEADER */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>My Profile</Text>
              <Text style={styles.headerSubtitle}>
                Manage your account details
              </Text>
            </View>

            {/* PROFILE CARD */}
            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <Ionicons
                  name="person"
                  size={38}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.userName}>{user.name}</Text>

              <Text style={styles.userEmail}>
                {user.email}
              </Text>

              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>
                  {getRoleName()}
                </Text>
              </View>
            </View>

            {/* ACCOUNT INFORMATION */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Account Information
                </Text>

                {!isEditing && (
                  <Pressable
                    style={styles.editButton}
                    onPress={handleEdit}
                    disabled={isBusy}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="create-outline"
                      size={17}
                      color={theme.colors.primary}
                    />
                    <Text style={styles.editButtonText}>
                      Edit
                    </Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.card}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    Full Name
                  </Text>

                  <TextInput
                    style={[
                      styles.input,
                      !isEditing && styles.disabledInput,
                    ]}
                    value={name}
                    onChangeText={setName}
                    editable={isEditing && !isBusy}
                    placeholder="Enter your name"
                    placeholderTextColor={
                      theme.colors.textSecondary
                    }
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    Email Address
                  </Text>

                  <TextInput
                    style={[
                      styles.input,
                      !isEditing && styles.disabledInput,
                    ]}
                    value={email}
                    onChangeText={setEmail}
                    editable={isEditing && !isBusy}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="Enter your email"
                    placeholderTextColor={
                      theme.colors.textSecondary
                    }
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    Account Role
                  </Text>

                  <View style={[styles.input, styles.roleInput]}>
                    <Text style={styles.inputText}>
                      {getRoleName()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* CHANGE PASSWORD */}
            {isEditing && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Change Password
                </Text>

                <Text style={styles.sectionDescription}>
                  Leave these fields empty if you do not want to
                  change your password.
                </Text>

                <View style={styles.card}>
                  {renderPasswordInput(
                    "Current Password",
                    currentPassword,
                    setCurrentPassword,
                    showCurrentPassword,
                    () =>
                      setShowCurrentPassword(
                        !showCurrentPassword
                      )
                  )}

                  {renderPasswordInput(
                    "New Password",
                    newPassword,
                    setNewPassword,
                    showNewPassword,
                    () =>
                      setShowNewPassword(!showNewPassword)
                  )}

                  {renderPasswordInput(
                    "Confirm New Password",
                    confirmPassword,
                    setConfirmPassword,
                    showConfirmPassword,
                    () =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                  )}
                </View>
              </View>
            )}

            {/* SAVE AND CANCEL */}
            {isEditing && (
              <View style={styles.actionContainer}>
                <Pressable
                  style={[
                    styles.saveButton,
                    isSaving && styles.disabledButton,
                  ]}
                  onPress={handleSave}
                  disabled={isBusy}
                >
                  {isSaving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={19}
                        color="#FFFFFF"
                      />
                      <Text style={styles.saveButtonText}>
                        Save Changes
                      </Text>
                    </>
                  )}
                </Pressable>

                <Pressable
                  style={styles.cancelButton}
                  onPress={handleCancel}
                  disabled={isBusy}
                >
                  <Text style={styles.cancelButtonText}>
                    Cancel
                  </Text>
                </Pressable>
              </View>
            )}

            {/* APPEARANCE */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Appearance
              </Text>

              <View style={styles.card}>
                <View style={styles.appearanceRow}>
                  <View style={styles.appearanceIcon}>
                    <Ionicons
                      name={mode === "dark" ? "moon" : "sunny"}
                      size={21}
                      color={theme.colors.primary}
                    />
                  </View>

                  <View style={styles.appearanceInfo}>
                    <Text style={styles.appearanceTitle}>
                      Theme Mode
                    </Text>

                    <Text style={styles.appearanceSubtitle}>
                      Following device settings
                    </Text>
                  </View>

                  <Text style={styles.modeText}>
                    {mode === "dark" ? "Dark" : "Light"}
                  </Text>
                </View>
              </View>
            </View>

            {/* LOGOUT */}
            <Pressable
              style={[
                styles.logoutButton,
                isBusy && styles.disabledButton,
              ]}
              onPress={handleLogout}
              disabled={isBusy}
            >
              {isLoggingOut ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="log-out-outline"
                    size={20}
                    color="#FFFFFF"
                  />
                  <Text style={styles.logoutText}>
                    Logout
                  </Text>
                </>
              )}
            </Pressable>

            {/* DELETE ACCOUNT */}
            <Pressable
              style={[
                styles.deleteButton,
                isBusy && styles.disabledButton,
              ]}
              onPress={handleDeleteAccount}
              disabled={isBusy}
            >
              {isDeleting ? (
                <ActivityIndicator color="#D93636" />
              ) : (
                <>
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color="#D93636"
                  />
                  <Text style={styles.deleteButtonText}>
                    Delete Account
                  </Text>
                </>
              )}
            </Pressable>

            <Text style={styles.footer}>
              HIVE Hackathon Management System
            </Text>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    keyboardContainer: {
      flex: 1,
    },

    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    content: {
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 32,
    },

    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.background,
    },

    header: {
      marginBottom: 20,
    },

    headerTitle: {
      fontSize: 26,
      fontWeight: "700",
      color: theme.colors.text,
      letterSpacing: 0.2,
    },

    headerSubtitle: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      marginTop: 5,
    },

    profileCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: 18,
      paddingHorizontal: 20,
      paddingVertical: 24,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: 25,
    },

    avatar: {
      width: 76,
      height: 76,
      borderRadius: 38,
      backgroundColor: theme.colors.primary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 13,
    },

    userName: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.colors.text,
      textAlign: "center",
    },

    userEmail: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      marginTop: 5,
      textAlign: "center",
    },

    roleBadge: {
      marginTop: 12,
      backgroundColor: theme.colors.primary + "20",
      paddingHorizontal: 16,
      paddingVertical: 7,
      borderRadius: 20,
    },

    roleText: {
      color: theme.colors.primary,
      fontWeight: "700",
      fontSize: 12,
    },

    section: {
      marginBottom: 23,
    },

    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: theme.colors.text,
    },

    sectionDescription: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      marginTop: -4,
      marginBottom: 12,
      lineHeight: 18,
    },

    editButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      padding: 5,
    },

    editButtonText: {
      color: theme.colors.primary,
      fontWeight: "600",
      fontSize: 13,
    },

    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: 15,
      padding: 15,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    inputGroup: {
      marginBottom: 17,
    },

    inputLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: theme.colors.textSecondary,
      marginBottom: 8,
    },

    input: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 10,
      paddingHorizontal: 13,
      paddingVertical: 10,
      color: theme.colors.text,
      backgroundColor: theme.colors.background,
      fontSize: 14,
    },

    disabledInput: {
      opacity: 0.85,
    },

    inputText: {
      color: theme.colors.text,
      fontSize: 14,
    },

    roleInput: {
      justifyContent: "center",
    },

    passwordContainer: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 10,
      paddingHorizontal: 13,
      backgroundColor: theme.colors.background,
    },

    passwordInput: {
      flex: 1,
      minWidth: 0,
      color: theme.colors.text,
      fontSize: 14,
      paddingVertical: 10,
    },

    actionContainer: {
      gap: 11,
      marginBottom: 25,
    },

    saveButton: {
      backgroundColor: theme.colors.primary,
      minHeight: 50,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },

    disabledButton: {
      opacity: 0.6,
    },

    saveButtonText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 14,
    },

    cancelButton: {
      minHeight: 48,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: "center",
      justifyContent: "center",
    },

    cancelButtonText: {
      color: theme.colors.text,
      fontWeight: "600",
      fontSize: 14,
    },

    appearanceRow: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 48,
    },

    appearanceIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: theme.colors.primary + "20",
      justifyContent: "center",
      alignItems: "center",
    },

    appearanceInfo: {
      flex: 1,
      marginLeft: 12,
    },

    appearanceTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text,
    },

    appearanceSubtitle: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      marginTop: 3,
    },

    modeText: {
      color: theme.colors.primary,
      fontWeight: "700",
      fontSize: 12,
    },

    logoutButton: {
      backgroundColor: theme.colors.primary,
      minHeight: 50,
      borderRadius: 12,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 9,
      marginTop: 3,
    },

    logoutText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 14,
    },

    deleteButton: {
      minHeight: 50,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#D93636",
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 9,
      marginTop: 11,
    },

    deleteButtonText: {
      color: "#D93636",
      fontWeight: "700",
      fontSize: 14,
    },

    footer: {
      textAlign: "center",
      color: theme.colors.textSecondary,
      fontSize: 10,
      marginTop: 24,
      marginBottom: 5,
    },
  });
