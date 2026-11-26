import { Link, Outlet } from "react-router-dom";
import { ArrowUpRight, Headset, Mail, MapPin, PackageCheck, Phone, ShoppingBag } from "lucide-react";
import Header from "../components/Header";
import miniMartLogo from "../assets/mini-mart-logo.png";

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8f3] text-slate-800">

      <Header />

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="relative mt-16 overflow-hidden bg-[#542c1d] text-orange-50">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border-[44px] border-[#ffb000]/10" />
        <div className="mx-auto max-w-7xl px-5 pb-8 pt-12 sm:px-6 lg:pt-14">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.15fr]">
            <div>
              <Link to="/" className="inline-flex items-center gap-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#ffb000]">
                <img src={miniMartLogo} alt="" className="h-12 w-12 rounded-xl object-cover ring-1 ring-white/15" />
                <span>
                  <span className="block text-lg font-black tracking-wide text-white">MINI MART</span>
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-[#ffcf70]">MUA SẮM MỖI NGÀY</span>
                </span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-6 text-orange-100/70">
                Những món đồ thiết yếu cho cuộc sống hằng ngày, được chọn mua thật dễ dàng.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-orange-100/80">
                <ShoppingBag size={15} className="text-[#ffb000]" /> Mua sắm gọn gàng, tiện lợi
              </div>
            </div>

            <nav aria-label="Liên kết mua sắm">
              <h2 className="text-sm font-bold text-white">Mua sắm</h2>
              <div className="mt-4 flex flex-col items-start gap-3 text-sm text-orange-100/70">
                <Link to="/" className="transition hover:text-[#ffcf70]">Tất cả sản phẩm</Link>
                <Link to="/giohang" className="transition hover:text-[#ffcf70]">Giỏ hàng</Link>
                <Link to="/lichsudonhang" className="transition hover:text-[#ffcf70]">Lịch sử đơn hàng</Link>
              </div>
            </nav>

            <nav aria-label="Thông tin tài khoản">
              <h2 className="text-sm font-bold text-white">Tài khoản</h2>
              <div className="mt-4 flex flex-col items-start gap-3 text-sm text-orange-100/70">
                <Link to="/thongtincanhan" className="transition hover:text-[#ffcf70]">Thông tin cá nhân</Link>
                <Link to="/dangnhap" className="transition hover:text-[#ffcf70]">Đăng nhập</Link>
                <Link to="/dangky" className="transition hover:text-[#ffcf70]">Tạo tài khoản</Link>
              </div>
            </nav>

            <section className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffb000]/15 text-[#ffcf70]">
                  <Headset size={18} />
                </span>
              <h2 className="text-sm font-bold text-white">Liên hệ Mini Mart</h2>
              </div>
              <div className="mt-4 space-y-3">
                <a
                  href="mailto:phucne3320@gmail.com"
                  className="flex items-center gap-3 text-sm text-orange-100/75 transition hover:text-[#ffcf70]"
                >
                  <Mail size={16} className="shrink-0 text-[#ffb000]" />
                  <span>phucne3320@gmail.com</span>
                </a>
                <a
                  href="tel:0852049577"
                  className="flex items-center gap-3 text-sm text-orange-100/75 transition hover:text-[#ffcf70]"
                >
                  <Phone size={16} className="shrink-0 text-[#ffb000]" />
                  <span>0852 049 577</span>
                </a>
              </div>
            </section>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-orange-100/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Mini Mart. Mua sắm tiện lợi mỗi ngày.</p>
            <p className="inline-flex items-center gap-1.5"><MapPin size={13} /> Cửa hàng tiện ích trực tuyến</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default MainLayout;
