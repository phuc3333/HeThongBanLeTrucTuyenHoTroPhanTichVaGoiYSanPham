import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ShipperRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="mt-10 text-center">Đang kiểm tra quyền...</div>;
  }

  if (!user) {
    return <Navigate to="/dangnhap" replace />;
  }

  if (Number(user.vaitro) !== 3) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ShipperRoute;