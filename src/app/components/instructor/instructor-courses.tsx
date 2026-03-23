import { useEffect, useMemo, useState } from "react";
import { Loader2, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { courseService } from "../../../services/courseService";
import { reviewService } from "../../../services/reviewService";
import { formatPrice } from "../../../utils/price";
import type { Course, Lesson, Resource, Section } from "../../../types";
import { CourseEditor } from "./course-editor";
import type { Course as EditorCourse, Lesson as EditorLesson, Resource as EditorResource, Section as EditorSection } from "./instructor-types";

interface CourseDraftForm {
  title: string;
  description: string;
  topicId: string;
  basePrice: number;
  salePrice: number;
  thumbnailUrl: string;
}

const defaultForm: CourseDraftForm = {
  title: "",
  description: "",
  topicId: "web",
  basePrice: 0,
  salePrice: 0,
  thumbnailUrl: "",
};

export function InstructorCoursesPage() {
  const [items, setItems] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<CourseDraftForm>(defaultForm);
  const [actingId, setActingId] = useState<string | null>(null);
  const [ratingByCourseId, setRatingByCourseId] = useState<Record<string, string>>({});
  const [showEditor, setShowEditor] = useState(false);
  const [editorLoading, setEditorLoading] = useState(false);
  const [editorCourse, setEditorCourse] = useState<EditorCourse | undefined>(undefined);

  const mapStatusToEditor = (status?: string): EditorCourse["status"] => {
    if (status === "SUBMITTED") return "pending";
    if (status === "PUBLISHED") return "approved";
    if (status === "REJECTED" || status === "NEEDS_FIXES") return "rejected";
    return "draft";
  };

  const mapSectionToEditor = (section: Section, lessons: Lesson[], resourcesByLessonId: Record<string, EditorResource[]>) => {
    const mappedLessons: EditorLesson[] = lessons
      .filter((lesson) => lesson.sectionId === section._id)
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((lesson) => ({
        id: lesson._id,
        title: lesson.title,
        orderIndex: lesson.orderIndex,
        videoUrl: lesson.videoUrl || "",
        durationSec: lesson.durationSec || 0,
        isPreview: Boolean(lesson.isPreview),
        resources: resourcesByLessonId[lesson._id] || [],
      }));

    const mappedSection: EditorSection = {
      id: section._id,
      title: section.title,
      orderIndex: section.orderIndex,
      lessons: mappedLessons,
    };

    return mappedSection;
  };

  const openEditor = async (courseId?: string) => {
    if (!courseId) {
      setEditorCourse(undefined);
      setShowEditor(true);
      return;
    }

    try {
      setEditorLoading(true);
      const detail = await courseService.getCourseDetail(courseId);
      const sections = [...(detail.sections || [])].sort((a, b) => a.orderIndex - b.orderIndex);
      const lessons = [...(detail.lessons || [])];

      const resourceEntries = await Promise.all(
        lessons.map(async (lesson) => {
          const sectionId = lesson.sectionId;
          if (!sectionId) return [lesson._id, []] as const;
          try {
            const resources = await courseService.getLessonResources(courseId, sectionId, lesson._id);
            const mappedResources: EditorResource[] = (resources || []).map((resource: Resource) => ({
              id: resource._id,
              type: (resource.type || "LINK") as "FILE" | "LINK",
              name: resource.title,
              url: resource.url,
            }));
            return [lesson._id, mappedResources] as const;
          } catch {
            return [lesson._id, []] as const;
          }
        }),
      );

      const resourcesByLessonId = Object.fromEntries(resourceEntries);
      const rawCourse = detail.course as Course & {
        objectives?: string[];
        requirements?: string[];
        outcomes?: string[];
      };

      const mappedCourse: EditorCourse = {
        id: rawCourse.courseId,
        title: rawCourse.title || "",
        slug: rawCourse.slug || "",
        description: rawCourse.description || "",
        objectives: rawCourse.objectives && rawCourse.objectives.length > 0 ? rawCourse.objectives : [""],
        requirements: rawCourse.requirements && rawCourse.requirements.length > 0 ? rawCourse.requirements : [""],
        outcomes: rawCourse.outcomes && rawCourse.outcomes.length > 0 ? rawCourse.outcomes : [""],
        topicId: rawCourse.topicId || "web",
        thumbnailUrl: rawCourse.thumbnailUrl || "",
        basePrice: Number(rawCourse.basePrice) || 0,
        salePrice: Number(rawCourse.salePrice) || 0,
        sections: sections.map((section) => mapSectionToEditor(section, lessons, resourcesByLessonId)),
        coupons: [],
        status: mapStatusToEditor(rawCourse.status),
      };

      setEditorCourse(mappedCourse);
      setShowEditor(true);
    } finally {
      setEditorLoading(false);
    }
  };

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await courseService.getMyCourses({ page: 1, limit: 100 });
      const courses = data.items || [];
      setItems(courses);

      const statsEntries = await Promise.all(
        courses.map(async (course) => {
          try {
            const stats = await reviewService.getReviewStats(course.courseId);
            return [course.courseId, `${stats.ratingAvg.toFixed(1)} (${stats.ratingCount})`] as const;
          } catch {
            return [course.courseId, "N/A"] as const;
          }
        }),
      );

      setRatingByCourseId(Object.fromEntries(statsEntries));
    } catch {
      setError("Khong the tai danh sach khoa hoc giang vien.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCourses();
  }, []);

  const stats = useMemo(() => {
    return {
      total: items.length,
      published: items.filter((item) => item.status === "PUBLISHED").length,
      submitted: items.filter((item) => item.status === "SUBMITTED").length,
      draft: items.filter((item) => item.status === "DRAFT" || item.status === "NEEDS_FIXES").length,
    };
  }, [items]);

  const createCourse = async () => {
    if (!form.title.trim()) {
      return;
    }

    try {
      setCreating(true);
      await courseService.createCourse({
        title: form.title.trim(),
        description: form.description,
        topicId: form.topicId,
        basePrice: Number(form.basePrice) || 0,
        salePrice: Number(form.salePrice) || 0,
        thumbnailUrl: form.thumbnailUrl,
      });
      setForm(defaultForm);
      setShowCreate(false);
      await loadCourses();
    } finally {
      setCreating(false);
    }
  };

  const removeCourse = async (courseId: string) => {
    try {
      setActingId(courseId);
      await courseService.deleteCourse(courseId);
      await loadCourses();
    } finally {
      setActingId(null);
    }
  };

  const submitCourse = async (courseId: string) => {
    try {
      setActingId(courseId);
      await courseService.submitCourse(courseId);
      await loadCourses();
    } finally {
      setActingId(null);
    }
  };

  if (showEditor) {
    return (
      <div>
        {editorLoading ? (
          <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
            <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
            Dang tai du lieu khoa hoc...
          </div>
        ) : (
          <CourseEditor
            course={editorCourse}
            onSave={() => {
              void loadCourses();
            }}
            onBack={() => {
              setShowEditor(false);
              setEditorCourse(undefined);
              void loadCourses();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl" style={{ fontWeight: 700 }}>Khoa hoc cua toi</h1>
        <button
          onClick={() => {
            void openEditor();
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#3dcbb1] px-4 py-2.5 text-sm text-white hover:bg-[#35b89f]"
          style={{ fontWeight: 600 }}
        >
          <Plus size={15} /> Tao khoa hoc
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card label="Tong" value={stats.total} />
        <Card label="Published" value={stats.published} />
        <Card label="Submitted" value={stats.submitted} />
        <Card label="Draft/Need fixes" value={stats.draft} />
      </div>

      {showCreate ? (
        <div className="mb-6 rounded-xl border bg-white p-4">
          <p className="mb-3 text-sm" style={{ fontWeight: 700 }}>Tao khoa hoc moi</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Ten khoa hoc"
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
            <input
              value={form.topicId}
              onChange={(e) => setForm((prev) => ({ ...prev, topicId: e.target.value }))}
              placeholder="Topic id"
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
            <input
              type="number"
              value={form.basePrice}
              onChange={(e) => setForm((prev) => ({ ...prev, basePrice: Number(e.target.value) }))}
              placeholder="Gia goc"
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
            <input
              type="number"
              value={form.salePrice}
              onChange={(e) => setForm((prev) => ({ ...prev, salePrice: Number(e.target.value) }))}
              placeholder="Gia khuyen mai"
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
            <input
              value={form.thumbnailUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, thumbnailUrl: e.target.value }))}
              placeholder="Thumbnail URL"
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 md:col-span-2"
            />
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Mo ta"
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 md:col-span-2"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={() => setShowCreate(false)} className="rounded-lg border px-4 py-2 text-sm text-gray-600">Huy</button>
            <button
              onClick={() => {
                void createCourse();
              }}
              disabled={creating}
              className="rounded-lg bg-[#3dcbb1] px-4 py-2 text-sm text-white hover:bg-[#35b89f] disabled:opacity-50"
              style={{ fontWeight: 600 }}
            >
              {creating ? "Dang tao..." : "Tao"}
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
          Dang tai khoa hoc...
        </div>
      ) : error ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error}</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-400">Chua co khoa hoc nao.</div>
      ) : (
        <div className="space-y-3">
          {items.map((course) => {
            const canSubmit = course.status === "DRAFT" || course.status === "NEEDS_FIXES";
            const canDelete = course.status === "DRAFT" || course.status === "NEEDS_FIXES";
            const isActing = actingId === course.courseId;

            return (
              <div key={course.courseId} className="rounded-xl border bg-white p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm" style={{ fontWeight: 700 }}>{course.title}</p>
                    <p className="mt-1 text-xs text-gray-500">Status: {course.status || "N/A"}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>Gia: {formatPrice(course.salePrice || course.basePrice || 0)}</span>
                      <span>Danh gia: {ratingByCourseId[course.courseId] || "N/A"}</span>
                      <span>{course.totalSections || 0} chuong</span>
                      <span>{course.totalLessons || 0} bai</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => {
                        void openEditor(course.courseId);
                      }}
                      disabled={isActing}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-3 py-2 text-xs text-emerald-700 disabled:opacity-40"
                      style={{ fontWeight: 600 }}
                    >
                      <Pencil size={13} /> Chinh sua
                    </button>
                    <button
                      onClick={() => {
                        void submitCourse(course.courseId);
                      }}
                      disabled={!canSubmit || isActing}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-xs text-blue-700 disabled:opacity-40"
                      style={{ fontWeight: 600 }}
                    >
                      <Send size={13} /> Submit
                    </button>
                    <button
                      onClick={() => {
                        void removeCourse(course.courseId);
                      }}
                      disabled={!canDelete || isActing}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs text-red-700 disabled:opacity-40"
                      style={{ fontWeight: 600 }}
                    >
                      <Trash2 size={13} /> Xoa
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Card({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-xl" style={{ fontWeight: 700 }}>{value}</p>
    </div>
  );
}
