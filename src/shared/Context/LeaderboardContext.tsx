declare const require: (moduleName: string) => {
  getItemAsync: (key: string) => Promise<string | null>;
};

export type LeaderboardItem = {
  teamId: string;
  totalScore: number;
  rank: number;
};

type LeaderboardResponse = {
  success: boolean;
  message?: string;
  data: LeaderboardItem[];
};

const BASE_URL_ = process.env.EXPO_PUBLIC_API_BASE_URL || "";

export const EVENT_ID = process.env.EXPO_PUBLIC_LEADERBOARD_EVENT_ID || "";

export async function getLeaderboard(): Promise<LeaderboardItem[]> {
  if (!BASE_URL_.trim()) {
    throw new Error("API base URL is missing.");
  }

  if (!EVENT_ID.trim()) {
    throw new Error("Event ID is missing.");
  }

  let secureStore: {
    getItemAsync: (key: string) => Promise<string | null>;
  };

  try {
    secureStore = require("expo-secure-store");
  } catch {
    throw new Error("Secure store dependency is missing.");
  }

  const token = await secureStore.getItemAsync("userToken");

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

  const url = `${BASE_URL_.replace(/\/+$/, "")}/api/judging-score/leaderboard/${encodeURIComponent(EVENT_ID)}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message || `Leaderboard API error: ${response.status}`,
    );
  }

  if (result.success === false) {
    throw new Error(result.message || "Unable to fetch leaderboard.");
  }

  if (!Array.isArray(result.data)) {
    throw new Error("Invalid leaderboard response.");
  }

  return result.data;
}

export const updateScore = async (
  scoreId: string,
  score: number,
  token: string,
) => {
  const response = await fetch(`${BASE_URL_}/api/judging-score/${scoreId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ score }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update score");
  }

  return result;
};

export const deleteScore = async (scoreId: string, token: string) => {
  const response = await fetch(`${BASE_URL_}/api/judging-score/${scoreId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete score");
  }

  return result;
};

export type CriteriaScoreInput = {
  judgingCriteriaId: string;
  score: number;
};

export const submitTeamScores = async (
  eventId: string,
  teamId: string,
  scores: CriteriaScoreInput[],
  token: string,
) => {
  const response = await fetch(
    `${BASE_URL_}/api/judging-score/submit-team-scores`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        eventId,
        teamId,
        scores,
      }),
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to submit team scores");
  }

  return result;
};

export const getScoresByCriteriaId = async (
  judgingCriteriaId: string,
  token: string,
) => {
  const response = await fetch(
    `${BASE_URL_}/api/judging-score/criteria/${judgingCriteriaId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch criteria scores");
  }

  return result;
};

export const getScoresByTeamId = async (teamId: string, token: string) => {
  const response = await fetch(
    `${BASE_URL_}/api/judging-score/team/${teamId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch team scores");
  }

  return result;
};

export type JudgingCriteria = {
  id: string;
  eventId: string;
  criteriaName: string;
  description: string | null;
  maxScore: number;
  createdAt?: string;
  updatedAt?: string;
};

export const getAllCriteria = async (
  token: string,
): Promise<JudgingCriteria[]> => {
  const response = await fetch(`${BASE_URL_}/api/judging-criteria`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch judging criteria");
  }

  return result.data || [];
};
