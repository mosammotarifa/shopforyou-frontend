import type {
  UpdateProfileInput,
  UserProfileResponse,
} from "@/types/user.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getProfile = async (): Promise<UserProfileResponse> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/users/profile`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch profile");
  }

  return response.json() as Promise<UserProfileResponse>;
};

export const updateProfile = async (
  data: UpdateProfileInput,
): Promise<UserProfileResponse> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/users/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to update profile");
  }

  return response.json() as Promise<UserProfileResponse>;
};
