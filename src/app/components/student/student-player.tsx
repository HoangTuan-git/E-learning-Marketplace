import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, Pause, Play } from "lucide-react";
import { learningService } from "../../../services/learningService";
import type { CourseDetailResponse, LessonProgress } from "../../../types";

interface Props {
  onBack: () => void;
  courseId: string;
}

function extractYouTubeVideoId(rawUrl?: string): string | null {
  if (!rawUrl) {
    return null;
  }

  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace("www.", "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id || null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        return url.searchParams.get("v");
      }

      if (url.pathname.startsWith("/embed/")) {
        const id = url.pathname.split("/")[2];
        return id || null;
      }

      if (url.pathname.startsWith("/shorts/")) {
        const id = url.pathname.split("/")[2];
        return id || null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function StudentPlayer({ onBack, courseId }: Props) {
  const [detail, setDetail] = useState<CourseDetailResponse | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandedSectionIds, setExpandedSectionIds] = useState<Set<string>>(new Set());

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [courseDetail, learningProgress] = await Promise.all([
        learningService.getPlayerDetail(courseId),
        learningService.getProgress(courseId),
      ]);

      setDetail(courseDetail);
      setProgress(learningProgress || []);

      setExpandedSectionIds(new Set((courseDetail.sections || []).map((section) => section._id)));

      const initialLessonId = courseDetail.lessons
        .slice()
        .sort((a, b) => a.orderIndex - b.orderIndex)[0]?._id;
      setCurrentLessonId((prev) => prev || initialLessonId || null);
    } catch {
      setError("Khong the tai noi dung khoa hoc.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [courseId]);

  const completionMap = useMemo(() => {
    const map = new Map<string, LessonProgress>();
    progress.forEach((item) => {
      map.set(item.lessonId, item);
    });
    return map;
  }, [progress]);

  const currentLesson = useMemo(() => {
    if (!detail || !currentLessonId) {
      return null;
    }
    return detail.lessons.find((lesson) => lesson._id === currentLessonId) || null;
  }, [detail, currentLessonId]);

  const currentVideoUrl = currentLesson?.videoUrl;
  const currentYouTubeId = useMemo(() => extractYouTubeVideoId(currentVideoUrl), [currentVideoUrl]);
  const shouldSendHeartbeat = Boolean(currentLessonId) && (Boolean(currentYouTubeId) || isPlaying);

  useEffect(() => {
    setIsPlaying(false);
  }, [currentLessonId]);

  useEffect(() => {
    if (!shouldSendHeartbeat || !currentLessonId) {
      return;
    }

    const timer = window.setInterval(() => {
      void learningService.sendHeartbeat(courseId, {
        lessonId: currentLessonId,
        deltaWatchSec: 30,
      });
    }, 30000);

    return () => {
      window.clearInterval(timer);
    };
  }, [courseId, currentLessonId, shouldSendHeartbeat]);

  const totalLessons = detail?.lessons.length || 0;
  const completedLessons = progress.filter((item) => item.completed).length;
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const toggleSection = (sectionId: string) => {
    setExpandedSectionIds((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
        Dang tai player...
      </div>
    );
  }

  if (!detail) {
    return <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error || "Khong co du lieu khoa hoc"}</div>;
  }

  return (
    <div className="flex min-h-[calc(100vh-60px)] flex-col overflow-hidden bg-gray-900">
      <div className="flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm" style={{ fontWeight: 700 }}>{detail.course.title}</p>
            <p className="truncate text-xs text-gray-400">{currentLesson?.title || "Chua chon bai hoc"}</p>
          </div>
        </div>
        <span className="text-xs text-gray-300">Tien do {progressPercent}%</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col bg-black">
          <div className="relative flex flex-1 items-center justify-center bg-gray-900">
            {currentYouTubeId ? (
              <iframe
                key={currentLesson?._id}
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${currentYouTubeId}?rel=0&modestbranding=1&playsinline=1`}
                title={currentLesson?.title || "YouTube video"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : currentVideoUrl ? (
              <video
                key={currentLesson._id}
                controls
                className="h-full w-full object-contain bg-black"
                src={currentVideoUrl}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            ) : (
              <div className="text-center text-white/70">
                <button
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/10"
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                </button>
                <p className="text-sm">Bai hoc nay khong co video public.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
            <span className="text-xs text-gray-400">Dang xem: {currentLesson ? currentLesson.title : "Chua chon bai hoc"}</span>
            <span className="text-xs text-gray-400">{completedLessons}/{totalLessons} bai</span>
          </div>
        </div>

        <aside className="hidden w-96 shrink-0 overflow-auto border-l bg-white md:block">
          <div className="border-b px-4 py-3 text-sm" style={{ fontWeight: 700 }}>Noi dung khoa hoc</div>
          <div>
            {detail.sections
              .slice()
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((section) => {
                const lessons = detail.lessons
                  .filter((lesson) => lesson.sectionId === section._id)
                  .sort((a, b) => a.orderIndex - b.orderIndex);

                return (
                  <div key={section._id} className="border-b">
                    <button
                      type="button"
                      onClick={() => {
                        toggleSection(section._id);
                        if (lessons[0]?._id) {
                          setCurrentLessonId(lessons[0]._id);
                        }
                      }}
                      className="w-full bg-gray-50 px-4 py-2 text-left text-xs text-gray-600 hover:bg-gray-100"
                      style={{ fontWeight: 600 }}
                    >
                      Chuong {section.orderIndex + 1}: {section.title}
                    </button>
                    {expandedSectionIds.has(section._id) && lessons.map((lesson) => {
                      const done = completionMap.get(lesson._id)?.completed || false;
                      return (
                        <button
                          key={lesson._id}
                          onClick={() => setCurrentLessonId(lesson._id)}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-gray-50 ${
                            currentLessonId === lesson._id ? "bg-[#3dcbb1]/10" : ""
                          }`}
                        >
                          <span className="min-w-0 truncate">{lesson.title}</span>
                          <span className={`ml-3 text-xs ${done ? "text-green-600" : "text-gray-400"}`}>{done ? "Done" : "Todo"}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
          </div>
        </aside>
      </div>
    </div>
  );
}
