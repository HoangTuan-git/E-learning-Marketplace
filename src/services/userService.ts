import axiosClient from "./axiosClient";
import type { InstructorApplication, User } from "../types";

export const userService = {
  getProfile() {
    return axiosClient.get<User>("/api/v1/users/me");
  },

  updateProfile(payload: Partial<User>) {
    return axiosClient.put<User>("/api/v1/users/me", payload);
  },

  getInstructorPublicProfile(userId: string) {
    return axiosClient.get<User>(`/api/v1/users/instructor/${userId}`);
  },

  applyInstructor(payload: { fullName: string; expertise: string; experience: string; motivation: string }) {
    return axiosClient.post<{ message?: string }>("/api/v1/users/instructor/apply", payload);
  },

  getApplicationStatus() {
    return axiosClient.get<InstructorApplication>("/api/v1/users/instructor/application");
  },

  getInstructorProfile() {
    return axiosClient.get<User>("/api/v1/users/instructor/me");
  },

  updateInstructorProfile(payload: Partial<User>) {
    return axiosClient.put<User>("/api/v1/users/instructor/me", payload);
  },
};
