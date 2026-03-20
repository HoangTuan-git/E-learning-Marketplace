import { useState } from "react";
import { Award, Download, Share2, ExternalLink, Search, Calendar } from "lucide-react";

interface Certificate {
  id: string;
  courseName: string;
  instructor: string;
  completedDate: string;
  certNumber: string;
  image: string;
  hours: number;
}

const mockCertificates: Certificate[] = [
  {
    id: "c1", courseName: "Node.js Backend Development", instructor: "Trần Văn Hải",
    completedDate: "15/02/2026", certNumber: "CERT-2026-NJ001",
    image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=250&fit=crop",
    hours: 10,
  },
];

const inProgressCourses = [
  { id: "ip1", courseName: "React & TypeScript Mastery 2026", progress: 65, totalLessons: 48, completedLessons: 31 },
  { id: "ip2", courseName: "UI/UX Design với Figma", progress: 30, totalLessons: 28, completedLessons: 8 },
  { id: "ip3", courseName: "Docker & Kubernetes thực chiến", progress: 45, totalLessons: 32, completedLessons: 14 },
];

export function StudentCertificates() {
  const [searchQuery, setSearchQuery] = useState("");
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);

  const filtered = mockCertificates.filter(c =>
    c.courseName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-2xl mb-1" style={{ fontWeight: 700 }}>Chứng chỉ của tôi</h1>
      <p className="text-sm text-gray-500 mb-6">Xem và tải chứng chỉ hoàn thành khoá học</p>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border p-4">
          <div className="w-8 h-8 bg-yellow-50 rounded-lg flex items-center justify-center mb-2">
            <Award size={16} className="text-yellow-500" />
          </div>
          <p className="text-xs text-gray-500">Chứng chỉ đạt được</p>
          <p className="text-2xl text-yellow-600" style={{ fontWeight: 700 }}>{mockCertificates.length}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center mb-2">
            <Calendar size={16} className="text-blue-500" />
          </div>
          <p className="text-xs text-gray-500">Tổng giờ học</p>
          <p className="text-2xl text-blue-600" style={{ fontWeight: 700 }}>{mockCertificates.reduce((s, c) => s + c.hours, 0)}h</p>
        </div>
        <div className="bg-white rounded-xl border p-4 col-span-2 lg:col-span-1">
          <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center mb-2">
            <Award size={16} className="text-purple-500" />
          </div>
          <p className="text-xs text-gray-500">Đang hoàn thành</p>
          <p className="text-2xl text-purple-600" style={{ fontWeight: 700 }}>{inProgressCourses.length}</p>
        </div>
      </div>

      {/* Earned Certificates */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm" style={{ fontWeight: 600 }}>Chứng chỉ đã đạt ({filtered.length})</h2>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm chứng chỉ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30 w-48"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border">
            <Award size={48} className="mx-auto mb-3 text-gray-200" />
            <p className="text-sm text-gray-400">Chưa có chứng chỉ nào</p>
            <p className="text-xs text-gray-300 mt-1">Hoàn thành khoá học để nhận chứng chỉ</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((cert) => (
              <div key={cert.id} className="bg-white rounded-xl border overflow-hidden hover:shadow-lg transition group">
                {/* Certificate preview */}
                <div
                  className="relative cursor-pointer"
                  onClick={() => setPreviewCert(cert)}
                >
                  <div className="bg-gradient-to-br from-[#3dcbb1]/5 via-yellow-50 to-[#3dcbb1]/10 p-6 border-b">
                    <div className="border-2 border-[#3dcbb1]/30 rounded-lg p-4 text-center bg-white/80">
                      <Award size={32} className="mx-auto text-yellow-500 mb-2" />
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Chứng nhận hoàn thành</p>
                      <p className="text-sm mt-1" style={{ fontWeight: 700 }}>{cert.courseName}</p>
                      <p className="text-xs text-gray-500 mt-1">Cấp cho: Jonathan Doe</p>
                      <p className="text-[10px] text-gray-400 mt-2">Ngày: {cert.completedDate} • Mã: {cert.certNumber}</p>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition flex items-center justify-center">
                    <span className="bg-white px-3 py-1.5 rounded-lg text-xs shadow opacity-0 group-hover:opacity-100 transition" style={{ fontWeight: 600 }}>
                      Xem chi tiết
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <p className="text-sm" style={{ fontWeight: 600 }}>{cert.courseName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Giảng viên: {cert.instructor}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{cert.hours} giờ học • {cert.completedDate}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button className="flex-1 flex items-center justify-center gap-1.5 bg-[#3dcbb1] text-white py-2 rounded-lg text-xs hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
                      <Download size={14} /> Tải PDF
                    </button>
                    <button className="flex items-center justify-center gap-1.5 border px-3 py-2 rounded-lg text-xs text-gray-600 hover:bg-gray-50">
                      <Share2 size={14} />
                    </button>
                    <button className="flex items-center justify-center gap-1.5 border px-3 py-2 rounded-lg text-xs text-gray-600 hover:bg-gray-50">
                      <ExternalLink size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* In Progress */}
      <div>
        <h2 className="text-sm mb-4" style={{ fontWeight: 600 }}>Sắp hoàn thành ({inProgressCourses.length})</h2>
        <div className="space-y-3">
          {inProgressCourses.map((course) => (
            <div key={course.id} className="bg-white rounded-xl border p-4 flex items-center gap-4">
              <div className="relative w-12 h-12 shrink-0">
                <svg className="w-12 h-12 -rotate-90">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="#e5e7eb" strokeWidth="4" />
                  <circle cx="24" cy="24" r="20" fill="none" stroke="#3dcbb1" strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 20}`}
                    strokeDashoffset={`${2 * Math.PI * 20 * (1 - course.progress / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[10px]" style={{ fontWeight: 700 }}>
                  {course.progress}%
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate" style={{ fontWeight: 500 }}>{course.courseName}</p>
                <p className="text-xs text-gray-400 mt-0.5">{course.completedLessons}/{course.totalLessons} bài học</p>
              </div>
              <span className="text-xs text-[#3dcbb1]" style={{ fontWeight: 600 }}>Tiếp tục học</span>
            </div>
          ))}
        </div>
      </div>

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setPreviewCert(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-8 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="border-2 border-[#3dcbb1]/30 rounded-xl p-8 bg-gradient-to-br from-[#3dcbb1]/5 to-yellow-50">
              <Award size={48} className="mx-auto text-yellow-500 mb-3" />
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Chứng nhận hoàn thành khoá học</p>
              <p className="text-xl mb-1" style={{ fontWeight: 700 }}>{previewCert.courseName}</p>
              <p className="text-sm text-gray-500 mb-4">Được cấp cho</p>
              <p className="text-lg text-[#3dcbb1] mb-4" style={{ fontWeight: 700 }}>Jonathan Doe</p>
              <p className="text-xs text-gray-400">Đã hoàn thành {previewCert.hours} giờ học</p>
              <p className="text-xs text-gray-400 mt-1">Giảng viên: {previewCert.instructor}</p>
              <div className="flex items-center justify-center gap-4 mt-4 text-[11px] text-gray-400">
                <span>Ngày: {previewCert.completedDate}</span>
                <span>Mã: {previewCert.certNumber}</span>
              </div>
            </div>
            <div className="flex gap-3 mt-6 justify-center">
              <button className="flex items-center gap-2 bg-[#3dcbb1] text-white px-6 py-2.5 rounded-lg text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
                <Download size={16} /> Tải chứng chỉ PDF
              </button>
              <button onClick={() => setPreviewCert(null)} className="border px-6 py-2.5 rounded-lg text-sm text-gray-500 hover:bg-gray-50">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
