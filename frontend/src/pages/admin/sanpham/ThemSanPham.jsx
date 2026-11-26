import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ImagePlus, Images, X } from "lucide-react";

import api from "../../../services/api";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Select from "../../../components/common/Select";
import Alert from "../../../components/common/Alert";
import PageHeader from "../../../components/common/PageHeader";

const ThemSanPham = () => {
  const navigate = useNavigate();

  const [danhMucs, setDanhMucs] = useState([]);
  const [ten, setTen] = useState("");
  const [danhMucId, setDanhMucId] = useState("");
  const [gia, setGia] = useState("");
  const [soLuong, setSoLuong] = useState("0");
  const [moTa, setMoTa] = useState("");

  const [hinh, setHinh] = useState(null);
  const [xemTruoc, setXemTruoc] = useState("");

  const [anhPhuFiles, setAnhPhuFiles] = useState([]);
  const [xemTruocAnhPhu, setXemTruocAnhPhu] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loi, setLoi] = useState("");

  useEffect(() => {
    const taiDanhMuc = async () => {
      try {
        const response = await api.get("admin/danhmuc/");
        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setDanhMucs(data);

        if (data.length > 0) {
          setDanhMucId(String(data[0].id));
        }
      } catch {
        setLoi("Không thể tải danh sách danh mục.");
      }
    };

    taiDanhMuc();
  }, []);

  const chonHinh = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLoi("Vui lòng chọn file hình ảnh.");
      return;
    }

    setHinh(file);
    setXemTruoc(URL.createObjectURL(file));
    setLoi("");
  };

  const chonAnhPhu = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter((f) => f.type.startsWith("image/"));
    if (validFiles.length < files.length) {
      setLoi("Một số file không phải là ảnh hợp lệ đã bị bỏ qua.");
    }

    const updatedFiles = [...anhPhuFiles, ...validFiles];
    setAnhPhuFiles(updatedFiles);

    const newPreviews = validFiles.map((f) => URL.createObjectURL(f));
    setXemTruocAnhPhu([...xemTruocAnhPhu, ...newPreviews]);
  };

  const xoaAnhPhu = (index) => {
    setAnhPhuFiles(anhPhuFiles.filter((_, i) => i !== index));
    setXemTruocAnhPhu(xemTruocAnhPhu.filter((_, i) => i !== index));
  };

  const themSanPham = async (e) => {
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
    formData.append("trangthai", 1);
    formData.append("mota", moTa);

    if (hinh) {
      formData.append("hinh", hinh);
    }

    try {
      setLoading(true);

      const res = await api.post("admin/sanpham/", formData);
      const newProductId = res.data.id;

      if (anhPhuFiles.length > 0 && newProductId) {
        for (const file of anhPhuFiles) {
          const subFormData = new FormData();
          subFormData.append("idsanpham", newProductId);
          subFormData.append("hinh", file);

          await api.post("hinhanhsanpham/", subFormData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        }
      }

      navigate("/admin/sanpham", {
        state: { thongBao: "Thêm sản phẩm thành công." },
      });
    } catch (error) {
      const data = error.response?.data;
      setLoi(
        data?.detail ||
          JSON.stringify(data) ||
          "Thêm sản phẩm thất bại."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <PageHeader
        title="Thêm sản phẩm"
        description="Nhập thông tin sản phẩm mới và album ảnh."
      />

      {loi && (
        <Alert type="error" onClose={() => setLoi("")}>
          {loi}
        </Alert>
      )}

      <form
        onSubmit={themSanPham}
        className="space-y-6 rounded-xl border bg-white p-6"
      >
        <Input
          label="Tên sản phẩm"
          value={ten}
          onChange={(e) => setTen(e.target.value)}
          placeholder="Nhập tên sản phẩm"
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
                alt="Xem trước ảnh chính"
                className="mb-3 h-40 w-40 rounded-lg object-cover"
              />
            ) : (
              <ImagePlus size={40} className="mb-2 text-gray-400" />
            )}

            <span className="text-sm text-gray-600">
              Chọn hình ảnh đại diện chính
            </span>

            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={chonHinh}
            />
          </label>
        </div>

        <div className="rounded-xl border bg-gray-50 p-4">
          <label className="mb-3 block text-sm font-medium text-gray-700">
            Album ảnh phụ ({anhPhuFiles.length} ảnh)
          </label>

          {xemTruocAnhPhu.length > 0 && (
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {xemTruocAnhPhu.map((url, idx) => (
                <div key={idx} className="relative aspect-square rounded-lg border bg-white p-1">
                  <img
                    src={url}
                    alt={`Ảnh phụ ${idx + 1}`}
                    className="h-full w-full rounded object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => xoaAnhPhu(idx)}
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 transition"
                    title="Bỏ ảnh này"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 transition">
            <Images size={18} className="text-orange-600" />
            <span>Chọn thêm nhiều ảnh phụ...</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={chonAnhPhu}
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
            placeholder="Nhập mô tả sản phẩm..."
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-orange-700"
          />
        </div>

        <div className="flex justify-end gap-3 border-t pt-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/admin/sanpham")}
          >
            <ArrowLeft size={16} className="mr-2" />
            Quay lại
          </Button>

          <Button type="submit" loading={loading} disabled={loading}>
            Thêm sản phẩm
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ThemSanPham;
