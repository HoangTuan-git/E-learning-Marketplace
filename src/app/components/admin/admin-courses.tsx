import { useState } from "react";
import {
  ArrowLeft, CheckCircle, XCircle, Clock, BookOpen, Play, FileText,
  ChevronDown, ChevronUp, Eye, Link as LinkIcon, Download, X,
  AlertTriangle, ChevronRight, Image as ImageIcon, DollarSign,
} from "lucide-react";
import type { Course, Section, Lesson } from "../instructor/instructor-types";
import { topicOptions, formatDuration } from "../instructor/instructor-types";
import { formatPrice } from "../data";

interface Props {
  courses: Course[];
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
}

export function AdminCourses({ courses, setCourses }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revisionModal, setRevisionModal] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState("");
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const selected = courses.find((c) => c.id === selectedId);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleApprove = (id: string) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, status: "approved" as const } : c)));
    setSelectedId(null);
  };

  const handleRequestRevision = (id: string) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, status: "rejected" as const } : c)));
    setRevisionModal(null);
    setRevisionNote("");
    setSelectedId(null);
  };

  const filtered = courses.filter((c) => filter === "all" || c.status === filter);
  const pendingCount = courses.filter((c) => c.status === "pending").length;

  const statusBadge = (status: Course["status"]) => {
    const map = {
      draft: { label: "Nháp", cls: "bg-gray-100 text-gray-600", icon: FileText },
      pending: { label: "Chờ duyệt", cls: "bg-yellow-100 text-yellow-700", icon: Clock },
      approved: { label: "Đã duyệt", cls: "bg-green-100 text-green-700", icon: CheckCircle },
      rejected: { label: "Cần sửa", cls: "bg-red-100 text-red-700", icon: XCircle },
    };
    const s = map[status];
    return (
      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${s.cls}`} style={{ fontWeight: 500 }}>
        <s.icon size={12} /> {s.label}
      </span>
    );
  };

  // --- DETAIL VIEW ---
  if (selected) {
    const topic = topicOptions.find((t) => t.value === selected.topicId);
    const totalLessons = selected.sections.reduce((a, s) => a + s.lessons.length, 0);
    const totalDuration = selected.sections.reduce((a, s) => a + s.lessons.reduce((b, l) => b + l.durationSec, 0), 0);
    const totalResources = selected.sections.reduce((a, s) => a + s.lessons.reduce((b, l) => b + l.resources.length, 0), 0);

    return (
      <div>
        <button onClick={() => { setSelectedId(null); setPlayingVideo(null); }} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft size={16} /> Quay lại danh sách
        </button>

        <div className="max-w-4xl">
          {/* Hero banner */}
          <div className="bg-gradient-to-r from-[#1a1a2e] to-[#16213e] rounded-xl overflow-hidden mb-6">
            <div className="flex flex-col md:flex-row">
              {selected.thumbnailUrl && (
                <img src={selected.thumbnailUrl} alt="" className="w-full md:w-72 h-48 md:h-auto object-cover" />
              )}
              <div className="p-6 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-[#3dcbb1] bg-[#3dcbb1]/10 px-2 py-0.5 rounded">{topic?.label}</span>
                  {statusBadge(selected.status)}
                </div>
                <h2 className="text-xl text-white mb-2" style={{ fontWeight: 700 }}>{selected.title}</h2>
                <p className="text-white/60 text-sm mb-4">{selected.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-white/50">
                  <span className="flex items-center gap-1"><BookOpen size={12} /> {totalLessons} bài học</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {formatDuration(totalDuration)}</span>
                  <span className="flex items-center gap-1">{selected.sections.length} chương</span>
                  <span className="flex items-center gap-1"><FileText size={12} /> {totalResources} tài liệu</span>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  {selected.salePrice > 0 && (
                    <span className="text-lg text-white" style={{ fontWeight: 700 }}>{formatPrice(selected.salePrice)}</span>
                  )}
                  {selected.basePrice > 0 && (
                    <span className={`text-sm ${selected.salePrice > 0 ? "line-through text-white/40" : "text-lg text-white"}`} style={!selected.salePrice ? { fontWeight: 700 } : {}}>
                      {formatPrice(selected.basePrice)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Objectives / Requirements / Outcomes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
              { label: "Mục tiêu khoá học", items: selected.objectives, color: "text-green-600", bg: "bg-green-50" },
              { label: "Yêu cầu trước khi học", items: selected.requirements, color: "text-orange-600", bg: "bg-orange-50" },
              { label: "Kết quả sau khi học", items: selected.outcomes, color: "text-blue-600", bg: "bg-blue-50" },
            ].map((block) => (
              <div key={block.label} className={`rounded-xl p-4 border ${block.bg}`}>
                <h3 className="text-sm mb-3" style={{ fontWeight: 600 }}>{block.label}</h3>
                <ul className="space-y-2">
                  {block.items.filter(Boolean).map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle size={14} className={`${block.color} mt-0.5 shrink-0`} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Course content - full access */}
          <div className="bg-white border rounded-xl overflow-hidden mb-6">
            <div className="px-5 py-4 border-b bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm" style={{ fontWeight: 600 }}>Nội dung khoá học (Xem đầy đủ)</h3>
              <span className="text-xs text-gray-400">{selected.sections.length} chương · {totalLessons} bài</span>
            </div>

            {selected.sections.map((section) => (
              <div key={section.id} className="border-b last:border-0">
                {/* Section header */}
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    {expandedSections.has(section.id) ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                    <span className="text-sm" style={{ fontWeight: 600 }}>
                      Chương {section.orderIndex + 1}: {section.title}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">{section.lessons.length} bài · {formatDuration(section.lessons.reduce((a, l) => a + l.durationSec, 0))}</span>
                </button>

                {/* Lessons */}
                {expandedSections.has(section.id) && (
                  <div>
                    {section.lessons.map((lesson) => (
                      <div key={lesson.id} className="border-t border-gray-100">
                        {/* Lesson row */}
                        <div className="px-5 py-3 pl-12 flex items-center justify-between hover:bg-blue-50/30 transition">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                              onClick={() => setPlayingVideo(playingVideo === lesson.id ? null : lesson.id)}
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                                playingVideo === lesson.id ? "bg-[#3dcbb1] text-white" : "bg-gray-100 text-gray-500 hover:bg-[#3dcbb1]/10 hover:text-[#3dcbb1]"
                              }`}
                            >
                              <Play size={14} />
                            </button>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm truncate">{lesson.title}</p>
                              <div className="flex items-center gap-3 mt-0.5">
                                {lesson.isPreview && (
                                  <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded flex items-center gap-1">
                                    <Eye size={10} /> Xem trước
                                  </span>
                                )}
                                {!lesson.isPreview && (
                                  <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Cần mua</span>
                                )}
                                {lesson.resources.length > 0 && (
                                  <span className="text-xs text-gray-400 flex items-center gap-1"><FileText size={10} /> {lesson.resources.length} tài liệu</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-gray-400 shrink-0 ml-3">{formatDuration(lesson.durationSec)}</span>
                        </div>

                        {/* Video player (admin can see all) */}
                        {playingVideo === lesson.id && lesson.videoUrl && (
                          <div className="px-5 pl-12 pb-4">
                            <div className="bg-black rounded-lg overflow-hidden max-w-2xl">
                              <video
                                src={lesson.videoUrl}
                                controls
                                className="w-full max-h-[360px]"
                                autoPlay
                              />
                            </div>
                            <p className="text-xs text-gray-400 mt-2">
                              <span className="text-[#3dcbb1]" style={{ fontWeight: 500 }}>Admin:</span> Bạn đang xem video với quyền admin (bao gồm cả video cần mua)
                            </p>
                          </div>
                        )}

                        {/* Resources */}
                        {playingVideo === lesson.id && lesson.resources.length > 0 && (
                          <div className="px-5 pl-12 pb-4">
                            <p className="text-xs text-gray-500 mb-2" style={{ fontWeight: 500 }}>Tài liệu đính kèm:</p>
                            <div className="space-y-1">
                              {lesson.resources.map((res) => (
                                <div key={res.id} className="flex items-center gap-2 text-sm bg-gray-50 rounded-lg px-3 py-2">
                                  {res.type === "LINK" ? <LinkIcon size={14} className="text-blue-500" /> : <Download size={14} className="text-green-500" />}
                                  <span className="text-gray-700">{res.name}</span>
                                  <a href={res.url} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline ml-auto">Mở</a>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Actions */}
          {selected.status === "pending" && (
            <div className="flex items-center gap-3 p-5 bg-white rounded-xl border">
              <div className="flex-1">
                <p className="text-sm" style={{ fontWeight: 600 }}>Xét duyệt khoá học</p>
                <p className="text-xs text-gray-500">Xem xét nội dung, video và tài liệu trước khi quyết định</p>
              </div>
              <button
                onClick={() => setRevisionModal(selected.id)}
                className="flex items-center gap-2 px-5 py-2.5 border border-orange-200 text-orange-600 rounded-lg text-sm hover:bg-orange-50 transition"
                style={{ fontWeight: 600 }}
              >
                <XCircle size={16} /> Cần sửa
              </button>
              <button
                onClick={() => handleApprove(selected.id)}
                className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition"
                style={{ fontWeight: 600 }}
              >
                <CheckCircle size={16} /> Duyệt khoá học
              </button>
            </div>
          )}

          {selected.status === "approved" && (
            <div className="flex items-center gap-3 p-5 bg-green-50 border border-green-200 rounded-xl">
              <CheckCircle size={18} className="text-green-600" />
              <p className="text-sm text-green-700" style={{ fontWeight: 600 }}>Khoá học đã được duyệt và đang hiển thị trên nền tảng</p>
            </div>
          )}
        </div>

        {/* Revision modal */}
        {revisionModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setRevisionModal(null)} />
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
              <button onClick={() => setRevisionModal(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <AlertTriangle size={20} className="text-orange-600" />
                </div>
                <h3 className="text-base" style={{ fontWeight: 700 }}>Yêu cầu chỉnh sửa</h3>
              </div>
              <p className="text-sm text-gray-500 mb-4">Nhập ghi chú những điểm giảng viên cần chỉnh sửa để khoá học được duyệt.</p>
              <textarea
                value={revisionNote}
                onChange={(e) => setRevisionNote(e.target.value)}
                rows={5}
                className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-orange-300 resize-none mb-4"
                placeholder="VD: Video chương 2 bài 3 bị mờ, cần quay lại. Mô tả khoá học cần chi tiết hơn..."
              />
              <div className="flex justify-end gap-3">
                <button onClick={() => setRevisionModal(null)} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Huỷ</button>
                <button
                  onClick={() => handleRequestRevision(revisionModal)}
                  disabled={!revisionNote.trim()}
                  className="px-5 py-2 bg-orange-600 text-white rounded-lg text-sm hover:bg-orange-700 disabled:opacity-40 transition"
                  style={{ fontWeight: 600 }}
                >
                  Gửi yêu cầu sửa
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- LIST VIEW ---
  return (
    <div>
      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-6">
        {([
          { key: "all", label: "Tất cả" },
          { key: "pending", label: "Chờ duyệt" },
          { key: "approved", label: "Đã duyệt" },
          { key: "rejected", label: "Cần sửa" },
        ] as const).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm transition ${
              filter === f.key ? "bg-[#1a1a2e] text-white" : "bg-white border text-gray-500 hover:bg-gray-50"
            }`}
            style={{ fontWeight: filter === f.key ? 600 : 400 }}
          >
            {f.label}
            {f.key === "pending" && pendingCount > 0 && (
              <span className="ml-1.5 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookOpen size={40} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">Không có khoá học nào</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((course) => {
            const topic = topicOptions.find((t) => t.value === course.topicId);
            const totalL = course.sections.reduce((a, s) => a + s.lessons.length, 0);
            return (
              <button
                key={course.id}
                onClick={() => { setSelectedId(course.id); setExpandedSections(new Set()); setPlayingVideo(null); }}
                className="w-full flex items-center gap-4 bg-white border rounded-xl p-4 hover:shadow-sm transition text-left"
              >
                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt="" className="w-28 h-20 object-cover rounded-lg shrink-0 hidden sm:block" />
                ) : (
                  <div className="w-28 h-20 bg-gray-100 rounded-lg shrink-0 hidden sm:flex items-center justify-center text-gray-300">
                    <ImageIcon size={20} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm truncate" style={{ fontWeight: 600 }}>{course.title}</p>
                    {statusBadge(course.status)}
                  </div>
                  <p className="text-xs text-gray-500 mb-1">{topic?.label} · {course.sections.length} chương · {totalL} bài</p>
                  <div className="flex items-center gap-2">
                    {course.salePrice > 0 && <span className="text-sm" style={{ fontWeight: 700 }}>{formatPrice(course.salePrice)}</span>}
                    {course.basePrice > 0 && (
                      <span className={`text-xs ${course.salePrice ? "line-through text-gray-400" : ""}`}>
                        {formatPrice(course.basePrice)}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-300 shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
