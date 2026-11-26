import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";
import HinhAnhSanPham from "../components/HinhAnhSanPham";

function ChiTietSanPham() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [sanPham, setSanPham] = useState(null);
  const [loading, setLoading] = useState(true);
  const [soLuong, setSoLuong] = useState(1);
  const [sanPhamGoiY, setSanPhamGoiY] = useState([]);

  useEffect(() => {
    setLoading(true);
    axiosClient
      .get(`sanpham/${id}/`)
      .then((res) => {
        setSanPham(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi lấy chi tiết sản phẩm:", err);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    axiosClient
      .get(`goiy/sanpham/${id}/`)
      .then((res) => setSanPhamGoiY(res.data || []))
      .catch((err) => {
        console.error("Lỗi tải sản phẩm gợi ý:", err);
        setSanPhamGoiY([]);
      });
  }, [id]);

  const handleTang = () => {
    if (sanPham && soLuong < sanPham.soluong) setSoLuong((prev) => prev + 1);
  };

  const handleGiam = () => {
    if (soLuong > 1) setSoLuong((prev) => prev - 1);
  };

  const themVaoGio = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
      navigate("/dangnhap");
      return;
    }

    try {
      const res = await axiosClient.post("giohang/them/", {
        idsanpham: sanPham.id,
        soluong: soLuong,
      });
      window.dispatchEvent(new Event("giohang-capnhat"));
      toast.success(res.data.thong_bao || "Đã thêm sản phẩm vào giỏ hàng!");
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
        navigate("/dangnhap");
      } else {
        toast.error(err.response?.data?.loi || "Lỗi thêm vào giỏ hàng!");
      }
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-500">Đang tải dữ liệu sản phẩm...</div>;
  }

  if (!sanPham) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-xl shadow text-center border">
        <h2 className="text-xl font-bold text-red-500 mb-4">Sản phẩm không tồn tại!</h2>
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
        >
          Quay về Trang chủ
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-gray-600 hover:text-orange-700 flex items-center gap-1 font-medium transition"
      >
        ← Quay lại
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">

        <div>
          <HinhAnhSanPham danhSachAnh={sanPham.danh_sach_anh} />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            {sanPham.tendanhmuc && (
              <span className="inline-block bg-orange-100 text-orange-800 text-xs font-semibold px-2.5 py-1 rounded-full mb-3">
                {sanPham.tendanhmuc}
              </span>
            )}
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
              {sanPham.tensanpham}
            </h1>
            <div className="text-2xl font-bold text-orange-600 mb-4">
              {Number(sanPham.gia).toLocaleString("vi-VN")} đ
            </div>
            <div className="mb-4 text-sm text-gray-600">
              Tình trạng:{" "}
              {sanPham.soluong > 0 ? (
                <span className="text-orange-600 font-bold">
                  Còn hàng ({sanPham.soluong} sản phẩm)
                </span>
              ) : (
                <span className="text-red-500 font-bold">Hết hàng</span>
              )}
            </div>

            <div className="border-t pt-4 mb-6">
              <h3 className="font-semibold text-gray-700 mb-2">Mô tả sản phẩm:</h3>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                {sanPham.mota || "Chưa có mô tả chi tiết."}
              </p>
            </div>
          </div>

          {sanPham.soluong > 0 && (
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">Số lượng:</span>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={handleGiam}
                    disabled={soLuong <= 1}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 font-bold"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 font-semibold text-gray-800 min-w-[40px] text-center">
                    {soLuong}
                  </span>
                  <button
                    onClick={handleTang}
                    disabled={soLuong >= sanPham.soluong}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={themVaoGio}
                className="w-full py-3 bg-orange-600 text-white font-semibold rounded-xl hover:bg-orange-700 transition shadow-md flex justify-center items-center gap-2"
              >
                🛒 Thêm {soLuong} sản phẩm vào giỏ
              </button>
            </div>
          )}
        </div>
      </div>

      {sanPhamGoiY.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-gray-800">Sản phẩm thường được mua kèm</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {sanPhamGoiY.map(({ sanpham: sp }) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => navigate(`/sanpham/${sp.id}`)}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-40 items-center justify-center bg-gray-50 p-3">
                  {(sp.danh_sach_anh?.[0] || sp.hinh) ? (
                    <img
                      src={sp.danh_sach_anh?.[0] || sp.hinh}
                      alt={sp.tensanpham}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-sm text-gray-400">Chưa có hình ảnh</span>
                  )}
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 min-h-10 text-sm font-medium text-gray-800">
                    {sp.tensanpham}
                  </p>
                  <p className="mt-2 font-bold text-orange-700">
                    {Number(sp.gia).toLocaleString("vi-VN")} đ
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ChiTietSanPham;
