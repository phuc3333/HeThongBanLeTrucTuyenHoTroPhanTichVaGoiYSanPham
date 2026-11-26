import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

function AdminRoute() {
  const { user, loading } = useAuth();
  const isAdmin = user?.is_staff || user?.is_superuser || user?.vai_tro === "ADMIN";

  useEffect(() => {
    if (!loading && user && !isAdmin) {
      toast.error("Bạn không có quyền truy cập khu vực quản trị.");
    }
  }, [loading, user, isAdmin]);

  if (loading) {
    return <div className="text-center mt-10">Đang kiểm tra quyền...</div>;
  }

  if (!user) {
    return <Navigate to="/dangnhap" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
