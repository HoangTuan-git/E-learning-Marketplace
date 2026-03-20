import { useState } from "react";
import { Star, Play, Clock, BookOpen, Search, Filter } from "lucide-react";

interface PurchasedCourse {
  id: number;
  title: string;
  instructor: string;
  image: string;
  rating: number;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  duration: string;
  purchaseDate: string;
  lastAccessed?: string;
  category: string;
}

const mockPurchasedCourses: PurchasedCourse[] = [
  {
    id: 1, title: "React & TypeScript Mastery 2026", instructor: "Nguyễn Minh Tuấn",
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=250&fit=crop",
    rating: 4.8, progress: 65, totalLessons: 48, completedLessons: 31, duration: "12h 30p",
    purchaseDate: "15/01/2026", lastAccessed: "Hôm nay", category: "Lập trình Web",
  },
  {
    id: 2, title: "Node.js Backend Development", instructor: "Trần Văn Hải",
    image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=250&fit=crop",
    rating: 4.6, progress: 100, totalLessons: 36, completedLessons: 36, duration: "9h 45p",
    purchaseDate: "20/12/2025", lastAccessed: "2 ngày trước", category: "Lập trình Web",
  },
  {
    id: 3, title: "UI/UX Design với Figma", instructor: "Lê Thị Hương",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=250&fit=crop",
    rating: 4.9, progress: 30, totalLessons: 28, completedLessons: 8, duration: "8h 15p",
    purchaseDate: "01/03/2026", lastAccessed: "1 tuần trước", category: "Thiết kế",
  },
  {
    id: 4, title: "Python cho Data Science", instructor: "Phạm Đức Anh",
    image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=250&fit=crop",
    rating: 4.7, progress: 0, totalLessons: 42, completedLessons: 0, duration: "14h 20p",
    purchaseDate: "10/03/2026", category: "Data Science",
  },
  {
    id: 5, title: "Docker & Kubernetes thực chiến", instructor: "Hoàng Văn Nam",
    image: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400&h=250&fit=crop",
    rating: 4.5, progress: 45, totalLessons: 32, completedLessons: 14, duration: "10h 50p",
    purchaseDate: "05/02/2026", lastAccessed: "3 ngày trước", category: "DevOps",
  },
  {
    id: 6, title: "Flutter Mobile App Development", instructor: "Vũ Minh Quân",
    image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=250&fit=crop",
    rating: 4.4, progress: 12, totalLessons: 40, completedLessons: 5, duration: "15h 00p",
    purchaseDate: "18/03/2026", lastAccessed: "Hôm qua", category: "Mobile",
  },
];

type FilterType = "all" | "in-progress" | "completed" | "not-started";

interface Props {
  onOpenPlayer?: (courseId: number) => void;
}

