import { useState } from "react";
import { Users, BookOpen, Shield, LogOut, ChevronRight, Lock, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router";
import { AdminInstructors } from "./admin-instructors";
import { AdminCourses } from "./admin-courses";
import { mockInstructorApplications, mockPendingCourses } from "./admin-data";
import type { InstructorApplication } from "./admin-data";
import type { Course } from "../instructor/instructor-types";

type Tab = "instructors" | "courses";

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === "admin@mycourse.io" && password === "admin123") {
      onLogin();
    } else {
      setError("Email hoặc mật khẩu không đúng");
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#3dcbb1] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={32} className="text-white" />
          </div>
          <h1 className="text-2xl text-white mb-1" style={{ fontWeight: 700 }}>Admin Panel</h1>
          <p className="text-white/50 text-sm">MyCourse.io — Đăng nhập quản trị viên</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-2xl space-y-5">
          <div>
            <label className="text-sm text-gray-600 mb-1.5 block" style={{ fontWeight: 500 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
              placeholder="admin@mycourse.io"
              className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1.5 block" style={{ fontWeight: 500 }}>Mật khẩu</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="••••••••"
                className="w-full border rounded-lg px-4 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

          <button
            type="submit"
            className="w-full bg-[#3dcbb1] text-white rounded-lg py-2.5 text-sm hover:bg-[#35b89f] transition"
            style={{ fontWeight: 600 }}
          >
            Đăng nhập
          </button>

          <p className="text-xs text-gray-400 text-center">
            Demo: admin@mycourse.io / admin123
          </p>
        </form>

        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-white/40 hover:text-white/70 transition">← Về trang chính</Link>
        </div>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [tab, setTab] = useState<Tab>("instructors");
  const [instructors, setInstructors] = useState<InstructorApplication[]>(mockInstructorApplications);
  const [courses, setCourses] = useState<Course[]>(mockPendingCourses);

  const pendingInstructors = instructors.filter((i) => i.status === "pending").length;
  const pendingCourses = courses.filter((c) => c.status === "pending").length;

  const navItems: { key: Tab; label: string; icon: typeof Users; badge: number }[] = [
    { key: "instructors", label: "Giảng viên", icon: Users, badge: pendingInstructors },
    { key: "courses", label: "Khoá học", icon: BookOpen, badge: pendingCourses },
  ];

  if (!adminLoggedIn) {
    return <AdminLogin onLogin={() => setAdminLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1a1a2e] text-white shrink-0 hidden md:flex flex-col">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#3dcbb1] rounded-lg flex items-center justify-center">
              <Shield size={20} />
            </div>
            <div>
              <p className="text-sm" style={{ fontWeight: 700 }}>Admin Panel</p>
              <p className="text-xs text-white/50">MyCourse.io</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 mt-2">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition ${
                tab === item.key ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white/80"
              }`}
              style={{ fontWeight: tab === item.key ? 600 : 400 }}
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} />
                {item.label}
              </div>
              {item.badge > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 text-sm text-white/50 hover:text-white/80 rounded-lg hover:bg-white/5">
            <LogOut size={18} /> Về trang chính
          </Link>
          <button onClick={() => setAdminLoggedIn(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-red-400/80 hover:text-red-400 rounded-lg hover:bg-white/5 w-full">
            <Lock size={18} /> Đăng xuất Admin
          </button>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#1a1a2e] z-50 flex items-center px-4 h-14">
        <Shield size={20} className="text-[#3dcbb1] mr-2" />
        <span className="text-white text-sm" style={{ fontWeight: 700 }}>Admin Panel</span>
        <div className="flex-1" />
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`relative px-3 py-2 text-xs ${tab === item.key ? "text-[#3dcbb1]" : "text-white/50"}`}
          >
            <item.icon size={18} />
            {item.badge > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{item.badge}</span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <main className="flex-1 overflow-auto md:p-0 pt-14 md:pt-0">
        {/* Top stats bar */}
        <div className="bg-white border-b px-6 md:px-8 py-4 flex items-center gap-6">
          <h1 className="text-xl" style={{ fontWeight: 700 }}>
            {tab === "instructors" ? "Quản lý giảng viên" : "Quản lý khoá học"}
          </h1>
          <div className="flex-1" />
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 text-yellow-600 bg-yellow-50 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 bg-yellow-500 rounded-full" />
              Chờ duyệt: {tab === "instructors" ? pendingInstructors : pendingCourses}
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          {tab === "instructors" && (
            <AdminInstructors instructors={instructors} setInstructors={setInstructors} />
          )}
          {tab === "courses" && (
            <AdminCourses courses={courses} setCourses={setCourses} />
          )}
        </div>
      </main>
    </div>
  );
}