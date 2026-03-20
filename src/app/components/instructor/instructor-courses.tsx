import { useState } from "react";
import { Plus, Edit3, Trash2, Clock, CheckCircle, XCircle, FileText, Eye } from "lucide-react";
import type { Course } from "./instructor-types";
import { generateId, topicOptions } from "./instructor-types";
import { formatPrice } from "../data";
import { CourseEditor } from "./course-editor";

const sampleCourses: Course[] = [
  {
    id: "sample1",
    title: "Khoá học React từ cơ bản đến nâng cao",
    slug: "khoa-hoc-react-tu-co-ban-den-nang-cao",
    description: "Học React từ zero đến hero, bao gồm hooks, context, redux và nhiều hơn nữa.",
    objectives: ["Hiểu React từ cơ bản", "Xây dựng ứng dụng thực tế"],
    requirements: ["Biết HTML/CSS/JS"],
    outcomes: ["Có thể làm Frontend Developer"],
    topicId: "web",
    thumbnailUrl: "https://images.unsplash.com/photo-1557324232-b8917d3c3dcb?w=400",
    basePrice: 899000,
    salePrice: 599000,
    sections: [
      {
        id: "s1", title: "Giới thiệu React", orderIndex: 0,
        lessons: [
          { id: "l1", title: "React là gì?", orderIndex: 0, videoUrl: "", durationSec: 600, isPreview: true, resources: [] },
          { id: "l2", title: "Cài đặt môi trường", orderIndex: 1, videoUrl: "", durationSec: 900, isPreview: false, resources: [] },
        ],
      },
      {
        id: "s2", title: "Components & Props", orderIndex: 1,
        lessons: [
          { id: "l3", title: "Functional Components", orderIndex: 0, videoUrl: "", durationSec: 1200, isPreview: false, resources: [] },
        ],
      },
    ],
    status: "approved",
  },
];

export function InstructorCoursesPage() {
  const [courses, setCourses] = useState<Course[]>(sampleCourses);
  const [editingCourse, setEditingCourse] = useState<Course | null | "new">(null);

  const handleSave = (course: Course) => {
    setCourses((prev) => {
      const idx = prev.findIndex((c) => c.id === course.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = course;
        return updated;
      }
      return [...prev, course];
    });
    setEditingCourse(null);
  };

  const handleDelete = (id: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const statusBadge = (status: Course["status"]) => {
    const map = {
      draft: { label: "Nháp", cls: "bg-gray-100 text-gray-600", icon: FileText },
      pending: { label: "Chờ duyệt", cls: "bg-yellow-100 text-yellow-700", icon: Clock },
      approved: { label: "Đã duyệt", cls: "bg-green-100 text-green-700", icon: CheckCircle },
      rejected: { label: "Từ chối", cls: "bg-red-100 text-red-700", icon: XCircle },
    };
    const s = map[status];
    return (
      <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${s.cls}`}>
        <s.icon size={12} /> {s.label}
      </span>
    );
  };

  if (editingCourse) {
    return (
      <CourseEditor
        course={editingCourse === "new" ? undefined : editingCourse}
        onSave={handleSave}
        onBack={() => setEditingCourse(null)}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl" style={{ fontWeight: 700 }}>Khoá học của tôi</h1>
        <button
          onClick={() => setEditingCourse("new")}
          className="flex items-center gap-1.5 bg-[#3dcbb1] text-white px-5 py-2.5 rounded-lg text-sm hover:bg-[#35b89f] transition"
          style={{ fontWeight: 600 }}
        >
          <Plus size={16} /> Tạo khoá học mới
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-xl text-gray-400">
          <FileText size={48} className="mx-auto mb-3 opacity-50" />
          <p>Bạn chưa có khoá học nào.</p>
          <button onClick={() => setEditingCourse("new")} className="text-[#3dcbb1] hover:underline text-sm mt-2" style={{ fontWeight: 600 }}>
            Tạo khoá học đầu tiên
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => {
            const totalLessons = course.sections.reduce((a, s) => a + s.lessons.length, 0);
            const topic = topicOptions.find((t) => t.value === course.topicId);
            return (
              <div key={course.id} className="flex gap-4 border rounded-xl p-4 bg-white hover:shadow-sm transition">
                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt="" className="w-40 h-24 object-cover rounded-lg shrink-0 hidden sm:block" />
                ) : (
                  <div className="w-40 h-24 bg-gray-100 rounded-lg shrink-0 hidden sm:flex items-center justify-center text-gray-300">
                    <FileText size={24} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm mb-1 truncate" style={{ fontWeight: 600 }}>{course.title}</h3>
                      <p className="text-xs text-gray-400 mb-2">{topic?.label} · {course.sections.length} chương · {totalLessons} bài học</p>
                    </div>
                    {statusBadge(course.status)}
                  </div>
                  <div className="flex items-center gap-2">
                    {course.salePrice > 0 && <span className="text-sm" style={{ fontWeight: 700 }}>{formatPrice(course.salePrice)}</span>}
                    {course.basePrice > 0 && (
                      <span className={`text-xs ${course.salePrice ? "line-through text-gray-400" : ""}`} style={!course.salePrice ? { fontWeight: 700 } : {}}>
                        {formatPrice(course.basePrice)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => setEditingCourse(course)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#3dcbb1] px-3 py-1.5 border rounded-lg">
                    <Edit3 size={13} /> Sửa
                  </button>
                  <button onClick={() => handleDelete(course.id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 px-3 py-1.5 border rounded-lg">
                    <Trash2 size={13} /> Xoá
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
