import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <div className="flex items-center gap-2.5 text-sm text-zinc-500">
          <span className="h-4 w-4 rounded-full border-2 border-zinc-300 border-t-zinc-800 animate-spin" />
          Loading your workspace...
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
}
