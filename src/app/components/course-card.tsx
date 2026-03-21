import { Link } from "react-router";
import { Star } from "lucide-react";
import { formatPrice } from "../../utils/price";

interface CourseCardProps {
  course: {
    id: number | string;
    title: string;
    instructor: string;
    rating: number;
    reviews?: number;
    price: number;
    originalPrice: number;
    image: string;
    discount?: string;
  };
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Link to={`/course/${course.id}`} className="block group">
      <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <div className="relative aspect-[16/10] overflow-hidden">
          <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          {course.discount && (
            <span className="absolute top-2 left-2 bg-[#3dcbb1] text-white text-xs px-2 py-1 rounded">
              Giảm {course.discount}
            </span>
          )}
        </div>
        <div className="p-3">
          <h3 className="text-sm mb-1 line-clamp-2" style={{ fontWeight: 600 }}>{course.title}</h3>
          <p className="text-xs text-gray-500 mb-1">{course.instructor}</p>
          <div className="flex items-center gap-1 mb-1">
            <span className="text-sm" style={{ fontWeight: 600 }}>{course.rating}</span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={12} className={s <= Math.round(course.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
              ))}
            </div>
            <span className="text-xs text-gray-400">({(course.reviews ?? 0).toLocaleString()})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm" style={{ fontWeight: 700 }}>{formatPrice(course.price)}</span>
            <span className="text-xs text-gray-400 line-through">{formatPrice(course.originalPrice)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
