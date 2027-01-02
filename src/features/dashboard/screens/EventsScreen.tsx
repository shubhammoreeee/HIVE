import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../auth/context/AuthContext";
import {
  createEvent,
  deleteEvent as deleteEventRequest,
  getAllEvents,
  updateEvent as updateEventRequest,
} from "../api/eventApi";

interface Event {
  id: string;
  name: string;
  maxTeamSize: number;
}

export default function EventsScreen() {
  const navigation = useNavigation<any>();
  const { token, isLoading: authLoading } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);

  const [eventName, setEventName] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchEvents = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      setLoading(true);
      const response = await getAllEvents(token);
      const eventList: Array<{
        id?: string | number;
        _id?: string | number;
        name?: string;
        maxTeamSize?: number;
      }> = Array.isArray(response) ? response : [];

      setEvents(
        eventList
          .map((event): Event | null => {
            const id = event.id ?? event._id;
            if (id === undefined || id === null || !event.name) {
              return null;
            }

            return {
              id: String(id),
              name: event.name,
              maxTeamSize: event.maxTeamSize ?? 0,
            };
          })
          .filter((event): event is Event => event !== null)
      );
    } catch (error: any) {
      console.log("Fetch Events Error:", error?.response?.data || error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to fetch events"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading && token) {
      fetchEvents();
    }
  }, [authLoading, fetchEvents, token]);

  const addEvent = async () => {
    if (!eventName.trim() || !teamSize.trim()) {
      Alert.alert("Error", "Please enter all details");
      return;
    }

    if (Number(teamSize) <= 0) {
      Alert.alert("Error", "Enter a valid team size");
      return;
    }

    if (!token) {
      Alert.alert("Authentication required", "Please sign in and try again.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: eventName.trim(),
        maxTeamSize: Number(teamSize),
      };

      if (editId) {
        await updateEventRequest(editId, payload, token);
      } else {
        await createEvent(payload, token);
      }

      await fetchEvents();
      setEventName("");
      setTeamSize("");
      setEditId(null);
      setShowForm(false);
    } catch (error: any) {
      console.log("Save Event Error:", error?.response?.data || error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Unable to save event"
      );
    } finally {
      setLoading(false);
    }
  };

  const updateEvent = (item: Event) => {
    setEventName(item.name);
    setTeamSize(String(item.maxTeamSize));
    setEditId(item.id);
    setShowForm(true);
  };

  const deleteEvent = (id: string) => {
    Alert.alert(
      "Delete Event",
      "Are you sure you want to delete this event?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (!token) {
              Alert.alert(
                "Authentication required",
                "Please sign in and try again."
              );
              return;
            }

            try {
              setLoading(true);
              await deleteEventRequest(id, token);
              await fetchEvents();
            } catch (error: any) {
              console.log("Delete Event Error:", error?.response?.data || error);
              Alert.alert(
                "Error",
                error?.response?.data?.message || "Unable to delete event"
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.heading}>Events</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setEditId(null);
            setEventName("");
            setTeamSize("");
            setShowForm(true);
          }}
        >
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={styles.addButtonText}>Add Events</Text>
        </TouchableOpacity>
      </View>

      {showForm && (
        <View style={styles.form}>

          <Text style={styles.formTitle}>
            {editId ? "Update Event" : "Add New Event"}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter Event Name"
            value={eventName}
            onChangeText={setEventName}
          />

          <TextInput
            style={styles.input}
            placeholder="Max Team Size"
            keyboardType="numeric"
            value={teamSize}
            onChangeText={setTeamSize}
          />

          <TouchableOpacity
            style={styles.saveButton}
            onPress={addEvent}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading
                ? "Saving..."
                : editId
                  ? "Update Event"
                  : "Save Event"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowForm(false)}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false}>

        {loading && !showForm && (
          <Text style={styles.emptyText}>Loading events...</Text>
        )}

        {events.map((item, index) => (

          <View style={styles.eventCard} key={item.id}>

            <View style={styles.eventInfo}>
              <Text style={styles.eventName}>
                {index + 1}. {item.name}
              </Text>

              <Text style={styles.teamSize}>
                Max Team Size: {item.maxTeamSize}
              </Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("Teams", {
                    eventId: item.id,
                    eventName: item.name,
                    openAddTeam: true,
                  })
                }
                style={styles.addTeamButton}
              >
                <Ionicons name="people-outline" size={18} color="#fff" />
                <Text style={styles.addTeamText}>Add Team</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => updateEvent(item)}
                style={styles.updateButton}
              >
                <Ionicons
                  name="create-outline"
                  size={20}
                  color="#F4510B"
                />
                <Text style={styles.updateText}>Update</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => deleteEvent(item.id)}
                style={styles.deleteButton}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color="#E53935"
                />
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>

            </View>

          </View>

        ))}

        {events.length === 0 && (
          <Text style={styles.emptyText}>
            No events available.
          </Text>
        )}

      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    padding: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#222",
  },

  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4510B",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
  },

  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 5,
  },

  form: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
  },

  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#222",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    color: "#222",
  },

  saveButton: {
    backgroundColor: "#F4510B",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  cancelText: {
    textAlign: "center",
    marginTop: 12,
    color: "#555",
  },

  eventCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 18,
    marginBottom: 15,
  },

  eventInfo: {
    marginBottom: 15,
  },

  eventName: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#222",
  },

  teamSize: {
    fontSize: 15,
    color: "#555",
    marginTop: 8,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  addTeamButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4510B",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
  },

  addTeamText: {
    color: "#fff",
    marginLeft: 4,
  },

  updateButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  updateText: {
    color: "#F4510B",
    marginLeft: 5,
  },

  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  deleteText: {
    color: "#E53935",
    marginLeft: 5,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#777",
  },

});