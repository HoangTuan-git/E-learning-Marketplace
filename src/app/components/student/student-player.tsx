import { useState } from "react";
import { ArrowLeft, Play, Pause, CheckCircle, Circle, ChevronDown, ChevronUp, FileText, Download, MessageSquare, ThumbsUp, Clock, Lock } from "lucide-react";

interface Lesson {
  id: number;
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  type: "video" | "quiz" | "reading";
}

interface Chapter {
  id: number;
  title: string;
  lessons: Lesson[];
}

const mockChapters: Chapter[] = [
  {
    id: 1, title: "Giới thiệu khoá học",
    lessons: [
      { id: 1, title: "Chào mừng đến với khoá học", duration: "3:24", completed: true, locked: false, type: "video" },
      { id: 2, title: "Cài đặt môi trường phát triển", duration: "12:05", completed: true, locked: false, type: "video" },
      { id: 3, title: "Tổng quan về React", duration: "8:30", completed: true, locked: false, type: "video" },
    ],
  },
  {
    id: 2, title: "React Fundamentals",
    lessons: [
      { id: 4, title: "JSX và Components", duration: "15:42", completed: true, locked: false, type: "video" },
      { id: 5, title: "Props và State", duration: "18:10", completed: true, locked: false, type: "video" },
      { id: 6, title: "Event Handling", duration: "10:55", completed: false, locked: false, type: "video" },
      { id: 7, title: "Bài kiểm tra chương 2", duration: "10 câu", completed: false, locked: false, type: "quiz" },
    ],
  },
  {
    id: 3, title: "React Hooks nâng cao",
    lessons: [
      { id: 8, title: "useState & useEffect deep dive", duration: "22:30", completed: false, locked: false, type: "video" },
      { id: 9, title: "useContext & useReducer", duration: "19:45", completed: false, locked: false, type: "video" },
      { id: 10, title: "Custom Hooks", duration: "16:20", completed: false, locked: false, type: "video" },
      { id: 11, title: "Tài liệu tham khảo", duration: "5 trang", completed: false, locked: false, type: "reading" },
    ],
  },
  {
    id: 4, title: "TypeScript với React",
    lessons: [
      { id: 12, title: "TypeScript cơ bản", duration: "20:00", completed: false, locked: true, type: "video" },
      { id: 13, title: "Typing Props & State", duration: "14:35", completed: false, locked: true, type: "video" },
      { id: 14, title: "Generic Components", duration: "18:00", completed: false, locked: true, type: "video" },
    ],
  },
];

interface Note {
  id: number;
  time: string;
  text: string;
}

interface Props {
  onBack: () => void;
}

