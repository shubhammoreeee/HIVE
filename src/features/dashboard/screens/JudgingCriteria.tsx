import { useEffect, useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";

import {
  Alert,
  Linking,
  ScrollView,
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
import { Team } from "../../../shared/Services/Teams";

const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

const FONT_FAMILY = {
  regular: "System",
  medium: "System",
  bold: "System",
} as const;

const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
} as const;

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const EVENT_ID = process.env.EXPO_PUBLIC_EVENT_ID;

type Criteria = {
  id: string;
  eventId: string;
  criteriaName: string;
  description?: string;
  maxScore: number;
};

type Props = {
  team: Team;
  onBack: () => void;
  accessToken?: string;
};

type CriteriaResponse = {
  success: boolean;
  message: string;
  data: {
    eventId: string;
    criterias: Criteria[];
  }[];
};

const getCriteriaIcon = (name: string) => {
  const value = name.toLowerCase();

  if (value.includes("innovation")) return "lightbulb-on-outline";
  if (value.includes("technical")) return "code-tags";
  if (value.includes("problem")) return "puzzle-outline";
  if (value.includes("ui") || value.includes("design")) return "palette-outline";
  if (value.includes("presentation")) return "presentation";

  return "clipboard-check-outline";
};

export default function Judgeflow({
  team,
  onBack,
  accessToken,
}: Props) {
  const { theme, mode } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [criteria, setCriteria] = useState<Criteria[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState("");
  const [loadingCriteria, setLoadingCriteria] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const members = Array.isArray(team?.members) ? team.members : [];

  const teamName = team?.name || "Unnamed Team";
  const projectName = team?.projectName || teamName;
  const projectLink = team?.projectLink || "";
  const githubUrl = team?.githubUrl || "";
  const demoUrl = team?.demoUrl || projectLink;

  const total = criteria.reduce(
    (sum, item) => sum + (scores[item.id] || 0),
    0,
  );

  const totalMax = criteria.reduce(
    (sum, item) => sum + Number(item.maxScore || 0),
    0,
  );

  

  // Fetch criteria from backend
  useEffect(() => {
    const fetchCriteria = async () => {
      if (!BASE_URL || !EVENT_ID) {
        Alert.alert(
          "Configuration error",
          "Check EXPO_PUBLIC_API_BASE_URL and EXPO_PUBLIC_EVENT_ID in your .env file.",
        );
        return;
      }

      if (!accessToken) {
        Alert.alert(
          "Authentication required",
          "Login access token is missing. Pass the token to Judgeflow using the accessToken prop.",
        );
        return;
      }

      try {
        setLoadingCriteria(true);

        const response = await fetch(
          `${BASE_URL}/api/judging-criteria`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          },
        );

        const result: CriteriaResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch judging criteria.",
          );
        }

        const eventGroup = result.data?.find(
          (item) => item.eventId === EVENT_ID,
        );

        const fetchedCriteria = eventGroup?.criterias || [];

        setCriteria(fetchedCriteria);

        // Initialize all scores to zero
        const initialScores: Record<string, number> = {};

        fetchedCriteria.forEach((item) => {
          initialScores[item.id] = 0;
        });

        setScores(initialScores);
      } catch (error: any) {
        Alert.alert(
          "Criteria error",
          error.message || "Unable to load judging criteria.",
        );
      } finally {
        setLoadingCriteria(false);
      }
    };

    fetchCriteria();
  }, [accessToken]);

  const updateScore = (
    criteriaId: string,
    value: string,
    max: number,
    criteriaName: string,
  ) => {
    const numeric = value.replace(/[^0-9]/g, "");
    const score = numeric === "" ? 0 : Number(numeric);

    if (score > max) {
      Alert.alert(
        "Maximum score exceeded",
        `Maximum for ${criteriaName} is ${max}.`,
      );
      return;
    }

    setScores((previous) => ({
      ...previous,
      [criteriaId]: score,
    }));
  };

  const openLink = async (url: string) => {
    if (!url) {
      Alert.alert("Link unavailable", "This team has not added this link.");
      return;
    }

    const finalUrl = /^https?:\/\//i.test(url)
      ? url
      : `https://${url}`;

    try {
      await Linking.openURL(finalUrl);
    } catch {
      Alert.alert(
        "Unable to open link",
        "Please check the project URL.",
      );
    }
  };

  // Submit all scores to backend
  const submitEvaluation = async () => {
    if (!accessToken) {
      Alert.alert("Authentication required", "Login token is missing.");
      return;
    }

    if (!BASE_URL || !EVENT_ID) {
      Alert.alert("Configuration error", "API configuration is missing.");
      return;
    }

    if (!team?.id) {
      Alert.alert("Team error", "Team ID is missing.");
      return;
    }

    if (criteria.length === 0) {
      Alert.alert(
        "Criteria unavailable",
        "Judging criteria have not been loaded.",
      );
      return;
    }

    const scoresPayload = criteria.map((item) => ({
      judgingCriteriaId: item.id,
      score: scores[item.id] || 0,
    }));

    // Validate all scores
    for (const item of criteria) {
      const score = scores[item.id] || 0;

      if (
        score < 0 ||
        score > item.maxScore ||
        !Number.isFinite(score)
      ) {
        Alert.alert(
          "Invalid score",
          `Enter a valid score for ${item.criteriaName}.`,
        );
        return;
      }
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${BASE_URL}/api/judging-score/submit-team-scores`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            eventId: EVENT_ID,
            teamId: team.id,
            scores: scoresPayload,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to submit evaluation.",
        );
      }

      const savedTotal =
        result.data?.totalScore ?? total;

      Alert.alert(
        "Evaluation submitted",
        `${teamName}\nTotal score: ${savedTotal}/${totalMax}\n\nYour evaluation has been saved successfully.`,
        [
          {
            text: "OK",
            onPress: onBack,
          },
        ],
      );
    } catch (error: any) {
      Alert.alert(
        "Submission failed",
        error.message || "Unable to submit evaluation. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "left", "right", "bottom"]}
    >
      <StatusBar
        barStyle={mode === "dark" ? "light-content" : "dark-content"}
      />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
        >
          <Ionicons
            name="arrow-back"
            size={21}
            color={theme.colors.text.primary}
          />
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>
            HIVE<Text style={{ color: theme.colors.primary }}></Text>
          </Text>
          <Text style={styles.caption}>PROJECT EVALUATION</Text>
        </View>

        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="clipboard-check-outline"
            size={21}
            color={theme.colors.primary}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Judging Panel</Text>
            <Text style={styles.muted}>
              Evaluate the selected team's project.
            </Text>
          </View>

          <View style={styles.selectedPill}>
            <View style={styles.selectedDot} />
            <Text style={styles.selectedText}>SELECTED</Text>
          </View>
        </View>

        <View style={styles.teamCard}>
          <View style={styles.teamCardTop}>
            <View style={styles.teamIcon}>
              <MaterialCommunityIcons
                name="account-group-outline"
                size={31}
                color={theme.colors.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.teamName}>{teamName}</Text>
              <Text style={styles.projectName}>{projectName}</Text>
            </View>
          </View>

          <Text style={styles.description}>
            {team?.description ||
              "Project details are not available from the teams API."}
          </Text>

          <View style={styles.memberHeader}>
            <Ionicons
              name="people-outline"
              size={16}
              color={theme.colors.primary}
            />
            <Text style={styles.memberHeaderText}>
              TEAM MEMBERS ({members.length})
            </Text>
          </View>

          {members.length > 0 ? (
            members.map((member, index) => (
              <Text
                key={`${member}-${index}`}
                style={styles.member}
              >
                • {member}
              </Text>
            ))
          ) : (
            <Text style={styles.muted}>
              Member details are not provided by this API.
            </Text>
          )}

          <View style={styles.linkRow}>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => openLink(githubUrl)}
            >
              <Ionicons
                name="logo-github"
                size={17}
                color={theme.colors.text.primary}
              />
              <Text style={styles.linkText}>GitHub</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => openLink(demoUrl)}
            >
              <Ionicons
                name="play-circle-outline"
                size={18}
                color={theme.colors.text.primary}
              />
              <Text style={styles.linkText}>Project Link</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Evaluation Criteria</Text>
            <Text style={styles.muted}>
              Enter marks for each category.
            </Text>
          </View>

          <View style={styles.outOf}>
            <Text style={styles.outOfText}>
              OUT OF {totalMax}
            </Text>
          </View>
        </View>

        <View style={styles.scoreCard}>
          {loadingCriteria ? (
            <Text style={styles.muted}>
              Loading evaluation criteria...
            </Text>
          ) : criteria.length === 0 ? (
            <Text style={styles.muted}>
              No judging criteria available for this event.
            </Text>
          ) : (
            criteria.map((item) => {
              const currentScore = scores[item.id] || 0;

              const percentage =
                item.maxScore > 0
                  ? (currentScore / item.maxScore) * 100
                  : 0;

              return (
                <View
                  key={item.id}
                  style={styles.criterion}
                >
                  <View style={styles.criterionTop}>
                    <View style={styles.criterionIcon}>
                      <MaterialCommunityIcons
                        name={getCriteriaIcon(item.criteriaName) as any}
                        size={18}
                        color={theme.colors.primary}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.criterionName}>
                        {item.criteriaName}
                      </Text>

                      <Text style={styles.maxText}>
                        Maximum {item.maxScore} marks
                      </Text>
                    </View>

                    <View style={styles.scoreInputWrap}>
                      <TextInput
                        value={String(currentScore)}
                        onChangeText={(value) =>
                          updateScore(
                            item.id,
                            value,
                            item.maxScore,
                            item.criteriaName,
                          )
                        }
                        keyboardType="number-pad"
                        maxLength={3}
                        style={styles.scoreInput}
                      />

                      <Text style={styles.maxText}>
                        /{item.maxScore}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${percentage}%` },
                      ]}
                    />
                  </View>
                </View>
              );
            })
          )}

          <View style={styles.totalCard}>
            <View>
              <Text style={styles.totalLabel}>TOTAL SCORE</Text>
              <Text style={styles.totalHint}>
                Overall project rating
              </Text>
            </View>

            <Text style={styles.totalValue}>
              {total}
              <Text style={styles.totalMax}> / {totalMax}</Text>
            </Text>
          </View>
        </View>

        <Text style={styles.feedbackLabel}>
          Judge's Feedback{" "}
          <Text style={styles.optional}>(Optional)</Text>
        </Text>

        <TextInput
          value={feedback}
          onChangeText={setFeedback}
          multiline
          textAlignVertical="top"
          placeholder="Write feedback for this team..."
          placeholderTextColor={theme.colors.text.secondary}
          style={styles.feedbackInput}
        />

        <TouchableOpacity
          style={[
            styles.submitButton,
            (submitting || loadingCriteria || criteria.length === 0) && {
              opacity: 0.6,
            },
          ]}
          onPress={submitEvaluation}
          activeOpacity={0.85}
          disabled={
            submitting || loadingCriteria || criteria.length === 0
          }
        >
          <Text style={styles.submitText}>
            {submitting ? "Submitting..." : "Submit Evaluation"}
          </Text>

          <Ionicons
            name="arrow-forward-circle"
            size={23}
            color="#fff"
          />
        </TouchableOpacity>

        <Text style={styles.note}>
          Please review all scores before submitting.
        </Text>
      </ScrollView>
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
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.background.secondary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
    },
    brand: {
      color: theme.colors.text.primary,
      fontSize: FONT_SIZES.xl,
      fontFamily: FONT_FAMILY.bold,
    },
    caption: {
      color: theme.colors.text.secondary,
      fontSize: 9,
      letterSpacing: 1.2,
      fontFamily: FONT_FAMILY.bold,
    },
    headerIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.background.secondary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
    },
    content: {
      padding: SPACING.md,
      paddingBottom: SPACING.xl,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
      marginBottom: SPACING.md,
    },
    pageTitle: {
      color: theme.colors.text.primary,
      fontSize: FONT_SIZES.xl,
      fontFamily: FONT_FAMILY.bold,
    },
    muted: {
      color: theme.colors.text.secondary,
      fontSize: FONT_SIZES.xs,
      marginTop: 4,
    },
    selectedPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      borderRadius: 20,
      paddingHorizontal: 9,
      paddingVertical: 7,
      backgroundColor: theme.colors.background.tertiary,
    },
    selectedDot: {
      width: 6,
      height: 6,
      borderRadius: 4,
      backgroundColor: theme.colors.primary,
    },
    selectedText: {
      color: theme.colors.primary,
      fontSize: 8,
      fontFamily: FONT_FAMILY.bold,
    },
    teamCard: {
      backgroundColor: theme.colors.background.secondary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: 18,
      padding: SPACING.md,
      marginBottom: SPACING.lg,
    },
    teamCardTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
    },
    teamIcon: {
      width: 55,
      height: 55,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.background.tertiary,
    },
    teamName: {
      color: theme.colors.primary,
      fontSize: FONT_SIZES.md,
      fontFamily: FONT_FAMILY.bold,
    },
    projectName: {
      color: theme.colors.text.primary,
      fontSize: FONT_SIZES.sm,
      fontFamily: FONT_FAMILY.bold,
      marginTop: 4,
    },
    description: {
      color: theme.colors.text.secondary,
      fontSize: FONT_SIZES.sm,
      lineHeight: 20,
      marginTop: SPACING.md,
    },
    memberHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: SPACING.md,
      marginBottom: 5,
    },
    memberHeaderText: {
      color: theme.colors.text.primary,
      fontSize: 9,
      fontFamily: FONT_FAMILY.bold,
      letterSpacing: 0.8,
    },
    member: {
      color: theme.colors.text.secondary,
      fontSize: FONT_SIZES.xs,
      marginTop: 4,
    },
    linkRow: {
      flexDirection: "row",
      gap: SPACING.sm,
      marginTop: SPACING.md,
    },
    linkButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      borderRadius: 10,
      padding: 11,
      backgroundColor: theme.colors.background.tertiary,
    },
    linkText: {
      color: theme.colors.text.primary,
      fontSize: FONT_SIZES.xs,
      fontFamily: FONT_FAMILY.medium,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: SPACING.sm,
    },
    sectionTitle: {
      color: theme.colors.text.primary,
      fontSize: FONT_SIZES.lg,
      fontFamily: FONT_FAMILY.bold,
    },
    outOf: {
      backgroundColor: theme.colors.background.tertiary,
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: 8,
    },
    outOfText: {
      color: theme.colors.primary,
      fontSize: 8,
      fontFamily: FONT_FAMILY.bold,
    },
    scoreCard: {
      backgroundColor: theme.colors.background.secondary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: 18,
      padding: SPACING.md,
    },
    criterion: {
      paddingVertical: SPACING.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.primary,
    },
    criterionTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.sm,
    },
    criterionIcon: {
      width: 35,
      height: 35,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.background.tertiary,
    },
    criterionName: {
      color: theme.colors.text.primary,
      fontSize: FONT_SIZES.sm,
      fontFamily: FONT_FAMILY.bold,
    },
    maxText: {
      color: theme.colors.text.secondary,
      fontSize: 9,
      marginTop: 3,
    },
    scoreInputWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
    },
    scoreInput: {
      width: 48,
      height: 40,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      backgroundColor: theme.colors.background.tertiary,
      color: theme.colors.text.primary,
      textAlign: "center",
      fontFamily: FONT_FAMILY.bold,
      fontSize: FONT_SIZES.md,
      padding: 0,
    },
    progressTrack: {
      height: 6,
      borderRadius: 8,
      backgroundColor: theme.colors.background.tertiary,
      overflow: "hidden",
      marginTop: SPACING.sm,
    },
    progressFill: {
      height: 6,
      backgroundColor: theme.colors.primary,
      borderRadius: 8,
    },
    totalCard: {
      backgroundColor: theme.colors.primary,
      borderRadius: 13,
      padding: SPACING.md,
      marginTop: SPACING.lg,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    totalLabel: {
      color: "#fff",
      fontSize: 10,
      fontFamily: FONT_FAMILY.bold,
      letterSpacing: 1,
    },
    totalHint: {
      color: "#fff",
      opacity: 0.85,
      fontSize: 9,
      marginTop: 4,
    },
    totalValue: {
      color: "#fff",
      fontSize: 28,
      fontFamily: FONT_FAMILY.bold,
    },
    totalMax: {
      color: "#fff",
      fontSize: 12,
    },
    feedbackLabel: {
      color: theme.colors.text.primary,
      fontSize: FONT_SIZES.sm,
      fontFamily: FONT_FAMILY.bold,
      marginTop: SPACING.lg,
      marginBottom: SPACING.sm,
    },
    optional: {
      color: theme.colors.text.secondary,
      fontFamily: FONT_FAMILY.regular,
    },
    feedbackInput: {
      minHeight: 100,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      backgroundColor: theme.colors.background.secondary,
      color: theme.colors.text.primary,
      padding: SPACING.md,
      fontSize: FONT_SIZES.sm,
    },
    submitButton: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: 12,
      padding: SPACING.md,
      marginTop: SPACING.lg,
    },
    submitText: {
      color: "#fff",
      fontSize: FONT_SIZES.sm,
      fontFamily: FONT_FAMILY.bold,
    },
    note: {
      color: theme.colors.text.secondary,
      fontSize: 9,
      textAlign: "center",
      marginTop: SPACING.sm,
    },
  });