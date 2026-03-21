import { Navigate } from "react-router";
import type { ReactNode } from "react";
import { useAuth } from "../../contexts/AuthContext";

interface GuardProps {
  children: ReactNode;
  fallbackPath?: string;
}

interface RoleGuardProps extends GuardProps {
  allowedRoles: string[];
}

export function RequireAuth({ children, fallbackPath = "/" }: GuardProps) {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) {
    return <div className="max-w-5xl mx-auto p-6 text-sm text-gray-500">Dang tai...</div>;
  }

  if (!isLoggedIn) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
}

export function RequireRole({ children, allowedRoles, fallbackPath = "/" }: RoleGuardProps) {
  const { isLoggedIn, isLoading, user } = useAuth();

  if (isLoading) {
    return <div className="max-w-5xl mx-auto p-6 text-sm text-gray-500">Dang tai...</div>;
  }

  if (!isLoggedIn) {
    return <Navigate to={fallbackPath} replace />;
  }

  const roles = user?.roles ?? [];
  const hasRole = allowedRoles.some((role) => roles.includes(role));

  if (!hasRole) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
}
