import { useState } from "react";
import { Camera, Eye, EyeOff, Bell, Shield, Globe } from "lucide-react";

export function StudentProfile() {
  const [activeTab, setActiveTab] = useState<"info" | "security" | "notifications">("info");
  const [fullName, setFullName] = useState("Jonathan Doe");
  const [email] = useState("doe.jonathan@email.com");
  const [phone, setPhone] = useState("0912 345 678");
  const [bio, setBio] = useState("Đam mê công nghệ và luôn muốn học hỏi điều mới.");
  const [dob, setDob] = useState("1995-06-15");
  const [gender, setGender] = useState("male");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [notiEmail, setNotiEmail] = useState(true);
  const [notiPromo, setNotiPromo] = useState(true);
  const [notiCourse, setNotiCourse] = useState(true);
  const [notiNewsletter, setNotiNewsletter] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { key: "info" as const, label: "Thông tin cá nhân", icon: Globe },
    { key: "security" as const, label: "Bảo mật", icon: Shield },
    { key: "notifications" as const, label: "Thông báo", icon: Bell },
  ];

  return (
    <div>
      <h1 className="text-2xl mb-1" style={{ fontWeight: 700 }}>Hồ sơ & Cài đặt</h1>
      <p className="text-sm text-gray-500 mb-6">Quản lý thông tin cá nhân và cài đặt tài khoản</p>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-lg p-1 max-w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm transition ${
              activeTab === t.key ? "bg-white shadow-sm text-[#3dcbb1]" : "text-gray-500 hover:text-gray-700"
            }`}
            style={{ fontWeight: activeTab === t.key ? 600 : 400 }}
          >
            <t.icon size={16} />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {activeTab === "info" && (
        <div className="bg-white rounded-xl border p-6 max-w-2xl">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden">
                <img src="https://i.pravatar.cc/150?img=12" alt="" className="w-full h-full object-cover" />
              </div>
              <button className="absolute bottom-0 right-0 bg-[#3dcbb1] rounded-full w-7 h-7 flex items-center justify-center hover:bg-[#35b89f]">
                <Camera size={14} className="text-white" />
              </button>
            </div>
            <div>
              <p className="text-sm" style={{ fontWeight: 600 }}>{fullName}</p>
              <p className="text-xs text-gray-400">{email}</p>
              <p className="text-xs text-gray-400 mt-0.5">Thành viên từ tháng 01/2026</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Họ và tên</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1]" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Email</label>
              <input value={email} disabled className="w-full border rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-400 cursor-not-allowed" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Số điện thoại</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1]" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Ngày sinh</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1]" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 block mb-1.5">Giới tính</label>
              <div className="flex gap-4">
                {[{ v: "male", l: "Nam" }, { v: "female", l: "Nữ" }, { v: "other", l: "Khác" }].map((g) => (
                  <label key={g.v} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="radio" name="gender" value={g.v} checked={gender === g.v} onChange={() => setGender(g.v)} className="accent-[#3dcbb1]" />
                    {g.l}
                  </label>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 block mb-1.5">Giới thiệu bản thân</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1] resize-none" />
            </div>
          </div>

          <div className="flex justify-end mt-6 gap-3">
            {saved && <span className="text-sm text-green-500 self-center">Đã lưu thành công!</span>}
            <button onClick={handleSave} className="bg-[#3dcbb1] text-white px-8 py-2.5 rounded-lg text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
              Lưu thay đổi
            </button>
          </div>
        </div>
      )}

      {activeTab === "security" && (
        <div className="bg-white rounded-xl border p-6 max-w-2xl">
          <h3 className="text-sm mb-4" style={{ fontWeight: 600 }}>Đổi mật khẩu</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Mật khẩu hiện tại</label>
              <div className="relative">
                <input type={showOldPass ? "text" : "password"} placeholder="Nhập mật khẩu hiện tại" className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1]" />
                <button onClick={() => setShowOldPass(!showOldPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showOldPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Mật khẩu mới</label>
              <div className="relative">
                <input type={showNewPass ? "text" : "password"} placeholder="Nhập mật khẩu mới" className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1]" />
                <button onClick={() => setShowNewPass(!showNewPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1.5">Xác nhận mật khẩu mới</label>
              <input type="password" placeholder="Nhập lại mật khẩu mới" className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 focus:border-[#3dcbb1]" />
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button className="bg-[#3dcbb1] text-white px-8 py-2.5 rounded-lg text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
              Cập nhật mật khẩu
            </button>
          </div>

          <div className="border-t mt-8 pt-6">
            <h3 className="text-sm mb-3" style={{ fontWeight: 600 }}>Bảo mật tài khoản</h3>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm" style={{ fontWeight: 500 }}>Xác thực 2 bước (2FA)</p>
                <p className="text-xs text-gray-400 mt-0.5">Bảo vệ tài khoản bằng mã xác thực</p>
              </div>
              <button className="border border-[#3dcbb1] text-[#3dcbb1] px-4 py-2 rounded-lg text-sm hover:bg-[#3dcbb1]/5" style={{ fontWeight: 600 }}>
                Kích hoạt
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="bg-white rounded-xl border p-6 max-w-2xl">
          <h3 className="text-sm mb-4" style={{ fontWeight: 600 }}>Cài đặt thông báo</h3>
          <div className="space-y-4">
            {[
              { label: "Thông báo qua email", desc: "Nhận email khi có cập nhật khoá học", checked: notiEmail, onChange: setNotiEmail },
              { label: "Khuyến mãi & ưu đãi", desc: "Nhận thông tin giảm giá và khoá học mới", checked: notiPromo, onChange: setNotiPromo },
              { label: "Cập nhật khoá học", desc: "Thông báo khi giảng viên thêm bài học mới", checked: notiCourse, onChange: setNotiCourse },
              { label: "Bản tin hàng tuần", desc: "Nhận email tổng hợp hàng tuần", checked: notiNewsletter, onChange: setNotiNewsletter },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm" style={{ fontWeight: 500 }}>{item.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                </div>
                <button
                  onClick={() => item.onChange(!item.checked)}
                  className={`w-11 h-6 rounded-full transition relative ${item.checked ? "bg-[#3dcbb1]" : "bg-gray-300"}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${item.checked ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
