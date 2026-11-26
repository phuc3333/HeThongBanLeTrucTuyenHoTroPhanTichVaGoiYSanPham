import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";

const THONG_BAO_BAN_DAU = {
  cod: {
    trangThai: "success",
    tieuDe: "Đặt hàng thành công",
    noiDung: "Đơn hàng đã được tiếp nhận. Bạn thanh toán bằng tiền mặt.",
  },
  pending: {
    trangThai: "pending",
    tieuDe: "Đơn hàng đang chờ thanh toán",
    noiDung: "Bạn có thể thanh toán trong Lịch sử đơn hàng trong vòng 24 giờ.",
  },
};

function KetQuaDonHang() {
  const location = useLocation();
  const [ketQua, setKetQua] = useState(() =>
    location.search ? "loading" : location.state?.type || "error"
  );
  const [tieuDe, setTieuDe] = useState("Đang xác thực thanh toán...");
  const [noiDung, setNoiDung] = useState("Vui lòng chờ trong giây lát.");

  useEffect(() => {
    if (!location.search) {
      const thongBao = THONG_BAO_BAN_DAU[location.state?.type];
      setKetQua(thongBao?.trangThai || "error");
      setTieuDe(thongBao?.tieuDe || "Không tìm thấy kết quả đơn hàng");
      setNoiDung(thongBao?.noiDung || "Hãy mở trang này từ luồng đặt hàng hoặc xem lịch sử đơn hàng.");
      return;
    }

    setKetQua("loading");
    setTieuDe("Đang xác thực thanh toán...");
    setNoiDung("Vui lòng chờ trong giây lát.");

    axiosClient
      .get(`/thanhtoan/vnpay-return/${location.search}`)
      .then((res) => {
        if (res.data.success) {
          setKetQua("success");
          setTieuDe("Thanh toán thành công");
          setNoiDung("Đơn hàng đang chờ xác nhận.");
        } else {
          setKetQua(res.data.retry_allowed ? "pending" : "error");
          setTieuDe("Thanh toán chưa thành công");
          setNoiDung(res.data.retry_allowed
            ? "Bạn có thể thanh toán lại trong Lịch sử đơn hàng trước khi hết hạn."
            : "Đơn hàng đã hết hạn. Bạn có thể đặt đơn mới.");
        }
      })
      .catch((err) => {
        setKetQua("error");
        setTieuDe("Chưa xác nhận được thanh toán");
        setNoiDung("Vui lòng xem trạng thái đơn trong Lịch sử đơn hàng trước khi thanh toán lại.");
      });
  }, [location.search, location.state]);

  const iconClass =
    ketQua === "success"
      ? "bg-green-100 text-green-700"
      : ketQua === "pending" || ketQua === "loading"
        ? "bg-amber-100 text-amber-600"
        : "bg-red-100 text-red-600";

  return (
    <div className="min-h-[72vh] flex items-center justify-center px-4 py-10 bg-gray-50">
      <div className="max-w-lg w-full bg-white p-6 sm:p-10 rounded-3xl shadow-xl border border-gray-100 text-center">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 ${iconClass}`}>
          {ketQua === "success" ? <CheckCircle2 size={34} /> :
            ketQua === "pending" || ketQua === "loading" ? <Clock3 size={34} /> : <XCircle size={34} />}
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3">{tieuDe}</h1>
        <p className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
          ketQua === "error"
            ? "bg-red-50 text-red-700 border border-red-100"
            : ketQua === "success"
              ? "bg-green-50 text-green-700 border border-green-100"
              : "bg-amber-50 text-amber-800 border border-amber-100"
        }`}>
          {noiDung}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/lichsudonhang"
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-5 rounded-xl transition shadow-sm"
          >
            Xem lịch sử đơn hàng
          </Link>
          <Link
            to="/"
            className="bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 px-5 rounded-xl border border-gray-200 transition"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </div>
  );
}

export default KetQuaDonHang;
