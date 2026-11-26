import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Pencil, Eye, Trash2 } from "lucide-react";

import api from "../../../services/api";
import Loading from "../../../components/Loading";
import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Select from "../../../components/common/Select";
import Alert from "../../../components/common/Alert";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import EmptyState from "../../../components/common/EmptyState";
import PageHeader from "../../../components/common/PageHeader";

const QuanLySanPham = () => {
  const navigate = useNavigate();

  const [sanPhams, setSanPhams] = useState([]);
  const [danhMucs, setDanhMucs] = useState([]);
  const [tuKhoa, setTuKhoa] = useState("");
  const [danhMucId, setDanhMucId] = useState("");
  const [locTonKho, setLocTonKho] = useState("tat_ca");
  const [loading, setLoading] = useState(true);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [sanPhamXoa, setSanPhamXoa] = useState(null);
  const [dangXoa, setDangXoa] = useState(false);
  const [dangCapNhatId, setDangCapNhatId] = useState(null);

  const taiDuLieu = async () => {
    try {
      setLoading(true);
      setLoi("");

      const [spRes, dmRes] = await Promise.all([
        api.get("admin/sanpham/"),
        api.get("admin/danhmuc/"),
      ]);

      setSanPhams(
        Array.isArray(spRes.data) ? spRes.data : spRes.data.results || []
      );
      setDanhMucs(
        Array.isArray(dmRes.data) ? dmRes.data : dmRes.data.results || []
      );
    } catch (error) {
      setLoi("Không thể tải dữ liệu sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    taiDuLieu();
  }, []);

  const sanPhamLoc = sanPhams.filter((sp) => {
    const dungTen = (sp.tensanpham || "")
      .toLowerCase()
      .includes(tuKhoa.toLowerCase());

    const dungDanhMuc =
      !danhMucId || String(sp.iddanhmuc) === String(danhMucId);

    let dungTonKho = true;
    if (locTonKho === "het_hang") dungTonKho = Number(sp.soluong) <= 0;
    if (locTonKho === "con_hang") dungTonKho = Number(sp.soluong) > 0;

    return dungTen && dungDanhMuc && dungTonKho;
  });

  const doiTrangThai = async (sp, trangThaiMoi) => {
    if (sp.trangthai === trangThaiMoi) return;

    try {
      setDangCapNhatId(sp.id);
      setLoi("");

      await api.patch(`admin/sanpham/${sp.id}/`, {
        trangthai: trangThaiMoi,
      });

      setSanPhams((prev) =>
        prev.map((item) =>
          item.id === sp.id ? { ...item, trangthai: trangThaiMoi } : item
        )
      );

      setThongBao(
        `Đã chuyển trạng thái "${sp.tensanpham}" sang ${
          trangThaiMoi === 1 ? "Đang bán" : "Tạm ẩn"
        }.`
      );
    } catch (error) {
      setLoi(
        error.response?.data?.detail || "Không thể cập nhật trạng thái sản phẩm."
      );
    } finally {
      setDangCapNhatId(null);
    }
  };

  const xoaSanPham = async () => {
    if (!sanPhamXoa) return;

    try {
      setDangXoa(true);
      await api.delete(`admin/sanpham/${sanPhamXoa.id}/`);

      setSanPhams((prev) =>
        prev.filter((sp) => sp.id !== sanPhamXoa.id)
      );
      setSanPhamXoa(null);
      setThongBao("Xóa sản phẩm thành công.");
    } catch (error) {
      setLoi(
        error.response?.data?.detail || "Không thể xóa sản phẩm."
      );
    } finally {
      setDangXoa(false);
    }
  };

  const dinhDangGia = (gia) =>
    Number(gia || 0).toLocaleString("vi-VN") + " đ";

  const layAnh = (hinh) => {
    if (!hinh) return "";
    if (hinh.startsWith("http")) return hinh;

    return `http://127.0.0.1:8000/media/${hinh.replace(/^\/+/, "")}`;
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Quản lý sản phẩm"
        description="Quản lý danh sách, số lượng tồn kho và trạng thái hiển thị."
        action={
          <Button onClick={() => navigate("/admin/sanpham/them")}>
            <Plus size={18} className="mr-2" />
            Thêm sản phẩm
          </Button>
        }
      />

      {loi && (
        <Alert type="error" onClose={() => setLoi("")}>
          {loi}
        </Alert>
      )}

      {thongBao && (
        <Alert type="success" onClose={() => setThongBao("")}>
          {thongBao}
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-white p-4 md:grid-cols-3">
        <Input
          label="Tìm kiếm"
          placeholder="Nhập tên sản phẩm..."
          value={tuKhoa}
          onChange={(e) => setTuKhoa(e.target.value)}
        />

        <Select
          label="Danh mục"
          placeholder="Tất cả danh mục"
          value={danhMucId}
          onChange={(e) => setDanhMucId(e.target.value)}
          options={danhMucs.map((dm) => ({
            value: String(dm.id),
            label: dm.tendanhmuc,
          }))}
        />

        <Select
          label="Trạng thái kho"
          value={locTonKho}
          onChange={(e) => setLocTonKho(e.target.value)}
          options={[
            { value: "tat_ca", label: "Tất cả số lượng" },
            { value: "con_hang", label: "Còn hàng" },
            { value: "het_hang", label: "Hết hàng" },
          ]}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-xs">
        {sanPhamLoc.length === 0 ? (
          <EmptyState
            title="Không có sản phẩm"
            description="Chưa có sản phẩm phù hợp với điều kiện tìm kiếm."
          />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 border-b">
              <tr>
                <th className="p-4">Hình ảnh</th>
                <th className="p-4">Tên sản phẩm</th>
                <th className="p-4">Danh mục</th>
                <th className="p-4">Giá</th>
                <th className="p-4">Số lượng</th>
                <th className="p-4">Trạng thái</th>
                <th className="p-4">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {sanPhamLoc.map((sp) => (
                <tr key={sp.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="p-4">
                    {sp.hinh ? (
                      <img
                        src={layAnh(sp.hinh)}
                        alt={sp.tensanpham}
                        className="h-14 w-14 rounded-lg border object-cover shadow-2xs"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                        Không ảnh
                      </div>
                    )}
                  </td>

                  <td className="p-4 font-medium text-gray-800">
                    {sp.tensanpham}
                  </td>

                  <td className="p-4 text-gray-600">
                    {sp.tendanhmuc || "Chưa phân loại"}
                  </td>

                  <td className="whitespace-nowrap p-4 font-semibold text-gray-900">
                    {dinhDangGia(sp.gia)}
                  </td>

                  <td className="p-4">
                    {sp.soluong > 0 ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                          sp.soluong <= 5
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {sp.soluong} {sp.soluong <= 5 && "(Sắp hết)"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-red-100 border border-red-200 px-2.5 py-1 text-xs font-bold text-red-700">
                        0 (Hết hàng)
                      </span>
                    )}
                  </td>

                  <td className="p-4">
                    <select
                      value={sp.trangthai}
                      disabled={dangCapNhatId === sp.id}
                      onChange={(e) => doiTrangThai(sp, Number(e.target.value))}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none transition-all shadow-2xs ${
                        sp.trangthai === 1
                          ? "border-orange-300 bg-orange-50 text-orange-700 focus:ring-2 focus:ring-orange-500"
                          : "border-gray-300 bg-gray-50 text-gray-600 focus:ring-2 focus:ring-gray-400"
                      } ${dangCapNhatId === sp.id ? "cursor-not-allowed opacity-50" : ""}`}
                    >
                      <option value={1} className="bg-white text-orange-700">
                        Đang bán
                      </option>
                      <option value={0} className="bg-white text-gray-600">
                        Tạm ẩn
                      </option>
                    </select>
                  </td>

                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() =>
                          navigate(`/admin/sanpham/${sp.id}`)
                        }
                        title="Chi tiết"
                      >
                        <Eye size={16} />
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() =>
                          navigate(`/admin/sanpham/${sp.id}/sua`)
                        }
                        title="Sửa"
                      >
                        <Pencil size={16} />
                      </Button>

                      <Button
                        variant="danger"
                        onClick={() => setSanPhamXoa(sp)}
                        title="Xóa"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p className="text-sm text-gray-500">
        Hiển thị: {sanPhamLoc.length} / {sanPhams.length} sản phẩm
      </p>

      <ConfirmDialog
        open={Boolean(sanPhamXoa)}
        title="Xóa sản phẩm"
        message={`Bạn có chắc muốn xóa "${sanPhamXoa?.tensanpham}" không?`}
        confirmText="Xóa"
        variant="danger"
        loading={dangXoa}
        onConfirm={xoaSanPham}
        onCancel={() => setSanPhamXoa(null)}
      />
    </div>
  );
};

export default QuanLySanPham;
