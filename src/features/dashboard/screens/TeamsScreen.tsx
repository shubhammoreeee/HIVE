
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  deleteEvent as deleteEventRequest,
  getAllEvents,
} from "../api/eventApi";
import { useAuth } from "../../auth/context/AuthContext";
import { useTheme, type Theme } from "../../../providers/ThemeProvider";

import {
  createTeam,
  updateTeam,
  deleteTeam,
  getTeamsByEventId,
  downloadSampleTeamFile,
  bulkUploadTeams,
} from "../api/teamApi";

interface Team {
  id?: string;
  _id?: string;
  name?: string;
  teamName?: string;
  members?: Array<
    | string
    | {
        memberName?: string;
        memberEmail?: string;
        mobileNumber?: string;
        collegeName?: string;
      }
  >;
}

interface TeamMemberForm {
  memberName: string;
  memberEmail: string;
  mobileNumber: string;
  collegeName: string;
}

interface EventItem {
  id: string;
  _id?: string;
  name?: string;
  maxTeamSize?: number;
}

const MAX_TEAM_MEMBERS = 4;

export default function TeamsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { token, isLoading: authLoading } = useAuth();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [search, setSearch] = useState("");

  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState<TeamMemberForm[]>([
    createEmptyMember(),
  ]);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  function createEmptyMember(): TeamMemberForm {
    return {
      memberName: "",
      memberEmail: "",
      mobileNumber: "",
      collegeName: "",
    };
  }

  const updateMember = (
    index: number,
    field: keyof TeamMemberForm,
    value: string
  ) => {
    setMembers((current) =>
      current.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [field]: value } : member
      )
    );
  };

  const loadTeamsForEvent = useCallback(async (selectedEventId: string) => {
    try {
      setLoading(true);

      const response = await getTeamsByEventId(selectedEventId, token ?? undefined);

      const payload = response?.data ?? response;
      const teamData = [
        payload,
        payload?.teams,
        payload?.data,
        payload?.data?.teams,
      ].find(Array.isArray);

      setTeams(teamData ?? []);
      setSearch("");
      requestAnimationFrame(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      });
    } catch (error: any) {
      console.log("Fetch Teams Error:", error?.response?.data || error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to fetch teams"
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const params = route.params;
    const routeEventId = params?.eventId;

    if (typeof routeEventId !== "string" || !routeEventId) {
      return;
    }

    const event: EventItem = {
      id: routeEventId,
      name: typeof params.eventName === "string" ? params.eventName : undefined,
    };

    setSelectedEvent(event);
    setTeams([]);

    if (params.openAddTeam) {
      setSelectedTeam(null);
      setTeamName("");
      setMembers([createEmptyMember()]);
      setModalVisible(true);
    }

    void loadTeamsForEvent(routeEventId);
    navigation.setParams({
      eventId: undefined,
      eventName: undefined,
      openAddTeam: undefined,
    });
  }, [
    loadTeamsForEvent,
    navigation,
    route.params?.eventId,
    route.params?.eventName,
    route.params?.openAddTeam,
  ]);

  // GET ALL EVENTS
  const fetchEvents = useCallback(async () => {
    if (!token) {
      Alert.alert("Authentication required", "Please sign in and try again.");
      return;
    }

    try {
      setEventsLoading(true);
      const response = await getAllEvents(token);
      const eventList: Array<{
        id?: string | number;
        _id?: string | number;
        name?: string;
        maxTeamSize?: number;
      }> = Array.isArray(response) ? response : [];

      const normalizedEvents = eventList
        .map((event): EventItem | null => {
          const id = event.id ?? event._id;
          return id === undefined || id === null
            ? null
            : {
                id: String(id),
                _id: event._id === undefined ? undefined : String(event._id),
                name: event.name,
                maxTeamSize: event.maxTeamSize,
              };
        })
        .filter((event): event is EventItem => event !== null);

      setEvents(normalizedEvents);
    } catch (error: any) {
      console.log("Fetch Events Error:", error?.response?.data || error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to fetch events"
      );
    } finally {
      setEventsLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
    if (!authLoading && token) {
      fetchEvents();
    }
    }, [authLoading, fetchEvents, token])
  );

  // SELECT EVENT AND LOAD ITS TEAMS
  const handleSelectEvent = async (event: EventItem) => {
    setSelectedEvent(event);
    setTeams([]);
    await loadTeamsForEvent(event.id);
  };

  // GET TEAMS FOR THE SELECTED EVENT
  const fetchTeams = async () => {
    if (!selectedEvent) {
      Alert.alert("Error", "Please select an event");
      return;
    }

    if (!token) {
      Alert.alert("Authentication required", "Please sign in and try again.");
      return;
    }

    await loadTeamsForEvent(selectedEvent.id);
  };

  const handleDeleteSelectedEvent = () => {
    if (!selectedEvent) {
      return;
    }

    const selectedEventId = selectedEvent.id;
    const selectedEventName = selectedEvent.name || "this event";

    Alert.alert(
      "Delete Event",
      `Delete "${selectedEventName}"?`,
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
              await deleteEventRequest(selectedEventId, token);
              setEvents((current) =>
                current.filter((event) => event.id !== selectedEventId)
              );
              setSelectedEvent(null);
              setTeams([]);
              setSearch("");
              Alert.alert("Success", "Event deleted successfully");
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

  // OPEN ADD MODAL
  const openAddModal = () => {
    setSelectedTeam(null);
    setTeamName("");
    setMembers([createEmptyMember()]);
    setModalVisible(true);
  };

  // CREATE / UPDATE TEAM
  const handleSaveTeam = async () => {
    if (members.length > MAX_TEAM_MEMBERS) {
      Alert.alert("Validation", `A team can have at most ${MAX_TEAM_MEMBERS} members`);
      return;
    }

    const membersAreComplete =
      members.length > 0 &&
      members.every(
        (member) =>
          member.memberName.trim() &&
          member.memberEmail.trim() &&
          member.mobileNumber.trim() &&
          member.collegeName.trim()
      );

    if (!teamName.trim() || !selectedEvent || !membersAreComplete) {
      Alert.alert(
        "Validation",
        "Select an event, enter Team Name, and complete details for every member"
      );
      return;
    }

    if (members.some((member) => !/^[0-9]{10}$/.test(member.mobileNumber))) {
      Alert.alert(
        "Validation",
        "Each member's mobile number must be exactly 10 digits."
      );
      return;
    }

    if (!token) {
      Alert.alert("Authentication required", "Please sign in and try again.");
      return;
    }

    const selectedTeamId = selectedTeam?._id ?? selectedTeam?.id;
    if (selectedTeam && !selectedTeamId) {
      Alert.alert("Error", "Team ID is missing; unable to update this team.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        teamName: teamName.trim(),
        members: members.map((member) => ({
          memberName: member.memberName.trim(),
          memberEmail: member.memberEmail.trim(),
          mobileNumber: member.mobileNumber.trim(),
          collegeName: member.collegeName.trim(),
        })),
      };

      if (selectedTeamId) {
        await updateTeam(selectedTeamId, payload, token);
        Alert.alert("Success", "Team updated successfully");
      } else {
        await createTeam(selectedEvent.id, payload, token);
        Alert.alert("Success", "Team created successfully");
      }

      setModalVisible(false);
      setSelectedTeam(null);
      setTeamName("");
      setMembers([createEmptyMember()]);

      await fetchTeams();
    } catch (error: any) {
      console.log("Save Team Error:", error?.response?.data || error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Unable to save team"
      );
    } finally {
      setLoading(false);
    }
  };

  // EDIT TEAM
  const handleEdit = (team: Team) => {
    setSelectedTeam(team);
    setTeamName(team.teamName ?? team.name ?? "");
    const existingMembers = (team.members ?? []).map((member) =>
      typeof member === "string"
        ? { ...createEmptyMember(), memberName: member }
        : {
            memberName: member.memberName ?? "",
            memberEmail: member.memberEmail ?? "",
            mobileNumber: member.mobileNumber ?? "",
            collegeName: member.collegeName ?? "",
          }
    );
    setMembers(existingMembers.length ? existingMembers : [createEmptyMember()]);
    setModalVisible(true);
  };

  // DELETE TEAM
  const handleDelete = (team: Team) => {
    const teamId = team._id ?? team.id;
    if (!teamId) {
      Alert.alert("Error", "Team ID is missing; unable to delete this team.");
      return;
    }

    Alert.alert(
      "Delete Team",
      `Delete ${team.teamName ?? team.name ?? "this team"}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await deleteTeam(teamId, token ?? undefined);

              setTeams((prev) =>
                prev.filter((item) => (item._id ?? item.id) !== teamId)
              );

              Alert.alert("Success", "Team deleted successfully");
            } catch (error: any) {
              Alert.alert(
                "Error",
                error?.response?.data?.message || "Delete failed"
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  // GENERATE SAMPLE FILE
  const handleSampleFile = async () => {
    const cacheDirectory = FileSystem.cacheDirectory;
    if (!cacheDirectory) {
      Alert.alert("Download failed", "File storage is unavailable on this device.");
      return;
    }

    const fileName = `teams_sample_${Date.now()}.xlsx`;
    const temporaryUri = `${cacheDirectory}${fileName}`;

    try {
      setLoading(true);
      const download = await downloadSampleTeamFile(
        temporaryUri,
        token ?? undefined
      );

      if (Platform.OS === "android") {
        const downloadsUri =
          FileSystem.StorageAccessFramework.getUriForDirectoryInRoot("Download");
        const permissions =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync(
            downloadsUri
          );

        if (!permissions.granted) {
          return;
        }

        const savedFileUri =
          await FileSystem.StorageAccessFramework.createFileAsync(
            permissions.directoryUri,
            fileName.replace(/\.xlsx$/i, ""),
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          );
        const fileContents = await FileSystem.readAsStringAsync(download.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        await FileSystem.writeAsStringAsync(savedFileUri, fileContents, {
          encoding: FileSystem.EncodingType.Base64,
        });

        Alert.alert("Download complete", "Sample Excel file saved to the selected folder.");
      } else if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(download.uri, {
          mimeType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          dialogTitle: "Save sample Excel file",
          UTI: "org.openxmlformats.spreadsheetml.sheet",
        });
      } else {
        Alert.alert("Download complete", `File saved to ${download.uri}`);
      }
    } catch (error: any) {
      console.error("Download Sample File Error:", error);
      Alert.alert(
        "Download failed",
        error?.response?.data?.message || error?.message || "Unable to download sample file."
      );
    } finally {
      await FileSystem.deleteAsync(temporaryUri, { idempotent: true }).catch(
        (error) => console.warn("Unable to remove temporary sample file:", error)
      );
      setLoading(false);
    }
  };

  // BULK UPLOAD
  const handleBulkUpload = async (formData: FormData) => {
    if (!selectedEvent) {
      Alert.alert("Error", "Select an event first");
      return;
    }

    try {
      setLoading(true);
      const response = await bulkUploadTeams(
        selectedEvent.id,
        formData,
        token ?? undefined
      );

      Alert.alert(
        "Success",
        response?.message || "Bulk upload completed"
      );

      await fetchTeams();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Bulk upload failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // SEARCH
  const filteredTeams = teams.filter((team) =>
    (team.teamName ?? team.name ?? "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
      >

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.heading}>Teams</Text>
            <Text style={styles.subtitle}>
              Manage your event teams
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              if (!selectedEvent) {
                Alert.alert("Select an event", "Choose an event before adding a team.");
                return;
              }
              openAddModal();
            }}
            disabled={loading}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Add Team</Text>
          </TouchableOpacity>
        </View>

        {/* EVENT ID */}
        <View style={styles.card}>
          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>Select an Event</Text>
            <TouchableOpacity onPress={fetchEvents} disabled={eventsLoading}>
              <Ionicons name="refresh" size={21} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>

          {eventsLoading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : events.length === 0 ? (
            <Text style={styles.helperText}>No events available.</Text>
          ) : (
            events.map((event) => (
              <TouchableOpacity
                key={event.id}
                style={[
                  styles.eventOption,
                  selectedEvent?.id === event.id && styles.selectedEventOption,
                ]}
                onPress={() => handleSelectEvent(event)}
                disabled={loading}
              >
                <View style={styles.eventOptionInfo}>
                  <Text style={styles.eventOptionName}>
                    {event.name || "Untitled event"}
                  </Text>
                  <Text style={styles.helperText}>
                    {event.maxTeamSize
                      ? `Max team size: ${event.maxTeamSize}`
                      : ""}
                  </Text>
                </View>
                <Ionicons
                  name={selectedEvent?.id === event.id ? "checkmark-circle" : "chevron-forward"}
                  size={21}
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
            ))
          )}

          {selectedEvent && (
            <View style={styles.selectedEventDetails}>
              <Text style={styles.label}>Selected Event</Text>
              <Text style={styles.eventOptionName}>
                {selectedEvent.name || "Untitled event"}
              </Text>
              {selectedEvent.maxTeamSize !== undefined && (
                <Text style={styles.helperText}>
                  Maximum Team Size: {selectedEvent.maxTeamSize}
                </Text>
              )}
              <TouchableOpacity
                style={styles.deleteEventButton}
                onPress={handleDeleteSelectedEvent}
                disabled={loading}
              >
                <Ionicons name="trash-outline" size={18} color="#E53935" />
                <Text style={styles.deleteEventText}>Delete Selected Event</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* STATISTICS */}
        <View style={styles.statsCard}>
          <View style={styles.statIcon}>
            <Ionicons name="people" size={27} color={theme.colors.primary} />
          </View>

          <View>
            <Text style={styles.statNumber}>{teams.length}</Text>
            <Text style={styles.statLabel}>Total Teams</Text>
          </View>
        </View>

        {/* BULK ACTIONS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Bulk Upload</Text>

          <TouchableOpacity
            style={styles.outlineButton}
            onPress={handleSampleFile}
            disabled={loading}
          >
            <Ionicons
              name="download-outline"
              size={20}
              color={theme.colors.primary}
            />
            <Text style={styles.outlineText}>
              Download Sample Excel
            </Text>
          </TouchableOpacity>

          <Text style={styles.helperText}>
            Select an Excel file using a document picker to upload
            multiple teams.
          </Text>

          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() =>
              Alert.alert(
                "Bulk Upload",
                "Connect an Expo Document Picker to select the Excel file."
              )
            }
          >
            <Ionicons
              name="cloud-upload-outline"
              size={20}
              color={theme.colors.primary}
            />
            <Text style={styles.outlineText}>
              Bulk Upload Teams
            </Text>
          </TouchableOpacity>
        </View>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search"
            size={20}
            color={theme.colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search teams..."
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* TEAM LIST */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Teams</Text>
          <Text style={styles.count}>{filteredTeams.length} Teams</Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
            style={{ marginTop: 30 }}
          />
        ) : filteredTeams.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons
              name="people-outline"
              size={48}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>No Teams Found</Text>
            <Text style={styles.helperText}>
              Select an event to view its teams.
            </Text>
          </View>
        ) : (
          filteredTeams.map((team, index) => (
            <View
              style={styles.teamCard}
              key={team._id ?? team.id ?? `${team.teamName ?? team.name}-${index}`}
            >
              <View style={styles.teamInfo}>
                <View style={styles.teamIcon}>
                  <Ionicons
                    name="people"
                    size={23}
                    color={theme.colors.primary}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.teamName}>
                    {team.teamName ?? team.name ?? "Unnamed Team"}
                  </Text>
                  <Text style={styles.teamDetails}>
                    Members ({team.members?.length ?? 0}):{" "}
                    {(team.members ?? [])
                      .map((member) =>
                        typeof member === "string"
                          ? member
                          : member.memberName ?? ""
                      )
                      .filter(Boolean)
                      .join(", ") || "None"}
                  </Text>
                  <Text style={styles.teamId}>
                    ID: {team._id ?? team.id ?? "N/A"}
                  </Text>
                </View>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEdit(team)}
                >
                  <Ionicons
                    name="create-outline"
                    size={20}
                    color={theme.colors.primary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(team)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color="#E53935"
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* ADD / EDIT MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedTeam ? "Update Team" : "Create Team"}
              </Text>

              <TouchableOpacity
                onPress={() => setModalVisible(false)}
              >
                <Ionicons
                  name="close"
                  size={25}
                  color={theme.colors.text}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalForm}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.label}>Team Name</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter team name"
                value={teamName}
                onChangeText={setTeamName}
              />

              {members.map((member, index) => (
                <View style={styles.memberForm} key={`member-${index}`}>
                  <View style={styles.memberFormHeader}>
                    <Text style={styles.label}>Member {index + 1}</Text>
                    {members.length > 1 && (
                      <TouchableOpacity
                        onPress={() =>
                          setMembers((current) =>
                            current.filter((_, memberIndex) => memberIndex !== index)
                          )
                        }
                      >
                        <Ionicons
                          name="trash-outline"
                          size={19}
                          color="#E53935"
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  <TextInput
                    style={styles.input}
                    placeholder="Member name"
                    value={member.memberName}
                    onChangeText={(value) =>
                      updateMember(index, "memberName", value)
                    }
                    autoCapitalize="words"
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Member email"
                    value={member.memberEmail}
                    onChangeText={(value) =>
                      updateMember(index, "memberEmail", value)
                    }
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Mobile number"
                    value={member.mobileNumber}
                    onChangeText={(value) =>
                      updateMember(
                        index,
                        "mobileNumber",
                        value.replace(/[^0-9]/g, "").slice(0, 10)
                      )
                    }
                    keyboardType="number-pad"
                    maxLength={10}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="College name"
                    value={member.collegeName}
                    onChangeText={(value) =>
                      updateMember(index, "collegeName", value)
                    }
                    autoCapitalize="words"
                  />
                </View>
              ))}

              {members.length < MAX_TEAM_MEMBERS ? (
                <TouchableOpacity
                  style={styles.addMemberButton}
                  onPress={() =>
                    setMembers((current) =>
                      current.length >= MAX_TEAM_MEMBERS
                        ? current
                        : [...current, createEmptyMember()]
                    )
                  }
                >
                  <Ionicons
                    name="person-add-outline"
                    size={18}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.addMemberText}>Add Another Member</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.helperText}>
                  Maximum {MAX_TEAM_MEMBERS} members per team.
                </Text>
              )}

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleSaveTeam}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>
                    {selectedTeam ? "Update Team" : "Create Team"}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// STYLES
const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heading: {
    fontSize: 27,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  addButton: {
    backgroundColor: theme.colors.primary,
    padding: 12,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginLeft: 6,
  },
  card: {
    backgroundColor: theme.colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 9,
    padding: 12,
    marginBottom: 14,
    color: theme.colors.text,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
    padding: 13,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  statsCard: {
    backgroundColor: theme.colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 18,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  statIcon: {
    backgroundColor: theme.colors.background,
    padding: 13,
    borderRadius: 12,
    marginRight: 14,
  },
  statNumber: {
    fontSize: 25,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  eventOption: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
  },
  selectedEventOption: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
  },
  eventOptionInfo: {
    flex: 1,
  },
  eventOptionName: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.text,
  },
  selectedEventDetails: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    marginTop: 8,
    paddingTop: 14,
    marginBottom: 14,
  },
  deleteEventButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 12,
  },
  deleteEventText: {
    color: "#E53935",
    fontWeight: "600",
    marginLeft: 7,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: theme.colors.primary,
    padding: 13,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  outlineText: {
    color: theme.colors.primary,
    fontWeight: "600",
    marginLeft: 9,
  },
  helperText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 8,
  },
  searchBox: {
    backgroundColor: theme.colors.surface,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    color: theme.colors.text,
  },
  listHeader: {
    marginHorizontal: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  count: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  teamCard: {
    backgroundColor: theme.colors.surface,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 15,
    borderRadius: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  teamInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  teamIcon: {
    backgroundColor: theme.colors.background,
    padding: 12,
    borderRadius: 10,
    marginRight: 12,
  },
  teamName: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  teamDetails: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  teamId: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    marginLeft: 8,
  },
  editButton: {
    backgroundColor: theme.colors.surface,
    padding: 9,
    borderRadius: 8,
    marginRight: 7,
  },
  deleteButton: {
    backgroundColor: theme.colors.surface,
    padding: 9,
    borderRadius: 8,
  },
  emptyBox: {
    backgroundColor: theme.colors.surface,
    marginHorizontal: 16,
    padding: 35,
    borderRadius: 14,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
    marginTop: 10,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: theme.colors.surface,
    padding: 20,
    borderRadius: 16,
    maxHeight: "90%",
  },
  modalForm: {
    flexGrow: 0,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  memberForm: {
    backgroundColor: theme.colors.background,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  memberFormHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addMemberButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.primary,
    padding: 12,
    borderRadius: 9,
    marginBottom: 14,
  },
  addMemberText: {
    color: theme.colors.primary,
    fontWeight: "600",
    marginLeft: 8,
  },
});
