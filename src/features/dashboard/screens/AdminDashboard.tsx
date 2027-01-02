
import React, { useMemo, useState, useCallback } from "react";



import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../auth/context/AuthContext";
import { getAllEvents } from "../api/eventApi";
import { getTeamsByEventId } from "../api/teamApi";
import { getAllVolunteers } from "../api/volunteerAPi";

import { useTheme, type Theme } from "../../../providers/ThemeProvider";
import { useNavigation ,useFocusEffect} from "@react-navigation/native";
import {
  BORDER_RADIUS,
  FONT_FAMILY,
  FONT_SIZES,
  RESPONSIVE,
  SPACING,
} from "../../../constants/ui";

type IconName = keyof typeof Ionicons.glyphMap;

export default function AdminDashboard() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const { theme, mode } = useTheme();
  const { user ,token} = useAuth();
  const [volunteerCount, setVolunteerCount] = useState<number | null>(null);
  const [eventCount, setEventCount] = useState<number | null>(null);
  const [teamCount, setTeamCount] = useState<number | null>(null);


  const styles = useMemo(
    () => createStyles(theme, width),
    [theme, width]
  );
 

  const stats: {
    title: string;
    value: string;
    icon: IconName;
  }[] = [
    {
      title: "Volunteers",
      value: volunteerCount === null ? "-" : String(volunteerCount),
      icon: "people",
    },
 {
  title: "Events",
      value: eventCount === null ? "-" : String(eventCount),
  icon: "calendar",
},
    {
      title: "Teams",
      value: teamCount === null ? "-" : String(teamCount),
      icon: "people-circle",
    },
    {
      title: "Judges",
      value: "3",
      icon: "trophy",
    },
    {
      title: "Activities",
      value: "2",
      icon: "calendar-outline",
    },
    {
      title: "Criteria",
      value: "5",
      icon: "list-outline",
    },
    
    
  ];

  const actions: {
    title: string;
    icon: IconName;
  }[] = [
    { title: "Manage Volunteer", icon: "people-outline" },
    { title: "Manage Events", icon: "rocket-outline" },
    { title: "Manage Judges", icon: "person-outline" },
    { title: "Manage Teams", icon: "people-circle-outline" },

    { title: "Manage Criteria", icon : "list-outline" },
    { title: "Manage Activities", icon: "calendar-outline" }
    
    
    
  ];


  const navigation = useNavigation<any>();

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadDashboardCounts = async () => {
        if (!token) {
          setVolunteerCount(null);
          setEventCount(null);
          setTeamCount(null);
          return;
        }

        setVolunteerCount(null);
        setEventCount(null);
        setTeamCount(null);

        try {
          try {
            const volunteers = await getAllVolunteers(token);
            if (isActive) {
              setVolunteerCount(volunteers.length);
            }
          } catch (error) {
            console.error("Load Volunteer Count Error:", error);
            if (isActive) {
              setVolunteerCount(null);
            }
          }

          const events = await getAllEvents(token);
          if (!isActive) {
            return;
          }
          setEventCount(events.length);

          const teamsByEvent = await Promise.all(
            events.map(async (event) => {
              const eventId = event.id ?? event._id;
              if (eventId === undefined || eventId === null) {
                return [];
              }

              const response = await getTeamsByEventId(String(eventId), token);
              const payload = response?.data ?? response;
              const teams = [
                payload,
                payload?.teams,
                payload?.data,
                payload?.data?.teams,
              ].find(Array.isArray);

              return teams ?? [];
            })
          );

          if (isActive) {
            setTeamCount(
              teamsByEvent.reduce((total, teams) => total + teams.length, 0)
            );
          }
        } catch (error) {
          console.error("Load Dashboard Counts Error:", error);
          if (isActive) {
            setTeamCount(null);
          }
        }
      };

      void loadDashboardCounts();

      return () => {
        isActive = false;
      };
    }, [token])
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle={mode === "dark" ? "light-content" : "dark-content"}
      />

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

          {/* <Text style={styles.overline}>
            HIVE / HACKATHON COMMAND
          </Text> */}

          <Text style={styles.welcome}>
  Welcome, {user?.name  ||"Admin"}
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
              style={[
                styles.statCard,
                isTablet && styles.tabletStatCard,
              ]}
            >
              <Ionicons
                name={item.icon}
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
      style={[
        styles.actionCard,
        isTablet && styles.tabletActionCard,
      ]}
      onPress={() => {
        if (item.title === "Manage Volunteer") {
          navigation.navigate("Volunteers");
        } else if (item.title === "Manage Events") {
          navigation.navigate("Events");
        } else if (item.title === "Manage Teams") {
          navigation.navigate("Teams");
        }
      }}
      activeOpacity={0.7}
    >
      <Ionicons
        name={item.icon}
        size={28}
        color={theme.colors.primary}
      />

      <Text style={styles.actionText}>
        {item.title}
      </Text>
    </TouchableOpacity>
  ))}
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
      backgroundColor: theme.colors.background,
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
      borderBottomColor: theme.colors.border,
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
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: SPACING.md,
    },

    avatarText: {
      fontFamily: FONT_FAMILY.bold,
      color: theme.colors.text,
      fontWeight: "700",
      fontSize: FONT_SIZES.md,
    },

    // HERO SECTION
    hero: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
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
      opacity: 0.25,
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
      color: theme.colors.text,
    },

    subtitle: {
      color: theme.colors.textSecondary,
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
      width: "48%",
      backgroundColor: theme.colors.surface,
      padding: SPACING.lg,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: SPACING.md,
      elevation: 3,
      shadowColor: theme.colors.text,
      shadowOpacity: 0.12,
      shadowRadius: 8,
      shadowOffset: {
        width: 0,
        height: 4,
      },
    },

    tabletStatCard: {
      width: "23%",
    },

    statNumber: {
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.xxl,
      fontWeight: "800",
      color: theme.colors.text,
      marginTop: SPACING.sm,
    },

    statLabel: {
      fontFamily: FONT_FAMILY.regular,
      color: theme.colors.textSecondary,
      marginTop: SPACING.xs,
      fontSize: FONT_SIZES.sm,
    },

    // SECTION TITLE
    sectionTitle: {
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.lg,
      fontWeight: "700",
      color: theme.colors.text,
      marginTop: SPACING.xl,
      marginBottom: SPACING.md,
      borderLeftWidth: 3,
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
      width: "48%",
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: SPACING.lg,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: SPACING.md,
      elevation: 3,
      shadowColor: theme.colors.text,
      shadowOpacity: 0.12,
      shadowRadius: 7,
      shadowOffset: {
        width: 0,
        height: 3,
      },
    },

    tabletActionCard: {
      width: "31%",
    },

    actionText: {
      fontFamily: FONT_FAMILY.medium,
      color: theme.colors.text,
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
      backgroundColor: theme.colors.surface,
      padding: SPACING.md,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: SPACING.sm,
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
      elevation: 2,
      shadowColor: theme.colors.text,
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
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: BORDER_RADIUS.lg,
      alignItems: "center",
      justifyContent: "center",
    },

    activityContent: {
      flex: 1,
    },

    activityTitle: {
      fontFamily: FONT_FAMILY.medium,
      color: theme.colors.text,
      fontWeight: "600",
      fontSize: FONT_SIZES.sm,
    },

    activityTime: {
      fontFamily: FONT_FAMILY.regular,
      color: theme.colors.textSecondary,
      fontSize: FONT_SIZES.xs,
      marginTop: SPACING.xs,
    },

    // HACKATHON STATUS
    statusCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: SPACING.lg,
      marginBottom: SPACING.xxl,
      elevation: 3,
      shadowColor: theme.colors.text,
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
      color: theme.colors.text,
    },

    liveBadge: {
      color: theme.colors.primary,
      backgroundColor: theme.colors.background,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.xs,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.colors.primary,
      fontFamily: FONT_FAMILY.bold,
      fontWeight: "bold",
      fontSize: FONT_SIZES.xs,
      overflow: "hidden",
    },

    statusSubtitle: {
      fontFamily: FONT_FAMILY.regular,
      color: theme.colors.textSecondary,
      marginTop: SPACING.sm,
      fontSize: FONT_SIZES.xs,
    },

    progressBackground: {
      height: SPACING.sm,
      backgroundColor: theme.colors.border,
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