import { useEffect, useState } from "react";
import { CourseCard } from "./course-card";
import { courses, instructors } from "./data";
import { courseService } from "../../services/courseService";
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
  };
}

export function LandingPage() {
  const tabs = ["Đề xuất", "Adobe Illustrator", "Adobe Photoshop", "Thiết kế UI", "Lập trình Web", "Lập trình Mobile", "Backend"];
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [featuredCourses, setFeaturedCourses] = useState(courses.slice(0, 8));

  useEffect(() => {
    const loadPublishedCourses = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await courseService.getPublishedCourses({ page: 1, limit: 20 });
        const mapped = response.items.map(toCardCourse);
        setFeaturedCourses(mapped.length > 0 ? mapped : courses.slice(0, 8));
      } catch {
        setError("Không thể tải danh sách khóa học từ server. Đang hiển thị dữ liệu mẫu.");
        setFeaturedCourses(courses.slice(0, 8));
      } finally {
        setLoading(false);
      }
    };

    loadPublishedCourses();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#1b1b1b] to-[#2d2d2d] text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="max-w-xl">
            <h1 className="text-3xl md:text-5xl mb-4" style={{ fontWeight: 700 }}>
              Học điều mới<br />mỗi ngày.
            </h1>
            <p className="text-gray-300 mb-6">Trở thành chuyên gia với hàng nghìn khoá học chất lượng cao.</p>
            <button className="bg-[#3dcbb1] text-white px-6 py-3 rounded-lg hover:bg-[#35b89f] transition" style={{ fontWeight: 600 }}>
              Khám phá khoá học
            </button>
          </div>
        </div>
      </section>

      {/* Category tabs */}
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${i === 0 ? "bg-[#3dcbb1] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Courses sections */}
      {["Khoá học từ MyCourse Studio", "Khoá học thịnh hành"].map((title) => (
        <section key={title} className="max-w-7xl mx-auto px-4 mt-10">
          <h2 className="text-xl mb-1" style={{ fontWeight: 700 }}>{title}</h2>
          <p className="text-sm text-gray-500 mb-4">Chúng tôi chọn những khoá học tốt nhất cho bạn.</p>
          {error && <p className="text-sm text-amber-600 mb-3">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {loading
              ? Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="rounded-lg border h-[260px] animate-pulse bg-gray-100" />
                ))
              : featuredCourses.slice(0, 4).map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
          </div>
        </section>
      ))}

      {/* Instructors */}
      <section className="max-w-7xl mx-auto px-4 mt-12 mb-12">
        <h2 className="text-xl mb-1" style={{ fontWeight: 700 }}>Giảng viên nổi bật</h2>
        <p className="text-sm text-gray-500 mb-4">Những giảng viên hàng đầu được đánh giá cao nhất.</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {instructors.map((inst) => (
            <div key={inst.id} className="relative rounded-xl overflow-hidden aspect-[4/5] group">
              <img src={inst.image} alt={inst.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <p style={{ fontWeight: 700 }}>{inst.name}</p>
                <p className="text-sm text-gray-300">{inst.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 mb-12">
        <div className="bg-[#3dcbb1] rounded-2xl p-8 md:p-12 text-white">
          <h2 className="text-2xl mb-2" style={{ fontWeight: 700 }}>Tham gia và nhận ưu đãi hấp dẫn</h2>
          <p className="text-white/80 mb-4">Hàng nghìn khoá học chất lượng đang chờ bạn.</p>
          <div className="flex gap-2 max-w-md">
            <input placeholder="Email của bạn" className="flex-1 rounded-lg px-4 py-2 text-sm text-black outline-none" />
            <button className="bg-[#1b1b1b] px-6 py-2 rounded-lg text-sm" style={{ fontWeight: 600 }}>Đăng ký</button>
          </div>
        </div>
      </section>
    </div>
  );
}