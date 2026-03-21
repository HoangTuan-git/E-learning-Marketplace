import { useEffect, useState } from "react";
import { CheckCircle2, CircleX, Loader2 } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { paymentService } from "../../services/paymentService";
import type { PaymentIntent } from "../../types";

type ViewState = "loading" | "success" | "failed";

function decodeBase64Json(value: string): Record<string, unknown> | null {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = atob(padded);
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function getPaymentIntentId(searchParams: URLSearchParams): string | null {
  const directId = searchParams.get("payment_intent") || searchParams.get("paymentIntentId");
  if (directId) {
    return directId;
  }

  const extraData = searchParams.get("extraData");
  if (extraData) {
    const parsed = decodeBase64Json(extraData);
    const idFromExtraData = parsed?.paymentIntentId;
    if (typeof idFromExtraData === "string" && idFromExtraData.trim()) {
      return idFromExtraData;
    }
  }

  const orderId = searchParams.get("orderId");
  if (orderId) {
    const [idCandidate] = orderId.split("_");
    if (idCandidate) {
      return idCandidate;
    }
  }

  return null;
}

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<ViewState>("loading");
  const [payment, setPayment] = useState<PaymentIntent | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const resultCode = searchParams.get("resultCode");
    if (resultCode && resultCode !== "0") {
      const providerMessage = searchParams.get("message") || "Thanh toan chua hoan tat.";
      setError(providerMessage);
      setState("failed");
      return;
    }

    const paymentIntentId = getPaymentIntentId(searchParams);

    if (!paymentIntentId) {
      setError("Khong tim thay ma giao dich thanh toan.");
      setState("failed");
      return;
    }

    const loadPaymentStatus = async () => {
      try {
        const result = await paymentService.getPaymentStatus(paymentIntentId);
        setPayment(result);

        if (result.status === "SUCCEEDED") {
          setState("success");
          return;
        }

        setError("Giao dich chua hoan tat. Vui long kiem tra lai trong lich su don hang.");
        setState("failed");
      } catch {
        setError("Khong the kiem tra trang thai thanh toan luc nay.");
        setState("failed");
      }
    };

    void loadPaymentStatus();
  }, [searchParams]);

  if (state === "loading") {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#3dcbb1]" />
        <h1 className="mt-4 text-xl" style={{ fontWeight: 700 }}>
          Dang xac nhan thanh toan
        </h1>
        <p className="mt-2 text-sm text-gray-500">He thong dang doi soat voi cong thanh toan.</p>
      </div>
    );
  }

  if (state === "failed") {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <CircleX className="mx-auto h-14 w-14 text-red-500" />
        <h1 className="mt-4 text-2xl" style={{ fontWeight: 700 }}>
          Thanh toan chua thanh cong
        </h1>
        <p className="mt-2 text-sm text-gray-500">{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/checkout" className="rounded-lg bg-[#3dcbb1] px-5 py-2.5 text-sm text-white hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
            Quay lai thanh toan
          </Link>
          <Link to="/my-courses" className="rounded-lg border px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-50" style={{ fontWeight: 600 }}>
            Kiem tra khoa hoc
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-[#3dcbb1]" />
      <h1 className="mt-4 text-2xl" style={{ fontWeight: 700 }}>
        Thanh toan thanh cong
      </h1>
      <p className="mt-2 text-sm text-gray-500">Giao dich cua ban da duoc ghi nhan. Ban co the bat dau hoc ngay bay gio.</p>
      {payment?.amount ? (
        <p className="mt-3 text-sm text-gray-600">
          So tien: <span style={{ fontWeight: 600 }}>{new Intl.NumberFormat("vi-VN").format(payment.amount)} VND</span>
        </p>
      ) : null}
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/my-courses" className="rounded-lg bg-[#3dcbb1] px-5 py-2.5 text-sm text-white hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
          Di den khoa hoc cua toi
        </Link>
        <Link to="/" className="rounded-lg border px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-50" style={{ fontWeight: 600 }}>
          Ve trang chu
        </Link>
      </div>
    </div>
  );
}
