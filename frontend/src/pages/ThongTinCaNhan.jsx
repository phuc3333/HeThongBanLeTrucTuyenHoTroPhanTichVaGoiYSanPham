import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function ThongTinCaNhan() {
  const { capNhatUser } = useAuth();

  const [form, setForm] = useState({
    hoTen: "",
    sdt: "",
    diaChi: "",
  });
  const [matKhau, setMatKhau] = useState({
    matKhauHienTai: "",
    matKhauMoi: "",
    xacNhanMatKhauMoi: "",
  });
  const [dangDoiMatKhau, setDangDoiMatKhau] = useState(false);
  const [dangTai, setDangTai] = useState(true);
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    const taiThongTin = async () => {
      try {
        const response = await axiosClient.get(
          "/nguoidung/thong-tin-ca-nhan/"
        );

        setForm({
          hoTen: response.data.hoTen || "",
          sdt: response.data.sdt || "",
          diaChi: response.data.diaChi || "",
        });
      } catch (error) {
        toast.error("Không tải được thông tin cá nhân.");
      } finally {
        setDangTai(false);
      }
    };

    taiThongTin();
  }, []);

  const capNhatTruong = (event) => {
    const { name, value } = event.target;
    setForm((formCu) => ({ ...formCu, [name]: value }));
  };

  const xuLyLuu = async (event) => {
    event.preventDefault();
    setDangLuu(true);

    try {
      const response = await axiosClient.patch(
        "/nguoidung/thong-tin-ca-nhan/",
        form
      );

      setForm({
        hoTen: response.data.hoTen || "",
        sdt: response.data.sdt || "",
        diaChi: response.data.diaChi || "",
      });
      capNhatUser({ ho_ten: response.data.hoTen });
      toast.success("Đã cập nhật thông tin.");
    } catch (error) {
      toast.error("Không cập nhật được thông tin.");
    } finally {
      setDangLuu(false);
    }
  };
const capNhatTruongMatKhau = (event) => {
  const { name, value } = event.target;
  setMatKhau((duLieuCu) => ({ ...duLieuCu, [name]: value }));
};

const xuLyDoiMatKhau = async (event) => {
  event.preventDefault();
  setDangDoiMatKhau(true);

  try {
    await axiosClient.post("/nguoidung/doi-mat-khau/", matKhau);

    setMatKhau({
      matKhauHienTai: "",
      matKhauMoi: "",
      xacNhanMatKhauMoi: "",
    });
    toast.success("Đổi mật khẩu thành công.");
  } catch (error) {
    toast.error("Không đổi được mật khẩu. Kiểm tra lại thông tin đã nhập.");
  } finally {
    setDangDoiMatKhau(false);
  }
};
  if (dangTai) {
    return <p className="mx-auto max-w-3xl p-8">Đang tải thông tin...</p>;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Thông tin tài khoản
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Cập nhật thông tin liên hệ của bạn.
        </p>

        <form onSubmit={xuLyLuu} className="mt-6 space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            Họ và tên
            <input
              name="hoTen"
              value={form.hoTen}
              onChange={capNhatTruong}
              required
              maxLength={100}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Số điện thoại
            <input
              name="sdt"
              value={form.sdt}
              onChange={capNhatTruong}
              maxLength={20}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Địa chỉ
            <textarea
              name="diaChi"
              value={form.diaChi}
              onChange={capNhatTruong}
              maxLength={255}
              rows={3}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
            />
          </label>

          <button
            type="submit"
            disabled={dangLuu}
            className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {dangLuu ? "Đang lưu..." : "Lưu thông tin"}
          </button>
        </form>
      </section>
      <section className="mt-6 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-bold text-slate-800">
          Đổi mật khẩu
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Nhập mật khẩu hiện tại và chọn mật khẩu mới.
        </p>

        <form onSubmit={xuLyDoiMatKhau} className="mt-6 space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            Mật khẩu hiện tại
            <input
              type="password"
              name="matKhauHienTai"
              value={matKhau.matKhauHienTai}
              onChange={capNhatTruongMatKhau}
              autoComplete="current-password"
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Mật khẩu mới
            <input
              type="password"
              name="matKhauMoi"
              value={matKhau.matKhauMoi}
              onChange={capNhatTruongMatKhau}
              autoComplete="new-password"
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Xác nhận mật khẩu mới
            <input
              type="password"
              name="xacNhanMatKhauMoi"
              value={matKhau.xacNhanMatKhauMoi}
              onChange={capNhatTruongMatKhau}
              autoComplete="new-password"
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
            />
          </label>

          <button
            type="submit"
            disabled={dangDoiMatKhau}
            className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {dangDoiMatKhau ? "Đang đổi..." : "Đổi mật khẩu"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default ThongTinCaNhan;