import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CheckCircle2, FileWarning, Loader2 } from "lucide-react";
import { adminService } from "../../../services/adminService";
import { formatPrice } from "../../../utils/price";
import type { Course, CourseDetailResponse } from "../../../types";

export function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selected, setSelected] = useState<CourseDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [actingCourseId, setActingCourseId] = useState<string | null>(null);
  const [status, setStatus] = useState<"ALL" | "SUBMITTED" | "NEEDS_FIXES" | "PUBLISHED">("ALL");

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminService.getSubmittedCourses({
        status: status === "ALL" ? undefined : status,
        page: 1,
        limit: 100
      });
      setCourses((res.items || []) as Course[]);
    } catch {
      setError("Không thể tải danh sách khóa học.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCourses();
  }, [status]);

  const stats = useMemo(() => {
    return {
      total: courses.length,
      lessons: courses.reduce((sum, c) => sum + (c.totalLessons || 0), 0),
      sections: courses.reduce((sum, c) => sum + (c.totalSections || 0), 0),
    };
  }, [courses]);

  const loadCourseDetail = async (courseId: string) => {
    try {
      setDetailLoading(true);
      const detail = await adminService.getCourseReviewDetail(courseId);
      setSelected(detail);
    } finally {
      setDetailLoading(false);
    }
  };

  const handlePublish = async (courseId: string) => {
    try {
      setActingCourseId(courseId);
      await adminService.publishCourse(courseId);
      setSelected(null);
      await loadCourses();
    } finally {
      setActingCourseId(null);
    }
  };

  const handleNeedsFixes = async (courseId: string) => {
    try {
      setActingCourseId(courseId);
      await adminService.needsFixes(courseId);
      setSelected(null);
      await loadCourses();
    } finally {
      setActingCourseId(null);
    }
  };

  if (selected) {
    const totalLessons = selected.lessons.length;
    const totalSections = selected.sections.length;
    const isActing = actingCourseId === selected.course.courseId;

    return (
      <div>
        <button onClick={() => setSelected(null)} className="mb-5 text-sm text-gray-500 hover:text-gray-700">
          Quay lại danh sách
        </button>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="text-xl" style={{ fontWeight: 700 }}>{selected.course.title}</h2>
          <p className="mt-2 text-sm text-gray-600">{selected.course.description || "Không có mô tả"}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
            <span>{totalSections} chương</span>
            <span>{totalLessons} bài học</span>
            <span>Giá: {formatPrice(selected.course.salePrice || selected.course.basePrice || 0)}</span>
          </div>

          <div className="mt-4 space-y-3">
            {selected.sections
              .slice()
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((section) => {
                const lessons = selected.lessons
                  .filter((lesson) => lesson.sectionId === section._id)
                  .sort((a, b) => a.orderIndex - b.orderIndex);

                return (
                  <div key={section._id} className="rounded-lg border p-3">
                    <p className="text-sm" style={{ fontWeight: 600 }}>Chương {section.orderIndex + 1}: {section.title}</p>
                    <div className="mt-2 space-y-1">
                      {lessons.map((lesson) => (
                        <p key={lesson._id} className="text-xs text-gray-600">
                          {lesson.orderIndex + 1}. {lesson.title}
                          {lesson.isPreview ? " (Preview)" : ""}
                        </p>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="mt-6 flex gap-2">
            <button
              onClick={() => {
                void handleNeedsFixes(selected.course.courseId);
              }}
              disabled={isActing}
              className="rounded-lg border border-orange-200 px-4 py-2 text-sm text-orange-700 hover:bg-orange-50 disabled:opacity-50"
              style={{ fontWeight: 600 }}
            >
              Yêu cầu sửa
            </button>
            <button
              onClick={() => {
                void handlePublish(selected.course.courseId);
              }}
              disabled={isActing}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
              style={{ fontWeight: 600 }}
            >
              Duyệt xuất bản
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {([
          { key: "ALL", label: "Tất cả" },
          { key: "SUBMITTED", label: "Chờ duyệt" },
          { key: "NEEDS_FIXES", label: "Cần sửa" },
          { key: "PUBLISHED", label: "Đã công bố" },
        ] as const).map((item) => (
          <button
            key={item.key}
            onClick={() => setStatus(item.key)}
            className={`rounded-full px-4 py-2 font-semibold transition ${status === item.key ? "bg-[#1a1a2e] text-white text-base" : "border bg-white text-gray-600 hover:bg-gray-50 text-sm"
              }`}
            style={{
              fontWeight: status === item.key ? 700 : 400,
              color: status === item.key ? "#FFFFFF" : undefined
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <InfoCard label="Khóa học" value={stats.total} icon={<FileWarning size={14} className="text-yellow-600" />} />
        <InfoCard label="Tổng chương" value={stats.sections} icon={<CheckCircle2 size={14} className="text-blue-600" />} />
        <InfoCard label="Tổng bài học" value={stats.lessons} icon={<CheckCircle2 size={14} className="text-green-600" />} />
      </div>

      {loading ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
          Đang tải dữ liệu...
        </div>
      ) : error ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error}</div>
      ) : courses.length === 0 ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-400">Không có khóa học nào.</div>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => (
            <button
              key={course.courseId}
              onClick={() => {
                void loadCourseDetail(course.courseId);
              }}
              className="w-full rounded-xl border bg-white p-4 text-left hover:shadow-sm"
            >
              <p className="text-sm" style={{ fontWeight: 700 }}>{course.title}</p>
              <p className="mt-1 text-xs text-gray-500">{course.instructorName || "Chưa cập nhật giảng viên"}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                <span>{course.totalSections || 0} chương</span>
                <span>{course.totalLessons || 0} bài học</span>
                <span>{formatPrice(course.salePrice || course.basePrice || 0)}</span>
              </div>
            </button>
          ))}
          {detailLoading ? <p className="text-xs text-gray-500">Đang tải chi tiết khóa học...</p> : null}
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="mb-2 flex items-center gap-2 text-xs text-gray-500">
        {icon}
        {label}
      </div>
      <p className="text-2xl" style={{ fontWeight: 700 }}>{value}</p>
    </div>
  );
}
