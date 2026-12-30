
// @ts-nocheck

import React, { useMemo } from "react";

import {
  View,
  Text,
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, type Theme } from "../../../providers/ThemeProvider";
import { useAuth } from "../../../features/auth/context/AuthContext";


import {
  BORDER_RADIUS,
  FONT_FAMILY,
  FONT_SIZES,
  RESPONSIVE,
  SPACING,
} from "../../../constants/ui";

export default function AdminDashboard() {

  const { width } = useWindowDimensions();
  
  const { theme } = useTheme();
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert(
                "Logout failed",
                error instanceof Error ? error.message : "Please try again."
              );
            }
          },
        },
      ]
    );
  };
  
  // Responsive and theme-aware styles
  const styles = useMemo(
    () => createStyles(theme, width),
    [theme, width]
  );

  const isTablet = width >= 768;

  const stats = [
    {
      title: "Participants",
      value: "2,450",
      icon: "people",
    },
    {
      title: "Events",
      value: "12",
      icon: "calendar",
    },
    {
      title: "Teams",
      value: "85",
      icon: "people-circle",
    },
    {
      title: "Judges",
      value: "24",
      icon: "trophy",
    },
  ];

  const actions = [
    { title: "Manage Users", icon: "people-outline" },
    { title: "Manage Events", icon: "calendar-outline" },
    { title: "Manage Judges", icon: "person-outline" },
    { title: "Manage Teams", icon: "people-circle-outline" },
    { title: "View Analytics", icon: "bar-chart-outline" },
    { title: "View Results", icon: "trophy-outline" },
  ];

  const activities = [
    {
      title: "New participant registered",
      time: "2 minutes ago",
      icon: "person-add-outline",
    },
    {
      title: "New team created",
      time: "10 minutes ago",
      icon: "people-outline",
    },
    {
      title: "Judge submitted scores",
      time: "20 minutes ago",
      icon: "trophy-outline",
    },
    {
      title: "Event details updated",
      time: "30 minutes ago",
      icon: "calendar-outline",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.heading}>
            ADMIN DASHBOARD
          </Text>

          <TouchableOpacity
            style={styles.notificationButton}
            activeOpacity={0.7}
          >
            <Ionicons
              name="notifications-outline"
              size={24}
              color={theme.colors.primary}
            />
          </TouchableOpacity>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            activeOpacity={0.7}
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel="Logout"
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* HERO SECTION */}
        <View style={styles.hero}>
          <View style={styles.heroAccent} />

          <Ionicons
            name="sunny-outline"
            size={76}
            color={theme.colors.primary}
            style={styles.heroSigil}
          />

          <Text style={styles.overline}>
            JOURNEY WEST / HACKATHON COMMAND
          </Text>

          <Text style={styles.welcome}>
            Welcome, Admin
          </Text>

          <Text style={styles.subtitle}>
            Your overview of the journey so far.
          </Text>
        </View>

        {/* STATISTICS */}
        <Text style={styles.sectionTitle}>
          Overview
        </Text>

        <View style={styles.statsContainer}>
          {stats.map((item, index) => (
            <View
              key={index}
              style={styles.statCard}
            >
              <Ionicons
                name={item.icon as any}
                size={26}
                color={theme.colors.primary}
              />

              <Text style={styles.statNumber}>
                {item.value}
              </Text>

              <Text style={styles.statLabel}>
                {item.title}
              </Text>
            </View>
          ))}
        </View>

        {/* QUICK ACTIONS */}
        <Text style={styles.sectionTitle}>
          Quick Actions
        </Text>

        <View style={styles.actionContainer}>
          {actions.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionCard}
              activeOpacity={0.7}
            >
              <Ionicons
                name={item.icon as any}
                size={28}
                color={theme.colors.primary}
              />

              <Text style={styles.actionText}>
                {item.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* RECENT ACTIVITY */}
        <View style={styles.activityHeader}>
          <Text style={styles.sectionTitle}>
            Recent Activity
          </Text>

          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.viewAll}>
              View All
            </Text>
          </TouchableOpacity>
        </View>

        {activities.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.activityCard}
            activeOpacity={0.7}
          >
            <View style={styles.activityIcon}>
              <Ionicons
                name={item.icon as any}
                size={22}
                color={theme.colors.primary}
              />
            </View>

            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>
                {item.title}
              </Text>

              <Text style={styles.activityTime}>
                {item.time}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.colors.text.secondary}
            />
          </TouchableOpacity>
        ))}

        {/* HACKATHON STATUS */}
        <Text style={styles.sectionTitle}>
          Hackathon Status
        </Text>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusTitle}>
              CodeCraft 3.0
            </Text>

            <Text style={styles.liveBadge}>
              LIVE
            </Text>
          </View>

          <Text style={styles.statusSubtitle}>
            Registration and event management
          </Text>

          <View style={styles.progressBackground}>
            <View style={styles.progress} />
          </View>

          <Text style={styles.progressText}>
            75% Registration Progress
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// =====================================
// RESPONSIVE THEME-AWARE STYLES
// =====================================

