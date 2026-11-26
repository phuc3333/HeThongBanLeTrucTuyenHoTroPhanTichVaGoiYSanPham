import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";

function DatLaiMatKhau() {
  const { maHoaId, maXacThuc } = useParams();

  const [matKhauMoi, setMatKhauMoi] = useState("");
  const [xacNhanMatKhauMoi, setXacNhanMatKhauMoi] = useState("");
  const [loi, setLoi] = useState("");
  const [thanhCong, setThanhCong] = useState(false);
  const [dangGui, setDangGui] = useState(false);

  const xuLyDatLai = async (event) => {
    event.preventDefault();
    setLoi("");
    setDangGui(true);

    try {
      await axiosClient.post("/nguoidung/dat-lai-mat-khau/", {
        maHoaId,
        maXacThuc,
        matKhauMoi,
        xacNhanMatKhauMoi,
      });
      setThanhCong(true);
    } catch (error) {
      const duLieuLoi = error.response?.data;
      setLoi(
        duLieuLoi?.matKhauMoi?.[0] ||
          duLieuLoi?.xacNhanMatKhauMoi?.[0] ||
          duLieuLoi?.detail ||
          "Không đặt lại được mật khẩu. Liên kết có thể đã hết hạn."
      );
    } finally {
      setDangGui(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Đặt mật khẩu mới
        </h1>

        {thanhCong ? (
          <div className="mt-5">
            <p className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.
            </p>
            <Link
              to="/dangnhap"
              className="mt-5 inline-block rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
            >
              Đến trang đăng nhập
            </Link>
          </div>
        ) : (
          <form onSubmit={xuLyDatLai} className="mt-6 space-y-5">
            <label className="block text-sm font-medium text-slate-700">
              Mật khẩu mới
              <input
                type="password"
                value={matKhauMoi}
                onChange={(event) => setMatKhauMoi(event.target.value)}
                autoComplete="new-password"
                required
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Xác nhận mật khẩu mới
              <input
                type="password"
                value={xacNhanMatKhauMoi}
                onChange={(event) =>
                  setXacNhanMatKhauMoi(event.target.value)
                }
                autoComplete="new-password"
                required
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
              />
            </label>

            {loi && (
              <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {loi}
              </p>
            )}

            <button
              type="submit"
              disabled={dangGui}
              className="w-full rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {dangGui ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

export default DatLaiMatKhau;