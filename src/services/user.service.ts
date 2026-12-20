import { apiRequest } from "@/lib/api";
import type {
  UpdateProfileInput,
  UserProfileResponse,
} from "@/types/user.types";

export const getProfile = (): Promise<UserProfileResponse> =>
  apiRequest<UserProfileResponse>("/users/profile", {
    method: "GET",
    fallbackError: "Failed to fetch profile",
  });

export const updateProfile = (
  data: UpdateProfileInput,
): Promise<UserProfileResponse> =>
  apiRequest<UserProfileResponse>("/users/profile", {
    method: "PATCH",
    body: data,
    fallbackError: "Failed to update profile",
  });
