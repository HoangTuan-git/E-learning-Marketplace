import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { authService } from "../services/authService";
import { userService } from "../services/userService";
import type { RegisterResponse, User } from "../types";

interface AuthContextValue {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<RegisterResponse>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  resendOtp: (email: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function saveSession(accessToken: string, refreshToken: string, user: User) {
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
  localStorage.setItem("authUser", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("authUser");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem("accessToken");
      const cachedUser = localStorage.getItem("authUser");
      if (!token) {
        setIsLoading(false);
        return;
      }

      if (cachedUser) {
        try {
          const parsed = JSON.parse(cachedUser) as User;
          const hasLegacySeed =
            parsed?.fullName === "Jonathan Doe"
            || String(parsed?.avatarUrl || "").includes("pravatar.cc");

          if (hasLegacySeed) {
            localStorage.removeItem("authUser");
          } else {
            setUser(parsed);
          }
        } catch {
          localStorage.removeItem("authUser");
        }
      }

      try {
        const me = await userService.getProfile();
        setUser(me);
        localStorage.setItem("authUser", JSON.stringify(me));
      } catch {
        clearSession();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isLoggedIn: Boolean(user),
    isLoading,

    async login(email: string, password: string) {
      const result = await authService.login({ email, password });
      saveSession(result.accessToken, result.refreshToken, result.user);
      setUser(result.user);
    },

    register(email: string, password: string) {
      return authService.register({ email, password });
    },

    async verifyOtp(email: string, otp: string) {
      const result = await authService.verifyRegistrationOtp({ email, otp });
      saveSession(result.accessToken, result.refreshToken, result.user);
      setUser(result.user);
    },

    async resendOtp(email: string) {
      await authService.resendOtp({ email });
    },

    async loginWithGoogle(idToken: string) {
      const result = await authService.googleLogin({ idToken });
      saveSession(result.accessToken, result.refreshToken, result.user);
      setUser(result.user);
    },

    async forgotPassword(email: string) {
      await authService.forgotPassword({ email });
    },

    async resetPassword(token: string, newPassword: string) {
      await authService.resetPassword({ token, newPassword });
    },

    async logout() {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          await authService.logout({ refreshToken });
        } catch {
          // Ignore network/logout failures and clear local session anyway.
        }
      }
      clearSession();
      setUser(null);
    },

    async refreshProfile() {
      const me = await userService.getProfile();
      setUser(me);
      localStorage.setItem("authUser", JSON.stringify(me));
    },
  }), [user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