const createStyles = (theme: Theme, width: number) => {
  const isTablet = width >= 768;

  return StyleSheet.create({

    // MAIN CONTAINER
    container: {
      flex: 1,
      width: "100%",
      backgroundColor: theme.colors.background.primary,
    },

    scrollContent: {
      flexGrow: 1,
      width: "100%",
      maxWidth: RESPONSIVE.wp(100),
      alignSelf: "center",
      paddingHorizontal: isTablet
        ? SPACING.xxl
        : SPACING.lg,
      paddingBottom: SPACING.xxl,
    },

    // HEADER
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: SPACING.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.primary,
    },

    heading: {
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.sm,
      fontWeight: "800",
      letterSpacing: 2,
      color: theme.colors.primary,
      flex: 1,
    },

    notificationButton: {
      width: RESPONSIVE.scale(38),
      height: RESPONSIVE.scale(38),
      alignItems: "center",
      justifyContent: "center",
    },

    avatar: {
      width: RESPONSIVE.scale(38),
      height: RESPONSIVE.scale(38),
      borderRadius: BORDER_RADIUS.xl,
      backgroundColor: theme.colors.background.tertiary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: SPACING.md,
    },

    avatarText: {
      fontFamily: FONT_FAMILY.bold,
      color: theme.colors.text.primary,
      fontWeight: "700",
      fontSize: FONT_SIZES.md,
    },

    logoutButton: {
      width: RESPONSIVE.scale(38),
      height: RESPONSIVE.scale(38),
      alignItems: "center",
      justifyContent: "center",
      marginLeft: SPACING.sm,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      backgroundColor: theme.colors.background.secondary,
    },

    // HERO SECTION
    hero: {
      backgroundColor: theme.colors.background.secondary,
      borderRadius: BORDER_RADIUS.xl,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      padding: SPACING.xl,
      marginTop: SPACING.xl,
      marginBottom: SPACING.lg,
      overflow: "hidden",
    },

    heroAccent: {
      position: "absolute",
      top: 0,
      left: 0,
      width: SPACING.xs,
      height: "100%",
      backgroundColor: theme.colors.primary,
    },

    heroSigil: {
      position: "absolute",
      top: SPACING.md,
      right: SPACING.md,
      opacity: 0.38,
    },

    overline: {
      color: theme.colors.primary,
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.xs,
      fontWeight: "800",
      letterSpacing: 2,
      marginBottom: SPACING.sm,
      marginRight: RESPONSIVE.wp(18),
    },

    welcome: {
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.xxl,
      fontWeight: "800",
      color: theme.colors.text.primary,
    },

    subtitle: {
      color: theme.colors.text.secondary,
      marginTop: SPACING.xs,
      fontFamily: FONT_FAMILY.regular,
      fontSize: FONT_SIZES.sm,
    },

    // STATISTICS
    statsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },

    statCard: {
      width: isTablet ? "23%" : "48%",
      backgroundColor: theme.colors.background.secondary,
      padding: SPACING.lg,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      marginBottom: SPACING.md,

      elevation: 3,
      shadowColor: theme.colors.text.primary,
      shadowOpacity: 0.12,
      shadowRadius: 8,
      shadowOffset: {
        width: 0,
        height: 4,
      },
    },

    statNumber: {
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.xxl,
      fontWeight: "800",
      color: theme.colors.text.primary,
      marginTop: SPACING.sm,
    },

    statLabel: {
      fontFamily: FONT_FAMILY.regular,
      color: theme.colors.text.secondary,
      marginTop: SPACING.xs,
      fontSize: FONT_SIZES.sm,
    },

    // SECTION TITLE
    sectionTitle: {
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.lg,
      fontWeight: "700",
      color: theme.colors.text.primary,
      marginTop: SPACING.xl,
      marginBottom: SPACING.md,
      borderLeftWidth: 2,
      borderLeftColor: theme.colors.primary,
      paddingLeft: SPACING.sm,
    },

    // QUICK ACTIONS
    actionContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },

    actionCard: {
      width: isTablet ? "31%" : "48%",
      backgroundColor: theme.colors.background.secondary,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      padding: SPACING.lg,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: SPACING.md,

      elevation: 3,
      shadowColor: theme.colors.text.primary,
      shadowOpacity: 0.12,
      shadowRadius: 7,
      shadowOffset: {
        width: 0,
        height: 3,
      },
    },

    actionText: {
      fontFamily: FONT_FAMILY.medium,
      color: theme.colors.text.primary,
      fontWeight: "600",
      marginTop: SPACING.sm,
      textAlign: "center",
      fontSize: FONT_SIZES.sm,
    },

    // RECENT ACTIVITY
    activityHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },

    viewAll: {
      fontFamily: FONT_FAMILY.bold,
      color: theme.colors.primary,
      fontWeight: "700",
      fontSize: FONT_SIZES.sm,
    },

    activityCard: {
      backgroundColor: theme.colors.background.secondary,
      padding: SPACING.md,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      marginBottom: SPACING.sm,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,

      elevation: 2,
      shadowColor: theme.colors.text.primary,
      shadowOpacity: 0.08,
      shadowRadius: 5,
      shadowOffset: {
        width: 0,
        height: 2,
      },
    },

    activityIcon: {
      width: RESPONSIVE.scale(43),
      height: RESPONSIVE.scale(43),
      backgroundColor: theme.colors.background.tertiary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: BORDER_RADIUS.lg,
      alignItems: "center",
      justifyContent: "center",
    },

    activityContent: {
      flex: 1,
    },

    activityTitle: {
      fontFamily: FONT_FAMILY.medium,
      color: theme.colors.text.primary,
      fontWeight: "600",
      fontSize: FONT_SIZES.sm,
    },

    activityTime: {
      fontFamily: FONT_FAMILY.regular,
      color: theme.colors.text.secondary,
      fontSize: FONT_SIZES.xs,
      marginTop: SPACING.xs,
    },

    // HACKATHON STATUS
    statusCard: {
      backgroundColor: theme.colors.background.secondary,
      borderRadius: BORDER_RADIUS.xl,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      padding: SPACING.lg,
      marginBottom: SPACING.xxl,

      elevation: 3,
      shadowColor: theme.colors.text.primary,
      shadowOpacity: 0.12,
      shadowRadius: 8,
      shadowOffset: {
        width: 0,
        height: 3,
      },
    },

    statusRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    statusTitle: {
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.md,
      fontWeight: "700",
      color: theme.colors.text.primary,
    },

    liveBadge: {
      color: theme.colors.success,
      backgroundColor: theme.colors.background.tertiary,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.xs,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      fontFamily: FONT_FAMILY.bold,
      fontWeight: "bold",
      fontSize: FONT_SIZES.xs,
      overflow: "hidden",
    },

    statusSubtitle: {
      fontFamily: FONT_FAMILY.regular,
      color: theme.colors.text.secondary,
      marginTop: SPACING.sm,
      fontSize: FONT_SIZES.xs,
    },

    progressBackground: {
      height: SPACING.sm,
      backgroundColor: theme.colors.background.tertiary,
      borderRadius: BORDER_RADIUS.md,
      marginTop: SPACING.lg,
      overflow: "hidden",
    },

    progress: {
      width: "75%",
      height: "100%",
      backgroundColor: theme.colors.primary,
      borderRadius: BORDER_RADIUS.md,
    },

    progressText: {
      color: theme.colors.primary,
      fontFamily: FONT_FAMILY.medium,
      fontSize: FONT_SIZES.xs,
      fontWeight: "600",
      marginTop: SPACING.sm,
    },

  });
};
