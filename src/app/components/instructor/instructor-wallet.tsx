import { useState } from "react";
import { Wallet, ArrowDownCircle, ArrowUpCircle, Clock, CheckCircle, XCircle, Search, ChevronDown, DollarSign, TrendingUp, Users } from "lucide-react";

interface Purchase {
  id: string;
  studentName: string;
  studentAvatar: string;
  courseName: string;
  amount: number;
  platformFee: number;
  netAmount: number;
  date: string;
}

interface Withdrawal {
  id: string;
  amount: number;
  bank: string;
  accountNumber: string;
  status: "pending" | "completed" | "rejected";
  requestedAt: string;
  completedAt?: string;
  note?: string;
}

const formatVND = (n: number) => n.toLocaleString("vi-VN") + "₫";

const MOCK_PURCHASES: Purchase[] = [
  { id: "p1", studentName: "Trần Thị Mai", studentAvatar: "https://i.pravatar.cc/40?img=1", courseName: "React & TypeScript từ cơ bản đến nâng cao", amount: 599000, platformFee: 119800, netAmount: 479200, date: "19/03/2026" },
  { id: "p2", studentName: "Nguyễn Văn Hùng", studentAvatar: "https://i.pravatar.cc/40?img=3", courseName: "Node.js Microservices Master Class", amount: 799000, platformFee: 159800, netAmount: 639200, date: "18/03/2026" },
  { id: "p3", studentName: "Lê Thanh Hương", studentAvatar: "https://i.pravatar.cc/40?img=5", courseName: "React & TypeScript từ cơ bản đến nâng cao", amount: 479200, platformFee: 95840, netAmount: 383360, date: "17/03/2026" },
  { id: "p4", studentName: "Phạm Đức Anh", studentAvatar: "https://i.pravatar.cc/40?img=8", courseName: "Docker & Kubernetes thực chiến", amount: 699000, platformFee: 139800, netAmount: 559200, date: "16/03/2026" },
  { id: "p5", studentName: "Vũ Minh Châu", studentAvatar: "https://i.pravatar.cc/40?img=9", courseName: "React & TypeScript từ cơ bản đến nâng cao", amount: 599000, platformFee: 119800, netAmount: 479200, date: "15/03/2026" },
  { id: "p6", studentName: "Hoàng Thị Lan", studentAvatar: "https://i.pravatar.cc/40?img=10", courseName: "Node.js Microservices Master Class", amount: 799000, platformFee: 159800, netAmount: 639200, date: "14/03/2026" },
  { id: "p7", studentName: "Đỗ Quang Minh", studentAvatar: "https://i.pravatar.cc/40?img=11", courseName: "React & TypeScript từ cơ bản đến nâng cao", amount: 299500, platformFee: 59900, netAmount: 239600, date: "12/03/2026" },
];

const MOCK_WITHDRAWALS: Withdrawal[] = [
  { id: "w1", amount: 500000, bank: "Vietcombank", accountNumber: "****6789", status: "completed", requestedAt: "10/03/2026", completedAt: "11/03/2026" },
  { id: "w2", amount: 300000, bank: "Techcombank", accountNumber: "****1234", status: "completed", requestedAt: "01/03/2026", completedAt: "02/03/2026" },
  { id: "w3", amount: 200000, bank: "Vietcombank", accountNumber: "****6789", status: "rejected", requestedAt: "20/02/2026", note: "Thông tin tài khoản không khớp" },
];

const BANKS = ["Vietcombank", "Techcombank", "BIDV", "Agribank", "MB Bank", "VPBank", "TPBank", "ACB", "Sacombank"];

