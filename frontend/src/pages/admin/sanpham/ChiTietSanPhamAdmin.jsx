import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ImageOff,
  Layers3,
  Package,
  Pencil,
  ShoppingBag,
} from "lucide-react";

import api from "../../../services/api";
import Button from "../../../components/common/Button";
import Loading from "../../../components/Loading";

const BASE_URL = "http://127.0.0.1:8000";

const layDuongDanAnh = (duongDan) => {
  if (!duongDan) return "";
  if (/^(https?:|blob:)/i.test(duongDan)) return duongDan;
  if (duongDan.startsWith("/")) return `${BASE_URL}${duongDan}`;
  return `${BASE_URL}/media/${duongDan}`;
};

const dinhDangGia = (gia) =>
  `${Number(gia || 0).toLocaleString("vi-VN")} đ`;

export default function ChiTietSanPhamAdmin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sanPham, setSanPham] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");

  useEffect(() => {
    let conHieuLuc = true;

    const taiSanPham = async () => {
      setDangTai(true);
      setLoi("");
      try {
        const response = await api.get(`admin/sanpham/${id}/`);
        if (conHieuLuc) setSanPham(response.data);
      } catch (error) {
        console.error("Lỗi tải chi tiết sản phẩm:", error.response?.data || error);
        if (conHieuLuc) {
          setLoi(
            error.response?.data?.detail || "Không thể tải thông tin sản phẩm."
          );
        }
      } finally {
        if (conHieuLuc) setDangTai(false);
      }
    };

    taiSanPham();
    return () => {
      conHieuLuc = false;
    };
  }, [id]);

  if (dangTai) return <Loading noiDung="Đang tải chi tiết sản phẩm..." />;

  if (loi || !sanPham) {
    return (
      <section className="mx-auto max-w-3xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <p className="font-medium text-red-700">{loi || "Không tìm thấy sản phẩm."}</p>
        <Button className="mt-5" variant="outline" onClick={() => navigate("/admin/sanpham")}>
          <ArrowLeft size={16} /> Quay lại danh sách
        </Button>
      </section>
    );
  }

  const anhChinh = layDuongDanAnh(sanPham.hinh);
  const anhPhu = sanPham.danh_sach_anh || [];
  const dangKinhDoanh = Number(sanPham.trangthai) === 1;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-orange-800">Quản lý sản phẩm</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">Chi tiết sản phẩm</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/admin/sanpham")}>
            <ArrowLeft size={16} /> Danh sách
          </Button>
          <Button onClick={() => navigate(`/admin/sanpham/${id}/sua`)}>
            <Pencil size={16} /> Chỉnh sửa
          </Button>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex aspect-[4/3] items-center justify-center bg-stone-50 p-5">
            {anhChinh ? (
              <img
                src={anhChinh}
                alt={sanPham.tensanpham}
                className="h-full w-full rounded-xl object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <ImageOff size={38} />
                <span className="text-sm">Sản phẩm chưa có ảnh đại diện</span>
              </div>
            )}
          </div>
          {anhPhu.length > 0 && (
            <div className="grid grid-cols-4 gap-3 border-t border-gray-100 p-4 sm:grid-cols-5">
              {anhPhu.map((anh) => (
                <img
                  key={anh.id}
                  src={layDuongDanAnh(anh.hinh)}
                  alt={`Ảnh phụ của ${sanPham.tensanpham}`}
                  className="aspect-square w-full rounded-lg border border-gray-200 bg-white object-cover"
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
              Mã sản phẩm: #{sanPham.id}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                dangKinhDoanh
                  ? "bg-green-50 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {dangKinhDoanh ? "Đang kinh doanh" : "Tạm ẩn"}
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-bold leading-tight text-gray-900">
              {sanPham.tensanpham}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
              <Layers3 size={16} /> {sanPham.tendanhmuc || "Chưa phân loại"}
            </p>
          </div>

          <p className="text-3xl font-bold text-orange-800">{dinhDangGia(sanPham.gia)}</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-stone-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Tồn kho</p>
              <p className="mt-1 flex items-center gap-2 text-lg font-semibold text-gray-900">
                <Package size={18} className="text-orange-700" /> {sanPham.soluong}
              </p>
            </div>
            <div className="rounded-xl bg-stone-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Ảnh phụ</p>
              <p className="mt-1 flex items-center gap-2 text-lg font-semibold text-gray-900">
                <ShoppingBag size={18} className="text-orange-700" /> {anhPhu.length}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-semibold text-gray-900">Mô tả sản phẩm</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
              {sanPham.mota || "Chưa có mô tả cho sản phẩm này."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
