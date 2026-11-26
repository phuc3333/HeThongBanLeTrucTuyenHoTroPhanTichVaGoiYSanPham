import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import miniMartLogo from "../assets/mini-mart-logo.png";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  LogOut,
  Store,
  Sparkles,
} from "lucide-react";

const SidebarAdmin = () => {
  const navigate = useNavigate();
  const { dangXuat } = useAuth();

  const menuItems = [
    { label: "Tổng quan", path: "/admin", icon: LayoutDashboard, end: true },
    { label: "Sản phẩm", path: "/admin/sanpham", icon: Package },
    { label: "Danh mục", path: "/admin/danhmuc", icon: FolderTree },
    { label: "Đơn hàng", path: "/admin/donhang", icon: ShoppingBag },
    { label: "Khách hàng", path: "/admin/khachhang", icon: Users },
    { label: "Gợi ý sản phẩm", path: "/admin/goiy", icon: Sparkles },
  ];

  const handleDangXuat = () => {
    dangXuat();
    navigate("/dangnhap");
  };

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white text-gray-700">
      <div className="flex h-16 items-center gap-3 border-b border-gray-100 px-6">
        <img src={miniMartLogo} alt="" className="h-9 w-9 rounded-lg object-cover shadow-sm" />
        <div className="flex flex-col">
          <span className="font-bold text-gray-800 leading-tight">MINI MART</span>
          <span className="text-xs font-medium text-orange-600">Trang quản trị</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
          Quản lý hệ thống
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-orange-50 text-orange-700 font-semibold"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={isActive ? "text-orange-600" : "text-gray-500"}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-gray-100 p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <Store size={18} className="text-gray-500" />
          <span>Xem cửa hàng</span>
        </a>

        <button
          onClick={handleDangXuat}
          type="button"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          <LogOut size={18} className="text-red-500" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
};

export default SidebarAdmin;
