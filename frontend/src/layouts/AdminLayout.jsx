import { Outlet, Navigate } from "react-router-dom";
import SidebarAdmin from "../components/SidebarAdmin";
import HeaderAdmin from "../components/HeaderAdmin";

const AdminLayout = () => {
  const token = localStorage.getItem("access_token");

  if (!token) {
    return <Navigate to="/dangnhap" replace />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f7f4] text-slate-800">
      <SidebarAdmin />
      <div className="flex flex-1 flex-col overflow-hidden">
        <HeaderAdmin />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
