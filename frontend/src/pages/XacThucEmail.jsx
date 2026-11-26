import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function XacThucEmail() {
  const { ma_hoa_id, ma_xac_thuc } = useParams();
  const [trangThai, setTrangThai] = useState("Đang xác thực tài khoản...");
  const [thanhCong, setThanhCong] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/nguoidung/xacthuc/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ma_hoa_id: ma_hoa_id,
        ma_xac_thuc: ma_xac_thuc,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setTrangThai(data.thong_bao || "Xác thực thành công!");
          setThanhCong(true);
        } else {
          setTrangThai(data.loi || "Xác thực thất bại hoặc liên kết đã hết hạn.");
        }
      })
      .catch(() => {
        setTrangThai("Có lỗi xảy ra khi kết nối tới máy chủ.");
      });
  }, [ma_hoa_id, ma_xac_thuc]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border text-center">
        <h2 className="text-2xl font-bold mb-4">Xác Thực Tài Khoản</h2>
        <p className={`mb-6 text-sm ${thanhCong ? "text-green-600 font-semibold" : "text-gray-600"}`}>
          {trangThai}
        </p>

        {thanhCong && (
          <button
            onClick={() => navigate("/dangnhap")}
            className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 px-6 rounded-lg transition"
          >
            Đăng Nhập Ngay
          </button>
        )}
      </div>
    </div>
  );
}

export default XacThucEmail;
