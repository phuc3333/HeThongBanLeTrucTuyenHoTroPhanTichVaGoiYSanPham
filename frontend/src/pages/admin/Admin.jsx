import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ClipboardList,
  CircleDollarSign,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import api from "../../services/api";

export default function Dashboard() {
  const [thongKe, setThongKe] = useState({
    doanhThuThang: 0,
    tongDonHang: 0,
    donHangMoi: 0,
    khachHangMoi: 0,
    hetHang: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loiTai, setLoiTai] = useState(false);

  useEffect(() => {
    const taiThongKe = async () => {
      try {
        const res = await api.get("admin/thongke/");
        const data = res.data;
        setThongKe({
          tongDonHang: data.tongdonhang || 0,
          donHangMoi: data.donhangmoi || 0,
          doanhThuThang: data.doanhthuthang || 0,
          hetHang: data.hethang || 0,
          khachHangMoi: data.khachhang || 0,
        });
      } catch (error) {
        console.error("Không thể tải số liệu thống kê:", error);
        setLoiTai(true);
      } finally {
        setLoading(false);
      }
    };

    taiThongKe();
  }, []);

  const dinhDangTien = (soTien) =>
    Number(soTien || 0).toLocaleString("vi-VN") + " đ";

  const theThongKe = [
    {
      nhan: "Doanh thu giao thành công",
      ghiChu: "Đơn hoàn tất trong tháng này",
      giaTri: dinhDangTien(thongKe.doanhThuThang),
      icon: CircleDollarSign,
      mau: "bg-emerald-50 text-emerald-700",
    },
    {
      nhan: "Tổng đơn hàng",
      ghiChu: "Tất cả đơn trong hệ thống",
      giaTri: thongKe.tongDonHang,
      icon: ShoppingBag,
      mau: "bg-orange-50 text-orange-700",
    },
    {
      nhan: "Đơn cần xác nhận",
      ghiChu: "Đang chờ admin xử lý",
      giaTri: thongKe.donHangMoi,
      icon: ClipboardList,
      mau: "bg-amber-50 text-amber-700",
    },
    {
      nhan: "Khách hàng mới",
      ghiChu: "Đăng ký trong tháng này",
      giaTri: thongKe.khachHangMoi,
      icon: Users,
      mau: "bg-sky-50 text-sky-700",
    },
    {
      nhan: "Sản phẩm hết hàng",
      ghiChu: "Cần kiểm tra tồn kho",
      giaTri: thongKe.hetHang,
      icon: Package,
      mau: thongKe.hetHang > 0
        ? "bg-rose-50 text-rose-700"
        : "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      <section className="relative overflow-hidden rounded-[28px] bg-[#713f2b] px-6 py-7 text-white shadow-lg shadow-orange-950/10 sm:px-9 sm:py-9">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[42px] border-[#ffb000]/15" />
        <div className="pointer-events-none absolute -bottom-36 right-52 h-64 w-64 rounded-full bg-[#ffb000]/10 blur-2xl" />
        <div className="relative">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide text-orange-100">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffb000]" />
              MINI MART · TỔNG QUAN
            </span>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
              Chào mừng trở lại
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-orange-50/80 sm:text-base">
              Theo dõi các chỉ số hoạt động chính của cửa hàng trong tháng này.
            </p>
          </div>
        </div>
      </section>

      {loiTai && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertTriangle size={18} /> Không tải được thống kê. Vui lòng kiểm tra kết nối backend rồi tải lại trang.
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {theThongKe.map((the) => {
          const Icon = the.icon;
          return (
            <article
              key={the.nhan}
              className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-bold uppercase leading-5 tracking-wide text-stone-500">
                  {the.nhan}
                </p>
                <span className={`shrink-0 rounded-xl p-2.5 ${the.mau}`}>
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-4 break-words text-2xl font-black tracking-tight text-stone-900">
                {loading ? "—" : the.giaTri}
              </p>
              <p className="mt-2 text-xs text-stone-500">{the.ghiChu}</p>
            </article>
          );
        })}
      </section>

    </div>
  );
}
