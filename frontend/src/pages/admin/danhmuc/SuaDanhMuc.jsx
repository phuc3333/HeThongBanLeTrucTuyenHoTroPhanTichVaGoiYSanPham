import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import api from "../../../services/api";
import Loading from "../../../components/Loading";

function SuaDanhMuc() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tenDanhMuc, setTenDanhMuc] = useState("");
  const [dangTai, setDangTai] = useState(true);
  const [dangLuu, setDangLuu] = useState(false);
  const [loi, setLoi] = useState("");

  useEffect(() => {
    const taiDanhMuc = async () => {
      try {
        setDangTai(true);
        const response = await api.get(`admin/danhmuc/${id}/`);
        const data = response.data;
        setTenDanhMuc(data.tendanhmuc || data.ten_danh_muc || "");
      } catch (error) {
        setLoi(
          error.response?.data?.detail ||
            "Không thể tải thông tin danh mục."
        );
      } finally {
        setDangTai(false);
      }
    };

    taiDanhMuc();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const ten = tenDanhMuc.trim();

    if (!ten) {
      setLoi("Vui lòng nhập tên danh mục.");
      return;
    }

    try {
      setLoi("");
      setDangLuu(true);

      await api.patch(`admin/danhmuc/${id}/`, {
        tendanhmuc: ten,
        ten_danh_muc: ten,
      });

      navigate("/admin/danhmuc", {
        state: {
          thongBao: "Cập nhật danh mục thành công.",
        },
      });
    } catch (error) {
      const data = error.response?.data;
      const fieldError = data?.tendanhmuc || data?.ten_danh_muc;

      if (fieldError) {
        setLoi(Array.isArray(fieldError) ? fieldError[0] : fieldError);
      } else {
        setLoi(data?.detail || "Không thể cập nhật danh mục.");
      }
    } finally {
      setDangLuu(false);
    }
  };

  if (dangTai) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <Loading noiDung="Đang tải danh mục..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Sửa danh mục</h1>
            <p className="text-sm text-slate-500 mt-1">
              Chỉnh sửa thông tin danh mục sản phẩm.
            </p>
          </div>
          <Link
            to="/admin/danhmuc"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <ArrowLeft size={18} />
            Quay lại
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          {loi && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg">
              {loi}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="tenDanhMuc"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Tên danh mục <span className="text-rose-500">*</span>
              </label>

              <input
                id="tenDanhMuc"
                type="text"
                value={tenDanhMuc}
                onChange={(e) => setTenDanhMuc(e.target.value)}
                placeholder="Nhập tên danh mục"
                maxLength={255}
                disabled={dangLuu}
                autoFocus
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-700/20 focus:border-orange-800 disabled:bg-slate-100 disabled:cursor-not-allowed transition-all"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Link
                to="/admin/danhmuc"
                className="px-4 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors"
              >
                Hủy
              </Link>

              <button
                type="submit"
                disabled={dangLuu}
                className="inline-flex items-center gap-2 bg-orange-800 hover:bg-stone-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors shadow-sm"
              >
                <Save size={18} />
                {dangLuu ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SuaDanhMuc;
