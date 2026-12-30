
export type Team = {
  id: string;
  eventId: string;
  name: string;
  projectName: string;
  projectLink: string;
  description: string;
  members: string[];
  githubUrl: string;
  demoUrl: string;
  createdAt?: string;
  updatedAt?: string;
};

type ApiTeam = {
  id: string;
  eventId: string;
  teamName: string;
  projectLink: string | null;
  createdAt?: string;
  updatedAt?: string;
};

type TeamsApiResponse = {
  success: boolean;
  message?: string;
  data: ApiTeam[];
};

const BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL || ""
).trim();

export const EVENT_ID = (
  process.env.EXPO_PUBLIC_EVENT_ID || ""
).trim();

export async function getTeams(): Promise<Team[]> {
  if (!BASE_URL) {
    throw new Error("API base URL is missing in .env");
  }

  if (!EVENT_ID) {
    throw new Error("Event ID is missing in .env");
  }

  const url = `${BASE_URL.replace(/\/+$/, "")}/api/teams/${encodeURIComponent(EVENT_ID)}`;

  console.log("========== TEAM API DEBUG ==========");
  console.log("Request URL:", url);

  let response: Response;

  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });
  } catch (error: any) {
    console.log("NETWORK ERROR:", error);

    throw new Error(
      error?.message || "Unable to connect to backend."
    );
  }

  const contentType = response.headers.get("content-type");
  const responseText = await response.text();

  console.log("HTTP STATUS:", response.status);
  console.log("CONTENT TYPE:", contentType);
  console.log("SERVER RESPONSE:", responseText);

  let result: TeamsApiResponse;

  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `Invalid JSON response. HTTP ${response.status}. ` +
      `Content-Type: ${contentType}. ` +
      `Response: ${responseText.slice(0, 300)}`
    );
  }

  if (!response.ok) {
    throw new Error(
      result?.message ||
      `API request failed with status ${response.status}`
    );
  }

  if (result.success === false) {
    throw new Error(
      result.message || "Unable to fetch teams."
    );
  }

  if (!Array.isArray(result.data)) {
    throw new Error("API response does not contain a valid teams array.");
  }

  return result.data.map((item): Team => ({
    id: String(item.id),
    eventId: String(item.eventId || ""),
    name: item.teamName || "Unnamed Team",
    projectName: item.teamName || "Project not specified",
    projectLink: item.projectLink || "",
    description: "Project details are not available from this API.",
    members: [],
    githubUrl: "",
    demoUrl: item.projectLink || "",
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }));
}
