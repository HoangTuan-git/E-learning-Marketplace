import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle, Loader2, Pause, Play } from "lucide-react";
import { toast } from "sonner";
import { learningService } from "../../../services/learningService";
import type { CourseDetailResponse, LessonProgress } from "../../../types";

interface Props {
  onBack: () => void;
  courseId: string;
}

export function StudentPlayer({ onBack, courseId }: Props) {
  const [detail, setDetail] = useState<CourseDetailResponse | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [marking, setMarking] = useState(false);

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

      const initialLessonId = courseDetail.lessons
        .slice()
        .sort((a, b) => a.orderIndex - b.orderIndex)[0]?._id;
      setCurrentLessonId((prev) => prev || initialLessonId || null);
    } catch {
      setError("Không thể tải nội dung khóa học.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [courseId]);

  useEffect(() => {
    if (!isPlaying || !currentLessonId) {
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
  }, [courseId, currentLessonId, isPlaying]);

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

  const totalLessons = detail?.lessons.length || 0;
  const completedLessons = progress.filter((item) => item.completed).length;
  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const markCompleted = async () => {
    if (!currentLessonId) {
      return;
    }

    try {
      setMarking(true);
      await learningService.completeLesson(courseId, currentLessonId);
      const refreshed = await learningService.getProgress(courseId);
      setProgress(refreshed || []);
      toast.success("Đã đánh dấu hoàn thành!");
    } catch {
      toast.error("Không thể cập nhật tiến độ.");
    } finally {
      setMarking(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
        Đang tải...
      </div>
    );
  }

  if (!detail) {
    return <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error || "Không có dữ liệu khóa học"}</div>;
  }

  return (
    <div className="-m-6 flex h-[calc(100vh-60px)] flex-col md:-m-8">
      <div className="flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm" style={{ fontWeight: 700 }}>{detail.course.title}</p>
            <p className="truncate text-xs text-gray-400">{currentLesson?.title || "Chưa chọn bài học"}</p>
          </div>
        </div>
        <span className="text-xs text-gray-300">Tiến độ {progressPercent}%</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col bg-black">
          <div className="relative flex flex-1 items-center justify-center bg-gray-900">
            {currentLesson?.videoUrl ? (
              <video
                key={currentLesson._id}
                controls
                className="h-full w-full"
                src={currentLesson.videoUrl}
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
                <p className="text-sm">Bài học này không có video công khai.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
            <button
              onClick={() => {
                void markCompleted();
              }}
              disabled={marking || !currentLessonId}
              className="inline-flex items-center gap-2 rounded bg-[#3dcbb1] px-3 py-2 text-xs disabled:opacity-50"
              style={{ fontWeight: 600 }}
            >
              <CheckCircle size={13} />
              {marking ? "Đang cập nhật..." : "Đánh dấu hoàn thành"}
            </button>
            <span className="text-xs text-gray-400">{completedLessons}/{totalLessons} bài</span>
          </div>
        </div>

        <aside className="hidden w-96 shrink-0 overflow-auto border-l bg-white md:block">
          <div className="border-b px-4 py-3 text-sm" style={{ fontWeight: 700 }}>Nội dung khóa học</div>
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
                    <p className="bg-gray-50 px-4 py-2 text-xs text-gray-600" style={{ fontWeight: 600 }}>
                      Chương {section.orderIndex + 1}: {section.title}
                    </p>
                    {lessons.map((lesson) => {
                      const done = completionMap.get(lesson._id)?.completed || false;
                      return (
                        <button
                          key={lesson._id}
                          onClick={() => setCurrentLessonId(lesson._id)}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-gray-50 ${currentLessonId === lesson._id ? "bg-[#3dcbb1]/10" : ""
                            }`}
                        >
                          <span className="min-w-0 truncate">Bài {lesson.orderIndex + 1}: {lesson.title}</span>
                          <span className={`ml-3 text-xs ${done ? "text-green-600" : "text-gray-400"}`}>{done ? "Xong" : "Chưa học"}</span>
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
