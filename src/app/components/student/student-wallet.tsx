import { useState } from "react";
import { Wallet, ArrowDownCircle, ShoppingCart, Clock, Search, Download, CreditCard, Gift } from "lucide-react";

const formatVND = (n: number) => n.toLocaleString("vi-VN") + "₫";

interface Transaction {
  id: string;
  type: "purchase" | "refund" | "promo";
  courseName: string;
  amount: number;
  discount?: number;
  finalAmount: number;
  paymentMethod: string;
  date: string;
  status: "completed" | "pending" | "refunded";
}

const mockTransactions: Transaction[] = [
  { id: "t1", type: "purchase", courseName: "React & TypeScript Mastery 2026", amount: 599000, discount: 120000, finalAmount: 479000, paymentMethod: "Momo", date: "15/01/2026", status: "completed" },
  { id: "t2", type: "purchase", courseName: "Node.js Backend Development", amount: 799000, finalAmount: 799000, paymentMethod: "Chuyển khoản ngân hàng", date: "20/12/2025", status: "completed" },
  { id: "t3", type: "purchase", courseName: "UI/UX Design với Figma", amount: 499000, discount: 100000, finalAmount: 399000, paymentMethod: "Thẻ Visa ****4521", date: "01/03/2026", status: "completed" },
  { id: "t4", type: "purchase", courseName: "Python cho Data Science", amount: 699000, finalAmount: 699000, paymentMethod: "ZaloPay", date: "10/03/2026", status: "completed" },
  { id: "t5", type: "purchase", courseName: "Docker & Kubernetes thực chiến", amount: 899000, discount: 200000, finalAmount: 699000, paymentMethod: "Momo", date: "05/02/2026", status: "completed" },
  { id: "t6", type: "refund", courseName: "Excel nâng cao cho dân văn phòng", amount: 299000, finalAmount: -299000, paymentMethod: "Hoàn tiền Momo", date: "12/01/2026", status: "refunded" },
  { id: "t7", type: "purchase", courseName: "Flutter Mobile App Development", amount: 799000, discount: 160000, finalAmount: 639000, paymentMethod: "Thẻ Mastercard ****8832", date: "18/03/2026", status: "completed" },
];

type TabKey = "all" | "purchases" | "refunds";
type TimeFilter = "all" | "month" | "3months" | "year";

