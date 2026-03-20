import { useState } from "react";
import {
  ArrowLeft, CheckCircle, XCircle, Clock, User, Briefcase, GraduationCap,
  Globe, Award, CreditCard, Calendar, ChevronRight, X, AlertTriangle, Users,
} from "lucide-react";
import type { InstructorApplication } from "./admin-data";

interface Props {
  instructors: InstructorApplication[];
  setInstructors: React.Dispatch<React.SetStateAction<InstructorApplication[]>>;
}

const eduMap: Record<string, string> = {
  college: "Cao đẳng",
  university: "Đại học",
  postgrad: "Cao học",
};

export function AdminInstructors({ instructors, setInstructors }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const selected = instructors.find((i) => i.id === selectedId);

  const handleApprove = (id: string) => {
    setInstructors((prev) => prev.map((i) => (i.id === id ? { ...i, status: "approved" as const } : i)));
    setSelectedId(null);
  };

  const handleReject = (id: string) => {
    setInstructors((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "rejected" as const, rejectReason } : i))
    );
    setRejectModal(null);
    setRejectReason("");
    setSelectedId(null);
  };

  const filtered = instructors.filter((i) => filter === "all" || i.status === filter);

  const statusBadge = (status: InstructorApplication["status"]) => {
    const map = {
      pending: { label: "Chờ duyệt", cls: "bg-yellow-100 text-yellow-700", icon: Clock },
      approved: { label: "Đã duyệt", cls: "bg-green-100 text-green-700", icon: CheckCircle },
      rejected: { label: "Từ chối", cls: "bg-red-100 text-red-700", icon: XCircle },
    };
    const s = map[status];
    return (
      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${s.cls}`} style={{ fontWeight: 500 }}>
        <s.icon size={12} /> {s.label}
      </span>
    );
  };

  // --- DETAIL VIEW ---
  if (selected) {
    return (
      <div>
        <button onClick={() => setSelectedId(null)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft size={16} /> Quay lại danh sách
        </button>

        <div className="max-w-3xl">
          {/* Header card */}
          <div className="bg-white rounded-xl border p-6 mb-6">
            <div className="flex items-start gap-5">
              <img src={selected.avatarUrl} alt="" className="w-20 h-20 rounded-full object-cover" />
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-xl" style={{ fontWeight: 700 }}>{selected.fullName}</h2>
                  {statusBadge(selected.status)}
                </div>
                <p className="text-sm text-gray-500 mb-1">{selected.expertise}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar size={12} /> Ngày gửi: {new Date(selected.submittedAt).toLocaleDateString("vi-VN")}
                </p>
              </div>
            </div>
          </div>

          {/* Info sections */}
          <div className="space-y-4">
            <InfoCard icon={User} title="Thông tin cá nhân">
              <InfoRow label="Họ và tên" value={selected.fullName} />
              <InfoRow label="Ngày sinh" value={new Date(selected.dob).toLocaleDateString("vi-VN")} />
              <InfoRow label="Giới thiệu" value={selected.shortBio} />
            </InfoCard>

            <InfoCard icon={Briefcase} title="Kinh nghiệm & Chuyên môn">
              <InfoRow label="Kinh nghiệm" value={selected.experience} />
              <InfoRow label="Chuyên môn" value={selected.expertise} />
            </InfoCard>

            <InfoCard icon={GraduationCap} title="Học vấn & Chứng chỉ">
              <InfoRow label="Trình độ" value={eduMap[selected.education] || selected.education} />
              {selected.certificates.length > 0 && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Chứng chỉ</p>
                  <ul className="space-y-1">
                    {selected.certificates.map((c, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Award size={14} className="text-[#3dcbb1] shrink-0" /> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </InfoCard>

            {selected.portfolioUrl && (
              <InfoCard icon={Globe} title="Portfolio / LinkedIn">
                <a href={selected.portfolioUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline break-all">
                  {selected.portfolioUrl}
                </a>
              </InfoCard>
            )}

            <InfoCard icon={CreditCard} title="Ảnh CCCD">
              <img src={selected.idPhotoUrl} alt="CCCD" className="w-64 h-40 object-cover rounded-lg border" />
            </InfoCard>
          </div>

          {/* Actions */}
          {selected.status === "pending" && (
            <div className="flex items-center gap-3 mt-8 p-5 bg-white rounded-xl border">
              <div className="flex-1">
                <p className="text-sm" style={{ fontWeight: 600 }}>Xét duyệt hồ sơ</p>
                <p className="text-xs text-gray-500">Xem xét kỹ thông tin trước khi đưa ra quyết định</p>
              </div>
              <button
                onClick={() => setRejectModal(selected.id)}
                className="flex items-center gap-2 px-5 py-2.5 border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50 transition"
                style={{ fontWeight: 600 }}
              >
                <XCircle size={16} /> Từ chối
              </button>
              <button
                onClick={() => handleApprove(selected.id)}
                className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition"
                style={{ fontWeight: 600 }}
              >
                <CheckCircle size={16} /> Duyệt giảng viên
              </button>
            </div>
          )}

          {selected.status === "rejected" && selected.rejectReason && (
            <div className="mt-8 p-5 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm text-red-700" style={{ fontWeight: 600 }}>Lý do từ chối:</p>
              <p className="text-sm text-red-600 mt-1">{selected.rejectReason}</p>
            </div>
          )}
        </div>

        {/* Reject modal */}
        {rejectModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setRejectModal(null)} />
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
              <button onClick={() => setRejectModal(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle size={20} className="text-red-600" />
                </div>
                <h3 className="text-base" style={{ fontWeight: 700 }}>Từ chối hồ sơ</h3>
              </div>
              <p className="text-sm text-gray-500 mb-4">Vui lòng nhập lý do từ chối để giảng viên có thể cải thiện hồ sơ.</p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-300 resize-none mb-4"
                placeholder="Nhập lý do từ chối..."
              />
              <div className="flex justify-end gap-3">
                <button onClick={() => setRejectModal(null)} className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Huỷ</button>
                <button
                  onClick={() => handleReject(rejectModal)}
                  disabled={!rejectReason.trim()}
                  className="px-5 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-40 transition"
                  style={{ fontWeight: 600 }}
                >
                  Xác nhận từ chối
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- LIST VIEW ---
  return (
    <div>
      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-6">
        {([
          { key: "all", label: "Tất cả" },
          { key: "pending", label: "Chờ duyệt" },
          { key: "approved", label: "Đã duyệt" },
          { key: "rejected", label: "Từ chối" },
        ] as const).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm transition ${
              filter === f.key ? "bg-[#1a1a2e] text-white" : "bg-white border text-gray-500 hover:bg-gray-50"
            }`}
            style={{ fontWeight: filter === f.key ? 600 : 400 }}
          >
            {f.label}
            {f.key === "pending" && pendingCount(instructors) > 0 && (
              <span className="ml-1.5 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pendingCount(instructors)}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Users size={40} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">Không có hồ sơ nào</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ins) => (
            <button
              key={ins.id}
              onClick={() => setSelectedId(ins.id)}
              className="w-full flex items-center gap-4 bg-white border rounded-xl p-4 hover:shadow-sm transition text-left"
            >
              <img src={ins.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm truncate" style={{ fontWeight: 600 }}>{ins.fullName}</p>
                  {statusBadge(ins.status)}
                </div>
                <p className="text-xs text-gray-500 truncate">{ins.expertise}</p>
                <p className="text-xs text-gray-400">{new Date(ins.submittedAt).toLocaleDateString("vi-VN")}</p>
              </div>
              <ChevronRight size={18} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function pendingCount(list: InstructorApplication[]) {
  return list.filter((i) => i.status === "pending").length;
}

function InfoCard({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon size={18} className="text-[#3dcbb1]" />
        <h3 className="text-sm" style={{ fontWeight: 600 }}>{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm text-gray-700">{value}</p>
    </div>
  );
}