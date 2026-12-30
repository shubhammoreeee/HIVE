import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../../providers/ThemeProvider";

const SPACING = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;
import { getTeams, Team } from "../../../shared/Services/Teams";

type Props = {
  onSelectTeam: (team: Team) => void;
};

export default function TeamsScreen({ onSelectTeam }: Props) {
  const { theme, mode } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadTeams = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getTeams();
      setTeams(data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load teams."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const filteredTeams = teams.filter((team) =>
    `${team.name} ${team.projectName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const renderTeam = ({ item, index }: { item: Team; index: number }) => (
    <TouchableOpacity
      activeOpacity={0.82}
      style={styles.teamCard}
      onPress={() => onSelectTeam(item)}
    >
      <View style={styles.numberBox}>
        <Text style={styles.numberText}>
          {String(index + 1).padStart(2, "0")}
        </Text>
      </View>

      <View style={styles.teamInfo}>
        <Text style={styles.teamName} numberOfLines={1}>
          {item.name}
        </Text>

        <Text style={styles.projectName} numberOfLines={1}>
          {item.projectName}
        </Text>

        <View style={styles.memberLine}>
          <Ionicons
            name="link-outline"
            size={14}
            color={theme.colors.text.secondary}
          />

          <Text style={styles.memberText}>
            {item.projectLink
              ? "Project link available"
              : "Project link not added"}
          </Text>
        </View>
      </View>

      <View style={styles.arrowBox}>
        <Ionicons name="arrow-forward" size={19} color={theme.colors.primary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "left", "right", "bottom"]}
    >
      <StatusBar barStyle={mode === "dark" ? "light-content" : "dark-content"} />

      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={25}
              color="#fff"
            />
          </View>

          <View>
            <Text style={styles.brand}>
              HIVE<Text style={{ color: theme.colors.primary }}></Text>
            </Text>
            <Text style={styles.brandCaption}>JUDGE DASHBOARD</Text>
          </View>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="people" size={20} color={theme.colors.primary} />
        </View>
      </View>

      <FlatList
        data={filteredTeams}
        keyExtractor={(item) => item.id}
        renderItem={renderTeam}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadTeams(true)}
            tintColor={theme.colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.hero}>
              <View style={styles.heroTop}>
                <View style={styles.livePill}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>JUDGING PORTAL</Text>
                </View>

                <MaterialCommunityIcons
                  name="trophy-outline"
                  size={29}
                  color="#fff"
                />
              </View>

              <Text style={styles.heroTitle}>Choose your team</Text>

              <Text style={styles.heroSubtitle}>
                Select a participating team to open its evaluation form.
              </Text>

              <View style={styles.heroBottom}>
                <View>
                  <Text style={styles.heroCount}>{teams.length}</Text>
                  <Text style={styles.heroCountLabel}>TOTAL TEAMS</Text>
                </View>

                <View style={styles.heroLine} />

                <View>
                  <Text style={styles.heroCount}>100</Text>
                  <Text style={styles.heroCountLabel}>TOTAL MARKS</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.heading}>Teams</Text>
                <Text style={styles.subheading}>
                  Tap a team to start judging
                </Text>
              </View>

              <View style={styles.countPill}>
                <Text style={styles.countText}>{teams.length} TEAMS</Text>
              </View>
            </View>

            <View style={styles.searchBox}>
              <Ionicons
                name="search-outline"
                size={19}
                color={theme.colors.text.secondary}
              />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search team or project..."
                placeholderTextColor={theme.colors.text.secondary}
                style={styles.searchInput}
              />

              {!!search && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={18}
                    color={theme.colors.text.secondary}
                  />
                </TouchableOpacity>
              )}
            </View>

            {loading && (
              <View style={styles.state}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.stateText}>Loading teams from API...</Text>
              </View>
            )}

            {!loading && !!error && (
              <View style={styles.errorCard}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={32}
                  color={theme.colors.primary}
                />
                <Text style={styles.errorTitle}>Could not load teams</Text>
                <Text style={styles.stateText}>{error}</Text>

                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => loadTeams()}
                >
                  <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            )}

            {!loading && !error && teams.length === 0 && (
              <View style={styles.state}>
                <Ionicons
                  name="people-outline"
                  size={35}
                  color={theme.colors.text.secondary}
                />
                <Text style={styles.stateText}>
                  No teams found for this event.
                </Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading && !error && teams.length > 0 ? (
            <Text style={styles.stateText}>No matching teams found.</Text>
          ) : undefined
        }
        ListFooterComponent={<View style={{ height: SPACING.xl }} />}
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: any) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    header: {
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    brandRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    logo: {
      width: 43,
      height: 43,
      borderRadius: 14,
      backgroundColor: theme.colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    brand: {
      color: theme.colors.text.primary,
      fontSize: 24,
      fontWeight: "700",
    },
    brandCaption: {
      color: theme.colors.text.secondary,
      fontSize: 9,
      letterSpacing: 1.2,
      fontWeight: "700",
    },
    headerIcon: {
      width: 40,
      height: 40,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    listContent: {
      paddingHorizontal: SPACING.md,
      paddingBottom: SPACING.xl,
    },
    hero: {
      backgroundColor: theme.colors.primary,
      borderRadius: 22,
      padding: SPACING.lg,
      marginTop: SPACING.sm,
      marginBottom: SPACING.lg,
    },
    heroTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    livePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      backgroundColor: "rgba(255,255,255,0.18)",
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 20,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: "#fff",
    },
    liveText: {
      color: "#fff",
      fontSize: 9,
      fontWeight: "700",
      letterSpacing: 1,
    },
    heroTitle: {
      color: "#fff",
      fontSize: 27,
      fontWeight: "700",
      marginTop: SPACING.lg,
    },
    heroSubtitle: {
      color: "#fff",
      opacity: 0.9,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 5,
    },
    heroBottom: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.xl,
      marginTop: SPACING.lg,
      paddingTop: SPACING.md,
      borderTopWidth: 1,
      borderTopColor: "rgba(255,255,255,0.3)",
    },
    heroCount: {
      color: "#fff",
      fontSize: 22,
      fontWeight: "700",
    },
    heroCountLabel: {
      color: "#fff",
      opacity: 0.85,
      fontSize: 9,
      letterSpacing: 1,
    },
    heroLine: {
      width: 1,
      height: 35,
      backgroundColor: "rgba(255,255,255,0.35)",
    },
    sectionHeading: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: SPACING.md,
    },
    heading: {
      color: theme.colors.text.primary,
      fontSize: 20,
      fontWeight: "700",
    },
    subheading: {
      color: theme.colors.text.secondary,
      fontSize: 12,
      marginTop: 3,
    },
    countPill: {
      backgroundColor: theme.colors.background.tertiary,
      borderRadius: 9,
      paddingHorizontal: 10,
      paddingVertical: 7,
    },
    countText: {
      color: theme.colors.primary,
      fontSize: 9,
      fontWeight: "700",
    },
    searchBox: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      paddingHorizontal: SPACING.md,
      backgroundColor: theme.colors.background.secondary,
      marginBottom: SPACING.md,
    },
    searchInput: {
      flex: 1,
      color: theme.colors.text.primary,
      paddingVertical: 9,
      fontSize: 14,
    },
    teamCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      backgroundColor: theme.colors.background.secondary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: 16,
      padding: SPACING.md,
      marginBottom: SPACING.sm,
    },
    numberBox: {
      width: 43,
      height: 43,
      borderRadius: 13,
      backgroundColor: theme.colors.background.tertiary,
      alignItems: "center",
      justifyContent: "center",
    },
    numberText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: "700",
    },
    teamInfo: {
      flex: 1,
    },
    teamName: {
      color: theme.colors.text.primary,
      fontSize: 16,
      fontWeight: "700",
    },
    projectName: {
      color: theme.colors.text.secondary,
      fontSize: 12,
      marginTop: 3,
    },
    memberLine: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 7,
    },
    memberText: {
      color: theme.colors.text.secondary,
      fontSize: 10,
    },
    arrowBox: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: theme.colors.background.tertiary,
      alignItems: "center",
      justifyContent: "center",
    },
    state: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: SPACING.xl,
      gap: SPACING.sm,
    },
    stateText: {
      color: theme.colors.text.secondary,
      fontSize: 12,
      textAlign: "center",
      lineHeight: 18,
      marginTop: 5,
    },
    errorCard: {
      alignItems: "center",
      padding: SPACING.lg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      backgroundColor: theme.colors.background.secondary,
      gap: 7,
      marginBottom: SPACING.md,
    },
    errorTitle: {
      color: theme.colors.text.primary,
      fontWeight: "700",
      fontSize: 16,
    },
    retryButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 10,
      paddingHorizontal: SPACING.lg,
      paddingVertical: 10,
      marginTop: 6,
    },
    retryText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 14,
    },
  });
