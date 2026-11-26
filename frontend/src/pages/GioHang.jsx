import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Loader2
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";

function GioHang() {
  const [gioHang, setGioHang] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  const layGioHang = async () => {
    try {
      const res = await axiosClient.get("/giohang/");
      const result = res.data.results ? res.data.results[0] : res.data[0] || res.data;
      setGioHang(result);
    } catch (err) {
      console.error("Lỗi tải giỏ hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      layGioHang();
    } else {
      setLoading(false);
    }
  }, [user]);

  const thayDoiSoLuong = async (idChiTiet, soLuongMoi) => {
    if (soLuongMoi <= 0) return;

    try {
      await axiosClient.patch(`/giohang/chitiet/${idChiTiet}/capnhat/`, {
        soluong: soLuongMoi,
      });
      window.dispatchEvent(new Event("giohang-capnhat"));
      layGioHang();
      toast.success("Đã cập nhật số lượng!");
    } catch (err) {
      console.error("Lỗi cập nhật số lượng:", err);
      toast.error("Có lỗi xảy ra khi cập nhật.");
    }
  };

  const xoaSanPham = async (idChiTiet, tenSanPham) => {
    setDeletingId(idChiTiet);
    try {
      await axiosClient.delete(`/giohang/chitiet/${idChiTiet}/xoa/`);
      window.dispatchEvent(new Event("giohang-capnhat"));
      toast.success(`Đã xóa "${tenSanPham}" khỏi giỏ hàng!`);
      layGioHang();
    } catch (err) {
      console.error("Lỗi xóa sản phẩm:", err);
      toast.error("Không thể xóa sản phẩm. Vui lòng thử lại!");
    } finally {
      setDeletingId(null);
    }
  };

  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString("vi-VN") + " đ";
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600 mb-2" />
        <p className="font-medium">Đang tải giỏ hàng...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 text-center bg-white rounded-2xl shadow-sm border border-gray-100">
        <ShoppingBag className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <p className="mb-6 text-gray-600 font-medium text-lg">
          Vui lòng đăng nhập để xem giỏ hàng của bạn.
        </p>
        <button
          onClick={() => navigate("/dangnhap")}
          className="bg-orange-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-orange-700 transition shadow-md"
        >
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  if (!gioHang || !gioHang.chitiet || gioHang.chitiet.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 text-center bg-white rounded-2xl shadow-sm border border-gray-100">
        <ShoppingBag className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500 text-lg font-medium mb-4">Giỏ hàng của bạn đang trống.</p>
        <button
          onClick={() => navigate("/")}
          className="bg-orange-50 text-orange-700 px-6 py-2.5 rounded-xl font-semibold hover:bg-orange-100 transition"
        >
          Tiếp tục mua sắm
        </button>
      </div>
    );
  }

  const tongTien = gioHang.tong_tien ?? gioHang.chitiet.reduce(
    (sum, item) => sum + item.soluong * parseFloat(item.gia),
    0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-700">Đơn hàng của bạn</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Giỏ hàng <span className="text-slate-400">({gioHang.chitiet.length})</span></h1><p className="mt-1 text-sm text-slate-500">Kiểm tra sản phẩm trước khi chuyển đến bước thanh toán.</p></div>
        <ShoppingBag className="hidden h-8 w-8 text-orange-800 sm:block" />
      </div>

      <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[720px] border-collapse text-left">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide">
            <tr>
              <th className="p-4 font-semibold text-gray-600 text-center w-24">Hình ảnh</th>
              <th className="p-4 font-semibold text-gray-600">Sản phẩm</th>
              <th className="p-4 font-semibold text-gray-600">Đơn giá</th>
              <th className="p-4 font-semibold text-gray-600 text-center">Số lượng</th>
              <th className="p-4 font-semibold text-gray-600">Thành tiền</th>
              <th className="p-4 font-semibold text-gray-600 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {gioHang.chitiet.map((item) => {
              const thanhTienItem = item.thanh_tien ?? (item.soluong * parseFloat(item.gia));

              return (
                <tr key={item.id} className="transition hover:bg-[#fafbf7]">
                  <td className="p-4 text-center">
                    <img
                      src={item.hinh || "/placeholder.png"}
                      alt={item.tensanpham}
                      className="w-16 h-16 object-cover rounded-xl border border-gray-100 mx-auto"
                    />
                  </td>
                  <td className="p-4 font-semibold text-gray-800">{item.tensanpham}</td>
                  <td className="p-4 text-gray-600">{formatCurrency(item.gia)}</td>

                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => thayDoiSoLuong(item.id, item.soluong - 1)}
                        disabled={item.soluong <= 1}
                        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-bold w-8 text-center text-gray-800">{item.soluong}</span>
                      <button
                        onClick={() => thayDoiSoLuong(item.id, item.soluong + 1)}
                        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </td>

                  <td className="p-4 font-bold text-orange-600">
                    {formatCurrency(thanhTienItem)}
                  </td>

                  <td className="p-4 text-center">
                    <button
                      onClick={() => xoaSanPham(item.id, item.tensanpham)}
                      disabled={deletingId === item.id}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition disabled:opacity-40"
                      title="Xóa khỏi giỏ hàng"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="w-5 h-5 animate-spin text-red-500" />
                      ) : (
                        <Trash2 className="w-5 h-5" />
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <div className="divide-y divide-slate-100 md:hidden">
          {gioHang.chitiet.map((item) => {
            const thanhTienItem = item.thanh_tien ?? item.soluong * parseFloat(item.gia);
            return <article key={item.id} className="flex gap-3 p-4">
              <img src={item.hinh || "/placeholder.png"} alt={item.tensanpham} className="h-20 w-20 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2"><p className="line-clamp-2 text-sm font-semibold text-slate-800">{item.tensanpham}</p><button onClick={() => xoaSanPham(item.id, item.tensanpham)} disabled={deletingId === item.id} className="shrink-0 rounded-lg p-1.5 text-rose-500 hover:bg-rose-50" aria-label={`Xóa ${item.tensanpham}`}>{deletingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</button></div>
                <p className="mt-1 text-sm font-bold text-orange-800">{formatCurrency(item.gia)}</p>
                <div className="mt-2 flex items-center justify-between"><div className="flex items-center gap-2"><button onClick={() => thayDoiSoLuong(item.id, item.soluong - 1)} disabled={item.soluong <= 1} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 disabled:opacity-40"><Minus className="h-4 w-4" /></button><span className="w-6 text-center text-sm font-bold">{item.soluong}</span><button onClick={() => thayDoiSoLuong(item.id, item.soluong + 1)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100"><Plus className="h-4 w-4" /></button></div><span className="text-sm font-bold text-slate-800">{formatCurrency(thanhTienItem)}</span></div>
              </div>
            </article>;
          })}
        </div>
      </div>

      <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="sm:order-2 sm:text-right">
          <span className="block text-sm text-slate-500">Tạm tính ({gioHang.chitiet.reduce((sum, item) => sum + Number(item.soluong || 0), 0)} sản phẩm)</span>
          <span className="mt-1 block text-2xl font-black tracking-tight text-[#713f2b]">
            {formatCurrency(tongTien)}
          </span>
        </div>
        <button
          onClick={() => navigate("/dathang")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff4b16] px-8 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#e94312] active:scale-[0.99] sm:order-1 sm:w-auto"
        >
          <span>Tiến Hành Đặt Hàng</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default GioHang;
