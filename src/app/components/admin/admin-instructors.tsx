import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CheckCircle, Clock3, Loader2, UserX } from "lucide-react";
import { Modal, message } from "antd";
import { adminService } from "../../../services/adminService";
import type { InstructorApplication } from "../../../types";

type AppStatus = "PENDING" | "APPROVED" | "REJECTED";

export function AdminInstructors() {
  const [status, setStatus] = useState<AppStatus | "ALL">("PENDING");
  const [applications, setApplications] = useState<InstructorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingUserId, setActingUserId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<InstructorApplication | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminService.getApplications({
        status: status === "ALL" ? undefined : status,
        page: 1,
        limit: 100,
      });
      setApplications(res.items || []);
    } catch {
      setError("Không thể tải danh sách đơn đăng ký giảng viên.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadApplications();
  }, [status]);

  const counts = useMemo(() => {
    const base = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
    applications.forEach((item) => {
      base[item.status] += 1;
    });
    return base;
  }, [applications]);

  const handleApprove = async (userId: string) => {
    Modal.confirm({
      title: "Duyệt giảng viên",
      content: "Bạn muốn duyệt ứng viên này?",
      okText: "Có",
      cancelText: "Không",
      onOk: async () => {
        try {
          setActingUserId(userId);
          await adminService.approveInstructor(userId);
          message.success("Đã duyệt giảng viên thành công!");
          setSelectedDetail(null);
          await loadApplications();
        } catch (err: any) {
          message.error(err.response?.data?.message || "Duyệt thất bại");
        } finally {
          setActingUserId(null);
        }
      },
    });
  };

  const handleReject = async (userId: string) => {
    Modal.confirm({
      title: "Từ chối đơn đăng ký",
      content: "Bạn muốn từ chối ứng viên này?",
      okText: "Có",
      cancelText: "Không",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          setActingUserId(userId);
          await adminService.rejectInstructor(userId);
          message.success("Đã từ chối đơn đăng ký!");
          setSelectedDetail(null);
          await loadApplications();
        } catch (err: any) {
          message.error(err.response?.data?.message || "Từ chối thất bại");
        } finally {
          setActingUserId(null);
        }
      },
    });
  };

  const handleOpenDetail = async (userId: string) => {
    try {
      setDetailLoading(true);
      setDetailError("");
      const detail = await adminService.getApplicationDetail(userId);
      setSelectedDetail(detail);
    } catch {
      setDetailError("Không thể tải chi tiết đơn đăng ký.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {([
          { key: "ALL", label: "Tất cả" },
          { key: "PENDING", label: "Chờ duyệt" },
          { key: "APPROVED", label: "Đã duyệt" },
          { key: "REJECTED", label: "Từ chối" },
        ] as const).map((item) => (
          <button
            key={item.key}
            onClick={() => setStatus(item.key)}
            className={`rounded-full px-4 py-2 font-semibold transition ${status === item.key ? "bg-[#1a1a2e] text-white text-base" : "border bg-white text-gray-600 hover:bg-gray-50 text-sm"
              }`}
            style={{
              fontWeight: status === item.key ? 700 : 400,
              color: status === item.key ? "#FFFFFF" : undefined
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Chờ duyệt" value={counts.PENDING} icon={<Clock3 size={15} className="text-yellow-600" />} />
        <StatCard label="Đã duyệt" value={counts.APPROVED} icon={<CheckCircle size={15} className="text-green-600" />} />
        <StatCard label="Từ chối" value={counts.REJECTED} icon={<UserX size={15} className="text-red-600" />} />
      </div>

      {detailLoading ? (
        <div className="mb-5 rounded-xl border bg-white py-6 text-center text-sm text-gray-500">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
          Đang tải chi tiết đơn đăng ký...
        </div>
      ) : detailError ? (
        <div className="mb-5 rounded-xl border bg-white py-6 text-center text-sm text-amber-600">{detailError}</div>
      ) : selectedDetail ? (
        <ApplicationDetailCard
          detail={selectedDetail}
          isActing={actingUserId === selectedDetail.userId}
          onClose={() => setSelectedDetail(null)}
          onReject={() => {
            void handleReject(selectedDetail.userId);
          }}
          onApprove={() => {
            void handleApprove(selectedDetail.userId);
          }}
        />
      ) : null}

      {loading ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
          Đang tải dữ liệu...
        </div>
      ) : error ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error}</div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-400">Không có đơn đăng ký nào.</div>
      ) : (
        <div className="space-y-3">
          {applications.map((item) => {
            const appData = item.data || {};
            const fullName = typeof appData.fullName === "string" ? appData.fullName : item.userId;
            const expertise = typeof appData.expertise === "string" ? appData.expertise : "Chưa cập nhật";
            const experience = typeof appData.experience === "string" ? appData.experience : "";
            const motivation = typeof appData.motivation === "string" ? appData.motivation : "";
            return (
              <div
                key={`${item.userId}-${item.createdAt}`}
                className="rounded-xl border bg-white p-4 cursor-pointer hover:border-[#3dcbb1]/40"
                onClick={() => {
                  void handleOpenDetail(item.userId);
                }}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm" style={{ fontWeight: 700 }}>{fullName}</p>
                    <p className="mt-1 text-xs text-gray-500">{expertise}</p>
                    <p className="mt-1 text-xs text-gray-400">User: {item.userId}</p>
                    <p className="mt-1 text-xs text-gray-400">Tạo lúc: {new Date(item.createdAt).toLocaleString("vi-VN")}</p>
                    {experience ? <p className="mt-2 text-sm text-gray-600">Kinh nghiệm: {experience}</p> : null}
                    {motivation ? <p className="mt-1 text-sm text-gray-600">Động lực: {motivation}</p> : null}
                  </div>

                  <div className="shrink-0">
                    <StatusBadge status={item.status} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ApplicationDetailCard({
  detail,
  isActing,
  onClose,
  onReject,
  onApprove,
}: {
  detail: InstructorApplication;
  isActing: boolean;
  onClose: () => void;
  onReject: () => void;
  onApprove: () => void;
}) {
  const appData = detail.data || {};
  const fullName = typeof appData.fullName === "string" ? appData.fullName : detail.userId;
  const headline = typeof appData.headline === "string" ? appData.headline : "";
  const experience = typeof appData.experience === "string" ? appData.experience : "";
  const expertise = typeof appData.expertise === "string" ? appData.expertise : "";
  const educationLevel = typeof appData.educationLevel === "string" ? appData.educationLevel : "";
  const portfolioUrl = typeof appData.portfolioUrl === "string" ? appData.portfolioUrl : "";
  const birthDate = typeof appData.birthDate === "string" ? appData.birthDate : "";
  const certificateUrls = Array.isArray(appData.certificateUrls) ? appData.certificateUrls.filter((u): u is string => typeof u === "string") : [];

  return (
    <div className="mb-5 rounded-xl border bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-base" style={{ fontWeight: 700 }}>{fullName}</p>
          <p className="mt-1 text-xs text-gray-500">User: {detail.userId}</p>
          <p className="mt-1 text-xs text-gray-400">Tạo lúc: {new Date(detail.createdAt).toLocaleString("vi-VN")}</p>
        </div>
        <button onClick={onClose} className="rounded-lg border px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50">
          Đóng
        </button>
      </div>

      <div className="mt-4 space-y-2 text-sm text-gray-700">
        {headline ? <p><span style={{ fontWeight: 600 }}>Giới thiệu:</span> {headline}</p> : null}
        {expertise ? <p><span style={{ fontWeight: 600 }}>Chuyên môn:</span> {expertise}</p> : null}
        {experience ? <p><span style={{ fontWeight: 600 }}>Kinh nghiệm:</span> {experience}</p> : null}
        {educationLevel ? <p><span style={{ fontWeight: 600 }}>Trình độ:</span> {educationLevel}</p> : null}
        {birthDate ? <p><span style={{ fontWeight: 600 }}>Ngày sinh:</span> {new Date(birthDate).toLocaleDateString("vi-VN")}</p> : null}
        {portfolioUrl ? (
          <p>
            <span style={{ fontWeight: 600 }}>Portfolio:</span>{" "}
            <a href={portfolioUrl} target="_blank" rel="noreferrer" className="text-[#3dcbb1] hover:underline">
              {portfolioUrl}
            </a>
          </p>
        ) : null}
        {certificateUrls.length > 0 ? (
          <div>
            <p style={{ fontWeight: 600 }}>Chứng chỉ:</p>
            <div className="mt-1 space-y-1">
              {certificateUrls.map((url, idx) => (
                <a key={`${url}-${idx}`} href={url} target="_blank" rel="noreferrer" className="block text-[#3dcbb1] hover:underline break-all">
                  {url}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {detail.status === "PENDING" ? (
        <div className="mt-6 rounded-xl border border-gray-200 p-4">
          <p className="text-sm" style={{ fontWeight: 700 }}>Xét duyệt hồ sơ</p>
          <p className="mt-1 text-xs text-gray-500">Xem kỹ thông tin trước khi đưa ra quyết định.</p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              onClick={onReject}
              disabled={isActing}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
              style={{ fontWeight: 600 }}
            >
              Từ chối
            </button>
            <button
              onClick={onApprove}
              disabled={isActing}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
              style={{ fontWeight: 600 }}
            >
              Duyệt giảng viên
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatusBadge({ status }: { status: AppStatus }) {
  const style = {
    PENDING: "bg-yellow-100 text-yellow-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  }[status];

  const label = {
    PENDING: "Chờ duyệt",
    APPROVED: "Đã duyệt",
    REJECTED: "Từ chối",
  }[status];

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${style}`} style={{ fontWeight: 600 }}>
      {label}
    </span>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="mb-2 flex items-center gap-2 text-xs text-gray-500">
        {icon}
        {label}
      </div>
      <p className="text-2xl" style={{ fontWeight: 700 }}>{value}</p>
    </div>
  );
}
