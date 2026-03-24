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

  applyInstructor(payload: {
    fullName: string;
    headline: string;
    experience: string;
    expertise: string;
    educationLevel: string;
    teachingTopics: string[];
    portfolioUrl: string;
    birthDate: string;
    certificateUrls: string[];
  }) {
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

  uploadUserAvatar(file: File) {
    const formData = new FormData();
    formData.append("avatar", file);
    return axiosClient.post<User>("/api/v1/users/me/avatar", formData);
  },

  uploadInstructorAvatar(file: File) {
    const formData = new FormData();
    formData.append("avatar", file);
    return axiosClient.post<User>("/api/v1/users/instructor/me/avatar", formData);
  },
};
