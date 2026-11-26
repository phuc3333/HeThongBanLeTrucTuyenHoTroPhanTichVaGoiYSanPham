import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

function DangKy() {
  const [formData, setFormData] = useState({
    email: "",
    matkhau: "",
    xacnhanmatkhau: "",
    hoten: "",
    sdt: "",
    diachi: "",
  });
  const [dangXuLy, setDangXuLy] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const xuLyDangKy = (e) => {
    e.preventDefault();
    setDangXuLy(true);

    fetch("http://127.0.0.1:8000/api/nguoidung/dangky/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          toast.success(data.thong_bao || "Đăng ký thành công! Vui lòng kiểm tra email.");
          navigate("/dangnhap");
        } else {
          const loiDetail = data.detail || Object.values(data).flat().join("\n");
          toast.error(loiDetail || "Đăng ký thất bại.");
        }
      })
      .catch((err) => {
        console.error("Lỗi:", err);
        toast.error("Không thể kết nối máy chủ. Vui lòng thử lại.");
      })
      .finally(() => setDangXuLy(false));
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10 bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-2">Đăng Ký Tài Khoản</h2>
        <p className="text-center text-gray-500 text-sm mb-6">Sử dụng Email làm tài khoản đăng nhập</p>

        <form onSubmit={xuLyDangKy} className="space-y-4">

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email (*)</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
              placeholder="VD: example@gmail.com"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Mật khẩu (*)</label>
            <input
              type="password"
              name="matkhau"
              required
              value={formData.matkhau}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              Xác nhận mật khẩu (*)
            </label>
            <input
              type="password"
              name="xacnhanmatkhau"
              required
              value={formData.xacnhanmatkhau}
              onChange={handleInputChange}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Nhập lại mật khẩu"
            />
          </div>
          <hr className="my-2 border-gray-200" />

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Họ và tên (*)</label>
            <input
              type="text"
              name="hoten"
              required
              value={formData.hoten}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
              placeholder="VD: Nguyễn Văn A"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Số điện thoại</label>
            <input
              type="tel"
              name="sdt"
              value={formData.sdt}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
              placeholder="VD: 0912345678"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Địa chỉ giao hàng</label>
            <input
              type="text"
              name="diachi"
              value={formData.diachi}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm"
              placeholder="Số nhà, Tên đường, Quận/Huyện..."
            />
          </div>

          <button
            type="submit"
            disabled={dangXuLy}
            className={`w-full text-white font-bold py-3.5 rounded-lg transition text-md mt-4 ${
              dangXuLy ? "bg-gray-400 cursor-not-allowed" : "bg-orange-600 hover:bg-orange-700"
            }`}
          >
            {dangXuLy ? "Đang tạo tài khoản..." : "Đăng Ký"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          Đã có tài khoản?{" "}
          <Link to="/dangnhap" className="text-orange-600 font-bold hover:underline">
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DangKy;
