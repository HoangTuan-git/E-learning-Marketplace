import { useState } from "react";
import { useNavigate } from "react-router";
import { Award, Users, TrendingUp, BookOpen, CheckCircle, X } from "lucide-react";

export function BecomeInstructorPage() {
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const benefits = [
    { icon: TrendingUp, title: "Thu nhập hấp dẫn", desc: "Kiếm thu nhập thụ động từ khoá học của bạn. Chia sẻ doanh thu lên đến 70%." },
    { icon: Users, title: "Tiếp cận hàng triệu học viên", desc: "Nền tảng của chúng tôi có hơn 1 triệu học viên đang hoạt động." },
    { icon: BookOpen, title: "Công cụ giảng dạy hiện đại", desc: "Hệ thống quản lý khoá học, video, quiz và chứng chỉ tự động." },
    { icon: Award, title: "Xây dựng thương hiệu cá nhân", desc: "Tạo dựng uy tín và thương hiệu trong lĩnh vực chuyên môn của bạn." },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#3dcbb1] to-[#2ea891] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl mb-4" style={{ fontWeight: 700 }}>Trở thành giảng viên</h1>
          <p className="text-white/80 max-w-xl mx-auto mb-6">Chia sẻ kiến thức, truyền cảm hứng và kiếm thu nhập từ chuyên môn của bạn.</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-white px-8 py-3 rounded-lg hover:bg-gray-100 transition border border-white/60"
            style={{ fontWeight: 700, color: "#1f8f7d" }}
          >
            Tôi muốn trở thành giảng viên
          </button>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-2xl text-center mb-10" style={{ fontWeight: 700 }}>Quyền lợi của giảng viên</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {benefits.map((b, i) => (
            <div key={i} className="flex gap-4 p-6 rounded-xl border hover:shadow-md transition">
              <div className="w-12 h-12 bg-[#3dcbb1]/10 rounded-lg flex items-center justify-center shrink-0">
                <b.icon size={24} className="text-[#3dcbb1]" />
              </div>
              <div>
                <h3 className="text-base mb-1" style={{ fontWeight: 600 }}>{b.title}</h3>
                <p className="text-sm text-gray-500">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <button onClick={() => setShowForm(true)} className="bg-[#3dcbb1] text-white px-8 py-3 rounded-lg hover:bg-[#35b89f] transition" style={{ fontWeight: 600 }}>
            Tôi muốn trở thành giảng viên
          </button>
        </div>
      </section>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto p-8">
            <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <h2 className="text-xl mb-6" style={{ fontWeight: 700 }}>Đăng ký trở thành giảng viên</h2>
            <InstructorForm onSubmit={() => { setShowForm(false); navigate("/instructor"); }} />
          </div>
        </div>
      )}
    </div>
  );
}

function InstructorForm({ onSubmit }: { onSubmit: () => void }) {
  const [form, setForm] = useState({
    fullName: "",
    dob: "",
    shortBio: "",
    experience: "",
    expertise: "",
    education: "university",
    portfolioUrl: "",
    certificates: "",
    idPhoto: "",
  });

  const update = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div>
        <label className="text-xs text-gray-500 block mb-1">Họ và tên *</label>
        <input required value={form.fullName} onChange={(e) => update("fullName", e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]" />
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Ngày sinh *</label>
        <input type="date" required value={form.dob} onChange={(e) => update("dob", e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]" />
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Giới thiệu ngắn *</label>
        <textarea required value={form.shortBio} onChange={(e) => update("shortBio", e.target.value)} rows={2} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] resize-none" />
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Kinh nghiệm *</label>
        <textarea required value={form.experience} onChange={(e) => update("experience", e.target.value)} rows={2} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] resize-none" placeholder="Mô tả kinh nghiệm làm việc của bạn..." />
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Chuyên môn *</label>
        <input required value={form.expertise} onChange={(e) => update("expertise", e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]" placeholder="VD: Lập trình web, Thiết kế đồ họa..." />
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Trình độ học vấn *</label>
        <select value={form.education} onChange={(e) => update("education", e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]">
          <option value="college">Cao đẳng</option>
          <option value="university">Đại học</option>
          <option value="postgrad">Cao học</option>
        </select>
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Đường dẫn Portfolio hoặc LinkedIn</label>
        <input value={form.portfolioUrl} onChange={(e) => update("portfolioUrl", e.target.value)} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]" placeholder="https://..." />
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Đường dẫn ảnh/file chứng chỉ (mỗi dòng 1 link)</label>
        <textarea value={form.certificates} onChange={(e) => update("certificates", e.target.value)} rows={2} className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] resize-none" placeholder="Dán đường dẫn ảnh chứng chỉ..." />
      </div>
      <div>
        <label className="text-xs text-gray-500 block mb-1">Ảnh thẻ CCCD *</label>
        <div className="border-2 border-dashed rounded-lg p-4 text-center">
          <input type="file" accept="image/*" className="text-sm" />
          <p className="text-xs text-gray-400 mt-1">Tải lên ảnh CCCD mặt trước</p>
        </div>
      </div>
      <button type="submit" className="w-full bg-[#3dcbb1] text-white rounded-lg py-3 text-sm hover:bg-[#35b89f] transition" style={{ fontWeight: 600 }}>
        Gửi đăng ký
      </button>
    </form>
  );
}