import { Bell, User } from "lucide-react";

const HeaderAdmin = () => {
  const userInfo = JSON.parse(localStorage.getItem("user_info") || "{}");

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-6">

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-500">Hệ thống quản lý</span>
      </div>

      <div className="flex items-center gap-4">

        <button
          type="button"
          className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 transition-colors"
          title="Thông báo"
        >
          <Bell size={19} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />
        </button>

        <div className="h-5 w-px bg-gray-200" />

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-orange-700 font-bold border border-orange-200 shadow-sm">
            {userInfo.first_name ? userInfo.first_name[0].toUpperCase() : <User size={18} />}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-semibold text-gray-800 leading-tight">
              {userInfo.username || "Quản trị viên"}
            </span>
            <span className="text-xs font-medium text-orange-600">Quản trị hệ thống</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default HeaderAdmin;
