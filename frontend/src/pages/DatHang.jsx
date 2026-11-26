import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";

const BASE_URL = "http://127.0.0.1:8000";

function DatHang() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [thongTin, setThongTin] = useState({
    hoTen: "",
    sdt: "",
    diaChi: "",
    ghiChu: "",
    phuongThuc: 1,
  });

  const [dangXuLy, setDangXuLy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [gioHang, setGioHang] = useState(null);
  const [dangTaiGioHang, setDangTaiGioHang] = useState(true);

  useEffect(() => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để đặt hàng.");
      navigate("/dangnhap");
      return;
    }

    axiosClient
      .get("/nguoidung/thong-tin-ca-nhan/")
      .then((res) => {
        const data = res.data;
        setThongTin((prev) => ({
          ...prev,
          hoTen: data.ho_ten || data.hoTen || "",
          sdt: data.sdt || "",
          diaChi: data.dia_chi || data.diaChi || "",
        }));
      })
      .catch((err) => console.error("Lỗi lấy thông tin cá nhân:", err))
      .finally(() => setLoading(false));

    axiosClient
      .get("/giohang/")
      .then((res) => {
        const data = res.data;
        const cart = data.results
          ? data.results[0]
          : Array.isArray(data)
          ? data[0]
          : data;
        setGioHang(cart || null);
      })
      .catch((err) => {
        console.error("Lỗi tải giỏ hàng khi xác nhận đơn:", err);
        toast.error("Không thể tải sản phẩm trong giỏ hàng.");
      })
      .finally(() => setDangTaiGioHang(false));
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setThongTin((prev) => ({
      ...prev,
      [name]: name === "phuongThuc" ? Number(value) : value,
    }));
  };

  const chiTietGioHang = gioHang?.chitiet || [];
  const tongTien = chiTietGioHang.reduce(
    (sum, item) => sum + Number(item.thanh_tien ?? Number(item.gia || 0) * Number(item.soluong || 0)),
    0
  );
  const formatTien = (value) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(Number(value || 0));
  const layDuongDanAnh = (path) => {
    if (!path) return "/placeholder.png";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const xuLyDatHang = async (e) => {
    e.preventDefault();
    setDangXuLy(true);

    const payload = {
      ho_ten: thongTin.hoTen,
      sdt: thongTin.sdt,
      dia_chi: thongTin.diaChi,
      ghi_chu: thongTin.ghiChu,
      phuongthuc: thongTin.phuongThuc,
      hoTen: thongTin.hoTen,
      diaChi: thongTin.diaChi,
      ghiChu: thongTin.ghiChu,
    };

    try {
      const res = await axiosClient.post("/donhang/", payload);
      window.dispatchEvent(new Event("giohang-capnhat"));
      const data = res.data;
      const orderId = data.id_donhang || data.id;
      if (thongTin.phuongThuc === 2) {
        try {
          const vnpayRes = await axiosClient.post(`/thanhtoan/vnpay/${orderId}/`);
          const payUrl = vnpayRes.data?.payUrl;
          if (!payUrl) throw new Error("Máy chủ không trả về liên kết VNPay.");
          window.location.assign(payUrl);
        } catch (vnpayErr) {
          console.error("Lỗi tạo link VNPay:", vnpayErr);
          toast.error(
            vnpayErr.response?.data?.detail ||
              "Đơn đã tạo nhưng chưa mở được VNPay. Vui lòng thử thanh toán lại trong lịch sử đơn hàng."
          );
          navigate("/lichsudonhang");
        }
      } else {
        navigate("/donhang/ketqua", {
          state: { type: "cod", idDonHang: orderId },
        });
      }
    } catch (err) {
      console.error("Lỗi đặt hàng:", err);
      toast.error(
        err.response?.data?.detail ||
          err.response?.data?.loi ||
          "Có lỗi xảy ra khi đặt hàng."
      );
    } finally {
      setDangXuLy(false);
    }
  };

  if (loading || dangTaiGioHang) {
    return <div className="text-center mt-12 text-gray-600">Đang tải thông tin...</div>;
  }

  if (chiTietGioHang.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-12 rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">Giỏ hàng đang trống</h2>
        <p className="mt-2 text-gray-600">Hãy thêm sản phẩm trước khi đặt hàng.</p>
        <Link to="/giohang" className="mt-5 inline-flex rounded-lg bg-orange-600 px-5 py-2.5 font-semibold text-white hover:bg-orange-700">
          Quay lại giỏ hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#f8f7f4] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-3 flex items-center gap-2 text-xs text-stone-500" aria-label="Đường dẫn">
          <Link to="/" className="hover:text-orange-700">Trang chủ</Link>
          <span>/</span>
          <Link to="/giohang" className="hover:text-orange-700">Giỏ hàng</Link>
          <span>/</span>
          <span className="font-medium text-stone-800">Đặt hàng</span>
        </nav>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">Đặt hàng</h1>
          <Link to="/giohang" className="text-sm font-semibold text-orange-800 hover:text-orange-950 hover:underline">
            Quay lại giỏ hàng
          </Link>
        </div>

        <form onSubmit={xuLyDatHang} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="space-y-5">
            <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold text-stone-900">Thông tin nhận hàng</h2>
              <p className="mt-1 text-sm text-stone-500">Vui lòng kiểm tra thông tin trước khi đặt hàng.</p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-stone-700">
                  Họ và tên <span className="text-orange-700">*</span>
                  <input
                    type="text"
                    name="hoTen"
                    required
                    value={thongTin.hoTen}
                    onChange={handleInputChange}
                    className="mt-1.5 w-full rounded-md border border-stone-300 px-3 py-2.5 text-sm outline-none transition focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                    placeholder="Nhập họ tên người nhận"
                  />
                </label>
                <label className="block text-sm font-medium text-stone-700">
                  Số điện thoại <span className="text-orange-700">*</span>
                  <input
                    type="tel"
                    name="sdt"
                    required
                    value={thongTin.sdt}
                    onChange={handleInputChange}
                    className="mt-1.5 w-full rounded-md border border-stone-300 px-3 py-2.5 text-sm outline-none transition focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                    placeholder="Nhập số điện thoại"
                  />
                </label>
              </div>

              <label className="mt-4 block text-sm font-medium text-stone-700">
                Địa chỉ giao hàng <span className="text-orange-700">*</span>
                <textarea
                  name="diaChi"
                  required
                  rows={3}
                  value={thongTin.diaChi}
                  onChange={handleInputChange}
                  className="mt-1.5 w-full resize-y rounded-md border border-stone-300 px-3 py-2.5 text-sm outline-none transition focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện"
                />
              </label>

              <label className="mt-4 block text-sm font-medium text-stone-700">
                Ghi chú <span className="font-normal text-stone-400">(không bắt buộc)</span>
                <textarea
                  name="ghiChu"
                  rows={2}
                  value={thongTin.ghiChu}
                  onChange={handleInputChange}
                  className="mt-1.5 w-full resize-y rounded-md border border-stone-300 px-3 py-2.5 text-sm outline-none transition focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                  placeholder="Ghi chú cho người giao hàng"
                />
              </label>
              <p className="mt-3 text-xs text-stone-500">* Thông tin bắt buộc để giao hàng.</p>
            </section>

            <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold text-stone-900">Phương thức thanh toán</h2>
              <div className="mt-4 space-y-3">
                {[
                  { value: 1, title: "Thanh toán khi nhận hàng (COD)", description: "Thanh toán cho shipper khi nhận hàng." },
                  { value: 2, title: "Thanh toán qua VNPay", description: "Thanh toán trực tuyến qua cổng VNPay." },
                ].map((method) => {
                  const selected = thongTin.phuongThuc === method.value;
                  return (
                    <label
                      key={method.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition ${selected ? "border-orange-500 bg-amber-50" : "border-stone-200 hover:border-orange-300"}`}
                    >
                      <input
                        type="radio"
                        name="phuongThuc"
                        value={method.value}
                        checked={selected}
                        onChange={handleInputChange}
                        className="mt-0.5 h-4 w-4 accent-orange-700"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-stone-800">{method.title}</span>
                        <span className="mt-0.5 block text-xs text-stone-500">{method.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-stone-900">Tóm tắt đơn hàng</h2>
              <span className="text-xs text-stone-500">
                {chiTietGioHang.length} sản phẩm · {chiTietGioHang.reduce((sum, item) => sum + Number(item.soluong || 0), 0)} món
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-stone-50 text-xs text-stone-500">
                    <th className="px-2.5 py-2.5 font-medium">Sản phẩm</th>
                    <th className="px-2.5 py-2.5 text-center font-medium">SL</th>
                    <th className="px-2.5 py-2.5 text-right font-medium">Đơn giá</th>
                    <th className="px-2.5 py-2.5 text-right font-medium">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {chiTietGioHang.map((item) => (
                    <tr key={item.id} className="border-b border-stone-200 last:border-b-0">
                      <td className="px-2.5 py-4 font-medium text-stone-800">{item.tensanpham}</td>
                      <td className="px-2.5 py-4 text-center text-stone-700">{item.soluong}</td>
                      <td className="px-2.5 py-4 text-right text-stone-700">{formatTien(item.gia)}</td>
                      <td className="px-2.5 py-4 text-right font-semibold text-stone-800">
                        {formatTien(item.thanh_tien ?? Number(item.gia || 0) * Number(item.soluong || 0))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 space-y-2 border-t border-stone-100 pt-3 text-sm">
              <div className="flex justify-between text-stone-500">
                <span>Tạm tính</span>
                <span>{formatTien(tongTien)}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3.5 py-3.5">
                <span className="font-bold text-stone-800">Tổng tiền</span>
                <span className="text-xl font-extrabold text-orange-800">{formatTien(tongTien)}</span>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs text-stone-500">
                {thongTin.phuongThuc === 1
                  ? `Thanh toán ${formatTien(tongTien)} khi nhận hàng.`
                  : `Thanh toán trực tuyến ${formatTien(tongTien)} qua VNPay.`}
              </p>
              <button
                type="submit"
                disabled={dangXuLy || chiTietGioHang.length === 0}
                className={`w-full rounded-md px-4 py-3 text-sm font-bold text-white transition ${dangXuLy ? "cursor-not-allowed bg-stone-400" : "bg-[#a94c1f] hover:bg-[#883a18]"}`}
              >
                {dangXuLy ? "Đang xử lý..." : thongTin.phuongThuc === 1 ? "Đặt hàng" : "Tiến hành thanh toán"}
              </button>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}

export default DatHang;
