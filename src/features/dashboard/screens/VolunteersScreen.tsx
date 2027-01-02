import React, {
  useState,
  useCallback,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { useAuth } from "../../auth/context/AuthContext";
import { getAllVolunteers } from "../api/volunteerAPi";

interface Volunteer {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

const VolunteersScreen = () => {
  const { token } = useAuth();

  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch volunteers from API
  const fetchVolunteers = async () => {
    try {
      if (!token) {
        Alert.alert("Error", "Authentication token not found");
        return;
      }

      const data = await getAllVolunteers(token);
      setVolunteers(data);

    } catch (error: any) {
      console.log(
        "Volunteer API Error:",
        error?.response?.data || error.message
      );

      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          "Unable to fetch volunteers"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Refresh when screen opens
  useFocusEffect(
    useCallback(() => {
      fetchVolunteers();
    }, [token])
  );

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchVolunteers();
  };

  // Volunteer Card
  const renderVolunteer = ({ item }: { item: Volunteer }) => (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Ionicons
          name="person"
          size={26}
          color="#FFFFFF"
        />
      </View>

      <View style={styles.details}>
        <Text style={styles.name}>
          {item.name || "No Name"}
        </Text>

        <Text style={styles.email}>
          {item.email || "No Email"}
        </Text>

        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {item.role === "user" || item.role === "volunteer"
              ? "Volunteer"
              : item.role || "Volunteer"}
          </Text>
        </View>
      </View>

      <Ionicons
        name="chevron-forward"
        size={22}
        color="#888888"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
      />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>
            Manage Volunteers
          </Text>

          <Text style={styles.subtitle}>
            View all registered volunteers
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
        >
          <Ionicons
            name="refresh"
            size={23}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>

      {/* Total Volunteers */}
      <View style={styles.statsCard}>
        <View style={styles.statsIcon}>
          <Ionicons
            name="people"
            size={28}
            color="#FFFFFF"
          />
        </View>

        <View>
          <Text style={styles.statsNumber}>
            {volunteers.length}
          </Text>

          <Text style={styles.statsLabel}>
            Total Volunteers
          </Text>
        </View>
      </View>

      {/* Volunteer List */}
      <Text style={styles.sectionTitle}>
        Volunteers List
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#6C63FF"
          style={{ marginTop: 30 }}
        />
      ) : (
        <FlatList
          data={volunteers}
          keyExtractor={(item, index) =>
            String(item._id || item.id || index)
          }
          renderItem={renderVolunteer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
          contentContainerStyle={
            volunteers.length === 0
              ? styles.emptyContainer
              : styles.listContent
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons
                name="people-outline"
                size={55}
                color="#999999"
              />

              <Text style={styles.emptyTitle}>
                No Volunteers Found
              </Text>

              <Text style={styles.emptySubtitle}>
                Registered volunteers will appear here.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default VolunteersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6FA",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },

  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#171717",
  },

  subtitle: {
    fontSize: 13,
    color: "#777777",
    marginTop: 5,
  },

  refreshButton: {
    backgroundColor: "#6C63FF",
    padding: 12,
    borderRadius: 12,
  },

  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6C63FF",
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 15,
    gap: 15,
  },

  statsIcon: {
    backgroundColor: "#FFFFFF33",
    padding: 12,
    borderRadius: 12,
  },

  statsNumber: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  statsLabel: {
    color: "#FFFFFF",
    fontSize: 14,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222222",
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 12,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
  },

  details: {
    flex: 1,
    marginLeft: 14,
  },

  name: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222222",
  },

  email: {
    fontSize: 13,
    color: "#777777",
    marginTop: 4,
  },

  roleBadge: {
    backgroundColor: "#EDEBFF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 7,
  },

  roleText: {
    color: "#6C63FF",
    fontSize: 11,
    fontWeight: "600",
  },

  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },

  emptyBox: {
    alignItems: "center",
    padding: 25,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#333333",
    marginTop: 12,
  },

  emptySubtitle: {
    fontSize: 13,
    color: "#888888",
    marginTop: 6,
    textAlign: "center",
  },
});