import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Layers3,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Users,
  Wallet,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import axiosClient from "../../../api/axiosClient";

const dinhDangTien = (giaTri) =>
  `${Math.round(Number(giaTri || 0)).toLocaleString("vi-VN")} đ`;

export default function QuanLyKhachHang() {
  const [khachHang, setKhachHang] = useState([]);
  const [ketQuaPhanNhom, setKetQuaPhanNhom] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [dangCapNhat, setDangCapNhat] = useState(false);
  const [nhomDangLoc, setNhomDangLoc] = useState("tat-ca");
  const [khachDangXem, setKhachDangXem] = useState(null);

  const cacTenNhom = useMemo(
    () => [...new Set(khachHang.map((khach) => khach.tennhom).filter(Boolean))],
    [khachHang]
  );

  const khachHangDangHien = khachHang.filter((khach) => {
    if (nhomDangLoc === "tat-ca") return true;
    if (nhomDangLoc === "chua-phan-nhom") return !khach.tennhom;
    return khach.tennhom === nhomDangLoc;
  });

  const taiDuLieu = async (hienThongBaoLoi = true) => {
    setDangTai(true);
    const [khachHangResult, ketQuaResult] = await Promise.allSettled([
      axiosClient.get("nguoidung/admin/khachhang/"),
      axiosClient.get("phannhom/ket-qua/"),
    ]);

    if (khachHangResult.status === "fulfilled") {
      setKhachHang(khachHangResult.value.data || []);
    } else if (hienThongBaoLoi) {
      toast.error(
        khachHangResult.reason.response?.data?.detail ||
          "Không thể tải danh sách khách hàng."
      );
    }

    if (ketQuaResult.status === "fulfilled") {
      setKetQuaPhanNhom(ketQuaResult.value.data);
    } else if (hienThongBaoLoi) {
      toast.error(
        ketQuaResult.reason.response?.data?.detail ||
          "Không thể tải kết quả phân nhóm."
      );
    }

    setDangTai(false);
  };

  const capNhatPhanNhom = async () => {
    setDangCapNhat(true);
    try {
      const response = await axiosClient.post("phannhom/cap-nhat/", {});
      toast.success(
        `${response.data.thong_bao} Đã phân nhóm ${response.data.so_khach_duoc_phan_nhom} khách.`
      );
      setNhomDangLoc("tat-ca");
      await taiDuLieu(false);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Không thể cập nhật phân nhóm khách hàng."
      );
    } finally {
      setDangCapNhat(false);
    }
  };

  useEffect(() => {
    taiDuLieu();
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý khách hàng</h1>
        </div>
        <button
          type="button"
          onClick={capNhatPhanNhom}
          disabled={dangCapNhat || dangTai}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-800 disabled:cursor-wait disabled:opacity-60"
        >
          {dangCapNhat ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <RefreshCw size={18} />
          )}
          {dangCapNhat ? "Đang phân nhóm..." : "Cập nhật phân nhóm"}
        </button>
      </header>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">Kết quả phân nhóm</h2>
          </div>
          <Users className="text-orange-600" />
        </div>

        {dangTai ? (
          <p className="p-5 text-sm text-gray-500">Đang tải kết quả...</p>
        ) : !ketQuaPhanNhom?.da_phan_nhom ? (
          <div className="p-6 text-center">
            <p className="font-medium text-gray-800">Chưa có kết quả phân nhóm</p>
            <p className="mt-1 text-sm text-gray-500">
              Bấm “Cập nhật phân nhóm” để phân tích dữ liệu mua hàng mới nhất.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 p-5 md:grid-cols-3">
            {ketQuaPhanNhom.cac_nhom.map((nhom) => (
              <article
                key={nhom.id}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold text-gray-900">{nhom.ten_nhom}</h3>
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-800">
                    {nhom.so_khach} khách
                  </span>
                </div>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-gray-500">
                      <ShoppingBag size={16} /> Đơn trung bình
                    </dt>
                    <dd className="font-semibold text-gray-900">
                      {Number(nhom.trung_binh.so_don).toLocaleString("vi-VN", {
                        maximumFractionDigits: 1,
                      })}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-gray-500">Sản phẩm trung bình</dt>
                    <dd className="font-semibold text-gray-900">
                      {Number(nhom.trung_binh.tong_so_luong).toLocaleString("vi-VN", {
                        maximumFractionDigits: 1,
                      })}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-gray-500">
                      <Wallet size={16} /> Chi tiêu trung bình
                    </dt>
                    <dd className="font-semibold text-gray-900">
                      {dinhDangTien(nhom.trung_binh.tong_chi_tieu)}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Khách hàng hệ thống</h2>
            <p className="mt-1 text-sm text-gray-500">
              Hiển thị {khachHangDangHien.length} / {khachHang.length} khách hàng
            </p>
          </div>
          <label>
            <span className="sr-only">Lọc khách hàng theo nhóm</span>
            <select
              value={nhomDangLoc}
              onChange={(event) => setNhomDangLoc(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
            >
              <option value="tat-ca">Tất cả khách hàng</option>
              {cacTenNhom.map((tenNhom) => (
                <option key={tenNhom} value={tenNhom}>
                  {tenNhom}
                </option>
              ))}
              <option value="chua-phan-nhom">Chưa phân nhóm</option>
            </select>
          </label>
        </div>

        {dangTai ? (
          <p className="p-6 text-gray-500">Đang tải khách hàng...</p>
        ) : khachHang.length === 0 ? (
          <p className="p-6 text-gray-500">Chưa có khách hàng.</p>
        ) : khachHangDangHien.length === 0 ? (
          <p className="p-6 text-gray-500">Không có khách trong lựa chọn này.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-5 py-3">Mã</th>
                  <th className="px-5 py-3">Họ tên</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Số điện thoại</th>
                  <th className="px-5 py-3">Nhóm mua hàng</th>
                  <th className="px-5 py-3">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {khachHangDangHien.map((khach) => (
                  <tr key={khach.id}>
                    <td className="px-5 py-3">{khach.id}</td>
                    <td className="px-5 py-3 font-medium text-gray-900">
                      {khach.hoten}
                    </td>
                    <td className="px-5 py-3">{khach.email}</td>
                    <td className="px-5 py-3">{khach.sdt || "—"}</td>
                    <td className="px-5 py-3">
                      {khach.tennhom ? (
                        <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800">
                          {khach.tennhom}
                        </span>
                      ) : (
                        <span className="text-gray-400">Chưa phân nhóm</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => setKhachDangXem(khach)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 px-3 py-1.5 font-medium text-orange-800 transition hover:bg-orange-50"
                      >
                        <Eye size={16} /> Xem
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {khachDangXem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setKhachDangXem(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="chi-tiet-khach-hang-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="chi-tiet-khach-hang-title" className="text-xl font-bold text-gray-900">
                  Thống kê mua hàng
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {khachDangXem.hoten} · {khachDangXem.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setKhachDangXem(null)}
                aria-label="Đóng"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            {khachDangXem.thong_ke_mua_hang ? (
              <>
                <span className="mt-5 inline-flex rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-800">
                  {khachDangXem.tennhom}
                </span>
                <dl className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-gray-50 p-4">
                    <dt className="text-sm text-gray-500">Số đơn đã giao</dt>
                    <dd className="mt-1 text-lg font-semibold text-gray-900">
                      {khachDangXem.thong_ke_mua_hang.so_don}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-4">
                    <dt className="text-sm text-gray-500">Sản phẩm đã mua</dt>
                    <dd className="mt-1 text-lg font-semibold text-gray-900">
                      {khachDangXem.thong_ke_mua_hang.tong_so_luong}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-4">
                    <dt className="text-sm text-gray-500">Tổng chi tiêu</dt>
                    <dd className="mt-1 text-lg font-semibold text-gray-900">
                      {dinhDangTien(khachDangXem.thong_ke_mua_hang.tong_chi_tieu)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 text-xs leading-5 text-gray-500">
                  Các chỉ số được tính từ đơn đã giao tại lần cập nhật phân nhóm gần nhất.
                </p>
              </>
            ) : (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                Khách hàng chưa có đơn đã giao để đưa vào phân nhóm.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
