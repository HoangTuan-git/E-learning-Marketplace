import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { BookOpen, ChevronDown, Clock, FileText, MessageSquare, Play, Send, ShoppingCart, Star } from "lucide-react";
import { useLayoutContext } from "./layout";
import { formatPrice } from "../../utils/price";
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

interface DisplayLesson {
  id: string;
  title: string;
  durationSec?: number;
}

function getSectionLinkId(section: { _id: string; sectionId?: string }) {
  return section.sectionId || section._id;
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

function formatLessonDuration(durationSec?: number) {
  if (!durationSec || durationSec <= 0) {
    return "0:00";
  }

  const minutes = Math.floor(durationSec / 60);
  const seconds = durationSec % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function formatSectionDuration(lessons: DisplayLesson[]) {
  const totalDurationSec = lessons.reduce((sum, lesson) => sum + (lesson.durationSec || 0), 0);
  const totalMinutes = Math.max(1, Math.round(totalDurationSec / 60));
  return `${totalMinutes}min`;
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
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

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
              id: getSectionLinkId(section),
              title: section.title,
              lessons: detail.lessons
                .filter((lesson) => lesson.sectionId === getSectionLinkId(section))
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((lesson) => ({
                  id: lesson._id,
                  title: lesson.title,
                  durationSec: lesson.durationSec,
                })),
            })),
        };

        setCourse(mapped);
        setExpandedSections(
          mapped.sections.reduce<Record<string, boolean>>((acc, section, index) => {
            acc[section.id] = index === 0;
            return acc;
          }, {}),
        );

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
        setCourse(null);
        setError("Khong the tai du lieu khoa hoc tu backend.");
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

  const ratingDistribution = useMemo(() => {
    const counters: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((review) => {
      const normalized = Math.max(1, Math.min(5, Math.round(review.rating)));
      counters[normalized] += 1;
    });

    const maxCount = Math.max(1, ...Object.values(counters));
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counters[star],
      percentage: (counters[star] / maxCount) * 100,
    }));
  }, [reviews]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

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
      setError("Không thể gửi đánh giá. Vui lòng kiểm tra .");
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
            <h2 className="text-lg mb-2" style={{ fontWeight: 700 }}>Mô tả khóa học</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{course.description}</p>
          </div>

          <div className="mb-8">
            <h2 className="text-lg mb-3" style={{ fontWeight: 700 }}>Nội dung khóa học</h2>
            {course.sections.length === 0 ? (
              <p className="text-sm text-gray-500">chưa có nội dung.</p>
            ) : (
              <div className="rounded-xl border overflow-hidden divide-y bg-white">
                {course.sections.map((section) => {
                  const isExpanded = expandedSections[section.id] ?? false;

                  return (
                    <div key={section.id}>
                      <button
                        type="button"
                        className="w-full px-4 py-3 flex items-center gap-3 text-left bg-gray-50 hover:bg-gray-100 transition-colors"
                        onClick={() => toggleSection(section.id)}
                        aria-expanded={isExpanded}
                      >
                        <ChevronDown
                          size={16}
                          className={`text-gray-600 transition-transform ${isExpanded ? "rotate-0" : "-rotate-90"}`}
                        />
                        <p className="text-[15px] text-gray-800 flex-1" style={{ fontWeight: 700 }}>
                          {section.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          {section.lessons.length} bai hoc • {formatSectionDuration(section.lessons)}
                        </p>
                      </button>

                      {isExpanded && (
                        <div className="divide-y">
                          {section.lessons.length === 0 ? (
                            <p className="px-4 py-3 text-sm text-gray-500">Chương này chưa có bài học.</p>
                          ) : (
                            section.lessons.map((lesson) => {
                              const useNoteIcon = /note/i.test(lesson.title);

                              return (
                                <div key={lesson.id} className="px-4 py-3 flex items-center gap-3 text-sm text-gray-700">
                                  {useNoteIcon ? <FileText size={14} className="text-gray-500" /> : <Play size={14} className="text-gray-500" />}
                                  <span className="flex-1">{lesson.title}</span>
                                  <span className="text-gray-500">{formatLessonDuration(lesson.durationSec)}</span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mb-8">
            <h2 className="text-lg mb-2" style={{ fontWeight: 700 }}>Giảng viên</h2>
            <p className="text-sm text-gray-600">{instructorBio || "Thông tin giảng viên sẽ được cập nhật sớm."}</p>
          </div>

          <div className="border-t pt-6">
            <div className="flex items-center gap-2 mb-5">
              <MessageSquare size={18} className="text-[#3dcbb1]" />
              <h2 className="text-[30px] leading-none" style={{ fontWeight: 700 }}>Đánh giá & Bình luận</h2>
              <span className="text-lg text-gray-400">({reviewStats.ratingCount || reviews.length} đánh giá)</span>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 mb-8 border">
              <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 md:gap-6 items-center">
                <div>
                  <p className="text-[52px] text-[#3dcbb1] leading-none" style={{ fontWeight: 700 }}>
                    {(reviewStats.ratingAvg || course.rating || 0).toFixed(1)}
                  </p>
                  <div className="flex gap-1 mt-2 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={18}
                        className={star <= Math.round(reviewStats.ratingAvg || course.rating || 0) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-500">{(reviewStats.ratingCount || reviews.length).toLocaleString("vi-VN")} đánh giá</p>
                </div>

                <div className="space-y-2.5">
                  {ratingDistribution.map((item) => (
                    <div key={item.star} className="grid grid-cols-[20px_16px_1fr_32px] items-center gap-2">
                      <span className="text-gray-600">{item.star}</span>
                      <Star size={13} className="text-yellow-400 fill-yellow-400" />
                      <div className="h-2.5 rounded-full bg-gray-200 overflow-hidden">
                        <div className="h-full rounded-full bg-[#f2b600]" style={{ width: `${item.percentage}%` }} />
                      </div>
                      <span className="text-gray-500 text-right">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border rounded-2xl p-6 mb-8 bg-white">
              <p className="text-[30px] mb-4" style={{ fontWeight: 700 }}>Viết đánh giá của bạn</p>

              <div className="flex items-center gap-3 mb-4">
                <p className="text-[30px] text-gray-600">Đánh giá:</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                      aria-label={`Chọn ${star} sao`}
                    >
                      <Star
                        size={30}
                        className={star <= reviewRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                className="w-full border rounded-2xl px-5 py-4 text-lg text-gray-700 placeholder:text-gray-400"
                placeholder="Chia sẻ trải nghiệm của bạn về khóa học này..."
              />

              <div className="flex justify-end mt-4">
                <button
                  onClick={handleSubmitReview}
                  disabled={submittingReview || !reviewText.trim()}
                  className="inline-flex items-center gap-2 bg-[#9ddfd4] text-white px-6 py-3 rounded-2xl text-[28px] disabled:opacity-60"
                  style={{ fontWeight: 700 }}
                >
                  <Send size={20} />
                  {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {reviews.length === 0 && <p className="text-sm text-gray-500">Chưa có đánh giá nào.</p>}
              {reviews.map((review) => (
                <div key={review._id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm" style={{ fontWeight: 600 }}>{review.studentName || "Học viên"}</span>
                    <span className="text-xs text-gray-400">{formatReviewDate(review.createdAt)}</span>
                  </div>
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={12} className={star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">{review.comment || "Không có nhận xét"}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white border rounded-[20px] p-6 sticky top-20 shadow-sm">
            <div className="flex items-baseline gap-3 mb-5">
              <span className="text-[32px] tracking-tight" style={{ fontWeight: 800, color: '#111827' }}>{formatPrice(course.price)}</span>
              <span className="text-[17px] text-gray-400 line-through" style={{ fontWeight: 600 }}>{formatPrice(course.originalPrice)}</span>
            </div>
            {checkingEnrollment ? (
              <button disabled className="w-full bg-gray-100 text-gray-500 rounded-xl py-3 mb-5 text-[17px] transition-colors" style={{ fontWeight: 700 }}>
                Đang kiểm tra...
              </button>
            ) : isEnrolled ? (
              <button onClick={handleContinueLearning} className="w-full bg-[#3dcbb1] text-gray-900 rounded-xl py-3 mb-5 text-[17px] hover:bg-[#35b89f] transition-colors" style={{ fontWeight: 700 }}>
                Tiếp tục học
              </button>
            ) : (
              <div className="flex flex-col gap-2.5 mb-5">
                <button onClick={handleAddToCart} className="w-full border-2 border-[#3dcbb1] text-gray-900 rounded-xl py-3 text-[17px] flex items-center justify-center gap-2.5 hover:bg-[#3dcbb1]/5 transition-colors" style={{ fontWeight: 700 }}>
                  <ShoppingCart size={20} strokeWidth={2.5} /> Thêm vào giỏ hàng
                </button>
                <button onClick={handleBuyNow} className="w-full bg-[#3dcbb1] text-gray-900 rounded-xl py-3 text-[17px] hover:bg-[#35b89f] transition-colors" style={{ fontWeight: 700 }}>
                  Mua ngay
                </button>
              </div>
            )}
            <div className="space-y-3.5 text-[15px] text-gray-600">
              <div className="flex items-center gap-3"><Clock size={18} className="text-gray-500" strokeWidth={1.5} /> {course.duration} nội dung</div>
              <div className="flex items-center gap-3"><BookOpen size={18} className="text-gray-500" strokeWidth={1.5} /> {chapterSummary.sections} chương • {chapterSummary.lessons} bài học</div>
              <div className="flex items-center gap-3"><Star size={18} className="text-gray-500" strokeWidth={1.5} /> Chứng chỉ hoàn thành</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
