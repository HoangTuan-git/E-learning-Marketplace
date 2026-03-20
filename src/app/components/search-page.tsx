import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { CourseCard } from "./course-card";
import { courses } from "./data";
import { ChevronDown, ChevronUp } from "lucide-react";
import { searchService } from "../../services/searchService";
import type { Course } from "../../types";

function toCardCourse(course: Course) {
  const price = course.salePrice ?? course.basePrice;
  return {
    id: course.courseId,
    title: course.title,
    instructor: course.instructorName || "Giảng viên",
    rating: course.ratingAvg ?? 0,
    reviews: course.ratingCount ?? 0,
    price,
    originalPrice: course.basePrice,
    image: course.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=340&fit=crop",
    discount: course.basePrice > price ? `${Math.round(((course.basePrice - price) / course.basePrice) * 100)}%` : "",
    category: course.topicId,
  };
}

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [sortBy, setSortBy] = useState("popular");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);
  const [apiCourses, setApiCourses] = useState<ReturnType<typeof toCardCourse>[]>([]);

  const [filters, setFilters] = useState({
    rating: null as number | null,
    duration: null as string | null,
    category: null as string | null,
    level: null as string | null,
  });

  const [openSections, setOpenSections] = useState({
    rating: true,
    duration: true,
    categories: true,
    level: true,
  });

  const toggleSection = (key: string) => {
    setOpenSections((p) => ({ ...p, [key]: !(p as any)[key] }));
  };

  useEffect(() => {
    const loadSearchResults = async () => {
      try {
        setLoading(true);
        setError("");
        const apiSort = sortBy === "price-low" ? "price_asc" : sortBy === "price-high" ? "price_desc" : sortBy === "popular" ? "rating" : undefined;
        const response = await searchService.searchCourses({
          keyword: query || undefined,
          sortBy: apiSort,
          page,
          limit: 12,
        });
        setApiCourses(response.items.map(toCardCourse));
        setTotal(response.total);
      } catch {
        setError("Không thể kết nối API tìm kiếm. Đang hiển thị dữ liệu mẫu.");
        const local = courses
          .filter((c) => !query || c.title.toLowerCase().includes(query.toLowerCase()))
          .map((c) => ({ ...c, category: c.category }));
        setApiCourses(local);
        setTotal(local.length);
      } finally {
        setLoading(false);
      }
    };

    loadSearchResults();
  }, [query, sortBy, page]);

  const filteredCourses = useMemo(() => apiCourses.filter((c) => {
    if (filters.rating && c.rating < filters.rating) return false;
    if (filters.category && c.category !== filters.category) return false;
    return true;
  }), [apiCourses, filters]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  const FilterSection = ({ title, sectionKey, children }: { title: string; sectionKey: string; children: React.ReactNode }) => (
    <div className="border-b pb-3 mb-3">
      <button onClick={() => toggleSection(sectionKey)} className="flex items-center justify-between w-full text-sm mb-2" style={{ fontWeight: 600 }}>
        {title}
        {(openSections as any)[sectionKey] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {(openSections as any)[sectionKey] && children}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h2 className="text-sm" style={{ fontWeight: 600 }}>Bộ lọc</h2>
          <button onClick={() => setFilters({ rating: null, duration: null, category: null, level: null })} className="text-xs text-[#3dcbb1]">Xoá</button>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {total || filteredCourses.length} kết quả {query && `cho "${query}"`}
          </span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-sm border rounded px-3 py-1.5">
            <option value="popular">Phổ biến nhất</option>
            <option value="newest">Mới nhất</option>
            <option value="price-low">Giá thấp đến cao</option>
            <option value="price-high">Giá cao đến thấp</option>
          </select>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters */}
        <aside className="hidden md:block w-56 shrink-0">
          <FilterSection title="Đánh giá" sectionKey="rating">
            <div className="space-y-1.5">
              {[4.5, 4.0, 3.5, 3.0].map((r) => (
                <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" name="rating" checked={filters.rating === r} onChange={() => setFilters((f) => ({ ...f, rating: r }))} className="accent-[#3dcbb1]" />
                  {r}+ sao
                </label>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Thời lượng" sectionKey="duration">
            <div className="space-y-1.5">
              {["0-2 giờ", "3-5 giờ", "6-12 giờ", "12+ giờ"].map((d) => (
                <label key={d} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" name="duration" checked={filters.duration === d} onChange={() => setFilters((f) => ({ ...f, duration: d }))} className="accent-[#3dcbb1]" />
                  {d}
                </label>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Danh mục" sectionKey="categories">
            <div className="space-y-1.5">
              {["Thiết kế", "Lập trình Web", "Lập trình Mobile", "Khoa học dữ liệu", "Marketing"].map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={filters.category === c} onChange={() => setFilters((f) => ({ ...f, category: f.category === c ? null : c }))} className="accent-[#3dcbb1]" />
                  {c}
                </label>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Trình độ" sectionKey="level">
            <div className="space-y-1.5">
              {["Cơ bản", "Trung cấp", "Nâng cao"].map((l) => (
                <label key={l} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" name="level" checked={filters.level === l} onChange={() => setFilters((f) => ({ ...f, level: l }))} className="accent-[#3dcbb1]" />
                  {l}
                </label>
              ))}
            </div>
          </FilterSection>
        </aside>

        {/* Course grid */}
        <div className="flex-1">
          {error && <p className="text-sm text-amber-600 mb-3">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="rounded-lg border h-[260px] animate-pulse bg-gray-100" />
                ))
              : filteredCourses.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
          </div>
          {!loading && filteredCourses.length === 0 && (
            <p className="text-center text-gray-400 py-16">Không tìm thấy khoá học nào.</p>
          )}
          {!loading && total > 12 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border rounded text-sm disabled:opacity-50"
              >
                Trang trước
              </button>
              <span className="text-sm text-gray-500">Trang {page}</span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * 12 >= total}
                className="px-4 py-2 border rounded text-sm disabled:opacity-50"
              >
                Trang sau
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
