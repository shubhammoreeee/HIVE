import{ api} from "../../../core/api/baseApi";

export interface Volunteer {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

// Backend users with the "user" role are volunteers in the admin UI.
export const getAllVolunteers = async (token: string) => {
  const response = await api.get("/api/admin/users/", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const payload =
    response.data?.data?.users ??
    response.data?.data?.volunteers ??
    response.data?.data ??
    response.data?.users ??
    response.data?.volunteers ??
    response.data;
  const users: Volunteer[] = Array.isArray(payload) ? payload : [];

  return users.filter(
    (user) => user.role === "user" || user.role === "volunteer"
  );
};

// Get logged-in volunteer profile
export const getVolunteerProfile = async (token: string) => {
  const response = await api.get("/api/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Update volunteer profile
export const updateVolunteerProfile = async (
  data: {
    name?: string;
    email?: string;
    password?: string;
  },
  token: string
) => {
  const response = await api.put("/api/users/me", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Delete volunteer profile
export const deleteVolunteerProfile = async (token: string) => {
  const response = await api.delete("/api/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};