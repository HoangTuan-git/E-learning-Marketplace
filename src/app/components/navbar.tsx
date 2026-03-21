import { Link, useNavigate } from "react-router";
import { ShoppingCart, Search, Bell, ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";
import defaultAvatar from "../../assets/default_avatar.jfif";
import type { User } from "../../types";

interface NavbarProps {
  onLoginClick?: () => void;
  onSignupClick?: () => void;
  isLoggedIn?: boolean;
  user?: User | null;
  onLogout?: () => void | Promise<void>;
  cartCount?: number;
  unreadCount?: number;
}

function getDisplayName(user?: User | null): string {
  if (user?.fullName?.trim()) {
    return user.fullName.trim();
  }

  if (user?.displayName?.trim()) {
    return user.displayName.trim();
  }

  if (user?.email) {
    const [localPart] = user.email.split("@");
    return localPart || "Nguoi dung";
  }

  return "Nguoi dung";
}

export function Navbar({ onLoginClick, onSignupClick, isLoggedIn = false, user, onLogout, cartCount = 0, unreadCount = 0 }: NavbarProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName = getDisplayName(user);
  const displayEmail = user?.email || "";
  const avatarUrl = user?.avatarUrl;
  const hasInstructorRole = (user?.roles ?? []).some((role) => String(role).toUpperCase() === "INSTRUCTOR");

  const handleLogout = async () => {
    if (!onLogout) {
      return;
    }
    setLoggingOut(true);
    try {
      await onLogout();
      setShowMenu(false);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#b8d971]">
      <div className="max-w-[1680px] mx-auto px-6 lg:px-10 h-[72px] flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="bg-[#3dcbb1] rounded-full w-[36px] h-[36px] flex items-center justify-center">
            <span className="text-white text-xl" style={{ fontWeight: 900 }}>m</span>
          </div>
          <span className="text-lg hidden sm:block" style={{ fontWeight: 800 }}>MyCourse.io</span>
        </Link>

        <div className="hidden md:flex items-center gap-1 cursor-pointer text-[15px]">
          <span>Danh mục</span>
          <ChevronDown size={16} />
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-[760px] min-w-[280px] mx-2 lg:mx-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm kiếm khoá học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md px-4 py-2 pr-10 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] bg-[#e5f3c3]"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2">
              <Search size={18} className="text-gray-500" />
            </button>
          </div>
        </form>

        <div className="hidden md:flex items-center gap-4 ml-auto">
          <Link to="/become-instructor" className="text-[15px] hover:text-[#3dcbb1] whitespace-nowrap">
            Trở thành giảng viên
          </Link>

          <Link to="/cart" className="relative">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <>
              <button className="relative">
                <Bell size={22} />
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="w-9 h-9 rounded-full overflow-hidden bg-[#3dcbb1] text-white flex items-center justify-center"
                  style={{ borderRadius: "9999px", overflow: "hidden" }}
                >
                  <img
                    src={avatarUrl || defaultAvatar}
                    alt="avatar"
                    className="w-full h-full object-cover rounded-full"
                    style={{ borderRadius: "9999px", display: "block" }}
                  />
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-12 bg-white shadow-lg rounded-lg w-56 py-2 z-50">
                    <div className="px-4 py-2 border-b">
                      <p className="text-sm" style={{ fontWeight: 700 }}>{displayName}</p>
                      <p className="text-xs text-gray-500">{displayEmail}</p>
                    </div>
                    <Link to="/student" className="block px-4 py-2 hover:bg-gray-50 text-sm" onClick={() => setShowMenu(false)}>Khu vực học viên</Link>
                    <Link to="/my-courses" className="block px-4 py-2 hover:bg-gray-50 text-sm" onClick={() => setShowMenu(false)}>Khoá học của tôi</Link>
                    {hasInstructorRole && (
                      <Link to="/instructor" className="block px-4 py-2 hover:bg-gray-50 text-sm" onClick={() => setShowMenu(false)}>Trang giảng viên</Link>
                    )}
                    <div className="border-t mt-1 pt-1">
                      <button className="block w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-red-500 disabled:opacity-60" disabled={loggingOut} onClick={handleLogout}>
                        {loggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={onLoginClick} className="px-4 py-1.5 border border-gray-300 rounded-full text-sm hover:bg-gray-50">
                Đăng nhập
              </button>
              <button onClick={onSignupClick} className="px-4 py-1.5 bg-[#3dcbb1] text-white rounded-full text-sm hover:bg-[#35b89f]">
                Đăng ký
              </button>
            </div>
          )}
        </div>

        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t px-4 py-4 space-y-3">
          <Link to="/become-instructor" className="block text-sm">Trở thành giảng viên</Link>
          <Link to="/cart" className="block text-sm">Giỏ hàng {cartCount > 0 && `(${cartCount})`}</Link>
          {!isLoggedIn && (
            <div className="flex gap-2">
              <button onClick={onLoginClick} className="px-4 py-1.5 border rounded text-sm">Đăng nhập</button>
              <button onClick={onSignupClick} className="px-4 py-1.5 bg-[#3dcbb1] text-white rounded text-sm">Đăng ký</button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}