export function StudentWallet() {
  const [tab, setTab] = useState<TabKey>("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const totalSpent = mockTransactions.filter(t => t.type === "purchase").reduce((s, t) => s + t.finalAmount, 0);
  const totalSaved = mockTransactions.filter(t => t.discount).reduce((s, t) => s + (t.discount || 0), 0);
  const totalCourses = mockTransactions.filter(t => t.type === "purchase").length;
  const totalRefunded = mockTransactions.filter(t => t.type === "refund").reduce((s, t) => s + Math.abs(t.finalAmount), 0);

  let filtered = mockTransactions.filter(t => {
    if (tab === "purchases") return t.type === "purchase";
    if (tab === "refunds") return t.type === "refund";
    return true;
  });

  if (searchQuery.trim()) {
    filtered = filtered.filter(t => t.courseName.toLowerCase().includes(searchQuery.toLowerCase()));
  }

  const statusLabel = (s: string) => {
    if (s === "completed") return { text: "Thành công", cls: "bg-green-50 text-green-600" };
    if (s === "refunded") return { text: "Đã hoàn tiền", cls: "bg-orange-50 text-orange-600" };
    return { text: "Đang xử lý", cls: "bg-yellow-50 text-yellow-600" };
  };

  return (
    <div>
      <h1 className="text-2xl mb-1" style={{ fontWeight: 700 }}>Ví & Lịch sử giao dịch</h1>
      <p className="text-sm text-gray-500 mb-6">Quản lý chi tiêu và lịch sử thanh toán khoá học</p>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <ShoppingCart size={16} className="text-blue-500" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Tổng chi tiêu</p>
          <p className="text-lg text-blue-600" style={{ fontWeight: 700 }}>{formatVND(totalSpent)}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
              <Gift size={16} className="text-green-500" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Đã tiết kiệm</p>
          <p className="text-lg text-green-600" style={{ fontWeight: 700 }}>{formatVND(totalSaved)}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
              <CreditCard size={16} className="text-purple-500" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Khoá học đã mua</p>
          <p className="text-lg text-purple-600" style={{ fontWeight: 700 }}>{totalCourses}</p>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
              <ArrowDownCircle size={16} className="text-orange-500" />
            </div>
          </div>
          <p className="text-xs text-gray-500">Đã hoàn tiền</p>
          <p className="text-lg text-orange-600" style={{ fontWeight: 700 }}>{formatVND(totalRefunded)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {([
              { key: "all" as TabKey, label: "Tất cả" },
              { key: "purchases" as TabKey, label: "Mua hàng" },
              { key: "refunds" as TabKey, label: "Hoàn tiền" },
            ]).map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-1.5 rounded-md text-sm transition ${
                  tab === t.key ? "bg-white shadow-sm text-[#3dcbb1]" : "text-gray-500"
                }`}
                style={{ fontWeight: tab === t.key ? 600 : 400 }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm theo tên khoá học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
          </div>
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
            className="border rounded-lg px-3 py-2 text-sm outline-none bg-white"
          >
            <option value="all">Tất cả thời gian</option>
            <option value="month">Tháng này</option>
            <option value="3months">3 tháng qua</option>
            <option value="year">Năm nay</option>
          </select>
        </div>
      </div>

      {/* Transaction list */}
      <div className="bg-white rounded-xl border overflow-hidden">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500">
                <th className="text-left px-4 py-3" style={{ fontWeight: 600 }}>Khoá học</th>
                <th className="text-left px-4 py-3" style={{ fontWeight: 600 }}>Ngày</th>
                <th className="text-left px-4 py-3" style={{ fontWeight: 600 }}>Phương thức</th>
                <th className="text-right px-4 py-3" style={{ fontWeight: 600 }}>Giá gốc</th>
                <th className="text-right px-4 py-3" style={{ fontWeight: 600 }}>Giảm giá</th>
                <th className="text-right px-4 py-3" style={{ fontWeight: 600 }}>Thành tiền</th>
                <th className="text-center px-4 py-3" style={{ fontWeight: 600 }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => {
                const st = statusLabel(t.status);
                return (
                  <tr key={t.id} className="border-t hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <p className="text-sm truncate max-w-[200px]" style={{ fontWeight: 500 }}>{t.courseName}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{t.date}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{t.paymentMethod}</td>
                    <td className="px-4 py-3 text-sm text-right">{formatVND(t.amount)}</td>
                    <td className="px-4 py-3 text-sm text-right text-green-500">
                      {t.discount ? `-${formatVND(t.discount)}` : "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-right" style={{ fontWeight: 600 }}>
                      <span className={t.type === "refund" ? "text-orange-500" : ""}>
                        {t.type === "refund" ? `-${formatVND(Math.abs(t.finalAmount))}` : formatVND(t.finalAmount)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2.5 py-1 rounded-full ${st.cls}`} style={{ fontWeight: 500 }}>
                        {st.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y">
          {filtered.map((t) => {
            const st = statusLabel(t.status);
            return (
              <div key={t.id} className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm flex-1 mr-2" style={{ fontWeight: 500 }}>{t.courseName}</p>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${st.cls}`} style={{ fontWeight: 500 }}>{st.text}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                  <span>{t.date} • {t.paymentMethod}</span>
                </div>
                <div className="flex items-center justify-between">
                  {t.discount && <span className="text-xs text-green-500">Giảm {formatVND(t.discount)}</span>}
                  <span className={`text-sm ml-auto ${t.type === "refund" ? "text-orange-500" : ""}`} style={{ fontWeight: 600 }}>
                    {t.type === "refund" ? `-${formatVND(Math.abs(t.finalAmount))}` : formatVND(t.finalAmount)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Wallet size={40} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">Không có giao dịch nào</p>
          </div>
        )}
      </div>

      {/* Export */}
      <div className="flex justify-end mt-4">
        <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#3dcbb1] transition">
          <Download size={16} /> Xuất lịch sử giao dịch (CSV)
        </button>
      </div>
    </div>
  );
}
