import { useState } from "react";
import { User, BookOpen, BarChart3, LogOut, Wallet } from "lucide-react";
import { Link } from "react-router";
import { InstructorProfilePage } from "./instructor-profile";
import { InstructorCoursesPage } from "./instructor-courses";
import { InstructorWallet } from "./instructor-wallet";
import defaultAvatar from "../../../assets/default_avatar.jfif";
import { useAuth } from "../../../contexts/AuthContext";
import { getImageUrl } from "../../../utils/url";

type Tab = "profile" | "courses" | "wallet";

function getDisplayName(fullName?: string, displayName?: string, email?: string): string {
  if (fullName?.trim()) {
    return fullName.trim();
  }

  if (displayName?.trim()) {
    return displayName.trim();
  }

  if (email) {
    const [localPart] = email.split("@");
    return localPart || "Giang vien";
  }

  return "Giang vien";
}

export function InstructorDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("courses");
  const displayName = getDisplayName(user?.fullName, user?.displayName, user?.email);
  const displayAvatar = getImageUrl(user?.avatarUrl) || defaultAvatar;

  const navItems: { key: Tab; label: string; icon: typeof User }[] = [
    { key: "profile", label: "Hồ sơ giảng viên", icon: User },
    { key: "courses", label: "Khoá học", icon: BookOpen },
    { key: "wallet", label: "Ví & Thu nhập", icon: Wallet },
  ];

  return (
    <div className="min-h-[calc(100vh-60px)] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r shrink-0 hidden md:flex flex-col">
        <div className="p-5 border-b">
          <div className="flex items-center gap-3">
            <img src={displayAvatar} alt="avatar" className="w-12 h-12 rounded-full object-cover shrink-0" />
            <div className="min-w-0">
              <p className="text-sm truncate" style={{ fontWeight: 600 }}>{displayName}</p>
              <p className="text-xs text-gray-400">Giảng viên</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition ${tab === item.key ? "bg-[#3dcbb1]/10 text-[#3dcbb1]" : "text-gray-600 hover:bg-gray-50"
                }`}
              style={{ fontWeight: tab === item.key ? 600 : 400 }}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t">
          <Link to="/" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-50">
            <LogOut size={18} /> Quay lại trang chính
          </Link>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-40 flex">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs ${tab === item.key ? "text-[#3dcbb1]" : "text-gray-400"
              }`}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <main className="flex-1 p-6 md:p-8 bg-gray-50 overflow-auto pb-20 md:pb-8">
        {tab === "profile" && <InstructorProfilePage />}
        {tab === "courses" && <InstructorCoursesPage />}
        {tab === "wallet" && <InstructorWallet />}
      </main>
    </div>
  );
}