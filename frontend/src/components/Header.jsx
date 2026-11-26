import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";
import { User, ShoppingBag, ClipboardList, Settings, LogOut, ChevronDown, Search, X, Store } from "lucide-react";
import miniMartLogo from "../assets/mini-mart-logo.png";

function Header() {
  const { user, dangXuat } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [soLuongGioHang, setSoLuongGioHang] = useState(0);
  const dropdownRef = useRef(null);
  const queryParam = searchParams.get("q") || "";
  const [tuKhoa, setTuKhoa] = useState(queryParam);
  const isAdmin = user?.is_staff || user?.is_superuser || user?.vai_tro === "ADMIN";
  const isShipper = Number(user?.vaitro) === 3 || user?.vai_tro === "SHIPPER";

  useEffect(() => setTuKhoa(queryParam), [queryParam]);

  useEffect(() => {
    let active = true;
    const updateCartCount = async () => {
      if (!user || isAdmin || isShipper) {
        setSoLuongGioHang(0);
        return;
      }
      try {
        const res = await axiosClient.get("/giohang/");
        const data = res.data;
        const cart = data.results ? data.results[0] : Array.isArray(data) ? data[0] : data;
        const count = (cart?.chitiet || []).reduce((sum, item) => sum + Number(item.soluong || 0), 0);
        if (active) setSoLuongGioHang(count);
      } catch (error) { console.error("Lỗi tải số lượng giỏ hàng:", error); }
    };
    updateCartCount();
    window.addEventListener("giohang-capnhat", updateCartCount);
    return () => { active = false; window.removeEventListener("giohang-capnhat", updateCartCount); };
  }, [user, isAdmin, isShipper]);

  useEffect(() => {
    const closeOnOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setShowDropdown(false);
    };
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = tuKhoa.trim();
    navigate(query ? `/?q=${encodeURIComponent(query)}` : "/");
    setShowMobileSearch(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-orange-950/10 bg-[#713f2b] text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-8">
        <Link className="flex shrink-0 items-center gap-2.5" to="/" aria-label="Mini Mart - Trang chủ">
          <img src={miniMartLogo} alt="Mini Mart" className="h-11 w-11 rounded-xl object-cover" />
          <span className="leading-tight"><span className="block text-[15px] font-black tracking-wide sm:text-base">MINI MART</span><span className="hidden text-[10px] font-medium tracking-[0.13em] text-orange-100/70 sm:block">MUA SẮM MỖI NGÀY</span></span>
        </Link>

        <form onSubmit={handleSearch} className="hidden min-w-0 flex-1 md:block">
          <label className="flex h-11 items-center rounded-xl bg-white px-3 text-slate-500 ring-1 ring-white/15 transition focus-within:ring-2 focus-within:ring-[#ffb000]">
            <Search size={18} className="shrink-0" />
            <input type="search" placeholder="Tìm sản phẩm bạn cần..." value={tuKhoa} onChange={(event) => setTuKhoa(event.target.value)} className="w-full bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400" />
            <button type="submit" className="rounded-lg bg-[#ff4b16] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e94312]">Tìm</button>
          </label>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <button type="button" aria-label="Mở tìm kiếm" onClick={() => setShowMobileSearch((value) => !value)} className="rounded-xl p-2.5 text-white/90 transition hover:bg-white/10 md:hidden"><Search size={20} /></button>
          {!isAdmin && !isShipper && (
            <Link to="/giohang" aria-label={`Giỏ hàng${soLuongGioHang ? `, ${soLuongGioHang} sản phẩm` : ""}`} className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-[#ff4b16] px-3 text-sm font-bold text-white transition hover:bg-[#e94312] sm:px-4">
              <ShoppingBag size={18} /> <span className="hidden sm:inline">Giỏ hàng</span>
              {soLuongGioHang > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-[#713f2b]">{soLuongGioHang > 99 ? "99+" : soLuongGioHang}</span>}
            </Link>
          )}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button onClick={() => setShowDropdown((value) => !value)} className="flex h-10 items-center gap-2 rounded-xl px-2 text-white transition hover:bg-white/10 sm:px-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15"><User size={17} /></span>
                <span className="hidden max-w-28 text-left text-xs font-semibold leading-tight sm:block">{user.ho_ten || user.username || user.email}<small className="mt-1 block font-normal text-orange-100/70">{isAdmin ? "Quản trị viên" : "Khách hàng"}</small></span>
                <ChevronDown size={15} className={`hidden transition sm:block ${showDropdown ? "rotate-180" : ""}`} />
              </button>
              {showDropdown && <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-100 bg-white py-2 text-slate-700 shadow-xl">
                {isAdmin && <Link to="/admin" onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-orange-800 hover:bg-orange-50"><Settings size={17} /> Trang quản trị</Link>}
                <Link to="/lichsudonhang" onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-50">
                  <ClipboardList size={17} />
                  Lịch sử đơn hàng
                </Link>
                <Link to="/thongtincanhan" onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-50">
                  <User size={17} />
                  Thông tin tài khoản
                </Link>
                <button onClick={() => { setShowDropdown(false); dangXuat(); }} className="flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-left text-sm text-rose-600 hover:bg-rose-50"><LogOut size={17} /> Đăng xuất</button>
              </div>}
            </div>
          ) : <div className="hidden items-center gap-2 sm:flex"><Link className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10" to="/dangnhap">Đăng nhập</Link><Link className="rounded-xl bg-[#ffb000] px-3.5 py-2 text-sm font-bold text-[#713f2b] transition hover:bg-amber-300" to="/dangky">Tạo tài khoản</Link></div>}
          {!user && <button type="button" aria-label="Mở đăng nhập" onClick={() => navigate("/dangnhap")} className="rounded-xl p-2 text-white sm:hidden"><User size={20} /></button>}
        </div>
      </div>
      {showMobileSearch && <form onSubmit={handleSearch} className="border-t border-white/10 px-4 pb-3 pt-2 md:hidden"><label className="flex h-11 items-center rounded-xl bg-white px-3 text-slate-500"><Search size={18} /><input autoFocus type="search" placeholder="Tìm sản phẩm..." value={tuKhoa} onChange={(event) => setTuKhoa(event.target.value)} className="w-full bg-transparent px-3 text-sm text-slate-800 outline-none" /><button aria-label="Đóng tìm kiếm" type="button" onClick={() => setShowMobileSearch(false)}><X size={17} /></button></label></form>}
    </header>
  );
}

export default Header;

