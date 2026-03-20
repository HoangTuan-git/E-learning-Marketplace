import { Outlet, useOutletContext } from "react-router";
import { useEffect, useState } from "react";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { AuthModal } from "./auth-modal";
import { AuthProvider, useAuth } from "../../contexts/AuthContext";
import { orderService } from "../../services/orderService";
import { notificationService } from "../../services/notificationService";
import type { User } from "../../types";

export interface LayoutContext {
  isLoggedIn: boolean;
  user: User | null;
  openLoginModal: () => void;
}

export function useLayoutContext() {
  return useOutletContext<LayoutContext>();
}

function LayoutShell() {
  const [authModal, setAuthModal] = useState<"login" | "signup" | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, isLoggedIn, logout } = useAuth();

  useEffect(() => {
    if (!isLoggedIn) {
      setCartCount(0);
      setUnreadCount(0);
      return;
    }

    const loadNavbarData = async () => {
      try {
        const [cart, unread] = await Promise.all([
          orderService.getCart(),
          notificationService.getUnreadCount(),
        ]);
        setCartCount(cart.items?.length ?? 0);
        setUnreadCount(unread.unreadCount ?? 0);
      } catch {
        setCartCount(0);
        setUnreadCount(0);
      }
    };

    loadNavbarData();
  }, [isLoggedIn]);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        onLoginClick={() => setAuthModal("login")}
        onSignupClick={() => setAuthModal("signup")}
        isLoggedIn={isLoggedIn}
        user={user}
        onLogout={handleLogout}
        cartCount={cartCount}
        unreadCount={unreadCount}
      />
      <main className="flex-1">
        <Outlet context={{ isLoggedIn, user, openLoginModal: () => setAuthModal("login") } satisfies LayoutContext} />
      </main>
      <Footer />

      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => setAuthModal(null)}
          onSwitchMode={() => setAuthModal(authModal === "login" ? "signup" : "login")}
          onSuccess={() => setAuthModal(null)}
        />
      )}
    </div>
  );
}

export function Layout() {
  return (
    <AuthProvider>
      <LayoutShell />
    </AuthProvider>
  );
}