export function StudentLearning({ onOpenPlayer }: Props) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "name" | "progress">("recent");

  const filters: { key: FilterType; label: string; count: number }[] = [
    { key: "all", label: "Tất cả", count: mockPurchasedCourses.length },
    { key: "in-progress", label: "Đang học", count: mockPurchasedCourses.filter(c => c.progress > 0 && c.progress < 100).length },
    { key: "completed", label: "Hoàn thành", count: mockPurchasedCourses.filter(c => c.progress === 100).length },
    { key: "not-started", label: "Chưa bắt đầu", count: mockPurchasedCourses.filter(c => c.progress === 0).length },
  ];

  let filtered = mockPurchasedCourses.filter((c) => {
    if (filter === "in-progress") return c.progress > 0 && c.progress < 100;
    if (filter === "completed") return c.progress === 100;
    if (filter === "not-started") return c.progress === 0;
    return true;
  });

  if (searchQuery.trim()) {
    filtered = filtered.filter(c =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructor.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  if (sortBy === "name") filtered.sort((a, b) => a.title.localeCompare(b.title));
  else if (sortBy === "progress") filtered.sort((a, b) => b.progress - a.progress);

  // Stats
  const totalCourses = mockPurchasedCourses.length;
  const completedCourses = mockPurchasedCourses.filter(c => c.progress === 100).length;
  const totalHours = 70;
  const avgProgress = Math.round(mockPurchasedCourses.reduce((s, c) => s + c.progress, 0) / totalCourses);

  return (
    <div>
      <h1 className="text-2xl mb-1" style={{ fontWeight: 700 }}>Bảng điều khiển học tập</h1>
      <p className="text-sm text-gray-500 mb-6">Theo dõi tiến độ và tiếp tục học tập</p>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Khoá học đã mua", value: totalCourses, color: "bg-blue-50 text-blue-600" },
          { label: "Đã hoàn thành", value: completedCourses, color: "bg-green-50 text-green-600" },
          { label: "Tổng giờ học", value: `${totalHours}h`, color: "bg-purple-50 text-purple-600" },
          { label: "Tiến độ TB", value: `${avgProgress}%`, color: "bg-orange-50 text-orange-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border p-4">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className={`text-2xl ${s.color.split(" ")[1]}`} style={{ fontWeight: 700 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Continue Learning - show last accessed course */}
      {mockPurchasedCourses.filter(c => c.progress > 0 && c.progress < 100).length > 0 && (
        <div className="bg-gradient-to-r from-[#3dcbb1]/10 to-[#3dcbb1]/5 rounded-xl p-5 mb-8 border border-[#3dcbb1]/20">
          <p className="text-sm text-gray-500 mb-3" style={{ fontWeight: 600 }}>Tiếp tục học</p>
          {(() => {
            const c = mockPurchasedCourses.filter(c => c.progress > 0 && c.progress < 100)[0];
            return (
              <div className="flex gap-4 items-center">
                <img src={c.image} alt={c.title} className="w-24 h-16 rounded-lg object-cover hidden sm:block" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate" style={{ fontWeight: 600 }}>{c.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{c.instructor} • Bài {c.completedLessons}/{c.totalLessons}</p>
                  <div className="bg-gray-200 rounded-full h-1.5 mt-2 max-w-xs">
                    <div className="h-full bg-[#3dcbb1] rounded-full" style={{ width: `${c.progress}%` }} />
                  </div>
                </div>
                <button
                  onClick={() => onOpenPlayer?.(c.id)}
                  className="bg-[#3dcbb1] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#35b89f] whitespace-nowrap flex items-center gap-2"
                  style={{ fontWeight: 600 }}
                >
                  <Play size={14} fill="white" /> Tiếp tục
                </button>
              </div>
            );
          })()}
        </div>
      )}

      {/* Search and filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm khoá học..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1]"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="border rounded-lg px-3 py-2 text-sm outline-none bg-white"
        >
          <option value="recent">Mới truy cập</option>
          <option value="name">Tên A-Z</option>
          <option value="progress">Tiến độ cao nhất</option>
        </select>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm transition ${
              filter === f.key ? "bg-[#3dcbb1] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
            style={{ fontWeight: filter === f.key ? 600 : 400 }}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookOpen size={48} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">Không có khoá học nào</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((course) => (
            <div
              key={course.id}
              className="border rounded-xl overflow-hidden hover:shadow-lg transition bg-white group cursor-pointer"
              onClick={() => onOpenPlayer?.(course.id)}
            >
              <div className="relative aspect-video overflow-hidden">
                <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                {course.progress === 100 && (
                  <div className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2.5 py-1 rounded-full" style={{ fontWeight: 600 }}>
                    ✓ Hoàn thành
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition flex items-center justify-center">
                  <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Play size={20} className="text-[#3dcbb1] ml-0.5" fill="currentColor" />
                  </div>
                </div>
                {course.progress > 0 && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
                    <div className={`h-full ${course.progress === 100 ? "bg-green-500" : "bg-[#3dcbb1]"}`} style={{ width: `${course.progress}%` }} />
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="text-sm mb-1 line-clamp-2" style={{ fontWeight: 600 }}>{course.title}</h3>
                <p className="text-xs text-gray-500 mb-3">{course.instructor}</p>

                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                  <div className="flex items-center gap-1">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span>{course.rating}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Play size={12} />
                    <span>{course.completedLessons}/{course.totalLessons} bài</span>
                  </div>
                </div>

                <div className="bg-gray-100 rounded-full h-2 mb-2">
                  <div
                    className={`h-full rounded-full transition-all ${course.progress === 100 ? "bg-green-500" : "bg-[#3dcbb1]"}`}
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{course.progress}% hoàn thành</span>
                  <span className="text-xs text-[#3dcbb1]" style={{ fontWeight: 600 }}>
                    {course.progress === 0 ? "Bắt đầu học" : course.progress === 100 ? "Xem lại" : "Tiếp tục học"}
                  </span>
                </div>
                {course.lastAccessed && (
                  <p className="text-[11px] text-gray-400 mt-2">Truy cập: {course.lastAccessed}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
