import { useState } from "react";
import { Save, Camera } from "lucide-react";
import type { InstructorProfile as ProfileType } from "./instructor-types";

export function InstructorProfilePage() {
  const [profile, setProfile] = useState<ProfileType>({
    fullName: "Jonathan Doe",
    dob: "1990-05-15",
    shortBio: "Chuyên gia lập trình web với hơn 8 năm kinh nghiệm trong ngành công nghệ.",
    experience: "8 năm kinh nghiệm làm việc tại các công ty công nghệ hàng đầu.",
    expertise: "React, TypeScript, Node.js, UI/UX Design",
    education: "university",
    portfolioUrl: "https://linkedin.com/in/jonathandoe",
    certificates: "AWS Certified Developer\nGoogle Cloud Professional",
    avatarUrl: "https://i.pravatar.cc/150?img=12",
  });
  const [saved, setSaved] = useState(false);

  const update = (key: keyof ProfileType, val: string) => {
    setProfile((p) => ({ ...p, [key]: val }));
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputCls = "w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]";

  return (
    <div>
      <h1 className="text-2xl mb-6" style={{ fontWeight: 700 }}>Hồ sơ giảng viên</h1>

      <div className="bg-white rounded-xl border p-6 max-w-3xl">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <img src={profile.avatarUrl} alt="avatar" className="w-20 h-20 rounded-full object-cover" />
            <button className="absolute bottom-0 right-0 w-7 h-7 bg-[#3dcbb1] rounded-full flex items-center justify-center text-white">
              <Camera size={14} />
            </button>
          </div>
          <div>
            <p style={{ fontWeight: 600 }}>{profile.fullName}</p>
            <p className="text-sm text-gray-500">Giảng viên</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Họ và tên</label>
            <input value={profile.fullName} onChange={(e) => update("fullName", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Ngày sinh</label>
            <input type="date" value={profile.dob} onChange={(e) => update("dob", e.target.value)} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-500 block mb-1">Giới thiệu ngắn</label>
            <textarea value={profile.shortBio} onChange={(e) => update("shortBio", e.target.value)} rows={2} className={`${inputCls} resize-none`} />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-500 block mb-1">Kinh nghiệm</label>
            <textarea value={profile.experience} onChange={(e) => update("experience", e.target.value)} rows={2} className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Chuyên môn</label>
            <input value={profile.expertise} onChange={(e) => update("expertise", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Trình độ học vấn</label>
            <select value={profile.education} onChange={(e) => update("education", e.target.value)} className={inputCls}>
              <option value="college">Cao đẳng</option>
              <option value="university">Đại học</option>
              <option value="postgrad">Cao học</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-500 block mb-1">Portfolio / LinkedIn</label>
            <input value={profile.portfolioUrl} onChange={(e) => update("portfolioUrl", e.target.value)} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-500 block mb-1">Chứng chỉ (mỗi dòng 1 chứng chỉ)</label>
            <textarea value={profile.certificates} onChange={(e) => update("certificates", e.target.value)} rows={3} className={`${inputCls} resize-none`} />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button onClick={handleSave} className="flex items-center gap-2 bg-[#3dcbb1] text-white px-6 py-2.5 rounded-lg text-sm hover:bg-[#35b89f] transition" style={{ fontWeight: 600 }}>
            <Save size={16} /> Lưu thay đổi
          </button>
          {saved && <span className="text-sm text-green-600">Đã lưu thành công!</span>}
        </div>
      </div>
    </div>
  );
}
