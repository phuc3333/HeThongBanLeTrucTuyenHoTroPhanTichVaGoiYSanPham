import { useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";

function QuenMatKhau() {
  const [email, setEmail] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [loi, setLoi] = useState("");
  const [dangGui, setDangGui] = useState(false);

  const xuLyGuiYeuCau = async (event) => {
    event.preventDefault();
    setThongBao("");
    setLoi("");
    setDangGui(true);

    try {
      const response = await axiosClient.post(
        "/nguoidung/quen-mat-khau/",
        { email }
      );
      setThongBao(response.data.detail);
    } catch (error) {
      setLoi(
        error.response?.data?.detail ||
          "Chưa gửi được yêu cầu. Vui lòng thử lại sau."
      );
    } finally {
      setDangGui(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
          Hỗ trợ tài khoản
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-800">
          Quên mật khẩu?
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Nhập email đã đăng ký. Nếu tài khoản tồn tại, hướng dẫn đặt lại mật
          khẩu sẽ được gửi đến hộp thư của bạn.
        </p>

        {thongBao && (
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            {thongBao}
          </div>
        )}

        {loi && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {loi}
          </div>
        )}

        <form onSubmit={xuLyGuiYeuCau} className="mt-6 space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="example@gmail.com"
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
            />
          </label>

          <button
            type="submit"
            disabled={dangGui}
            className="w-full rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {dangGui ? "Đang gửi..." : "Gửi hướng dẫn"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          <Link
            to="/dangnhap"
            className="font-semibold text-orange-600 hover:underline"
          >
            Quay lại đăng nhập
          </Link>
        </p>
      </section>
    </main>
  );
}

export default QuenMatKhau;