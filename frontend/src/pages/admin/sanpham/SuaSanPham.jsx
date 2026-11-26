import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Images, Trash2, X } from "lucide-react";

import api from "../../../services/api";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Select from "../../../components/common/Select";
import Alert from "../../../components/common/Alert";
import PageHeader from "../../../components/common/PageHeader";
import Loading from "../../../components/Loading";
import ConfirmDialog from "../../../components/ConfirmDialog";

const SuaSanPham = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [danhMucs, setDanhMucs] = useState([]);
  const [sanPham, setSanPham] = useState(null);
  const [ten, setTen] = useState("");
  const [danhMucId, setDanhMucId] = useState("");
  const [gia, setGia] = useState("");
  const [soLuong, setSoLuong] = useState("0");
  const [moTa, setMoTa] = useState("");

  const [hinhMoi, setHinhMoi] = useState(null);
  const [xemTruoc, setXemTruoc] = useState("");

  const [danhSachAnhPhu, setDanhSachAnhPhu] = useState([]);
  const [anhPhuMoiFiles, setAnhPhuMoiFiles] = useState([]);
  const [xemTruocAnhPhuMoi, setXemTruocAnhPhuMoi] = useState([]);

  const [loading, setLoading] = useState(true);
  const [dangLuu, setDangLuu] = useState(false);
  const [loi, setLoi] = useState("");
  const [anhPhuChoXoa, setAnhPhuChoXoa] = useState(null);

  const layDuongDanAnh = (hinh) => {
    if (!hinh) return "";
    if (hinh.startsWith("http")) return hinh;

    return `http://127.0.0.1:8000/media/${hinh.replace(/^\/+/, "")}`;
  };

  useEffect(() => {
    const taiDuLieu = async () => {
      try {
        const [spRes, dmRes] = await Promise.all([
          api.get(`admin/sanpham/${id}/`),
          api.get("admin/danhmuc/"),
        ]);

        const sp = spRes.data;
        const dm = Array.isArray(dmRes.data)
          ? dmRes.data
          : dmRes.data.results || [];

        setSanPham(sp);
        setDanhMucs(dm);
        setTen(sp.tensanpham || "");
        setDanhMucId(String(sp.iddanhmuc || ""));
        setGia(String(sp.gia ?? ""));
        setSoLuong(String(sp.soluong ?? 0));
        setMoTa(sp.mota || "");
        setXemTruoc(layDuongDanAnh(sp.hinh));

        setDanhSachAnhPhu(sp.danh_sach_anh || []);
      } catch (error) {
        console.error("Lỗi tải sản phẩm:", error.response?.data || error);
        setLoi("Không thể tải thông tin sản phẩm.");
      } finally {
        setLoading(false);
      }
    };

    taiDuLieu();
  }, [id]);

  const chonHinh = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLoi("Vui lòng chọn file hình ảnh.");
      return;
    }

    setHinhMoi(file);
    setXemTruoc(URL.createObjectURL(file));
    setLoi("");
  };

  const xoaAnhPhuDaCo = async () => {
    if (!anhPhuChoXoa) return;
    try {
      await api.delete(`hinhanhsanpham/${anhPhuChoXoa}/`);
      setDanhSachAnhPhu((prev) => prev.filter((item) => item.id !== anhPhuChoXoa));
      setAnhPhuChoXoa(null);
    } catch (error) {
      console.error("Lỗi xóa ảnh phụ:", error);
      setLoi("Xóa ảnh phụ thất bại.");
    }
  };

  const chonAnhPhuMoi = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter((f) => f.type.startsWith("image/"));
    if (validFiles.length < files.length) {
      setLoi("Một số file không phải là ảnh hợp lệ đã bị bỏ qua.");
    }

    setAnhPhuMoiFiles([...anhPhuMoiFiles, ...validFiles]);
    const newPreviews = validFiles.map((f) => URL.createObjectURL(f));
    setXemTruocAnhPhuMoi([...xemTruocAnhPhuMoi, ...newPreviews]);
  };

  const xoaAnhPhuMoi = (index) => {
    setAnhPhuMoiFiles(anhPhuMoiFiles.filter((_, i) => i !== index));
    setXemTruocAnhPhuMoi(xemTruocAnhPhuMoi.filter((_, i) => i !== index));
  };

  const capNhatSanPham = async (e) => {
    e.preventDefault();
    setLoi("");

    if (!ten.trim() || !danhMucId || gia === "") {
      setLoi("Vui lòng nhập tên, danh mục và giá sản phẩm.");
      return;
    }

    if (Number(gia) <= 0 || Number(soLuong) < 0) {
      setLoi("Giá phải lớn hơn 0 và số lượng không được âm.");
      return;
    }

    const formData = new FormData();
    formData.append("tensanpham", ten.trim());
    formData.append("iddanhmuc", danhMucId);
    formData.append("gia", gia);
    formData.append("soluong", soLuong);
    formData.append("mota", moTa);

    if (hinhMoi) {
      formData.append("hinh", hinhMoi);
    }

    try {
      setDangLuu(true);

      await api.patch(`admin/sanpham/${id}/`, formData);

      if (anhPhuMoiFiles.length > 0) {
        for (const file of anhPhuMoiFiles) {
          const subFormData = new FormData();
          subFormData.append("idsanpham", id);
          subFormData.append("hinh", file);

          await api.post("hinhanhsanpham/", subFormData);
        }
      }

      navigate("/admin/sanpham", {
        state: { thongBao: "Cập nhật sản phẩm thành công." },
      });
    } catch (error) {
      console.error("Lỗi cập nhật:", error.response?.data || error);

      const data = error.response?.data;
      setLoi(
        data?.detail ||
          data?.tensanpham?.[0] ||
          data?.iddanhmuc?.[0] ||
          data?.gia?.[0] ||
          "Cập nhật sản phẩm thất bại."
      );
    } finally {
      setDangLuu(false);
    }
  };

  if (loading) return <Loading />;

  if (!sanPham && loi) {
    return (
      <div className="space-y-4 p-6">
        <Alert type="error">{loi}</Alert>
        <Button onClick={() => navigate("/admin/sanpham")}>
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <PageHeader
        title="Sửa sản phẩm"
        description="Cập nhật thông tin sản phẩm và album ảnh."
      />

      {loi && (
        <Alert type="error" onClose={() => setLoi("")}>
          {loi}
        </Alert>
      )}

      <form
        onSubmit={capNhatSanPham}
        className="space-y-6 rounded-xl border bg-white p-6"
      >
        <Input
          label="Tên sản phẩm"
          value={ten}
          onChange={(e) => setTen(e.target.value)}
          required
        />

        <Select
          label="Danh mục"
          value={danhMucId}
          onChange={(e) => setDanhMucId(e.target.value)}
          options={danhMucs.map((dm) => ({
            value: String(dm.id),
            label: dm.tendanhmuc,
          }))}
          required
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            label="Giá bán (VNĐ)"
            type="number"
            min="1"
            value={gia}
            onChange={(e) => setGia(e.target.value)}
            required
          />

          <Input
            label="Số lượng"
            type="number"
            min="0"
            value={soLuong}
            onChange={(e) => setSoLuong(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Hình ảnh chính đại diện
          </label>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 hover:bg-gray-50">
            {xemTruoc ? (
              <img
                src={xemTruoc}
                alt="Hình ảnh sản phẩm"
                className="mb-3 h-40 w-40 rounded-lg object-cover"
              />
            ) : (
              <ImagePlus size={40} className="mb-2 text-gray-400" />
            )}

            <span className="text-sm text-gray-600">
              Chọn hình ảnh mới nếu muốn thay đổi
            </span>

            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={chonHinh}
            />
          </label>
        </div>

        <div className="rounded-xl border bg-gray-50 p-4 space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Album ảnh phụ hiện tại ({danhSachAnhPhu.length} ảnh)
          </label>

          {danhSachAnhPhu.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {danhSachAnhPhu.map((item) => (
                <div
                  key={item.id}
                  className="relative group aspect-square rounded-lg border bg-white p-1"
                >
                  <img
                    src={layDuongDanAnh(item.hinh)}
                    alt="Ảnh phụ"
                    className="h-full w-full rounded object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => setAnhPhuChoXoa(item.id)}
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 transition"
                    title="Xóa ảnh này khỏi database"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">Chưa có ảnh phụ nào.</p>
          )}

          {xemTruocAnhPhuMoi.length > 0 && (
            <div className="pt-2 border-t border-gray-200">
              <label className="mb-2 block text-xs font-semibold text-orange-600 uppercase">
                Ảnh phụ chuẩn bị thêm mới ({xemTruocAnhPhuMoi.length} ảnh):
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {xemTruocAnhPhuMoi.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-lg border-2 border-orange-400 bg-white p-1"
                  >
                    <img
                      src={url}
                      alt={`Ảnh phụ mới ${idx + 1}`}
                      className="h-full w-full rounded object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => xoaAnhPhuMoi(idx)}
                      className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-600 text-white shadow hover:bg-gray-800 transition"
                      title="Bỏ ảnh này"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 transition">
            <Images size={18} className="text-orange-600" />
            <span>Chọn thêm ảnh phụ cho album...</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={chonAnhPhuMoi}
            />
          </label>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Mô tả
          </label>

          <textarea
            value={moTa}
            onChange={(e) => setMoTa(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-orange-700"
          />
        </div>

        <div className="flex justify-end gap-3 border-t pt-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin/sanpham")}
          >
            <ArrowLeft size={16} />
            Quay lại
          </Button>

          <Button type="submit" loading={dangLuu} disabled={dangLuu}>
            Lưu thay đổi
          </Button>
        </div>
      </form>
      <ConfirmDialog
        open={Boolean(anhPhuChoXoa)}
        title="Xóa ảnh khỏi album"
        message="Bạn có chắc muốn xóa ảnh này khỏi album sản phẩm không?"
        confirmText="Xóa ảnh"
        onCancel={() => setAnhPhuChoXoa(null)}
        onConfirm={xoaAnhPhuDaCo}
      />
    </div>
  );
};

export default SuaSanPham;
