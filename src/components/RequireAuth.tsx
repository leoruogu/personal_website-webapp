import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useSession } from "../lib/useSession";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-stone-600">
        Loading...
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}