export function InstructorWallet() {
  const [activeSubTab, setActiveSubTab] = useState<"overview" | "purchases" | "withdrawals">("overview");
  const [purchases] = useState<Purchase[]>(MOCK_PURCHASES);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(MOCK_WITHDRAWALS);
  const [searchPurchase, setSearchPurchase] = useState("");
  const [filterCourse, setFilterCourse] = useState("all");
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  // Withdraw form
  const [wdAmount, setWdAmount] = useState("");
  const [wdAmountRaw, setWdAmountRaw] = useState(0);
  const [wdBank, setWdBank] = useState(BANKS[0]);
  const [wdAccount, setWdAccount] = useState("");
  const [wdName, setWdName] = useState("");

  const totalEarnings = purchases.reduce((s, p) => s + p.netAmount, 0);
  const totalWithdrawn = withdrawals.filter((w) => w.status === "completed").reduce((s, w) => s + w.amount, 0);
  const pendingWithdrawal = withdrawals.filter((w) => w.status === "pending").reduce((s, w) => s + w.amount, 0);
  const balance = Math.max(0, totalEarnings - totalWithdrawn - pendingWithdrawal);

  const courseNames = [...new Set(purchases.map((p) => p.courseName))];

  const filteredPurchases = purchases.filter(
    (p) =>
      (filterCourse === "all" || p.courseName === filterCourse) &&
      (p.studentName.toLowerCase().includes(searchPurchase.toLowerCase()) ||
        p.courseName.toLowerCase().includes(searchPurchase.toLowerCase()))
  );

  const handleWithdraw = () => {
    const amount = wdAmountRaw;
    if (!amount || amount < 100000) return;
    if (amount > balance) return;
    if (!wdAccount.trim() || !wdName.trim()) return;

    const newWd: Withdrawal = {
      id: "w" + Date.now(),
      amount,
      bank: wdBank,
      accountNumber: "****" + wdAccount.slice(-4),
      status: "pending",
      requestedAt: new Date().toLocaleDateString("vi-VN"),
    };
    setWithdrawals((prev) => [newWd, ...prev]);
    setShowWithdrawModal(false);
    setWdAmount("");
    setWdAmountRaw(0);
    setWdAccount("");
    setWdName("");
  };

  const handleWdAmountChange = (val: string) => {
    const raw = val.replace(/\./g, "").replace(/[^0-9]/g, "");
    if (raw === "") {
      setWdAmount("");
      setWdAmountRaw(0);
      return;
    }
    const num = parseInt(raw, 10);
    if (num > 1000000000) return;
    setWdAmountRaw(num);
    setWdAmount(num.toLocaleString("vi-VN"));
  };

  const statusBadge = (s: Withdrawal["status"]) => {
    const map = {
      pending: { label: "Đang xử lý", cls: "bg-yellow-100 text-yellow-700", icon: Clock },
      completed: { label: "Thành công", cls: "bg-green-100 text-green-700", icon: CheckCircle },
      rejected: { label: "Từ chối", cls: "bg-red-100 text-red-700", icon: XCircle },
    };
    const { label, cls, icon: Icon } = map[s];
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${cls}`} style={{ fontWeight: 600 }}>
        <Icon size={12} />
        {label}
      </span>
    );
  };

  return (
    <div>
      <h1 className="text-xl mb-6" style={{ fontWeight: 700 }}>Ví giảng viên</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-[#3dcbb1]/10 flex items-center justify-center">
              <Wallet size={20} className="text-[#3dcbb1]" />
            </div>
            <span className="text-sm text-gray-500">Số dư khả dụng</span>
          </div>
          <p className="text-2xl text-[#3dcbb1]" style={{ fontWeight: 700 }}>{formatVND(balance)}</p>
        </div>
        <div className="bg-white rounded-xl border p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp size={20} className="text-blue-500" />
            </div>
            <span className="text-sm text-gray-500">Tổng thu nhập</span>
          </div>
          <p className="text-2xl text-gray-800" style={{ fontWeight: 700 }}>{formatVND(totalEarnings)}</p>
        </div>
        <div className="bg-white rounded-xl border p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
              <ArrowUpCircle size={20} className="text-orange-500" />
            </div>
            <span className="text-sm text-gray-500">Đã rút</span>
          </div>
          <p className="text-2xl text-gray-800" style={{ fontWeight: 700 }}>{formatVND(totalWithdrawn)}</p>
        </div>
        <div className="bg-white rounded-xl border p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
              <Users size={20} className="text-purple-500" />
            </div>
            <span className="text-sm text-gray-500">Học viên mua</span>
          </div>
          <p className="text-2xl text-gray-800" style={{ fontWeight: 700 }}>{purchases.length}</p>
        </div>
      </div>

      {/* Withdraw button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex gap-2">
          {(["overview", "purchases", "withdrawals"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveSubTab(t)}
              className={`px-4 py-2 rounded-lg text-sm transition ${activeSubTab === t ? "bg-[#3dcbb1] text-white" : "bg-white border text-gray-600 hover:bg-gray-50"}`}
              style={{ fontWeight: activeSubTab === t ? 600 : 400 }}
            >
              {t === "overview" ? "Tổng quan" : t === "purchases" ? "Lịch sử mua" : "Lịch sử rút tiền"}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowWithdrawModal(true)}
          className="bg-[#3dcbb1] text-white px-5 py-2.5 rounded-lg text-sm hover:bg-[#35b89f] transition flex items-center gap-2"
          style={{ fontWeight: 600 }}
        >
          <DollarSign size={16} />
          Rút tiền
        </button>
      </div>

      {/* Overview */}
      {activeSubTab === "overview" && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border">
            <div className="p-4 border-b">
              <h3 className="text-sm" style={{ fontWeight: 600 }}>Giao dịch gần đây</h3>
            </div>
            <div className="divide-y">
              {[...purchases.slice(0, 3).map((p) => ({ type: "in" as const, amount: p.netAmount, label: `${p.studentName} mua "${p.courseName}"`, date: p.date })),
                ...withdrawals.slice(0, 2).map((w) => ({ type: "out" as const, amount: w.amount, label: `Rút tiền - ${w.bank} ${w.accountNumber}`, date: w.requestedAt, status: w.status })),
              ]
                .sort((a, b) => {
                  const da = a.date.split("/").reverse().join("");
                  const db = b.date.split("/").reverse().join("");
                  return db.localeCompare(da);
                })
                .slice(0, 5)
                .map((tx, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === "in" ? "bg-green-100" : "bg-orange-100"}`}>
                      {tx.type === "in" ? <ArrowDownCircle size={16} className="text-green-600" /> : <ArrowUpCircle size={16} className="text-orange-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{tx.label}</p>
                      <p className="text-xs text-gray-400">{tx.date}</p>
                    </div>
                    <span className={`text-sm ${tx.type === "in" ? "text-green-600" : "text-orange-600"}`} style={{ fontWeight: 600 }}>
                      {tx.type === "in" ? "+" : "-"}{formatVND(tx.amount)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Purchase history */}
      {activeSubTab === "purchases" && (
        <div className="bg-white rounded-xl border">
          <div className="p-4 border-b flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <h3 className="text-sm" style={{ fontWeight: 600 }}>Lịch sử học viên mua khoá học</h3>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:ml-auto">
              <div className="relative">
                <select
                  value={filterCourse}
                  onChange={(e) => setFilterCourse(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] appearance-none bg-white pr-8 w-full sm:w-auto"
                >
                  <option value="all">Tất cả khoá học</option>
                  {courseNames.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={searchPurchase}
                  onChange={(e) => setSearchPurchase(e.target.value)}
                  placeholder="Tìm theo tên hoặc khoá học..."
                  className="pl-8 pr-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] w-full sm:w-64"
                />
              </div>
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Học viên</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Khoá học</th>
                  <th className="px-4 py-3 text-right" style={{ fontWeight: 600 }}>Giá bán</th>
                  <th className="px-4 py-3 text-right" style={{ fontWeight: 600 }}>Phí nền tảng (20%)</th>
                  <th className="px-4 py-3 text-right" style={{ fontWeight: 600 }}>Thực nhận</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Ngày</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredPurchases.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={p.studentAvatar} alt="" className="w-7 h-7 rounded-full" />
                        <span>{p.studentName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-[200px] truncate text-gray-600">{p.courseName}</td>
                    <td className="px-4 py-3 text-right">{formatVND(p.amount)}</td>
                    <td className="px-4 py-3 text-right text-red-500">-{formatVND(p.platformFee)}</td>
                    <td className="px-4 py-3 text-right text-green-600" style={{ fontWeight: 600 }}>{formatVND(p.netAmount)}</td>
                    <td className="px-4 py-3 text-gray-400">{p.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y">
            {filteredPurchases.map((p) => (
              <div key={p.id} className="p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <img src={p.studentAvatar} alt="" className="w-7 h-7 rounded-full" />
                  <span className="text-sm" style={{ fontWeight: 600 }}>{p.studentName}</span>
                  <span className="text-xs text-gray-400 ml-auto">{p.date}</span>
                </div>
                <p className="text-sm text-gray-600 truncate">{p.courseName}</p>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Giá bán: {formatVND(p.amount)}</span>
                  <span className="text-green-600" style={{ fontWeight: 600 }}>+{formatVND(p.netAmount)}</span>
                </div>
              </div>
            ))}
          </div>

          {filteredPurchases.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">Không tìm thấy giao dịch nào</div>
          )}
        </div>
      )}

      {/* Withdrawal history */}
      {activeSubTab === "withdrawals" && (
        <div className="bg-white rounded-xl border">
          <div className="p-4 border-b">
            <h3 className="text-sm" style={{ fontWeight: 600 }}>Lịch sử rút tiền</h3>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Số tiền</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Ngân hàng</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Số tài khoản</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Trạng thái</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Ngày yêu cầu</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Ngày hoàn tất</th>
                  <th className="px-4 py-3" style={{ fontWeight: 600 }}>Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3" style={{ fontWeight: 600 }}>{formatVND(w.amount)}</td>
                    <td className="px-4 py-3">{w.bank}</td>
                    <td className="px-4 py-3 text-gray-500">{w.accountNumber}</td>
                    <td className="px-4 py-3">{statusBadge(w.status)}</td>
                    <td className="px-4 py-3 text-gray-400">{w.requestedAt}</td>
                    <td className="px-4 py-3 text-gray-400">{w.completedAt || "—"}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{w.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y">
            {withdrawals.map((w) => (
              <div key={w.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ fontWeight: 700 }}>{formatVND(w.amount)}</span>
                  {statusBadge(w.status)}
                </div>
                <p className="text-sm text-gray-500">{w.bank} • {w.accountNumber}</p>
                <p className="text-xs text-gray-400">Yêu cầu: {w.requestedAt}{w.completedAt ? ` • Hoàn tất: ${w.completedAt}` : ""}</p>
                {w.note && <p className="text-xs text-red-500">{w.note}</p>}
              </div>
            ))}
          </div>

          {withdrawals.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">Chưa có lịch sử rút tiền</div>
          )}
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowWithdrawModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b">
              <h2 className="text-lg" style={{ fontWeight: 700 }}>Yêu cầu rút tiền</h2>
              <p className="text-sm text-gray-400 mt-1">Số dư khả dụng: <span className="text-[#3dcbb1]" style={{ fontWeight: 600 }}>{formatVND(balance)}</span></p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block" style={{ fontWeight: 500 }}>Số tiền rút (₫)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={wdAmount}
                  onChange={(e) => handleWdAmountChange(e.target.value)}
                  onFocus={(e) => { if (e.target.value === "0") { setWdAmount(""); setWdAmountRaw(0); } }}
                  onBlur={(e) => { if (e.target.value.trim() === "") { setWdAmount("0"); setWdAmountRaw(0); } }}
                  placeholder="Tối thiểu 100.000₫"
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]"
                />
                {wdAmountRaw > balance && (
                  <p className="text-xs text-red-500 mt-1">Số tiền vượt quá số dư khả dụng</p>
                )}
                <div className="flex gap-2 mt-2">
                  {[500000, 1000000, 2000000].map((v) => (
                    <button
                      key={v}
                      onClick={() => { const val = Math.min(v, balance); setWdAmountRaw(val); setWdAmount(val.toLocaleString("vi-VN")); }}
                      className="text-xs border rounded-lg px-3 py-1.5 hover:bg-gray-50 text-gray-600"
                    >
                      {formatVND(v)}
                    </button>
                  ))}
                  <button
                    onClick={() => { setWdAmountRaw(balance); setWdAmount(balance.toLocaleString("vi-VN")); }}
                    className="text-xs border border-[#3dcbb1] text-[#3dcbb1] rounded-lg px-3 py-1.5 hover:bg-[#3dcbb1]/5"
                  >
                    Tất cả
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block" style={{ fontWeight: 500 }}>Ngân hàng</label>
                <div className="relative">
                  <select
                    value={wdBank}
                    onChange={(e) => setWdBank(e.target.value)}
                    className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] appearance-none bg-white"
                  >
                    {BANKS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block" style={{ fontWeight: 500 }}>Số tài khoản</label>
                <input
                  value={wdAccount}
                  onChange={(e) => setWdAccount(e.target.value)}
                  placeholder="Nhập số tài khoản ngân hàng"
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 mb-1 block" style={{ fontWeight: 500 }}>Tên chủ tài khoản</label>
                <input
                  value={wdName}
                  onChange={(e) => setWdName(e.target.value.toUpperCase())}
                  placeholder="VD: NGUYEN VAN A"
                  className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1] uppercase"
                />
              </div>
            </div>

            <div className="p-6 border-t flex gap-3">
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="flex-1 border rounded-lg py-2.5 text-sm text-gray-600 hover:bg-gray-50"
              >
                Huỷ
              </button>
              <button
                onClick={handleWithdraw}
                disabled={!wdAmountRaw || wdAmountRaw < 100000 || wdAmountRaw > balance || !wdAccount.trim() || !wdName.trim()}
                className="flex-1 bg-[#3dcbb1] text-white rounded-lg py-2.5 text-sm hover:bg-[#35b89f] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ fontWeight: 600 }}
              >
                Xác nhận rút tiền
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}