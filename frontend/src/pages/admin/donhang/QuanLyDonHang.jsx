import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient";
import toast from "react-hot-toast";
import {
  Search,
  Eye,
  X,
  MapPin,
  Phone,
  User,
  CreditCard,
  CheckCircle,
  XCircle,
} from "lucide-react";

const TRANG_THAI_MAP = {
  1: { label: "Chờ xác nhận", color: "bg-orange-50 text-stone-700 border-orange-200" },
  2: { label: "Đã xác nhận", color: "bg-green-50 text-green-700 border-green-200" },
  3: { label: "Đã hủy đơn", color: "bg-red-50 text-red-700 border-red-200" },
  4: { label: "Chờ thanh toán", color: "bg-amber-50 text-amber-700 border-amber-200" },
  5: { label: "Đang giao", color: "bg-amber-50 text-amber-800 border-amber-200" },
  6: { label: "Đã giao", color: "bg-green-50 text-green-700 border-green-200" },
  7: { label: "Giao thất bại", color: "bg-red-50 text-red-700 border-red-200" },
};

const PHUONG_THUC_MAP = { 1: "COD (Tiền mặt)", 2: "VNPay" };
const TRANG_THAI_THANH_TOAN_MAP = {
  1: { label: "Chờ thanh toán", color: "bg-amber-50 text-amber-700 border-amber-200" },
  2: { label: "Đã thanh toán", color: "bg-green-50 text-green-700 border-green-200" },
  3: { label: "Thất bại / đã hủy", color: "bg-red-50 text-red-700 border-red-200" },
};

const layThanhToanGanNhat = (donHang) =>
  [...(donHang.thanhtoan || [])].sort((a, b) => Number(b.id) - Number(a.id))[0] || null;

