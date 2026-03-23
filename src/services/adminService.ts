import axiosClient from "./axiosClient";
import type { CourseDetailResponse, InstructorApplication, PaginatedResponse } from "../types";

export const adminService = {
  getApplications(params: { status?: "PENDING" | "APPROVED" | "REJECTED"; page?: number; limit?: number } = {}) {
    return axiosClient.get<PaginatedResponse<InstructorApplication>>("/api/v1/admin/applications", { params });
  },

  getApplicationDetail(applicationId: string) {
    return axiosClient.get<InstructorApplication>(`/api/v1/admin/applications/${applicationId}`);
  },

  approveInstructor(userId: string) {
    return axiosClient.post<{ message?: string }>(`/api/v1/admin/instructors/${userId}/approve`);
  },

  rejectInstructor(userId: string) {
    return axiosClient.post<{ message?: string }>(`/api/v1/admin/instructors/${userId}/reject`);
  },

  banInstructor(userId: string) {
    return axiosClient.post<{ message?: string }>(`/api/v1/admin/instructors/${userId}/ban`);
  },

  unbanInstructor(userId: string) {
    return axiosClient.post<{ message?: string }>(`/api/v1/admin/instructors/${userId}/unban`);
  },

  getSubmittedCourses(params: { status?: "SUBMITTED" | "NEEDS_FIXES" | "PUBLISHED"; page?: number; limit?: number } = {}) {
    return axiosClient.get<PaginatedResponse<unknown>>("/api/v1/admin/courses/submitted", { params });
  },

  getCourseReviewDetail(courseId: string) {
    return axiosClient.get<CourseDetailResponse>(`/api/v1/admin/courses/${courseId}/review-detail`);
  },

  publishCourse(courseId: string) {
    return axiosClient.post<{ message?: string }>(`/api/v1/admin/courses/${courseId}/publish`);
  },

  needsFixes(courseId: string) {
    return axiosClient.post<{ message?: string }>(`/api/v1/admin/courses/${courseId}/needs-fixes`);
  },
};
