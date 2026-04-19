import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Trash2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { formatPrice, parsePrice } from "../../utils/price";
import { getImageUrl } from "../../utils/url";
import { useLayoutContext } from "./layout";
import { orderService } from "../../services/orderService";
import type { CartItem } from "../../types";

export function CartPage() {
  const navigate = useNavigate();
  const { isLoggedIn, openLoginModal, setCartCount } = useLayoutContext();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = cartItems.reduce((sum, c) => sum + parsePrice(c.priceSnapshot), 0);

  useEffect(() => {
    const loadCart = async () => {
      if (!isLoggedIn) {
        setCartItems([]);
        setCartCount(0);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const cart = await orderService.getCart();
        setCartItems(cart.items || []);
        setCartCount(cart.items?.length || 0);
      } catch {
        setError("Không thể tải giỏ hàng từ backend.");
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [isLoggedIn, setCartCount]);

  const removeItem = async (courseId: string) => {
    try {
      await orderService.removeFromCart(courseId);
      setCartItems((prev) => prev.filter((item) => item.courseId !== courseId));
      toast.success("Đã xóa khỏi giỏ hàng.");
    } catch {
      toast.error("Không thể xóa khỏi giỏ hàng.");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl mb-6" style={{ fontWeight: 700 }}>Giỏ hàng</h1>
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingCart size={28} className="text-gray-400" />
          </div>
          <p className="text-gray-500 mb-2">Bạn cần đăng nhập để sử dụng giỏ hàng</p>
          <p className="text-sm text-gray-400 mb-6">Đăng nhập để lưu khoá học yêu thích và thanh toán</p>
          <button onClick={openLoginModal} className="bg-[#3dcbb1] text-white px-6 py-2.5 rounded-lg text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
            Đăng nhập
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl mb-6" style={{ fontWeight: 700 }}>Giỏ hàng</h1>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Đang tải giỏ hàng...</div>
      ) : cartItems.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">Giỏ hàng của bạn đang trống.</p>
          <button onClick={() => navigate("/")} className="bg-[#3dcbb1] text-white px-6 py-2 rounded-lg text-sm">Tiếp tục mua sắm</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {error && <p className="text-sm text-amber-600">{error}</p>}
            <p className="text-sm text-gray-500">{cartItems.length} khoá học trong giỏ hàng</p>
            {cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 border rounded-lg p-4">
                <div className="w-32 h-20 rounded bg-gray-100 overflow-hidden flex items-center justify-center">
                  {item.thumbnailUrl ? (
                    <img
                      src={getImageUrl(item.thumbnailUrl)}
                      alt={item.titleSnapshot}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-400 text-xs">Ảnh khóa học</span>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm mb-1" style={{ fontWeight: 600 }}>{item.titleSnapshot}</h3>
                  <p className="text-xs text-gray-400">{item.courseId}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm" style={{ fontWeight: 700 }}>{formatPrice(item.priceSnapshot)}</p>
                  <button onClick={() => removeItem(item.courseId)} className="text-red-400 mt-2 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-xl p-6 sticky top-20">
              <h3 className="text-sm mb-4" style={{ fontWeight: 700 }}>Tổng cộng</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Giá gốc</span>
                  <span className="text-gray-400">{formatPrice(total)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between" style={{ fontWeight: 700 }}>
                  <span>Tổng</span>
                  <span className="text-lg">{formatPrice(total)}</span>
                </div>
              </div>
              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-[#3dcbb1] text-white rounded-lg py-3 mt-4 text-sm hover:bg-[#35b89f]"
                style={{ fontWeight: 600 }}
              >
                Thanh toán
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}