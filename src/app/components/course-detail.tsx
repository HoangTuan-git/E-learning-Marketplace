import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { BookOpen, Clock, Play, ShoppingCart, Star } from "lucide-react";
import { useLayoutContext } from "./layout";
import { courses, formatPrice } from "./data";
import { courseService } from "../../services/courseService";
import { learningService } from "../../services/learningService";
import { orderService } from "../../services/orderService";
import { reviewService } from "../../services/reviewService";
import { userService } from "../../services/userService";
import type { Review } from "../../types";

interface DisplayCourse {
  id: string;
  title: string;
  instructor: string;
  instructorId?: string;
  rating: number;
  reviews: number;
  price: number;
  originalPrice: number;
  image: string;
  level: string;
  category: string;
  duration: string;
  description: string;
  sections: Array<{ id: string; title: string; lessons: Array<{ id: string; title: string; durationSec?: number }> }>;
}

function toDuration(totalSec?: number) {
  if (!totalSec) {
    return "0 gio";
  }
  const hours = Math.round((totalSec / 3600) * 10) / 10;
  return `${hours} gio`;
}

function formatReviewDate(date: string) {
  return new Date(date).toLocaleDateString("vi-VN");
}

export function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, openLoginModal } = useLayoutContext();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [course, setCourse] = useState<DisplayCourse | null>(null);
  const [instructorBio, setInstructorBio] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState({ ratingAvg: 0, ratingCount: 0 });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(false);

  useEffect(() => {
    const loadCourseData = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const detail = await courseService.getCourseDetail(id);
        const mapped: DisplayCourse = {
          id: detail.course.courseId,
          title: detail.course.title,
          instructor: detail.course.instructorName || "Giang vien",
          instructorId: detail.course.instructorId,
          rating: detail.course.ratingAvg ?? 0,
          reviews: detail.course.ratingCount ?? 0,
          price: detail.course.salePrice ?? detail.course.basePrice,
          originalPrice: detail.course.basePrice,
          image: detail.course.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop",
          level: "Tat ca trinh do",
          category: detail.course.topicId || "Khoa hoc",
          duration: toDuration(detail.course.totalDurationSec),
          description: detail.course.description || "",
          sections: detail.sections
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((section) => ({
              id: section._id,
              title: section.title,
              lessons: detail.lessons
                .filter((lesson) => lesson.sectionId === section._id)
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((lesson) => ({
                  id: lesson._id,
                  title: lesson.title,
                  durationSec: lesson.durationSec,
                })),
            })),
        };

        setCourse(mapped);

        const [reviewsResponse, statsResponse] = await Promise.all([
          reviewService.getCourseReviews(detail.course.courseId, { page: 1, limit: 20 }),
          reviewService.getReviewStats(detail.course.courseId),
        ]);

        setReviews(reviewsResponse.items);
        setReviewStats(statsResponse);

        if (detail.course.instructorId) {
          try {
            const instructor = await userService.getInstructorPublicProfile(detail.course.instructorId);
            setInstructorBio(instructor.bio || "");
          } catch {
            setInstructorBio("");
          }
        }
      } catch {
        const fallback = courses.find((item) => String(item.id) === id) || courses[0];
        setCourse({
          id: String(fallback.id),
          title: fallback.title,
          instructor: fallback.instructor,
          rating: fallback.rating,
          reviews: fallback.reviews,
          price: fallback.price,
          originalPrice: fallback.originalPrice,
          image: fallback.image,
          level: fallback.level,
          category: fallback.category,
          duration: fallback.duration,
          description: fallback.description,
          sections: [],
        });
        setError("Khong the tai du lieu khoa hoc tu backend. Dang hien thi du lieu mau.");
      } finally {
        setLoading(false);
      }
    };

    loadCourseData();
  }, [id]);

  useEffect(() => {
    const checkEnrollment = async () => {
      if (!course || !isLoggedIn) {
        setIsEnrolled(false);
        setCheckingEnrollment(false);
        return;
      }

      try {
        setCheckingEnrollment(true);
        await learningService.getEnrollment(course.id);
        setIsEnrolled(true);
      } catch {
        setIsEnrolled(false);
      } finally {
        setCheckingEnrollment(false);
      }
    };

    void checkEnrollment();
  }, [course, isLoggedIn]);

  const chapterSummary = useMemo(() => {
    if (!course) {
      return { sections: 0, lessons: 0 };
    }
    return {
      sections: course.sections.length,
      lessons: course.sections.reduce((sum, section) => sum + section.lessons.length, 0),
    };
  }, [course]);

  const handleAddToCart = async () => {
    if (!course) {
      return;
    }
    if (!isLoggedIn) {
      openLoginModal();
      return;
    }
    try {
      await orderService.addToCart(course.id);
      navigate("/cart");
    } catch {
      setError("Khong the them vao gio hang. Vui long thu lai.");
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate("/checkout");
  };

  const handleContinueLearning = () => {
    if (!course) {
      return;
    }
    navigate(`/student?tab=player&courseId=${course.id}`);
  };

  const handleSubmitReview = async () => {
    if (!course || !reviewText.trim()) {
      return;
    }
    if (!isLoggedIn) {
      openLoginModal();
      return;
    }

    try {
      setSubmittingReview(true);
      await reviewService.createReview({
        courseId: course.id,
        rating: reviewRating,
        comment: reviewText.trim(),
      });
      const [reviewsResponse, statsResponse] = await Promise.all([
        reviewService.getCourseReviews(course.id, { page: 1, limit: 20 }),
        reviewService.getReviewStats(course.id),
      ]);
      setReviews(reviewsResponse.items);
      setReviewStats(statsResponse);
      setReviewText("");
      setReviewRating(5);
    } catch {
      setError("Khong the gui danh gia. Vui long kiem tra trang thai ghi danh cua ban.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-8">Dang tai chi tiet khoa hoc...</div>;
  }

  if (!course) {
    return <div className="max-w-7xl mx-auto px-4 py-8">Khong tim thay khoa hoc.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <p className="text-sm text-gray-500 mb-1">{course.category} / {course.level}</p>
      <h1 className="text-2xl mb-2" style={{ fontWeight: 700 }}>{course.title}</h1>
      <div className="flex items-center gap-3 mb-6">
        <span className="text-sm text-[#3dcbb1]">{course.instructor}</span>
        <div className="flex items-center gap-1">
          <Star size={14} className="text-yellow-400 fill-yellow-400" />
          <span className="text-sm" style={{ fontWeight: 600 }}>{(reviewStats.ratingAvg || course.rating).toFixed(1)}</span>
          <span className="text-sm text-gray-400">({reviewStats.ratingCount || course.reviews} danh gia)</span>
        </div>
      </div>

      {error && <p className="text-sm text-amber-600 mb-4">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="relative aspect-video bg-gray-100 rounded-xl overflow-hidden mb-6">
            <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
          </div>

          <div className="mb-6">
            <h2 className="text-lg mb-2" style={{ fontWeight: 700 }}>Mo ta khoa hoc</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{course.description}</p>
          </div>

          <div className="mb-8">
            <h2 className="text-lg mb-3" style={{ fontWeight: 700 }}>Noi dung khoa hoc</h2>
            {course.sections.length === 0 ? (
              <p className="text-sm text-gray-500">Chua co thong tin chuong/bai hoc.</p>
            ) : (
              <div className="space-y-3">
                {course.sections.map((section) => (
                  <div key={section.id} className="border rounded-lg p-4">
                    <p className="text-sm mb-2" style={{ fontWeight: 600 }}>{section.title}</p>
                    <div className="space-y-1.5">
                      {section.lessons.map((lesson) => (
                        <div key={lesson.id} className="text-sm text-gray-600 flex items-center gap-2">
                          <Play size={12} className="text-gray-400" />
                          <span>{lesson.title}</span>
                          <span className="text-xs text-gray-400 ml-auto">{lesson.durationSec ? `${Math.round(lesson.durationSec / 60)} phut` : ""}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mb-8">
            <h2 className="text-lg mb-2" style={{ fontWeight: 700 }}>Giang vien</h2>
            <p className="text-sm text-gray-600">{instructorBio || "Thong tin giang vien se duoc cap nhat som."}</p>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-lg mb-3" style={{ fontWeight: 700 }}>Danh gia khoa hoc</h2>
            <div className="space-y-3 mb-5">
              {reviews.length === 0 && <p className="text-sm text-gray-500">Chua co danh gia nao.</p>}
              {reviews.map((review) => (
                <div key={review._id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm" style={{ fontWeight: 600 }}>Hoc vien</span>
                    <span className="text-xs text-gray-400">{formatReviewDate(review.createdAt)}</span>
                  </div>
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={12} className={star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">{review.comment || "Khong co nhan xet"}</p>
                </div>
              ))}
            </div>

            <div className="border rounded-lg p-4">
              <p className="text-sm mb-2" style={{ fontWeight: 600 }}>Viet danh gia</p>
              <div className="flex gap-2 mb-2">
                <select value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
                  {[5, 4, 3, 2, 1].map((v) => <option key={v} value={v}>{v} sao</option>)}
                </select>
              </div>
              <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Chia se trai nghiem cua ban" />
              <button onClick={handleSubmitReview} disabled={submittingReview || !reviewText.trim()} className="mt-3 bg-[#3dcbb1] text-white px-4 py-2 rounded text-sm disabled:opacity-60">
                {submittingReview ? "Dang gui..." : "Gui danh gia"}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white border rounded-xl p-6 sticky top-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl" style={{ fontWeight: 700 }}>{formatPrice(course.price)}</span>
              <span className="text-sm text-gray-400 line-through">{formatPrice(course.originalPrice)}</span>
            </div>
            {checkingEnrollment ? (
              <button disabled className="w-full bg-gray-100 text-gray-500 rounded-lg py-2.5 mb-4 text-sm" style={{ fontWeight: 600 }}>
                Dang kiem tra ghi danh...
              </button>
            ) : isEnrolled ? (
              <button onClick={handleContinueLearning} className="w-full bg-[#3dcbb1] text-white rounded-lg py-2.5 mb-4 text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
                Tiep tuc hoc
              </button>
            ) : (
              <>
                <button onClick={handleAddToCart} className="w-full border-2 border-[#3dcbb1] text-[#3dcbb1] rounded-lg py-2.5 mb-3 text-sm flex items-center justify-center gap-2 hover:bg-[#3dcbb1]/5" style={{ fontWeight: 600 }}>
                  <ShoppingCart size={16} /> Them vao gio hang
                </button>
                <button onClick={handleBuyNow} className="w-full bg-[#3dcbb1] text-white rounded-lg py-2.5 mb-4 text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
                  Mua ngay
                </button>
              </>
            )}
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2"><Clock size={14} /> {course.duration} noi dung</div>
              <div className="flex items-center gap-2"><BookOpen size={14} /> {chapterSummary.sections} chuong • {chapterSummary.lessons} bai hoc</div>
              <div className="flex items-center gap-2"><Star size={14} /> Chung chi hoan thanh</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
