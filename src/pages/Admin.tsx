import { Navigate } from "react-router-dom";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";
import { useAdminAuth } from "@/context/AdminAuthContext";

export default function Admin() {
  const { isAuthenticated, checking } = useAdminAuth();

  if (checking) {
    return <div className="min-h-screen bg-background" />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <AdminLoginCard />;
}
