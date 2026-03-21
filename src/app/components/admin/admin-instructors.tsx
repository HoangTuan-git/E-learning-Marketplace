import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CheckCircle, Clock3, Loader2, UserX } from "lucide-react";
import { adminService } from "../../../services/adminService";
import type { InstructorApplication } from "../../../types";

type AppStatus = "PENDING" | "APPROVED" | "REJECTED";

export function AdminInstructors() {
  const [status, setStatus] = useState<AppStatus | "ALL">("PENDING");
  const [applications, setApplications] = useState<InstructorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingUserId, setActingUserId] = useState<string | null>(null);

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
      setError("Khong the tai danh sach don dang ky giang vien.");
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
    try {
      setActingUserId(userId);
      await adminService.approveInstructor(userId);
      await loadApplications();
    } finally {
      setActingUserId(null);
    }
  };

  const handleReject = async (userId: string) => {
    try {
      setActingUserId(userId);
      await adminService.rejectInstructor(userId);
      await loadApplications();
    } finally {
      setActingUserId(null);
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {([
          { key: "ALL", label: "Tat ca" },
          { key: "PENDING", label: "Cho duyet" },
          { key: "APPROVED", label: "Da duyet" },
          { key: "REJECTED", label: "Tu choi" },
        ] as const).map((item) => (
          <button
            key={item.key}
            onClick={() => setStatus(item.key)}
            className={`rounded-full px-4 py-2 text-sm transition ${
              status === item.key ? "bg-[#1a1a2e] text-white" : "border bg-white text-gray-600 hover:bg-gray-50"
            }`}
            style={{ fontWeight: status === item.key ? 600 : 400 }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Pending" value={counts.PENDING} icon={<Clock3 size={15} className="text-yellow-600" />} />
        <StatCard label="Approved" value={counts.APPROVED} icon={<CheckCircle size={15} className="text-green-600" />} />
        <StatCard label="Rejected" value={counts.REJECTED} icon={<UserX size={15} className="text-red-600" />} />
      </div>

      {loading ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
          Dang tai du lieu...
        </div>
      ) : error ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error}</div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-400">Khong co don dang ky nao.</div>
      ) : (
        <div className="space-y-3">
          {applications.map((item) => {
            const appData = item.data || {};
            const fullName = typeof appData.fullName === "string" ? appData.fullName : item.userId;
            const expertise = typeof appData.expertise === "string" ? appData.expertise : "Chua cap nhat";
            const experience = typeof appData.experience === "string" ? appData.experience : "";
            const motivation = typeof appData.motivation === "string" ? appData.motivation : "";
            const isActing = actingUserId === item.userId;

            return (
              <div key={`${item.userId}-${item.createdAt}`} className="rounded-xl border bg-white p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm" style={{ fontWeight: 700 }}>{fullName}</p>
                    <p className="mt-1 text-xs text-gray-500">{expertise}</p>
                    <p className="mt-1 text-xs text-gray-400">User: {item.userId}</p>
                    <p className="mt-1 text-xs text-gray-400">Tao luc: {new Date(item.createdAt).toLocaleString("vi-VN")}</p>
                    {experience ? <p className="mt-2 text-sm text-gray-600">Kinh nghiem: {experience}</p> : null}
                    {motivation ? <p className="mt-1 text-sm text-gray-600">Dong luc: {motivation}</p> : null}
                  </div>

                  <div className="shrink-0">
                    <StatusBadge status={item.status} />
                    {item.status === "PENDING" ? (
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => {
                            void handleReject(item.userId);
                          }}
                          disabled={isActing}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                          style={{ fontWeight: 600 }}
                        >
                          Tu choi
                        </button>
                        <button
                          onClick={() => {
                            void handleApprove(item.userId);
                          }}
                          disabled={isActing}
                          className="rounded-lg bg-green-600 px-3 py-2 text-xs text-white hover:bg-green-700 disabled:opacity-50"
                          style={{ fontWeight: 600 }}
                        >
                          Duyet
                        </button>
                      </div>
                    ) : null}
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

function StatusBadge({ status }: { status: AppStatus }) {
  const style = {
    PENDING: "bg-yellow-100 text-yellow-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  }[status];

  const label = {
    PENDING: "Cho duyet",
    APPROVED: "Da duyet",
    REJECTED: "Tu choi",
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
