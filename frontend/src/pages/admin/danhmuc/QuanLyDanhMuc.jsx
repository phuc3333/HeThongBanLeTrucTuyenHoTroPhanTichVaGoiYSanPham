import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import api from "../../../services/api";
import Loading from "../../../components/Loading";
import ConfirmDialog from "../../../components/ConfirmDialog";

function QuanLyDanhMuc() {
  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [danhMucChoXoa, setDanhMucChoXoa] = useState(null);

  const taiDanhSach = async () => {
    setDangTai(true);
    setLoi("");

    try {
      const response = await api.get("admin/danhmuc/");
      const data = response.data;

      setDanhSach(Array.isArray(data) ? data : data.results || []);
    } catch (error) {
      setLoi(
        error.response?.data?.detail ||
          "Không thể tải danh sách danh mục."
      );
    } finally {
      setDangTai(false);
    }
  };

  useEffect(() => {
    taiDanhSach();
  }, []);

  const xoaDanhMuc = async () => {
    const danhMuc = danhMucChoXoa;
    if (!danhMuc) return;
    setLoi("");
    setThongBao("");

    try {
      await api.delete(`admin/danhmuc/${danhMuc.id}/`);

      setThongBao("Xóa danh mục thành công.");
      setDanhMucChoXoa(null);
      await taiDanhSach();
    } catch (error) {
      const data = error.response?.data;

      setLoi(
        data?.detail ||
          "Không thể xóa danh mục. Có thể danh mục đang có sản phẩm."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Quản lý danh mục</h1>
            <p className="text-sm text-slate-500 mt-1">
              Quản lý các nhóm sản phẩm trong Mini Mart.
            </p>
          </div>

          <div>
            <Link
              to="/admin/danhmuc/them"
              className="inline-flex items-center gap-2 bg-orange-800 hover:bg-stone-700 text-white px-4 py-2.5 rounded-lg font-medium text-sm transition-colors shadow-sm"
            >
              <Plus size={18} />
              Thêm danh mục
            </Link>
          </div>
        </div>

        {thongBao && (
          <div className="p-4 bg-orange-50 border border-orange-200 text-orange-700 text-sm rounded-lg shadow-sm">
            {thongBao}
          </div>
        )}

        {loi && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg shadow-sm">
            {loi}
          </div>
        )}

        <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-semibold text-slate-800 text-base">Danh sách danh mục</h2>
            <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
              Tổng: {danhSach.length}
            </span>
          </div>

          {dangTai ? (
            <div className="py-12">
              <Loading noiDung="Đang tải danh mục..." />
            </div>
          ) : danhSach.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Chưa có danh mục nào. Hãy thêm danh mục đầu tiên.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold tracking-wider border-b border-slate-200">
                    <th className="py-3 px-5">Mã danh mục</th>
                    <th className="py-3 px-5">Tên danh mục</th>
                    <th className="py-3 px-5 text-right">Thao tác</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-sm">
                  {danhSach.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-slate-500 text-xs">
                        {item.id}
                      </td>
                      <td className="py-3.5 px-5 font-medium text-slate-800">
                        {item.tendanhmuc || item.ten_danh_muc}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/danhmuc/${item.id}`}
                            className="p-1.5 text-slate-500 hover:text-orange-800 hover:bg-orange-50 rounded-lg transition-colors"
                            title="Chi tiết"
                            aria-label="Xem chi tiết"
                          >
                            <Eye size={17} />
                          </Link>

                          <Link
                            to={`/admin/danhmuc/${item.id}/sua`}
                            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Sửa"
                            aria-label="Sửa danh mục"
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            onClick={() => setDanhMucChoXoa(item)}
                            title="Xóa"
                            aria-label="Xóa danh mục"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      <ConfirmDialog
        open={Boolean(danhMucChoXoa)}
        title="Xóa danh mục"
        message={`Bạn có chắc muốn xóa danh mục “${danhMucChoXoa?.tendanhmuc || danhMucChoXoa?.ten_danh_muc || ""}” không?`}
        confirmText="Xóa danh mục"
        onCancel={() => setDanhMucChoXoa(null)}
        onConfirm={xoaDanhMuc}
      />
    </div>
  );
}

export default QuanLyDanhMuc;
