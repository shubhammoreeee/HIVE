
import { useCallback, useState } from "react";

import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { Team } from "../../../shared/Services/Teams";

import TeamsScreen from "./TeamScreen";
import LeaderboardScreen from "../../../shared/Screens/Leaderboard";
import Judgeflow from "./JudgingCriteria";

type TabName = "Home" | "Leaderboard" | "Profile";

export default function JudgeFlow() {
  const [activeTab, setActiveTab] = useState<TabName>("Home");
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  // Used to refresh the leaderboard when opening its tab.
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);

  const openLeaderboard = useCallback(() => {
    setSelectedTeam(null);
    setActiveTab("Leaderboard");
    setLeaderboardRefreshKey((current) => current + 1);
  }, []);

  const renderScreen = () => {
    // Show selected team's judging screen.
    if (selectedTeam) {
      return (
        <Judgeflow
          team={selectedTeam}
          onBack={() => setSelectedTeam(null)}
        />
      );
    }

    switch (activeTab) {
      case "Home":
        return (
          <TeamsScreen
            onSelectTeam={(team) => setSelectedTeam(team)}
          />
        );

      case "Leaderboard":
        return (
          <LeaderboardScreen
            key={leaderboardRefreshKey}
          />
        );

      case "Profile":
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Main Screen */}
      <View style={styles.screen}>
        {renderScreen()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },

  screen: {
    flex: 1,
  },

  judgeScreen: {
    flex: 1,
    backgroundColor: "#f7f7f7",
    padding: 16,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  backText: {
    fontSize: 16,
    color: "#1f1f1f",
  },

  teamTitle: {
    marginTop: 24,
    fontSize: 24,
    fontWeight: "700",
    color: "#1f1f1f",
  },
});
