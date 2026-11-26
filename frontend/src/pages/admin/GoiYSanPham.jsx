import { useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

export default function GoiYSanPham() {
  const [dangCapNhat, setDangCapNhat] = useState(false);
  const [ketQua, setKetQua] = useState(null);

  const capNhatGoiY = async () => {
    setDangCapNhat(true);
    try {
      const response = await api.post("goiy/cap-nhat/");
      setKetQua(response.data);
      if (response.data.so_luat > 0) {
        toast.success("Đã cập nhật " + response.data.so_luat + " luật gợi ý.");
      } else {
        toast(response.data.detail || "Chưa tìm thấy luật phù hợp.");
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Không thể cập nhật luật gợi ý.");
    } finally {
      setDangCapNhat(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      <section className="relative overflow-hidden rounded-[28px] bg-[#713f2b] px-6 py-7 text-white shadow-lg shadow-orange-950/10 sm:px-9 sm:py-9">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[42px] border-[#ffb000]/15" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide text-orange-100">
              <Sparkles size={14} /> PHÂN TÍCH MUA KÈM
            </span>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Gợi ý sản phẩm</h1>
            <p className="mt-3 text-sm leading-6 text-orange-50/80 sm:text-base">
              Tính lại luật mua kèm từ các đơn đã giao và cập nhật kết quả vào hệ thống.
            </p>
          </div>
          <button
            type="button"
            onClick={capNhatGoiY}
            disabled={dangCapNhat}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#ffb000] px-5 py-3 text-sm font-bold text-[#4e2d20] transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={17} className={dangCapNhat ? "animate-spin" : ""} />
            {dangCapNhat ? "Đang cập nhật..." : "Cập nhật gợi ý"}
          </button>
        </div>
      </section>

      {!ketQua ? (
        <section className="rounded-2xl border border-stone-200/80 bg-white p-8 shadow-sm sm:p-10">
          <div className="mx-auto max-w-xl text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-700"><Sparkles size={25} /></span>
            <h2 className="mt-4 text-xl font-black text-stone-900">Chưa có kết quả mới</h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Chạy cập nhật để phân tích dữ liệu đơn hàng đã giao và xem các luật gợi ý sản phẩm.
            </p>
          </div>
        </section>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Giỏ hàng đã phân tích</p>
              <p className="mt-3 text-3xl font-black text-stone-900">{ketQua.so_gio || 0}</p>
              <p className="mt-1 text-sm text-stone-500">Từ các đơn đã giao thành công</p>
            </article>
            <article className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-500">Luật gợi ý</p>
              <p className="mt-3 text-3xl font-black text-orange-700">{ketQua.so_luat || 0}</p>
              <p className="mt-1 text-sm text-stone-500">Được cập nhật vào bảng GOIY</p>
            </article>
          </section>

          {ketQua.danh_sach_luat?.length > 0 ? (
            <section className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm">
              <div className="border-b border-stone-100 px-5 py-4 sm:px-6">
                <h2 className="font-black text-stone-900">Các luật vừa tìm được</h2>
                <p className="mt-1 text-sm text-stone-500">Chỉ số thể hiện mức độ thường xuyên và độ tin cậy của gợi ý.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-stone-100 text-left text-sm">
                  <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                    <tr>
                      <th className="px-5 py-3 font-bold">Khách mua</th>
                      <th className="px-5 py-3 font-bold">Có thể gợi ý</th>
                      <th className="px-5 py-3 font-bold">Support</th>
                      <th className="px-5 py-3 font-bold">Confidence</th>
                      <th className="px-5 py-3 font-bold">Lift</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {ketQua.danh_sach_luat.map((luat, index) => (
                      <tr key={index} className="transition hover:bg-orange-50/40">
                        <td className="px-5 py-4 font-medium text-stone-800">{luat.san_pham.ten}</td>
                        <td className="px-5 py-4 font-semibold text-orange-800">{luat.goi_y.ten}</td>
                        <td className="px-5 py-4 text-stone-600">{(luat.support * 100).toFixed(1)}%</td>
                        <td className="px-5 py-4 text-stone-600">{(luat.confidence * 100).toFixed(1)}%</td>
                        <td className="px-5 py-4 font-bold text-stone-800">{luat.lift.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
              {ketQua.detail || "Chưa tìm thấy luật phù hợp trong dữ liệu hiện tại."}
            </section>
          )}
        </>
      )}
    </div>
  );
}
