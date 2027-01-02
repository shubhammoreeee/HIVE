import {api} from "../../../core/api/baseApi";

// 1. GET ALL EVENTS
export const getAllEvents = async (token?: string) => {
  try {
    const response = await api.get("/api/events/", {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    });

    console.log("GET EVENTS RESPONSE:", response.data);

    const eventData = Array.isArray(response.data)
      ? response.data
      : response.data?.events ??
        response.data?.data?.events ??
        response.data?.data;

    return Array.isArray(eventData) ? eventData : [];

  } catch (err: any) {
  console.log(
    "Get All Events Error:",
    err?.response?.status,
    err?.response?.data || err?.message
  );
  throw err;
};
}

// 2. GET EVENT BY ID
export const getEventById = async (eventId: string) => {
  try {
    const response = await api.get(`/api/events/${eventId}`);
    return response.data;
  } catch (error) {
    console.log("Get Event By ID Error:", error);
    throw error;
  }
};

// 3. CREATE EVENT
export const createEvent = async (
  eventData: Record<string, unknown>,
  token: string
) => {
  try {
    const response = await api.post(
      "/api/admin/events/",
      eventData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.log("Create Event Error:", error);
    throw error;
  }
};

// 4. UPDATE EVENT
export const updateEvent = async (
  eventId: string,
  eventData: Record<string, unknown>,
  token?: string
) => {
  try {
    const response = await api.put(
      `/api/admin/events/${eventId}`,
      eventData,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );
    return response.data;
  } catch (error) {
    console.log("Update Event Error:", error);
    throw error;
  }
};

// 5. DELETE EVENT
export const deleteEvent = async (eventId: string, token?: string) => {
  try {
    const response = await api.delete(
      `/api/admin/events/${eventId}`,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );
    return response.data;
  } catch (error) {
    console.log("Delete Event Error:", error);
    throw error;
  }
};