export function StudentPlayer({ onBack }: Props) {
  const [currentLesson, setCurrentLesson] = useState(6);
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandedChapters, setExpandedChapters] = useState<number[]>([1, 2]);
  const [sidebarTab, setSidebarTab] = useState<"content" | "notes" | "qa">("content");
  const [noteText, setNoteText] = useState("");
  const [notes, setNotes] = useState<Note[]>([
    { id: 1, time: "03:24", text: "Nhớ sử dụng arrow function cho event handler" },
    { id: 2, time: "08:15", text: "Sự khác biệt giữa synthetic event và native event" },
  ]);
  const [showSidebar, setShowSidebar] = useState(true);

  const toggleChapter = (id: number) => {
    setExpandedChapters((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const currentLessonData = mockChapters.flatMap(c => c.lessons).find(l => l.id === currentLesson);
  const totalLessons = mockChapters.reduce((s, c) => s + c.lessons.length, 0);
  const completedLessons = mockChapters.reduce((s, c) => s + c.lessons.filter(l => l.completed).length, 0);
  const progress = Math.round((completedLessons / totalLessons) * 100);

  const addNote = () => {
    if (!noteText.trim()) return;
    setNotes([...notes, { id: Date.now(), time: "06:32", text: noteText }]);
    setNoteText("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] -m-6 md:-m-8">
      {/* Top bar */}
      <div className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="hover:text-[#3dcbb1] transition">
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <p className="text-sm truncate" style={{ fontWeight: 600 }}>React & TypeScript Mastery 2026</p>
            <p className="text-xs text-gray-400 truncate">{currentLessonData?.title}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-gray-400 hidden sm:inline">Tiến độ: {progress}%</span>
          <div className="w-24 h-1.5 bg-gray-700 rounded-full hidden sm:block">
            <div className="h-full bg-[#3dcbb1] rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="bg-gray-700 px-3 py-1.5 rounded text-xs hover:bg-gray-600"
          >
            {showSidebar ? "Ẩn mục lục" : "Hiện mục lục"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Video area */}
        <div className="flex-1 flex flex-col bg-black">
          {/* Video player mock */}
          <div className="flex-1 relative flex items-center justify-center bg-gray-900 min-h-[300px]">
            <div className="text-center">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-20 h-20 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition mb-4 mx-auto"
              >
                {isPlaying ? (
                  <Pause size={32} className="text-white" />
                ) : (
                  <Play size={32} className="text-white ml-1" fill="white" />
                )}
              </button>
              <p className="text-white/60 text-sm">
                {currentLessonData?.type === "quiz" ? "Bài kiểm tra trắc nghiệm" :
                  currentLessonData?.type === "reading" ? "Tài liệu đọc" :
                    "Video bài giảng"}
              </p>
            </div>

            {/* Progress bar */}
            <div className="absolute bottom-0 left-0 right-0">
              <div className="h-1 bg-gray-700 cursor-pointer group">
                <div className="h-full bg-[#3dcbb1] relative" style={{ width: "35%" }}>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#3dcbb1] rounded-full opacity-0 group-hover:opacity-100 transition" />
                </div>
              </div>
              <div className="flex items-center justify-between px-4 py-2 text-xs text-gray-400">
                <span>06:32</span>
                <div className="flex items-center gap-4">
                  <span>Tốc độ: 1x</span>
                  <span>{currentLessonData?.duration}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Below video - tabs for notes / Q&A on mobile */}
          <div className="bg-gray-900 border-t border-gray-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button className="bg-[#3dcbb1] text-white text-xs px-3 py-1.5 rounded hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
                <CheckCircle size={14} className="inline mr-1" /> Đánh dấu hoàn thành
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-gray-400 hover:text-white text-xs px-3 py-1.5 rounded border border-gray-700 hover:border-gray-500">
                Bài trước
              </button>
              <button className="text-white text-xs px-3 py-1.5 rounded bg-gray-700 hover:bg-gray-600" style={{ fontWeight: 600 }}>
                Bài tiếp theo
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        {showSidebar && (
          <aside className="w-80 lg:w-96 bg-white border-l shrink-0 flex flex-col overflow-hidden hidden md:flex">
            {/* Sidebar tabs */}
            <div className="flex border-b shrink-0">
              {[
                { key: "content" as const, label: "Nội dung" },
                { key: "notes" as const, label: "Ghi chú" },
                { key: "qa" as const, label: "Hỏi đáp" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setSidebarTab(t.key)}
                  className={`flex-1 py-3 text-xs transition ${
                    sidebarTab === t.key
                      ? "text-[#3dcbb1] border-b-2 border-[#3dcbb1]"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  style={{ fontWeight: sidebarTab === t.key ? 600 : 400 }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-auto">
              {sidebarTab === "content" && (
                <div>
                  {mockChapters.map((chapter) => (
                    <div key={chapter.id}>
                      <button
                        onClick={() => toggleChapter(chapter.id)}
                        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 text-sm border-b"
                        style={{ fontWeight: 600 }}
                      >
                        <span className="text-left">
                          Chương {chapter.id}: {chapter.title}
                        </span>
                        {expandedChapters.includes(chapter.id) ? (
                          <ChevronUp size={16} className="text-gray-400 shrink-0" />
                        ) : (
                          <ChevronDown size={16} className="text-gray-400 shrink-0" />
                        )}
                      </button>
                      {expandedChapters.includes(chapter.id) && (
                        <div>
                          {chapter.lessons.map((lesson) => (
                            <button
                              key={lesson.id}
                              onClick={() => !lesson.locked && setCurrentLesson(lesson.id)}
                              disabled={lesson.locked}
                              className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left border-b border-gray-50 transition ${
                                lesson.id === currentLesson
                                  ? "bg-[#3dcbb1]/10 border-l-2 border-l-[#3dcbb1]"
                                  : lesson.locked
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:bg-gray-50 cursor-pointer"
                              }`}
                            >
                              <div className="shrink-0">
                                {lesson.completed ? (
                                  <CheckCircle size={16} className="text-green-500" />
                                ) : lesson.locked ? (
                                  <Lock size={16} className="text-gray-300" />
                                ) : lesson.id === currentLesson ? (
                                  <Play size={16} className="text-[#3dcbb1]" fill="currentColor" />
                                ) : (
                                  <Circle size={16} className="text-gray-300" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-xs truncate ${lesson.id === currentLesson ? "text-[#3dcbb1]" : ""}`}
                                  style={{ fontWeight: lesson.id === currentLesson ? 600 : 400 }}
                                >
                                  {lesson.title}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-gray-400">
                                  {lesson.type === "quiz" ? (
                                    <><FileText size={10} /> {lesson.duration}</>
                                  ) : lesson.type === "reading" ? (
                                    <><FileText size={10} /> {lesson.duration}</>
                                  ) : (
                                    <><Clock size={10} /> {lesson.duration}</>
                                  )}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {sidebarTab === "notes" && (
                <div className="p-4">
                  <div className="flex gap-2 mb-4">
                    <input
                      type="text"
                      placeholder="Thêm ghi chú tại 06:32..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addNote()}
                      className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
                    />
                    <button onClick={addNote} className="bg-[#3dcbb1] text-white px-3 py-2 rounded-lg text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
                      Lưu
                    </button>
                  </div>
                  <div className="space-y-3">
                    {notes.map((note) => (
                      <div key={note.id} className="bg-yellow-50 border border-yellow-100 rounded-lg p-3">
                        <span className="text-xs text-[#3dcbb1] bg-[#3dcbb1]/10 px-2 py-0.5 rounded" style={{ fontWeight: 600 }}>
                          {note.time}
                        </span>
                        <p className="text-sm text-gray-700 mt-2">{note.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sidebarTab === "qa" && (
                <div className="p-4">
                  <div className="space-y-4">
                    {[
                      { user: "Nguyễn Văn A", q: "Sự khác biệt giữa onClick và onChange là gì?", likes: 5, answers: 2, time: "2 giờ trước" },
                      { user: "Trần Thị B", q: "Làm sao để truyền function qua props?", likes: 3, answers: 1, time: "1 ngày trước" },
                    ].map((qa, i) => (
                      <div key={i} className="border rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 bg-gray-200 rounded-full" />
                          <span className="text-xs" style={{ fontWeight: 600 }}>{qa.user}</span>
                          <span className="text-[11px] text-gray-400">{qa.time}</span>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{qa.q}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <button className="flex items-center gap-1 hover:text-[#3dcbb1]">
                            <ThumbsUp size={12} /> {qa.likes}
                          </button>
                          <button className="flex items-center gap-1 hover:text-[#3dcbb1]">
                            <MessageSquare size={12} /> {qa.answers} trả lời
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="w-full mt-4 border border-dashed border-gray-300 rounded-lg py-3 text-sm text-gray-500 hover:border-[#3dcbb1] hover:text-[#3dcbb1] transition">
                    + Đặt câu hỏi mới
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