function QuanLyDonHang() {
  const [danhSachDonHang, setDanhSachDonHang] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [tuKhoa, setTuKhoa] = useState("");
  const [tabTrangThai, setTabTrangThai] = useState("ALL");
  const [donHangChon, setDonHangChon] = useState(null);
  const [danhSachShipper, setDanhSachShipper] = useState([]);
  const [shipperChon, setShipperChon] = useState("");
  const [xacNhanHuyThatBai, setXacNhanHuyThatBai] = useState(false);

  const layDanhSachDonHang = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("admin/donhang/");
      setDanhSachDonHang(res.data.results || res.data);
    } catch (error) {
      console.error("Lỗi tải đơn hàng:", error);
      toast.error("Không thể tải danh sách đơn hàng.");
    } finally {
      setLoading(false);
    }
  };

  const layDanhSachShipper = async () => {
    try {
      const res = await axiosClient.get("giaohang/admin/shipper/");
      setDanhSachShipper(res.data);
    } catch (error) {
      console.error("Lỗi tải shipper:", error);
      toast.error("Không thể tải danh sách shipper.");
    }
  };

  useEffect(() => {
    layDanhSachDonHang();
    layDanhSachShipper();
  }, []);

  const thayDoiTrangThai = async (id, trangThaiMoi) => {
    setUpdating(true);
    try {
      await axiosClient.patch(`admin/donhang/${id}/capnhattrangthai/`, {
        trangthai: trangThaiMoi,
      });

      toast.success(
        trangThaiMoi === 2
          ? "Đã xác nhận đơn hàng thành công!"
          : "Đã hủy đơn hàng!"
      );

      setDanhSachDonHang((prev) =>
        prev.map((dh) => (dh.id === id ? { ...dh, trangthai: Number(trangThaiMoi) } : dh))
      );

      if (donHangChon && donHangChon.id === id) {
        setDonHangChon((prev) => ({ ...prev, trangthai: Number(trangThaiMoi) }));
      }
    } catch (error) {
      console.error("Lỗi cập nhật trạng thái:", error);
      toast.error("Cập nhật trạng thái thất bại!");
    } finally {
      setUpdating(false);
    }
  };

  const phanCongDonHang = async () => {
    if (!shipperChon) {
      toast.error("Vui lòng chọn shipper.");
      return;
    }

    setUpdating(true);
    try {
      const donHangId = donHangChon.id;
      await axiosClient.post(
        `giaohang/admin/donhang/${donHangId}/phan-cong/`,
        { idshipper: Number(shipperChon) }
      );

      toast.success("Đã phân công shipper và chuyển đơn sang đang giao.");
      setDonHangChon(null);
      setShipperChon("");
      await layDanhSachDonHang();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Không thể phân công shipper."
      );
    } finally {
      setUpdating(false);
    }
  };

  const huyDonGiaoThatBai = async () => {
    if (!donHangChon) return;

    setUpdating(true);
    try {
      const response = await axiosClient.post(
        `admin/donhang/${donHangChon.id}/huy-giao-that-bai/`
      );
      if (response.data.can_hoan_tien) {
        toast.success(
          "Đã hủy đơn và hoàn tồn kho. Đơn VNPay đã thanh toán cần được hoàn tiền thủ công."
        );
      } else {
        toast.success("Đã hủy đơn giao thất bại và hoàn tồn kho.");
      }
      setXacNhanHuyThatBai(false);
      setDonHangChon(null);
      await layDanhSachDonHang();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Không thể hủy đơn giao thất bại."
      );
    } finally {
      setUpdating(false);
    }
  };

  const donHangDaLoc = danhSachDonHang.filter((dh) => {
    const khopTuKhoa =
      dh.id.toString().includes(tuKhoa) ||
      dh.hoten.toLowerCase().includes(tuKhoa.toLowerCase()) ||
      dh.sdt.includes(tuKhoa);

    const khopTrangThai =
      tabTrangThai === "ALL" || dh.trangthai === Number(tabTrangThai);

    return khopTuKhoa && khopTrangThai;
  });

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý đơn hàng</h1>
          <p className="text-sm text-gray-500">Duyệt và xử lý các đơn hàng từ khách hàng</p>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={tuKhoa}
              onChange={(e) => setTuKhoa(e.target.value)}
              placeholder="Tìm theo Mã đơn, Tên, SĐT..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm outline-none transition focus:border-orange-500"
            />
          </div>
          <button
            type="button"
            onClick={layDanhSachDonHang}
            disabled={loading}
            className="shrink-0 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {loading ? "Đang tải..." : "Làm mới"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setTabTrangThai("ALL")}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
            tabTrangThai === "ALL"
              ? "bg-orange-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Tất cả ({danhSachDonHang.length})
        </button>

        {[1, 2, 3, 4, 5, 6, 7].map((key) => {
          const tt = TRANG_THAI_MAP[key];
          const soLuong = danhSachDonHang.filter((dh) => dh.trangthai === key).length;

          return (
            <button
              key={key}
              onClick={() => setTabTrangThai(key)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                tabTrangThai === key
                  ? "bg-orange-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tt.label} ({soLuong})
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b border-gray-100 text-xs font-semibold uppercase text-gray-500">
            <tr>
              <th className="p-4">Mã đơn</th>
              <th className="p-4">Khách hàng</th>
              <th className="p-4">Ngày đặt</th>
              <th className="p-4">Tổng tiền</th>
              <th className="p-4">Trạng thái</th>
              <th className="p-4">Phương thức</th>
              <th className="p-4 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {loading ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-gray-500">
                  Đang tải danh sách đơn hàng...
                </td>
              </tr>
            ) : donHangDaLoc.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-gray-500">
                  Không tìm thấy đơn hàng phù hợp.
                </td>
              </tr>
            ) : (
              donHangDaLoc.map((item) => {
                const tt = TRANG_THAI_MAP[item.trangthai] || {
                  label: `Không rõ (${item.trangthai})`,
                  color: "bg-gray-50 text-gray-700 border-gray-200",
                };
                const thanhToan = layThanhToanGanNhat(item);

                return (
                  <tr key={item.id} className="hover:bg-gray-50/60 transition">
                    <td className="p-4 font-bold text-gray-900">#{item.id}</td>
                    <td className="p-4">
                      <div className="font-medium text-gray-800">{item.hoten}</div>
                      <div className="text-xs text-gray-500">{item.sdt}</div>
                    </td>
                    <td className="p-4 text-gray-600">
                      {new Date(item.ngaydat).toLocaleDateString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="p-4 font-semibold text-orange-600">
                      {Number(item.tongtien).toLocaleString("vi-VN")} đ
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${tt.color}`}>
                        {tt.label}
                      </span>
                    </td>
                    <td className="p-4 text-gray-700">
                      {thanhToan
                        ? PHUONG_THUC_MAP[thanhToan.phuongthuc] || `Không rõ (mã ${thanhToan.phuongthuc})`
                        : "Chưa có dữ liệu"}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => {
                          setShipperChon("");
                          setXacNhanHuyThatBai(false);
                          setDonHangChon(item);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-200 transition"
                      >
                        <Eye size={15} />
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {donHangChon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl flex flex-col justify-between">
            <div>

              <div className="flex items-center justify-between border-b pb-4 mb-4">
                <div>
                      <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-gray-800">
                      Chi tiết đơn hàng #{donHangChon.id}
                    </h3>
                    <span className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${TRANG_THAI_MAP[donHangChon.trangthai]?.color || "bg-gray-50 text-gray-700 border-gray-200"}`}>
                      {TRANG_THAI_MAP[donHangChon.trangthai]?.label || `Không rõ (${donHangChon.trangthai})`}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Đặt lúc: {new Date(donHangChon.ngaydat).toLocaleString("vi-VN")}
                  </p>
                </div>
                <button
                  onClick={() => setDonHangChon(null)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 rounded-xl bg-gray-50 p-4 border border-gray-100 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-700 font-semibold">
                    <User size={16} className="text-orange-600" />
                    <span>{donHangChon.hoten}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone size={16} className="text-orange-600" />
                    <span>{donHangChon.sdt}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-gray-600">
                    <MapPin size={16} className="text-orange-600 shrink-0 mt-0.5" />
                    <span>{donHangChon.diachigiaohang}</span>
                  </div>
                </div>
              </div>

              {donHangChon.giaohang && (
                <div className="mb-6 rounded-xl border border-amber-100 bg-amber-50/70 p-4 text-sm text-gray-700">
                  <h4 className="mb-2 font-semibold text-amber-900">Thông tin giao hàng</h4>
                  <div className="grid gap-1 sm:grid-cols-2">
                    <p>Shipper: <strong>{donHangChon.giaohang.email_shipper}</strong></p>
                    <p>
                      Phân công lúc: {new Date(donHangChon.giaohang.thoigianphancong).toLocaleString("vi-VN")}
                    </p>
                    {donHangChon.giaohang.thoigiangiaothanhcong && (
                      <p>
                        Giao xong lúc: {new Date(donHangChon.giaohang.thoigiangiaothanhcong).toLocaleString("vi-VN")}
                      </p>
                    )}
                    {donHangChon.giaohang.ghichu && (
                      <p>Ghi chú: {donHangChon.giaohang.ghichu}</p>
                    )}
                  </div>
                  {donHangChon.giaohang.anhxacnhan && (
                    <a
                      href={donHangChon.giaohang.anhxacnhan}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-3 font-semibold text-orange-800 hover:underline"
                    >
                      <img
                        src={donHangChon.giaohang.anhxacnhan}
                        alt={`Ảnh giao hàng đơn ${donHangChon.id}`}
                        className="h-16 w-16 rounded-lg border border-amber-200 object-cover"
                      />
                      Xem ảnh xác nhận giao hàng
                    </a>
                  )}
                  {donHangChon.giaohang.lich_su_that_bai?.length > 0 && (
                    <div className="mt-4 border-t border-amber-200 pt-4">
                      <h5 className="mb-3 font-semibold text-red-800">
                        Lịch sử giao không thành công
                      </h5>
                      <div className="space-y-3">
                        {donHangChon.giaohang.lich_su_that_bai.map((lan, index) => (
                          <div
                            key={lan.id}
                            className="rounded-lg border border-red-100 bg-white p-3"
                          >
                            <p className="font-semibold text-gray-800">
                              Lần {donHangChon.giaohang.lich_su_that_bai.length - index}: {lan.lydo}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Shipper: {lan.email_shipper} · {new Date(lan.thoigian).toLocaleString("vi-VN")}
                            </p>
                            {lan.ghichu && <p className="mt-2 text-sm text-gray-700">{lan.ghichu}</p>}
                            {lan.anhbangchung && (
                              <a
                                href={lan.anhbangchung}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-block"
                              >
                                <img
                                  src={lan.anhbangchung}
                                  alt={`Bằng chứng giao thất bại lần ${index + 1}`}
                                  className="h-20 rounded-lg border object-cover"
                                />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <h4 className="font-semibold text-gray-800 mb-3 text-sm">Sản phẩm đã đặt</h4>
              <div className="overflow-hidden rounded-lg border border-gray-100 mb-6">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
                    <tr>
                      <th className="p-3">Sản phẩm</th>
                      <th className="p-3">Đơn giá</th>
                      <th className="p-3 text-center">Số lượng</th>
                      <th className="p-3 text-right">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {donHangChon.chitiet?.map((sp) => (
                      <tr key={sp.id}>
                        <td className="p-3 flex items-center gap-3">
                          {sp.hinh && (
                            <img
                              src={sp.hinh}
                              alt={sp.tensanpham}
                              className="w-10 h-10 object-cover rounded border"
                            />
                          )}
                          <span className="font-medium text-gray-800">{sp.tensanpham}</span>
                        </td>
                        <td className="p-3">{Number(sp.dongia).toLocaleString("vi-VN")} đ</td>
                        <td className="p-3 text-center">{sp.soluong}</td>
                        <td className="p-3 text-right font-medium text-gray-800">
                          {Number(sp.thanhtien).toLocaleString("vi-VN")} đ
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(() => {
                const thanhToan = layThanhToanGanNhat(donHangChon);
                const trangThaiThanhToan = thanhToan
                  ? TRANG_THAI_THANH_TOAN_MAP[thanhToan.trangthai]
                  : null;
                return (
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-orange-50/60 border border-orange-100 rounded-xl p-4 mb-6">
                <div className="text-sm space-y-2">
                  <div className="flex items-center gap-2 font-medium text-gray-700">
                    <CreditCard size={16} className="text-orange-600" />
                    <span>
                      Phương thức:{" "}
                      <strong className="text-gray-900">
                        {thanhToan
                          ? PHUONG_THUC_MAP[thanhToan.phuongthuc] || `Không rõ (mã ${thanhToan.phuongthuc})`
                          : "Chưa có dữ liệu thanh toán"}
                      </strong>
                    </span>
                  </div>
                  <div className="text-gray-700">
                    Trạng thái thanh toán:{" "}
                    {thanhToan ? (
                      <span className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold ${trangThaiThanhToan?.color || "bg-gray-50 text-gray-700 border-gray-200"}`}>
                        {trangThaiThanhToan?.label || `Không rõ (mã ${thanhToan.trangthai})`}
                      </span>
                    ) : <strong>Chưa có dữ liệu</strong>}
                  </div>
                  {thanhToan?.magiaodich && (
                    <div className="text-xs text-gray-500">Mã giao dịch: {thanhToan.magiaodich}</div>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500">Tổng cộng thanh toán:</span>
                  <div className="text-xl font-bold text-red-600">
                    {Number(donHangChon.tongtien).toLocaleString("vi-VN")} đ
                  </div>
                </div>
              </div>
                );
              })()}
              {donHangChon.trangthai === 7 && xacNhanHuyThatBai && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                  <p className="font-semibold">Xác nhận hủy đơn giao thất bại?</p>
                  <p className="mt-1">
                    Tồn kho sẽ được hoàn lại. Nếu đơn đã thanh toán VNPay, khoản tiền cần được hoàn thủ công.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setXacNhanHuyThatBai(false)}
                      disabled={updating}
                      className="rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold text-red-800"
                    >
                      Quay lại
                    </button>
                    <button
                      type="button"
                      onClick={huyDonGiaoThatBai}
                      disabled={updating}
                      className="rounded-lg bg-red-700 px-3 py-2 font-semibold text-white disabled:opacity-50"
                    >
                      {updating ? "Đang hủy..." : "Xác nhận hủy đơn"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDonHangChon(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
              >
                Đóng
              </button>

              <div className="flex items-center gap-2">

                {donHangChon.trangthai === 1 ? (
                  <>
                    <button
                      disabled={updating}
                      onClick={() => thayDoiTrangThai(donHangChon.id, 3)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Hủy đơn
                    </button>
                    <button
                      disabled={updating}
                      onClick={() => thayDoiTrangThai(donHangChon.id, 2)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 transition disabled:opacity-50 shadow-sm"
                    >
                      <CheckCircle size={16} />
                      Xác nhận đơn hàng
                    </button>
                  </>
                ) : donHangChon.trangthai === 2 || donHangChon.trangthai === 7 ? (
                  <>
                    {donHangChon.trangthai === 7 && (
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => setXacNhanHuyThatBai(true)}
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        Hủy đơn
                      </button>
                    )}
                    <select
                      value={shipperChon}
                      onChange={(event) => setShipperChon(event.target.value)}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    >
                      <option value="">Chọn shipper</option>
                      {danhSachShipper.map((shipper) => (
                        <option key={shipper.id} value={shipper.id}>
                          {shipper.email}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={updating || danhSachShipper.length === 0}
                      onClick={phanCongDonHang}
                      className="rounded-lg bg-[#c94f24] px-4 py-2 text-sm font-medium text-white hover:bg-[#a83f1d] disabled:opacity-50"
                    >
                      {donHangChon.trangthai === 7
                        ? "Phân công giao lại"
                        : "Phân công và bắt đầu giao"}
                    </button>
                  </>
                ) : donHangChon.trangthai === 4 ? (
                  <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                    Đơn đang chờ thanh toán VNPay
                  </span>
                ) : donHangChon.trangthai === 5 ? (
                  <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                    Đơn hàng đang được giao
                  </span>
                ) : donHangChon.trangthai === 6 ? (
                  <span className="text-xs font-semibold text-green-700 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                    Đơn hàng đã giao thành công
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-red-700 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
                    Đã hủy đơn
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuanLyDonHang;
