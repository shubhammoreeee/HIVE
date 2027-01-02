
import { api } from "../../../core/api/baseApi";
import * as FileSystem from "expo-file-system/legacy";
import { API_BASE_URL } from "../../../core/config/env";

// Team payload
export interface TeamPayload {
  teamName: string;
  members: Array<{
    memberName: string;
    memberEmail: string;
    mobileNumber: string;
    collegeName: string;
  }>;
}

// 1. Create Team
export const createTeam = async (
  eventId: string,
  teamData: TeamPayload,
  token?: string
) => {
  try {
    const response = await api.post(
      `/api/admin/teams/${eventId}`,
      teamData,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );

    return response.data;
  } catch (error) {
    console.error("Create Team Error:", error);
    throw error;
  }
};

// 2. Update Team
export const updateTeam = async (
  teamId: string,
  teamData: TeamPayload,
  token?: string
) => {
  try {
    const response = await api.put(
      `/api/admin/teams/${teamId}`,
      teamData,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );

    return response.data;
  } catch (error) {
    console.error("Update Team Error:", error);
    throw error;
  }
};

// 3. Delete Team
export const deleteTeam = async (teamId: string, token?: string) => {
  try {
    const response = await api.delete(
      `/api/admin/teams/${teamId}`,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );

    return response.data;
  } catch (error) {
    console.error("Delete Team Error:", error);
    throw error;
  }
};

// 4. Get Teams By Event ID
export const getTeamsByEventId = async (
  eventId: string,
  token?: string
) => {
  try {
    const response = await api.get(
      `/api/teams/${eventId}`,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );

    return response.data;
  } catch (error) {
    console.error("Get Teams Error:", error);
    throw error;
  }
};

// 5. Download Sample Excel File
export const downloadSampleTeamFile = async (
  destinationUri: string,
  token?: string
) => {
  const response = await FileSystem.downloadAsync(
    `${API_BASE_URL}/api/admin/teams/bulk-upload/sample`,
    destinationUri,
    {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  if (response.status < 200 || response.status >= 300) {
    throw new Error(`Sample file download failed with status ${response.status}`);
  }

  return response;
};

// 6. Bulk Upload Teams
export const bulkUploadTeams = async (
  eventId: string,
  formData: FormData,
  token?: string
) => {
  try {
    const response = await api.post(
      `/api/admin/teams/${eventId}/bulk-upload`,
      formData,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );

    return response.data;
  } catch (error) {
    console.error("Bulk Upload Teams Error:", error);
    throw error;
  }
};
