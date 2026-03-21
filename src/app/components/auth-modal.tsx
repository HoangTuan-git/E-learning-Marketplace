import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

interface AuthModalProps {
  mode: "login" | "signup";
  onClose: () => void;
  onSwitchMode: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ mode, onClose, onSwitchMode, onSuccess }: AuthModalProps) {
  const { login, register, verifyOtp, resendOtp, forgotPassword, loginWithGoogle } = useAuth();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const googleInitializedRef = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleReady, setIsGoogleReady] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"form" | "otp" | "forgot">("form");

  const isSignup = mode === "signup";

  useEffect(() => {
    if (!googleClientId) {
      return;
    }

    let isCancelled = false;

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id) {
        return false;
      }

      if (!googleInitializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            const idToken = response.credential;
            if (!idToken) {
              setError("Không nhận được Google ID token. Vui lòng thử lại.");
              setIsLoading(false);
              return;
            }

            setError("");
            setMessage("");
            setIsLoading(true);
            try {
              await loginWithGoogle(idToken);
              onSuccess?.();
            } catch (err: unknown) {
              setError((err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message || "Không thể đăng nhập với Google.");
            } finally {
              setIsLoading(false);
            }
          },
        });
        googleInitializedRef.current = true;
      }

      if (!isCancelled) {
        setIsGoogleReady(true);
      }

      return true;
    };

    if (initializeGoogle()) {
      return;
    }

    const scriptId = "google-identity-services";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;

    const handleLoad = () => {
      initializeGoogle();
    };

    const handleError = () => {
      if (!isCancelled) {
        setError("Không thể tải Google Identity Services. Vui lòng thử lại sau.");
        setIsGoogleReady(false);
      }
    };

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    return () => {
      isCancelled = true;
      script?.removeEventListener("load", handleLoad);
      script?.removeEventListener("error", handleError);
    };
  }, [googleClientId, loginWithGoogle, onSuccess]);

  const handleGoogleLogin = async () => {
    if (!googleClientId) {
      setError("Thiếu cấu hình Google Client ID. Vui lòng kiểm tra VITE_GOOGLE_CLIENT_ID.");
      return;
    }

    if (!window.google?.accounts?.id || !isGoogleReady) {
      setError("Google Sign-In chưa sẵn sàng. Vui lòng thử lại sau vài giây.");
      return;
    }

    setError("");
    setMessage("");
    setIsLoading(true);

    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        const reason = notification.isNotDisplayed()
          ? notification.getNotDisplayedReason()
          : notification.getSkippedReason();
        setIsLoading(false);
        setError(`Không thể mở đăng nhập Google. (${reason})`);
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      if (step === "forgot") {
        await forgotPassword(email);
        setMessage("Đã gửi hướng dẫn đặt lại mật khẩu (nếu email tồn tại).");
        return;
      }

      if (step === "otp") {
        await verifyOtp(email, otp);
        onSuccess?.();
        return;
      }

      if (isSignup) {
        const result = await register(email, password);
        setStep("otp");
        setMessage(result.message || "OTP đã được gửi tới email của bạn.");
        return;
      }

      await login(email, password);
      onSuccess?.();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message || "Không thể thực hiện yêu cầu. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email) {
      setError("Vui lòng nhập email trước khi gửi lại OTP.");
      return;
    }
    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      await resendOtp(email);
      setMessage("Đã gửi lại OTP tới email.");
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message || "Không thể gửi lại OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-8">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="bg-[#3dcbb1] rounded-full w-8 h-8 flex items-center justify-center">
            <span className="text-white text-sm" style={{ fontWeight: 900 }}>m</span>
          </div>
          <span style={{ fontWeight: 700 }}>MyCourse.io</span>
        </div>

        <p className="text-gray-600 text-sm mb-6">
          {step === "otp"
            ? "Nhập mã OTP đã được gửi về email để kích hoạt tài khoản."
            : step === "forgot"
              ? "Nhập email để nhận hướng dẫn đặt lại mật khẩu."
              : mode === "signup"
                ? "Tham gia cùng chúng tôi để nhận nhiều ưu đãi. Chúng tôi cam kết bảo mật dữ liệu của bạn."
                : "Đăng nhập để tiếp tục học tập."}
        </p>

        {step === "form" && (
          <button className="w-full flex items-center justify-center gap-3 border rounded-lg py-2.5 mb-3 hover:bg-gray-50 transition disabled:opacity-60" onClick={handleGoogleLogin} disabled={isLoading}>
            <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" /><path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" /><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" /><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" /></svg>
            <span className="text-sm">{mode === "signup" ? "Đăng ký với Google" : "Đăng nhập với Google"}</span>
          </button>
        )}

        {step === "form" && <div className="text-center text-sm text-gray-400 my-4">hoặc</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={step === "otp" || isLoading}
            className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]"
          />

          {step === "form" && (
            <input
              type="password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]"
            />
          )}

          {step === "otp" && (
            <input
              type="text"
              placeholder="Mã OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full border rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]"
            />
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}

          <button className="w-full bg-[#3dcbb1] text-white rounded-lg py-2.5 text-sm hover:bg-[#35b89f] transition" style={{ fontWeight: 600 }}>
            {isLoading
              ? "Đang xử lý..."
              : step === "otp"
                ? "Xác thực OTP"
                : step === "forgot"
                  ? "Gửi yêu cầu"
                  : mode === "signup"
                    ? "Tạo tài khoản"
                    : "Đăng nhập"}
          </button>
        </form>

        {step === "otp" && (
          <div className="text-center text-sm mt-4">
            <button onClick={handleResendOtp} className="text-[#3dcbb1] hover:underline" style={{ fontWeight: 600 }} disabled={isLoading}>
              Gửi lại OTP
            </button>
          </div>
        )}

        {step === "form" && mode === "login" && (
          <div className="text-center text-sm mt-4 text-gray-500">
            <button onClick={() => { setStep("forgot"); setError(""); setMessage(""); }} className="text-[#3dcbb1] hover:underline" style={{ fontWeight: 600 }}>
              Quên mật khẩu?
            </button>
          </div>
        )}

        <p className="text-center text-sm mt-4 text-gray-500">
          {step !== "form" ? (
            <button onClick={() => { setStep("form"); setError(""); setMessage(""); }} className="text-[#3dcbb1] hover:underline" style={{ fontWeight: 600 }}>
              Quay lại đăng nhập
            </button>
          ) : (
            <>
              {mode === "signup" ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
              <button onClick={onSwitchMode} className="text-[#3dcbb1] hover:underline" style={{ fontWeight: 600 }}>
                {mode === "signup" ? "Đăng nhập" : "Đăng ký"}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}