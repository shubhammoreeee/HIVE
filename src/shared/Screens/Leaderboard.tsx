import React, { useEffect, useMemo, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../providers/ThemeProvider';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const EVENT_ID = process.env.EXPO_PUBLIC_EVENT_ID;

type LeaderboardTeam = {
  id: string;
  name: string;
  project: string;
  score: number;
  rank: number;
  members: number;
};

type Props = {
  accessToken?: string;
};

type LeaderboardApiResponse = {
  success: boolean;
  message?: string;
  data: {
    teamId: string;
    totalScore: number;
    rank: number;
  }[];
};

type TeamsApiResponse = {
  success: boolean;
  message?: string;
  data: {
    id: string;
    teamName?: string;
    name?: string;
    projectName?: string;
    projectLink?: string | null;
    members?: unknown[];
  }[];
};

type CriteriaApiResponse = {
  success: boolean;
  message?: string;
  data: {
    eventId: string;
    criterias: {
      id: string;
      maxScore: number;
    }[];
  }[];
};

const LeaderboardScreen = ({ accessToken }: Props) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();

  const [search, setSearch] = useState('');
  const [teams, setTeams] = useState<LeaderboardTeam[]>([]);
  const [totalMax, setTotalMax] = useState(100);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const styles = useMemo(
    () => createStyles(theme, width),
    [theme, width],
  );

  useEffect(() => {
    let active = true;

    const fetchLeaderboard = async () => {
      if (!BASE_URL || !EVENT_ID) {
        setError('API base URL or event ID is missing in your .env file.');
        setLoading(false);
        return;
      }

      if (!accessToken) {
        setError('Login access token is missing. Pass accessToken to LeaderboardScreen.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const headers = {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        };

        const [leaderboardResponse, teamsResponse, criteriaResponse] =
          await Promise.all([
            fetch(
              `${BASE_URL}/api/judging-score/leaderboard/${EVENT_ID}`,
              { method: 'GET', headers },
            ),
            fetch(
              `${BASE_URL}/api/teams/${EVENT_ID}`,
              { method: 'GET', headers },
            ),
            fetch(`${BASE_URL}/api/judging-criteria`, {
              method: 'GET',
              headers,
            }),
          ]);

        const [leaderboardResult, teamsResult, criteriaResult] =
          await Promise.all([
            leaderboardResponse.json(),
            teamsResponse.json(),
            criteriaResponse.json(),
          ]);

        if (!leaderboardResponse.ok || !leaderboardResult.success) {
          throw new Error(
            leaderboardResult.message || 'Unable to load leaderboard.',
          );
        }

        if (!teamsResponse.ok || !teamsResult.success) {
          throw new Error(
            teamsResult.message || 'Unable to load team details.',
          );
        }

        if (!active) return;

        const eventCriteria = criteriaResult?.data?.find(
          (item: CriteriaApiResponse['data'][number]) =>
            item.eventId === EVENT_ID,
        );

        if (criteriaResponse.ok && criteriaResult?.success && eventCriteria) {
          const maximum = eventCriteria.criterias.reduce(
            (sum: number, item: { maxScore: number }) =>
              sum + Number(item.maxScore || 0),
            0,
          );

          if (maximum > 0) setTotalMax(maximum);
        }

        const teamDetails = new Map(
          (teamsResult.data || []).map(
            (item: TeamsApiResponse['data'][number]) => [
              item.id,
              item,
            ],
          ),
        );

        const mappedTeams: LeaderboardTeam[] = (
          leaderboardResult.data || []
        ).map(
          (entry: LeaderboardApiResponse['data'][number]) => {
            const team = teamDetails.get(entry.teamId) as
              | TeamsApiResponse['data'][number]
              | undefined;

            return {
              id: entry.teamId,
              name: team?.teamName || team?.name || 'Unnamed Team',
              project:
                team?.projectName ||
                team?.teamName ||
                team?.name ||
                'Project details unavailable',
              score: Number(entry.totalScore || 0),
              rank: Number(entry.rank || 0),
              members: Array.isArray(team?.members)
                ? team.members.length
                : 0,
            };
          },
        );

        mappedTeams.sort(
          (a, b) => a.rank - b.rank || b.score - a.score,
        );

        setTeams(mappedTeams);
      } catch (err: any) {
        if (active) {
          setError(err.message || 'Something went wrong while loading leaderboard.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchLeaderboard();

    return () => {
      active = false;
    };
  }, [accessToken]);

  const sortedTeams = useMemo(
    () => [...teams].sort(
      (a, b) => a.rank - b.rank || b.score - a.score,
    ),
    [teams],
  );

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return sortedTeams;

    return sortedTeams.filter(
      team =>
        (team.name ?? '').toLowerCase().includes(query) ||
        (team.project ?? '').toLowerCase().includes(query),
    );
  }, [search, sortedTeams]);

  const topThree = sortedTeams.slice(0, 3);

  const averageScore =
    sortedTeams.length > 0
      ? Math.round(
          sortedTeams.reduce(
            (total, team) => total + (team.score ?? 0),
            0,
          ) / sortedTeams.length,
        )
      : 0;

  const getMedal = (position: number) => {
    if (position === 1) return 'trophy';
    if (position === 2) return 'medal';
    if (position === 3) return 'medal-outline';
    return 'account-group-outline';
  };

  const getMedalColor = (position: number) => {
    if (position === 1) return '#F5A623';
    if (position === 2) return '#A8B1BC';
    if (position === 3) return '#C47A45';
    return theme.colors.primary;
  };

  const renderTopThree = () => (
    <View style={styles.topSection}>
      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Top Performers</Text>
          <Text style={styles.sectionSubtitle}>
            Leading teams so far
          </Text>
        </View>

        <MaterialCommunityIcons
          name="trophy-award"
          size={27}
          color="#F5A623"
        />
      </View>

      {topThree.length > 0 && (
        <View style={styles.championCard}>
          <View style={styles.championTop}>
            <View style={styles.championBadge}>
              <MaterialCommunityIcons
                name="crown"
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.championBadgeText}>CHAMPION</Text>
            </View>

            <Text style={styles.championPosition}>#01</Text>
          </View>

          <View style={styles.championMain}>
            <View style={styles.championIcon}>
              <MaterialCommunityIcons
                name="trophy"
                size={34}
                color="#FFFFFF"
              />
            </View>

            <View style={styles.championInfo}>
              <Text style={styles.championName}>
                {topThree[0].name}
              </Text>
              <Text style={styles.championProject}>
                {topThree[0].project}
              </Text>
            </View>
          </View>

          <View style={styles.championDivider} />

          <View style={styles.championBottom}>
            <View>
              <Text style={styles.championSmallLabel}>
                TOTAL SCORE
              </Text>

              <Text style={styles.championScore}>
                {topThree[0].score}
                <Text style={styles.championOutOf}> / {totalMax}</Text>
              </Text>
            </View>

            <View style={styles.championMembers}>
              <MaterialCommunityIcons
                name="account-group"
                size={17}
                color="#FFFFFF"
              />
              <Text style={styles.championMemberText}>
                {topThree[0].members ?? 0} Members
              </Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.runnerUpContainer}>
        {topThree.slice(1).map((team, index) => {
          const position = index + 2;

          return (
            <View key={team.id} style={styles.runnerCard}>
              <View
                style={[
                  styles.runnerMedal,
                  {
                    backgroundColor:
                      getMedalColor(position) + '20',
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={getMedal(position)}
                  size={23}
                  color={getMedalColor(position)}
                />
              </View>

              <Text style={styles.runnerPosition}>
                #{position}
              </Text>

              <Text style={styles.runnerName} numberOfLines={1}>
                {team.name}
              </Text>

              <Text style={styles.runnerProject} numberOfLines={2}>
                {team.project}
              </Text>

              <View style={styles.runnerDivider} />

              <Text style={styles.runnerScore}>
                {team.score}
                <Text style={styles.runnerOutOf}> / {totalMax}</Text>
              </Text>

              <Text style={styles.runnerMembers}>
                {team.members ?? 0} Members
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );

  const renderTeamRow = (team: LeaderboardTeam) => {
    const position =
      team.rank || sortedTeams.findIndex(item => item.id === team.id) + 1;

    const score = Math.max(
      0,
      Math.min(totalMax || 100, team.score ?? 0),
    );

    return (
      <View key={team.id} style={styles.teamCard}>
        <View style={styles.teamRank}>
          {position <= 3 ? (
            <MaterialCommunityIcons
              name={getMedal(position)}
              size={23}
              color={getMedalColor(position)}
            />
          ) : (
            <Text style={styles.rankNumber}>
              {String(position).padStart(2, '0')}
            </Text>
          )}
        </View>

        <View style={styles.teamDetails}>
          <Text style={styles.teamName} numberOfLines={1}>
            {team.name}
          </Text>

          <Text style={styles.teamProject} numberOfLines={1}>
            {team.project}
          </Text>

          <View style={styles.teamMeta}>
            <MaterialCommunityIcons
              name="account-group-outline"
              size={14}
              color={theme.colors.text.secondary}
            />

            <Text style={styles.teamMembers}>
              {team.members ?? 0} Members
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${totalMax > 0 ? (score / totalMax) * 100 : 0}%` },
              ]}
            />
          </View>
        </View>

        <View style={styles.teamScoreContainer}>
          <Text style={styles.teamScore}>
            {team.score ?? 0}
          </Text>
          <Text style={styles.teamScoreLabel}>POINTS</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.emptyTitle}>Loading leaderboard...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={42}
              color={theme.colors.text.secondary}
            />
            <Text style={styles.emptyTitle}>Unable to load leaderboard</Text>
            <Text style={styles.emptySubtitle}>{error}</Text>
          </View>
        ) : (
          <>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons
              name="podium"
              size={27}
              color={theme.colors.primary}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.title}>Leaderboard</Text>
            <Text style={styles.subtitle}>
              Track team performance and rankings
            </Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MaterialCommunityIcons
                name="account-group"
                size={20}
                color={theme.colors.primary}
              />
            </View>

            <Text style={styles.statValue}>
              {sortedTeams.length}
            </Text>
            <Text style={styles.statLabel}>Total Teams</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MaterialCommunityIcons
                name="star"
                size={20}
                color="#F5A623"
              />
            </View>

            <Text style={styles.statValue}>
              {sortedTeams[0]?.score ?? 0}
            </Text>
            <Text style={styles.statLabel}>Highest Score</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MaterialCommunityIcons
                name="chart-line"
                size={20}
                color="#34A853"
              />
            </View>

            <Text style={styles.statValue}>
              {averageScore}
            </Text>
            <Text style={styles.statLabel}>Average Score</Text>
          </View>
        </View>

        {renderTopThree()}

        <View style={styles.listSection}>
          <View style={styles.listHeading}>
            <View style={styles.listHeadingText}>
              <Text style={styles.sectionTitle}>
                All Team Rankings
              </Text>
              <Text style={styles.sectionSubtitle}>
                Complete performance standings
              </Text>
            </View>

            <View style={styles.teamCountBadge}>
              <Text style={styles.teamCountText}>
                {filteredTeams.length} Teams
              </Text>
            </View>
          </View>

          <View style={styles.searchContainer}>
            <MaterialCommunityIcons
              name="magnify"
              size={21}
              color={theme.colors.text.secondary}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Search team or project..."
              placeholderTextColor={theme.colors.text.secondary}
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
            />

            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Text style={styles.clearSearch}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          {filteredTeams.length > 0 ? (
            filteredTeams.map(renderTeamRow)
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="account-search-outline"
                size={42}
                color={theme.colors.text.secondary}
              />

              <Text style={styles.emptyTitle}>
                No teams found
              </Text>

              <Text style={styles.emptySubtitle}>
                Try another team or project name.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <MaterialCommunityIcons
            name="information-outline"
            size={15}
            color={theme.colors.text.secondary}
          />

          <Text style={styles.footerText}>
            Rankings are based on total evaluation scores.
          </Text>
        </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};
const createStyles = (theme: any, width: number) => {
  const compact = width < 380;
  const horizontalPadding = compact ? 13 : 17;

  return StyleSheet.create({
    container: {
      flex: 1,
      width: '100%',
      minHeight: 0,
      alignSelf: 'stretch',
    },

    scrollView: {
      flex: 1,
      minHeight: 0,
    },

    scrollContent: {
      paddingTop: 5,
      paddingBottom: 35,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
      paddingHorizontal: horizontalPadding,
    },

    headerIcon: {
      width: 48,
      height: 48,
      borderRadius: 15,
      backgroundColor: theme.colors.primary + '15',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },

    headerText: { flex: 1, minWidth: 0 },
    title: { fontSize: compact ? 21 : 23, fontWeight: '800', color: theme.colors.text.primary },
    subtitle: { fontSize: 12, color: theme.colors.text.secondary, marginTop: 4 },

    statsContainer: {
      flexDirection: 'row',
      paddingHorizontal: horizontalPadding,
      gap: 9,
      marginBottom: 25,
    },

    statCard: {
      flex: 1,
      minWidth: 0,
      backgroundColor: theme.colors.background.secondary,
      borderRadius: 15,
      paddingVertical: 13,
      paddingHorizontal: 7,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
    },

    statIcon: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: theme.colors.background.tertiary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 7,
    },

    statValue: { fontSize: compact ? 19 : 22, fontWeight: '800', color: theme.colors.text.primary },
    statLabel: { fontSize: compact ? 9 : 10, color: theme.colors.text.secondary, marginTop: 4, textAlign: 'center' },

    topSection: { paddingHorizontal: horizontalPadding, marginBottom: 27 },

    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 13,
    },

    sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.text.primary },
    sectionSubtitle: { fontSize: 12, color: theme.colors.text.secondary, marginTop: 4 },

    championCard: {
      backgroundColor: theme.colors.primary,
      borderRadius: 20,
      padding: compact ? 15 : 19,
      overflow: 'hidden',
    },

    championTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 17,
    },

    championBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 20,
      gap: 6,
    },

    championBadgeText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.7 },
    championPosition: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },

    championMain: { flexDirection: 'row', alignItems: 'center' },

    championIcon: {
      width: 57,
      height: 57,
      borderRadius: 18,
      backgroundColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 13,
    },

    championInfo: { flex: 1, minWidth: 0 },
    championName: { fontSize: compact ? 17 : 19, fontWeight: '800', color: '#FFFFFF' },
    championProject: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 5 },

    championDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 16 },

    championBottom: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      rowGap: 10,
    },

    championSmallLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
    championScore: { color: '#FFFFFF', fontSize: 28, fontWeight: '900', marginTop: 3 },
    championOutOf: { fontSize: 13, fontWeight: '500' },

    championMembers: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: 'rgba(255,255,255,0.17)',
      paddingHorizontal: 11,
      paddingVertical: 9,
      borderRadius: 12,
    },

    championMemberText: { fontSize: 11, color: '#FFFFFF', fontWeight: '700' },

    runnerUpContainer: { flexDirection: 'row', gap: 10, marginTop: 12 },

    runnerCard: {
      flex: 1,
      minWidth: 0,
      backgroundColor: theme.colors.background.secondary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: 16,
      padding: compact ? 10 : 13,
    },

    runnerMedal: {
      width: 39,
      height: 39,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 9,
    },

    runnerPosition: { fontSize: 10, fontWeight: '800', color: theme.colors.text.secondary },
    runnerName: { fontSize: compact ? 12 : 13, fontWeight: '800', color: theme.colors.text.primary, marginTop: 5 },
    runnerProject: { fontSize: 10, color: theme.colors.text.secondary, marginTop: 4, minHeight: 28 },
    runnerDivider: { height: 1, backgroundColor: theme.colors.border.primary, marginVertical: 9 },
    runnerScore: { fontSize: 20, fontWeight: '900', color: theme.colors.text.primary },
    runnerOutOf: { fontSize: 10, fontWeight: '500', color: theme.colors.text.secondary },
    runnerMembers: { fontSize: 10, color: theme.colors.text.secondary, marginTop: 4 },

    listSection: { paddingHorizontal: horizontalPadding },

    listHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
      gap: 8,
    },

    listHeadingText: { flex: 1, minWidth: 0 },

    teamCountBadge: {
      backgroundColor: theme.colors.primary + '15',
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
    },

    teamCountText: { color: theme.colors.primary, fontSize: 11, fontWeight: '800' },

    searchContainer: {
      height: 47,
      backgroundColor: theme.colors.background.secondary,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      borderRadius: 13,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      marginBottom: 13,
    },

    searchInput: {
      flex: 1,
      minWidth: 0,
      fontSize: 13,
      color: theme.colors.text.primary,
      marginLeft: 9,
      paddingVertical: 0,
    },

    clearSearch: { fontSize: 11, fontWeight: '700', color: theme.colors.primary, padding: 5 },

    teamCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.background.secondary,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      padding: compact ? 11 : 13,
      marginBottom: 10,
    },

    teamRank: { width: 34, height: 42, alignItems: 'center', justifyContent: 'center', marginRight: 9 },
    rankNumber: { fontSize: 14, fontWeight: '800', color: theme.colors.text.secondary },
    teamDetails: { flex: 1, minWidth: 0 },
    teamName: { fontSize: 13, fontWeight: '800', color: theme.colors.text.primary },
    teamProject: { fontSize: 11, color: theme.colors.text.secondary, marginTop: 4 },
    teamMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 7, gap: 4 },
    teamMembers: { fontSize: 10, color: theme.colors.text.secondary },

    progressBackground: {
      height: 5,
      backgroundColor: theme.colors.background.tertiary,
      borderRadius: 10,
      marginTop: 9,
      overflow: 'hidden',
    },

    progressFill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 10 },

    teamScoreContainer: { alignItems: 'flex-end', justifyContent: 'center', marginLeft: 7, minWidth: 42 },
    teamScore: { fontSize: 19, fontWeight: '900', color: theme.colors.primary },
    teamScoreLabel: { fontSize: 8, fontWeight: '800', color: theme.colors.text.secondary, marginTop: 3 },

    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 35,
      backgroundColor: theme.colors.background.secondary,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
    },

    emptyTitle: { fontSize: 15, fontWeight: '800', color: theme.colors.text.primary, marginTop: 10 },
    emptySubtitle: { fontSize: 11, color: theme.colors.text.secondary, marginTop: 5, textAlign: 'center', paddingHorizontal: 15 },

    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: 19,
      paddingHorizontal: horizontalPadding,
    },

    footerText: { fontSize: 10, color: theme.colors.text.secondary },
  });
};

export default LeaderboardScreen;
